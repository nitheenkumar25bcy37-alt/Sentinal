from contextlib import asynccontextmanager
from uuid import uuid4
import os
from fastapi import FastAPI, Request, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from app.api.v1.routes import router
from app.repositories.store import engine, reflect

@asynccontextmanager
async def lifespan(app):
    reflect()
    yield
    engine.dispose()

app=FastAPI(title="SENTINAL",version="1.0",lifespan=lifespan)
app.include_router(router)

def error(request,code,message):
    return JSONResponse({"detail":message,"request_id":request.state.rid},status_code=code)

@app.exception_handler(HTTPException)
async def http_error(request,exc):
    return error(request,exc.status_code,exc.detail)

@app.exception_handler(RequestValidationError)
async def invalid(request,exc):
    return error(request,422,"Check the submitted fields and lengths")

@app.exception_handler(IntegrityError)
async def conflict(request,exc):
    return error(request,409,"Duplicate or invalid relationship")

@app.middleware("http")
async def guard(request:Request,call_next):
    request.state.rid=str(uuid4())
    try:
        size=0
        async for chunk in request.stream():
            size+=len(chunk)
            if size>512000:
                return error(request,413,"Request too large")
            if chunk:
                request.state.payload=getattr(request.state,"payload",b"")+chunk
        request._body=getattr(request.state,"payload",b"")
        response=await call_next(request)
    except Exception:
        response=error(request,500,"Request failed")
    response.headers.update({"X-Request-ID":request.state.rid,"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"no-referrer"})
    return response

app.add_middleware(CORSMiddleware,allow_origins=os.getenv("WEB_ORIGINS","http://localhost:3000").split(","),
    allow_methods=["GET","POST","PATCH","PUT","DELETE"],allow_headers=["Authorization","Content-Type"])

@app.get("/api/v1/health")
def health():
    return {"ok":True}

@app.get("/api/v1/ready")
def ready():
    with engine.connect() as c:
        c.execute(text("select 1 from sentinal.projects limit 0"))
    return {"ok":True}
