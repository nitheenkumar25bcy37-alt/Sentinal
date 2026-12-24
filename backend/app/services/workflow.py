from fastapi.encoders import jsonable_encoder
from app.repositories.store import require
from app.services.requirements.drafts import draft

def project(db, row):
    return dict(row,**{field:[r["name"] for r in db.rows(table,project_id=row["id"])]
        for field,table in [("assets","project_assets"),("goals","security_goals")]})

def save_project(db, data):
    creating = db.pid is None
    row = db.save("projects",data.model_dump(exclude={"assets","goals"}),db.pid)
    db.pid = row["id"]
    for field,table in [("assets","project_assets"),("goals","security_goals")]:
        names = set(getattr(data,field))
        for old in db.rows(table):
            if old["name"] in names:
                names.remove(old["name"])
            else:
                db.remove(table,id=old["id"])
        for name in sorted(names):
            db.save(table,dict(name=name))
    db.log("Created project" if creating else "Updated project",db.pid)
    return project(db,row)

def generate(db, use_ai):
    source, items = draft(project(db,db.project),use_ai)
    titles = {r["title"] for r in db.rows("requirements")}
    rows = []
    for item in items:
        if item.title not in titles:
            rows.append(db.save("requirements",dict(item.model_dump(),source=source)))
            titles.add(item.title)
    db.log(f"Drafted {len(rows)} requirements · {source}",db.pid)
    return rows

def requirement(db, key=None, data=None, status="Draft"):
    values = dict(status=status)
    if key:
        db.one("requirements",id=key)
        if status!="Approved":
            require(not db.rows("risk_requirements",requirement_id=key),"Unlink this requirement from risks first",409)
    else:
        values["source"]="Manual"
    if data:
        values.update(data.model_dump())
    row = db.save("requirements",values,key)
    db.log(status+" · "+row["display_id"],row["id"])
    return row

def diagram(db):
    return dict(version=db.project["version"],nodes=db.rows("architecture_nodes"),edges=db.rows("architecture_edges"))

def design(db,data):
    require(data.version==db.project["version"],"Diagram changed. Reload before saving.",409)
    current = {n["id"]:n for n in db.rows("architecture_nodes")}
    reviewed = {r["node_id"] for r in db.rows("threat_reviews")}
    db.remove("architecture_edges")
    for n in data.nodes:
        old = current.pop(n.id,None)
        if old:
            require(n.id not in reviewed or (n.kind,n.name)==(old["kind"],old["name"]),"Reviewed components retain their identity",409)
            db.save("architecture_nodes",n.model_dump(exclude={"id"}),n.id)
        else:
            db.save("architecture_nodes",n.model_dump())
    for key in current:
        require(key not in reviewed,"Cannot remove a reviewed component",409)
        db.remove("architecture_nodes",id=key)
    for edge in data.edges:
        db.save("architecture_edges",edge.model_dump())
    db.project=db.save("projects",dict(version=data.version+1),db.pid)
    snapshot=diagram(db)
    db.save("diagram_revisions",dict(version=data.version+1,snapshot=jsonable_encoder(snapshot)))
    db.log("Saved diagram v"+str(data.version+1),db.pid)
    return snapshot

def questions(db):
    existing={(q["node_id"],q["rule_id"]) for q in db.rows("threat_reviews")}
    rules=db.rows("review_rules")
    result=[]
    for n in db.rows("architecture_nodes"):
        for r in rules:
            if (n["id"],r["id"]) not in existing:
                result.append(db.save("threat_reviews",dict(node_id=n["id"],rule_id=r["id"],
                    category=r["category"],question=r["question"].format(name=n["name"]))))
    db.log(f"Generated {len(result)} review questions",db.pid)
    return result

def decide(db,key,data):
    if data.status!="Confirmed":
        require(not db.rows("risks",review_id=key),"Review already assessed",409)
    row=db.save("threat_reviews",data.model_dump(),key)
    db.log(data.status+" · "+row["display_id"],key)
    return row

def severity(score):
    return "Critical" if score>=20 else "High" if score>=12 else "Medium" if score>=6 else "Low"

def assess(db,data,key=None):
    review=db.one("threat_reviews",id=data.review_id)
    require(review["status"]=="Confirmed","Confirm the concern first",409)
    if key:
        require(db.one("risks",id=key)["review_id"]==data.review_id,"Review cannot change",409)
    row=db.save("risks",data.model_dump(exclude={"requirement_ids"}),key)
    db.remove("risk_requirements",risk_id=row["id"])
    for rid in set(data.requirement_ids):
        db.one("requirements",id=rid,status="Approved")
        db.save("risk_requirements",dict(risk_id=row["id"],requirement_id=rid))
    row.update(requirement_ids=data.requirement_ids,severity=severity(row["score"]))
    db.save("risk_history",dict(risk_id=row["id"],snapshot=jsonable_encoder(row)))
    db.log("Assessed "+row["display_id"],row["id"])
    return row

def tasks(db,data,key=None):
    db.one("risks",id=data.risk_id)
    if key:
        old=db.one("mitigations",id=key)
        require(old["status"]!="Closed" and old["risk_id"]==data.risk_id,"Reopen first or check risk",409)
    row=db.save("mitigations",data.model_dump(),key)
    db.log("Saved "+row["display_id"],row["id"])
    return row

def transition(db,key,action,note=None):
    task=db.one("mitigations",id=key)
    require((task["status"]=="Closed")==(action=="reopen"),"Invalid transition",409)
    if action=="evidence":
        row=db.save("mitigation_evidence",dict(mitigation_id=key,note=note))
    else:
        if action=="close":
            require(db.rows("mitigation_evidence",mitigation_id=key),"Attach evidence first",409)
        row=db.save("mitigations",dict(status="Closed" if action=="close" else "Open"),key)
    db.log(action.title()+" · "+task["display_id"],key)
    return row

def records(db,table):
    rows=db.rows(table)
    if table=="risks":
        links=db.rows("risk_requirements")
        for r in rows:
            r.update(severity=severity(r["score"]),requirement_ids=[l["requirement_id"] for l in links if l["risk_id"]==r["id"]])
    if table=="mitigations":
        notes=db.rows("mitigation_evidence")
        for r in rows:
            r["evidence"]=[e for e in notes if e["mitigation_id"]==r["id"]]
    return rows

def summary(db):
    req=db.rows("requirements")
    reviews=db.rows("threat_reviews")
    risks=db.rows("risks")
    work=db.rows("mitigations")
    return dict(requirements=len(req),approved=sum(r["status"]=="Approved" for r in req),
        pending=sum(r["status"]=="Pending" for r in reviews),confirmed=sum(r["status"]=="Confirmed" for r in reviews),
        risks=len(risks),closed=sum(r["status"]=="Closed" for r in work),tasks=len(work),
        severity={s:sum(severity(r["score"])==s for r in risks) for s in ("Critical","High","Medium","Low")})
