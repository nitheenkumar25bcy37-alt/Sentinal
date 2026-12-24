from uuid import uuid4
from fastapi.testclient import TestClient
from sqlalchemy import text
from app.main import app
from app.repositories.store import engine, Store, meta

def test_flow():
    with TestClient(app,raise_server_exceptions=True) as c:
        api="/api/v1"
        assert c.get(api+"/projects").status_code==401
        def guest():
            return {"Authorization":"Bearer "+c.post(api+"/demo").json()["token"]}
        c.headers.update(guest())
        def call(method,url,data=None,expected=(200,201)):
            r=c.request(method,url,json=data)
            assert r.status_code in expected,(url,r.text[:300])
            return r.json()
        p=call("POST",api+"/projects",dict(name="Ledger",description="Test",assets=["Records"],goals=["Privacy"]))
        root=api+"/projects/"+p["id"]
        assert call("GET",api+"/projects")[0]["assets"]==["Records"]
        req=call("POST",root+"/requirements/generate")[0]
        call("POST",root+"/requirements/"+req["id"]+"/approve")
        d=dict(nodes=[dict(id=str(uuid4()),name="API",kind="Service",x=0,y=0)],edges=[],version=0)
        call("PUT",root+"/architecture",d)
        call("PUT",root+"/architecture",d,(409,))
        reviews=call("POST",root+"/reviews/generate")
        assert len(reviews)==6 and not call("POST",root+"/reviews/generate")
        key=reviews[0]["id"]
        risk=dict(review_id=key,title="Example",likelihood=4,impact=5,requirement_ids=[req["id"]])
        call("POST",root+"/risks",risk,(409,))
        call("PATCH",root+"/reviews/"+key,dict(status="Confirmed",notes="Reviewed"))
        r=call("POST",root+"/risks",risk)
        assert r["score"]==20
        m=call("POST",root+"/mitigations",dict(risk_id=r["id"],title="Check control",assignee="Alex"))
        path=root+"/mitigations/"+m["id"]
        call("POST",path+"/close",None,(409,))
        call("POST",path+"/evidence",dict(note="Review signed"))
        call("POST",path+"/close")
        assert call("GET",root+"/dashboard")["closed"]==1
        report=call("POST",root+"/reports")
        assert c.get(root+"/reports/"+report["id"]+"/download").content.startswith(b"%PDF")
        c.headers.update(guest())
        assert c.get(root).status_code==404
        with engine.begin() as con:
            other=uuid4()
            Store(con,other)
            for t in meta.sorted_tables:
                if t.name=="review_rules": continue
                rows=con.execute(t.select()).all()
                assert all(row.id==other for row in rows),t.name

def test_scale():
    from app.services.workflow import severity
    assert list(map(severity,[1,6,12,20]))==["Low","Medium","High","Critical"]
