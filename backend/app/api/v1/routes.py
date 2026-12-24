from fastapi import APIRouter, Depends, Query, Response
from app.core.access import database, limit, guest
from app.schemas.contracts import *
from app.services import workflow as w
from app.services.reporting import exports

router=APIRouter(prefix="/api/v1")
router.post("/demo")(guest)
root="/projects/{project_id}"
def scoped(project_id: UUID, db=Depends(database,scope="function")):
    return db
DB=Annotated[object,Depends(scoped)]
P=Annotated[object,Depends(database,scope="function")]

def listing(table):
    def items(db: DB,offset:int=Query(0,ge=0),limit:int=Query(100,ge=1,le=1000),
              q:str=Query("",max_length=120),status:str="",sort:Literal["created_at","display_id","score"]="created_at",descending:bool=True):
        rows=[r for r in w.records(db,table) if (not status or r.get("status")==status)
            and (not q or q.casefold() in str(r).casefold())]
        return sorted(rows,key=lambda r:r.get(sort,0),reverse=descending)[offset:offset+limit]
    items.__name__="list_"+table
    return items

for path,table in {"requirements":"requirements","reviews":"threat_reviews","risks":"risks",
        "mitigations":"mitigations","architecture/revisions":"diagram_revisions",
        "reports":"report_exports","activity":"audit_logs"}.items():
    router.get(root+"/"+path,response_model=list[Record])(listing(table))

@router.get("/projects")
def projects(db:P)->list[ProjectRecord]:
    return [w.project(db,row) for row in db.rows("projects")]

@router.post("/projects",status_code=201)
def create(data:Project,db:P)->ProjectRecord:
    return w.save_project(db,data)

@router.get(root)
def project(db:DB)->ProjectRecord:
    return w.project(db,db.project)

@router.patch(root)
def edit(data:Project,db:DB)->ProjectRecord:
    return w.save_project(db,data)

@router.delete(root,status_code=204)
def delete(db:DB):
    db.remove("projects",id=db.pid)
    return Response(status_code=204)

@router.post(root+"/requirements",status_code=201)
def manual(data:Requirement,db:DB)->Record:
    return w.requirement(db,data=data)

@router.post(root+"/requirements/generate")
def generate(db:DB,data:Generate=Generate())->list[Record]:
    limit(db.actor)
    return w.generate(db,data.use_ai)

@router.patch(root+"/requirements/{key}")
def change(key:UUID,data:Requirement,db:DB)->Record:
    return w.requirement(db,key,data)

@router.post(root+"/requirements/{key}/approve")
def approve(key:UUID,db:DB)->Record:
    return w.requirement(db,key,status="Approved")

@router.post(root+"/requirements/{key}/reject")
def reject(key:UUID,db:DB)->Record:
    return w.requirement(db,key,status="Rejected")

@router.get(root+"/architecture")
def architecture(db:DB)->dict:
    return w.diagram(db)

@router.put(root+"/architecture")
def design(data:Diagram,db:DB)->dict:
    return w.design(db,data)

@router.post(root+"/reviews/generate")
def questions(db:DB)->list[Record]:
    limit(db.actor)
    return w.questions(db)

@router.get(root+"/reviews/{key}")
def review(key:UUID,db:DB)->Record:
    return db.one("threat_reviews",id=key)

@router.patch(root+"/reviews/{key}")
def decide(key:UUID,data:Decision,db:DB)->Record:
    return w.decide(db,key,data)

@router.get(root+"/risks/export")
def export(db:DB):
    limit(db.actor)
    return Response(exports.register(db),media_type="text/csv",headers={"Content-Disposition":"attachment; filename=risks.csv"})

@router.get(root+"/risks/{key}")
def risk(key:UUID,db:DB)->Record:
    db.one("risks",id=key)
    return next(r for r in w.records(db,"risks") if r["id"]==key)

@router.get(root+"/risks/{key}/history")
def history(key:UUID,db:DB)->list[Record]:
    db.one("risks",id=key)
    return db.rows("risk_history",risk_id=key)

@router.post(root+"/risks",status_code=201)
def assess(data:Risk,db:DB)->Record:
    return w.assess(db,data)

@router.patch(root+"/risks/{key}")
def reassess(key:UUID,data:Risk,db:DB)->Record:
    return w.assess(db,data,key)

@router.post(root+"/mitigations",status_code=201)
def assign(data:Task,db:DB)->Record:
    return w.tasks(db,data)

@router.patch(root+"/mitigations/{key}")
def update(key:UUID,data:Task,db:DB)->Record:
    return w.tasks(db,data,key)

@router.post(root+"/mitigations/{key}/evidence")
def attach(key:UUID,data:Evidence,db:DB)->Record:
    return w.transition(db,key,"evidence",data.note)

@router.post(root+"/mitigations/{key}/close")
def close(key:UUID,db:DB)->Record:
    return w.transition(db,key,"close")

@router.post(root+"/mitigations/{key}/reopen")
def reopen(key:UUID,db:DB)->Record:
    return w.transition(db,key,"reopen")

@router.get(root+"/dashboard")
@router.get(root+"/analytics")
def metrics(db:DB)->Summary:
    return w.summary(db)

@router.post(root+"/reports",status_code=201)
def report(db:DB,data:ReportInput=ReportInput())->Record:
    limit(db.actor)
    return exports.pdf(db,data.summary)

@router.post(root+"/reports/summary")
def summary_draft(db:DB)->dict[str,str]:
    from app.services.requirements.drafts import summarize
    limit(db.actor)
    draft=summarize(db)
    db.log("Drafted report summary · "+draft["source"],db.pid)
    return draft

@router.get(root+"/reports/{key}/download")
def download(key:UUID,db:DB):
    return Response(bytes(db.pdf(key)),media_type="application/pdf",headers={"Content-Disposition":"attachment; filename=sentinal.pdf"})
