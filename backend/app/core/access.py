import os, secrets, time
from collections import defaultdict, deque
from threading import Lock
from uuid import UUID, uuid4
import httpx
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer
from app.repositories.store import Store, engine, require

demo = {}
buckets = defaultdict(deque)
lock = Lock()

def limit(key, count=10):
    now = time.monotonic()
    with lock:
        window = buckets[key]
        while window and window[0]<now-60:
            window.popleft()
        require(len(window)<count,"Try again in one minute",429)
        window.append(now)

def guest(request: Request):
    require(os.getenv("ALLOW_DEMO")=="true")
    limit(("demo",request.client.host))
    token = secrets.token_urlsafe(32)
    with lock:
        now=time.time()
        for key in [k for k,v in demo.items() if v[1]<=now]:
            del demo[key]
        demo[token] = (uuid4(),now+7200)
    return {"token":token}

def identity(auth=Depends(HTTPBearer(auto_error=False))):
    require(auth,"Sign in required",401)
    token = auth.credentials
    if token in demo:
        uid, until = demo[token]
        require(time.time()<until,"Demo expired",401)
        return uid
    url = os.getenv("SUPABASE_URL","")
    require(url.startswith("https://"),"Authentication unavailable",401)
    try:
        r = httpx.get(url+"/auth/v1/user", headers={"apikey":os.environ["SUPABASE_ANON_KEY"],
            "Authorization":"Bearer "+token}, timeout=6)
        require(r.status_code==200,"Invalid session",401)
        return UUID(r.json()["id"])
    except (ValueError,KeyError,httpx.HTTPError):
        raise HTTPException(503,"Authentication unavailable")

def database(request: Request, actor=Depends(identity)):
    raw = request.path_params.get("project_id")
    try:
        pid = UUID(raw) if raw else None
    except ValueError:
        raise HTTPException(422,"Invalid project ID")
    with engine.begin() as connection:
        yield Store(connection,actor,pid,request.method!="GET")
