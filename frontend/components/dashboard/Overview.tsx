import {BarChart,Bar,Cell,XAxis,YAxis,ResponsiveContainer} from "recharts"
import {Row} from "../../services/api"
import {ClipboardCheck,FileCheck2,ShieldQuestion,TriangleAlert} from "lucide-react"
export function Overview({p,s,events,go}:{p:Row,s:any,events:Row[],go:(i:number)=>void}){
 const data=Object.entries(s.severity).map(([name,count])=>({name,count:Number(count)}))
 return <><div className="stats">{([[FileCheck2,"Approved",s.approved+" / "+s.requirements,2],[ShieldQuestion,"Pending reviews",s.pending,4],[TriangleAlert,"Assessed risks",s.risks,5],[ClipboardCheck,"Mitigations closed",s.closed+" / "+s.tasks,6]] as const).map(([Icon,t,v,i])=><button key={t} onClick={()=>go(i)}><span className="row"><Icon size={17}/>{t}</span><b>{v}</b></button>)}</div>
 <div className="grid2"><article><h3>Risk distribution</h3><p>Likelihood × impact · all assessments</p>
 {s.risks?<ResponsiveContainer width="100%" height={225}><BarChart data={data}><XAxis dataKey="name" tick={{fontSize:11,fill:"var(--muted)"}}/><YAxis allowDecimals={false} width={28}/><Bar dataKey="count" radius={[4,4,0,0]} label={{position:"top",fill:"var(--text)"}}>{data.map((d,i)=><Cell key={d.name} fill={["#ef4444","#f97316","#eab308","#22c55e"][i]}/>)}</Bar></BarChart></ResponsiveContainer>:<button className="empty" onClick={()=>go(s.confirmed?5:4)}>No risks assessed yet. {s.confirmed?"Assess a concern":"Review architecture"} →</button>}</article>
 <article><h3>Project scope</h3><p>{p.description}</p><small>SENSITIVE ASSETS</small><p>{p.assets.join(" · ")||"None defined"}</p><small>SECURITY GOALS</small><p>{p.goals.join(" · ")||"None defined"}</p></article></div>
 <article><h3>Recent activity</h3>{events.slice(0,8).map(e=><div className="row item" key={e.id}>{e.action}<time className="ml-auto">{new Date(e.created_at).toLocaleString()}</time></div>)}</article></>
}
