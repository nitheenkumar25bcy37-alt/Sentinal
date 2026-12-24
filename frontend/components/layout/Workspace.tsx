import {useEffect,useState} from "react"
import {useQuery,useQueryClient} from "@tanstack/react-query"
import {motion} from "motion/react"
import {Activity,Boxes,ClipboardCheck,Download,FileCheck2,FileText,Folder,LayoutDashboard,LogOut,Menu,Moon,Network,Plus,Search,Settings,ShieldCheck,Sun,TriangleAlert,UserRound} from "lucide-react"
import {api,list,Row} from "../../services/api"
import {useUI} from "../../stores/ui"
import {Form,Dialog} from "../ui/Form"
import {Button} from "../ui/button"
import {Brand} from "./Landing"
import {Overview} from "../dashboard/Overview"
import {Editor} from "../architecture/Editor"
import {forms} from "./forms"

const nav=[["Overview",LayoutDashboard],["Projects",Folder],["Security Requirements",FileCheck2],["Architecture Editor",Network],["Threat Modelling",ShieldCheck],["Risk Register",TriangleAlert],["Mitigations",ClipboardCheck],["Reports",FileText],["Settings",Settings]] as const
const hints=["Security posture and recent decisions.","Manage your software projects.","Draft, refine and approve controls.","Model components and their data flows.","STRIDE questions require human review. They are not verified findings.","Prioritize confirmed concerns by likelihood × impact.","Assign actions and verify completion.","Create a dated PDF snapshot of the project.","Account and display preferences."]
export default function Workspace({token,name,logout}:{token:string,name:string,logout:()=>void}){
 const client=useQueryClient()
 const {dirty,collapsed,light,set}=useUI()
 const [tab,setTab]=useState(0),[id,setId]=useState(""),[search,setSearch]=useState(""),[modal,open]=useState<Dialog>(),[toast,notify]=useState(""),[mobile,show]=useState(false),[busy,working]=useState(false)
 const projects=useQuery({queryKey:["projects"],queryFn:()=>api<Row[]>(token,"/projects")})
 const all=projects.data||[],p=all.find(x=>x.id===id)||all[0]
 const root="/projects/"+p?.id
 const page=!p&&tab!==8?1:tab
 const query=useQuery({queryKey:["workspace",p?.id],enabled:!!p,queryFn:async()=>{
 const [requirements,reviews,risks,tasks,reports,events,revisions,model,stats]=await Promise.all([
 list(token,root+"/requirements"),list(token,root+"/reviews"),list(token,root+"/risks"),list(token,root+"/mitigations"),list(token,root+"/reports"),list(token,root+"/activity"),list(token,root+"/architecture/revisions"),api(token,root+"/architecture"),api(token,root+"/dashboard")])
 return {requirements,reviews,risks,tasks,reports,events,revisions,model,stats}
 }})
 const {requirements=[],reviews=[],risks=[],tasks=[],reports=[],events=[],revisions=[],model,stats}=query.data||{}
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>notify(""),4800);return()=>clearTimeout(t)},[toast])
 useEffect(()=>{if(!dirty)return;const warn=(e:BeforeUnloadEvent)=>e.preventDefault();window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[dirty])
 function leave(){if(dirty&&!confirm("Discard unsaved diagram changes?"))return false;set({dirty:false});return true}
 function go(i:number,next?:string){
 if(i===page&&next===undefined){show(false);return}
 if(!leave())return
 if(next!==undefined)setId(next)
 setTab(i);setSearch("");show(false)
 }
 async function run(path:string,body?:any,method="POST",file?:string){
 working(true)
 try{
 const result=await api<any>(token,path.startsWith("/projects")?path:root+path,method,body,file)
 if(!file&&method!=="GET")await client.invalidateQueries()
 if(method!=="GET")notify(Array.isArray(result)?result.length+" new records"+(result[0]?.source?" · "+result[0].source:""):"Changes saved")
 return result
 }catch(e){notify((e as Error).message);throw e}finally{working(false)}
 }
 const f=forms(open,run,reviews,risks,requirements,key=>go(0,key))
 function action(label:string,path:string,method="POST",file?:string,confirmText?:string){
 return <Button aria-label={label} disabled={busy} onClick={()=>{if(!confirmText||confirm(confirmText))run(path,undefined,method,file).catch(()=>{})}}>{file&&<Download aria-hidden/>}{label}</Button>
 }
 const canAssess=reviews.some(r=>r.status==="Confirmed"&&!risks.some(k=>k.review_id===r.id))
 const rows=[[],all,requirements,[],reviews,[...risks].sort((a,b)=>b.score-a.score),tasks,reports,[]][page].filter(r=>!search||JSON.stringify(r).toLowerCase().includes(search.toLowerCase()))
 const error=projects.error||query.error
 const toggle=()=>set({light:!light})
 function exit(){if(leave()){set({collapsed:false,light:false});logout()}}
 return <div className={"shell "+(light?"light ":"")+(collapsed?"compact ":"")+(mobile?"mobile":"")}>
 <aside><Brand/>{nav.map(([t,I],i)=><button key={t} title={t} aria-label={t} disabled={!p&&![1,8].includes(i)} className={i===page?"active":""} onClick={()=>go(i)}><I/><span>{t}</span></button>)}<div className="mt-auto mono">ICS226 · SENTINAL</div></aside>
 {mobile&&<button className="shade" aria-label="Close navigation" onClick={()=>show(false)}/>}
 <main><header className="row"><Button title="Navigation" aria-label="Navigation" onClick={()=>window.innerWidth<=850?show(!mobile):set({collapsed:!collapsed})}><Menu/></Button>
 <select aria-label="Current project" value={p?.id||""} onChange={e=>go(0,e.target.value)}>{!p&&<option>No project</option>}{all.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><span className="crumb"> / &nbsp; {nav[page][0]}</span>
 <div className="ml-auto"/><Button title="Switch theme" aria-label="Switch theme" onClick={toggle}>{light?<Moon/>:<Sun/>}</Button>
 <details className="user"><summary aria-label="User profile"><UserRound size={18}/></summary><article><p>{name}</p><Button onClick={exit}><LogOut/>Sign out</Button></article></details></header>
 <motion.section className="content" key={page+root} initial={{opacity:0.5,y:4}} animate={{opacity:1,y:0}}>
 <small>{page===1?"WORKSPACE":p?.display_id||"ACCOUNT"}</small><h2>{page===0?p.name:nav[page][0]}</h2><p>{hints[page]}</p>
 <div className="row toolbar flex-wrap">
 {[1,2,4,5,6,7].includes(page)&&<label className="search row"><Search size={16}/><input placeholder="Search this view" aria-label="Search this view" value={search} onChange={e=>setSearch(e.target.value)}/></label>}
 {page===1&&<Button variant="default" onClick={()=>f.project()}><Plus/>New project</Button>}
 {page===2&&<><Button onClick={()=>f.requirement()}>New requirement</Button>{action("Use templates","/requirements/generate")}<Button variant="default" onClick={()=>open({title:"Draft with AI",fields:[],info:"Share only the project description and goals with the configured provider. Remove confidential data first. Templates are used if AI is unavailable.",action:"Generate drafts",submit:()=>run("/requirements/generate",{use_ai:true})})}>Draft with AI</Button></>}
 {page===4&&(model?.nodes.length?action("Generate questions","/reviews/generate"):<Button onClick={()=>go(3)}>Model components first →</Button>)}
 {page===5&&<><Button variant="default" onClick={()=>canAssess?f.risk():go(4)}>{canAssess?"Assess risk":"Review concerns →"}</Button>{action("CSV","/risks/export","GET","risks.csv")}</>}
 {page===6&&<Button variant="default" onClick={()=>risks.length?f.task():go(5)}>{risks.length?"Assign mitigation":"Assess a risk first →"}</Button>}
 {page===7&&<>{action("Create assessment PDF","/reports")}
 <Button disabled={busy} onClick={async()=>{
 if(!confirm("Share up to 20 approved requirement titles with the configured AI provider? Review and edit the summary before export."))return
 const draft=await run("/reports/summary").catch(()=>null)
 if(draft)open({title:draft.source+" · Review summary",info:"Check accuracy before including this text in the PDF.",fields:[["summary","Executive summary","area",draft.summary]],submit:v=>run("/reports",v),action:"Include in PDF"})
 }}>Draft summary with AI</Button></>}
 </div>
 {error?<article role="alert">{error.message} <Button onClick={()=>client.invalidateQueries()}>Retry</Button></article>:projects.isLoading||query.isLoading?<div className="skeleton" aria-label="Loading"/>:<>
 {page===0&&stats&&<Overview p={p} s={stats} events={events} go={go}/>}
 {page===3&&model&&<Editor key={model.version} model={model} history={revisions} open={open} save={body=>run("/architecture",body,"PUT")}/>}
 {page===8&&<article><h3>{name}</h3><p>Sessions use in-memory authentication. Reloading ends this workspace session.</p><div className="row"><Button onClick={toggle}>Use {light?"dark":"light"} theme</Button><Button onClick={exit}>Sign out</Button></div></article>}
 {![0,3,8].includes(page)&&!rows.length&&<div className="empty">{search?"No matching records.":page===1?"Create a project to begin.":"No records yet. Use the controls above to get started."}</div>}
 {rows.map(r=><article key={r.id} className="record"><div className="row flex-wrap"><code>{r.display_id}</code>{[r.status,r.source,r.category,r.severity].filter(Boolean).map((s,i)=><span className="tag" data-level={s} key={i}>{s}</span>)}<time className="ml-auto">{new Date(r.created_at).toLocaleDateString()}</time></div>
 <h3>{r.name||r.title||r.question||"Security assessment"}</h3><p>{r.description||r.rationale||r.notes}</p>
 {page===4&&<p>Component · {model?.nodes.find((n:Row)=>n.id===r.node_id)?.display_id}</p>}
 {page===5&&<p>{r.likelihood} × {r.impact} = <b>{r.score}</b> · {reviews.find(q=>q.id===r.review_id)?.display_id} · {requirements.filter(x=>r.requirement_ids.includes(x.id)).map(x=>x.display_id).join(", ")||"No linked requirements"}</p>}
 {page===6&&<><p>{risks.find(x=>x.id===r.risk_id)?.display_id} · {r.assignee} · {r.due||"No due date"}</p>{r.evidence.map((e:Row)=><p key={e.id}>Evidence · {e.note}</p>)}</>}
 <div className="row flex-wrap">
 {page===1&&<><Button onClick={()=>go(0,r.id)}>Open</Button><Button onClick={()=>f.project(r)}>Edit</Button>{action("Delete","/projects/"+r.id,"DELETE",undefined,"Permanently delete "+r.name+" and all related records?")}</>}
 {page===2&&<><Button onClick={()=>f.requirement(r)}>Edit</Button>{r.status!=="Approved"&&action("Approve","/requirements/"+r.id+"/approve")}{r.status!=="Rejected"&&action("Reject","/requirements/"+r.id+"/reject")}</>}
 {page===4&&<><Button onClick={()=>f.review(r)}>Review</Button>{r.status==="Confirmed"&&!risks.some(x=>x.review_id===r.id)&&<Button onClick={()=>f.risk(undefined,r)}>Assess risk</Button>}</>}
 {page===5&&<><Button onClick={()=>f.risk(r)}>Reassess</Button><Button onClick={()=>f.task(undefined,r)}>Assign mitigation</Button><Button onClick={async()=>{const h=await run("/risks/"+r.id+"/history",undefined,"GET").catch(()=>null);if(h)open({title:"Assessment history",fields:[],info:h.map((x:Row)=>new Date(x.created_at).toLocaleString()+" · "+x.snapshot.score+" "+x.snapshot.severity).join(" / "),action:"Done",submit:async()=>{}})}}>History</Button></>}
 {page===6&&(r.status==="Closed"?action("Reopen","/mitigations/"+r.id+"/reopen"):<><Button onClick={()=>f.task(r)}>Edit</Button><Button onClick={()=>f.evidence(r)}>Add evidence</Button>{!!r.evidence.length&&action("Close","/mitigations/"+r.id+"/close","POST",undefined,"Confirm the evidence and close this mitigation?")}</>)}
 {page===7&&action("Download PDF","/reports/"+r.id+"/download","GET",r.display_id+".pdf")}
 </div></article>)}</>}</motion.section></main>
 {modal&&<Form spec={modal} close={()=>open(undefined)}/>}{toast&&<div role="status" className="toast">{toast}</div>}</div>
}
