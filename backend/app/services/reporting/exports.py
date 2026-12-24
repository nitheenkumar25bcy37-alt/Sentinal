import csv, io
from html import escape
from datetime import datetime, timezone
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.colors import HexColor
from app.services.workflow import project, records, summary

def pdf(db, narrative=None):
    out=io.BytesIO()
    doc=SimpleDocTemplate(out,title="SENTINAL | Design assessment",topMargin=72)
    styles=getSampleStyleSheet()
    styles["Heading2"].textColor=HexColor("#047857")
    story=[]
    def line(value,style="BodyText"):
        story.append(Paragraph(escape(str(value)),styles[style]))
    p=project(db,db.project)
    line(p["name"],"Title")
    line("Design assessment • "+datetime.now(timezone.utc).strftime("%d %b %Y %H:%M UTC"))
    line(p["description"])
    if narrative:
        line("Executive summary","Heading2")
        line(narrative)
    line("Assets • "+", ".join(p["assets"]))
    line("Goals • "+", ".join(p["goals"]))
    s=summary(db)
    line(f'{s["approved"]} approved requirements | {s["pending"]} pending questions | {s["risks"]} assessments | {s["closed"]}/{s["tasks"]} mitigations closed',"Heading3")
    line("Questions are prompts for human review. Scores reflect likelihood × impact on a 1–5 scale. No technical testing was performed.")
    ids={}
    for table,heading,fields in [
        ("requirements","Requirements","status source category title rationale"),
        ("architecture_nodes","Components","kind name"),
        ("architecture_edges","Data flows","source label target"),
        ("threat_reviews","STRIDE reviews","node_id category question status notes"),
        ("risks","Risk register","review_id title likelihood impact score severity requirement_ids"),
        ("mitigations","Mitigations","risk_id title assignee due status"),
        ("mitigation_evidence","Evidence","mitigation_id note")]:
        line(heading,"Heading2")
        rows=records(db,table)
        if not rows:
            line("No records")
        for r in rows:
            ids[r["id"]]=r["display_id"]
            line(r["display_id"],"Heading3")
            for field in fields.split():
                v=r[field]
                value=", ".join(ids[x] for x in v) if isinstance(v,list) else ids.get(v,v)
                if value:
                    line(field.replace("_"," ").title()+" · "+str(value))
    def frame(c,d):
        c.setFillColor(HexColor("#111923"))
        c.rect(0,d.pagesize[1]-45,d.pagesize[0],45,fill=1,stroke=0)
        c.setFillColor(HexColor("#00E5A0"))
        c.drawString(55,d.pagesize[1]-29,"S E N T I N A L    /    SECURITY ENGINEERING")
        c.setFillColor(HexColor("#64748B"))
        c.drawString(55,32,f'Confidential     /     {p["display_id"]}     /     {d.page}')
    doc.build(story,onFirstPage=frame,onLaterPages=frame)
    row=db.save("report_exports",dict(document=out.getvalue()))
    db.log("Exported "+row["display_id"],row["id"])
    return row

def register(db):
    out=io.StringIO()
    writer=csv.writer(out,quoting=csv.QUOTE_ALL)
    writer.writerow(["Risk","Title","Likelihood","Impact","Score","Severity"])
    for r in records(db,"risks"):
        title=r["title"]
        writer.writerow([r["display_id"],"'"+title if title.lstrip().startswith(("=","+","-","@")) else title,r["likelihood"],r["impact"],r["score"],r["severity"]])
    db.log("Exported risk register",db.pid)
    return out.getvalue()
