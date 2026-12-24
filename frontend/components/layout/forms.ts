import {Row} from "../../services/api"
import {Dialog,Field} from "../ui/Form"

export function forms(open:(d:Dialog)=>void,run:(path:string,body?:any,method?:string)=>Promise<any>,reviews:Row[],risks:Row[],reqs:Row[],select:(id:string)=>void){
 function edit(title:string,path:string,fields:Field[],r?:Row,info?:string,convert=(v:any)=>v){
 open({title,fields,info,submit:async v=>{
 const result=await run(path+(r?"/"+r.id:""),convert(v),r?"PATCH":"POST")
 if(path==="/projects")select(result.id)
 }})
 }
 const options=(rows:Row[]):[string,string][]=>rows.map(r=>[r.id,r.display_id+" · "+(r.title||r.question)])
 const split=(v:string)=>v.split(",").map(s=>s.trim()).filter(Boolean)
 return {
 project:(r?:Row)=>edit(r?"Edit project":"Create project","/projects",[["name","Project name","text",r?.name],["description","Description","area",r?.description],["assets","Sensitive assets · comma separated","list",r?.assets.join(", ")],["goals","Security goals · comma separated","list",r?.goals.join(", ")]],r,undefined,v=>({...v,assets:split(v.assets),goals:split(v.goals)})),
 requirement:(r?:Row)=>edit(r?"Edit requirement":"New requirement","/requirements",[["title","Requirement","text",r?.title],["category","Category","text",r?.category],["rationale","Rationale","area",r?.rationale]],r,"Saving creates a draft for human review."),
 review:(r:Row)=>edit("Record review","/reviews",[["status","Decision","select",r.status,[["Confirmed","Confirm design concern"],["Dismissed","Dismiss"],["Pending","Keep pending"]]],["notes","Decision rationale","area",r.notes]],r,r.question),
 risk:(r?:Row,review?:Row)=>edit("Assess risk","/risks",[["review_id","Confirmed review","select",r?.review_id||review?.id,options(reviews.filter(q=>q.status==="Confirmed"&&(r?q.id===r.review_id:!risks.some(k=>k.review_id===q.id))))],["title","Risk statement","text",r?.title],["likelihood","Likelihood · 1 rare to 5 almost certain","scale",r?.likelihood],["impact","Impact · 1 minor to 5 severe","scale",r?.impact],["requirement_ids","Approved requirements · optional, Ctrl to select several","multi",r?.requirement_ids||[],options(reqs.filter(x=>x.status==="Approved"))]],r,"Score = likelihood × impact. Low 1–5 · Medium 6–11 · High 12–19 · Critical 20–25."),
 task:(r?:Row,risk?:Row)=>edit("Mitigation","/mitigations",[["risk_id","Risk","select",r?.risk_id||risk?.id,options(r?risks.filter(x=>x.id===r.risk_id):risks)],["title","Action","text",r?.title],["assignee","Responsible person","text",r?.assignee],["due","Due date","date",r?.due||""],["status","Status","select",r?.status||"Open",[["Open","Open"],["In progress","In progress"]]]],r,undefined,v=>({...v,due:v.due||null})),
 evidence:(r:Row)=>edit("Add evidence","/mitigations/"+r.id+"/evidence",[["note","Verification notes or reference","area"]],undefined,"Do not include credentials or private keys.")
 }
}
