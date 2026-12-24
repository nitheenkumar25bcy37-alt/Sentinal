import {ArrowRight,Boxes,ClipboardCheck,Database,FileCheck2,FileText,GitFork,Globe,KeyRound,Layers,LockKeyhole,Network,Play,Server,ShieldCheck,TriangleAlert} from "lucide-react"
import {Button} from "../ui/button"
export function Brand(){return <strong className="brand"><svg width="32" height="36" viewBox="0 0 34 38" fill="none" aria-hidden><path d="M17 2 31 7v11c0 8-8 14-14 18C11 32 3 26 3 18V7Z" stroke="currentColor" strokeWidth="2.6"/><path d="m24 12-7-3-8 4v4l15 5-7 6-6-4" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"/></svg>SENTINAL</strong>}
const modules=[
 [FileCheck2,"Security requirements","Draft controls, edit the rationale and record approval."],
 [Network,"Architecture editor","Map components and label the data moving between them."],
 [ShieldCheck,"Threat modelling","Work through six STRIDE questions for each component."],
 [TriangleAlert,"Risk register","Prioritize confirmed concerns by likelihood and impact."],
 [ClipboardCheck,"Mitigations","Assign owners, track due dates and record evidence."],
 [FileText,"Assessment reports","Export the design decisions and their supporting records."]] as const
export function Blueprint(){return <div className="blueprint">
 <div className="row strip"><GitFork size={16}/> Atlas Store <span className="ml-auto mono">DESIGN MODEL</span></div>
 <div className="plot"><div className="boundary"><span>Service boundary</span></div>
 <svg className="paths" viewBox="0 0 500 340" preserveAspectRatio="none"><path d="M92 170H400M250 170V65H398M250 170V275H398" fill="none" stroke="var(--accent)" strokeDasharray="5 5" strokeWidth="1.5"/>{[[164,170],[322,65],[322,275],[322,170]].map(([x,y])=><path key={x+"-"+y} d={"M"+x+" "+(y-4)+"l6 4-6 4z"} fill="var(--accent)"/>)}</svg>
 {([[Globe,"Web client",17,50],[Server,"API gateway",50,50],[KeyRound,"Identity",81,19],[Database,"Orders DB",81,50],[Boxes,"Job queue",81,81]] as const).map(([I,t,x,y])=><div key={t} className="blockNode" style={{left:x+"%",top:y+"%"}}><I size={23}/>{t}</div>)}</div>
 <div className="strip row"><Layers size={15}/> 5 components <span>·</span> 4 data flows <span className="ml-auto">Illustration</span></div></div>}
export default function Landing({open,demo,busy}:{open:(mode:string)=>void,demo:()=>void,busy:boolean}){
 return <div className="landing"><nav className="row wrap"><Brand/><div className="links row"><a href="#features">Features</a><a href="#workflow">How it works</a><a href="#about">About</a></div><Button variant="ghost" onClick={()=>open("Sign in")}>Sign In</Button><Button variant="default" onClick={()=>open("Get started")}>Get Started <ArrowRight/></Button></nav>
 <main className="wrap"><section className="hero"><div><div className="eyebrow"><LockKeyhole size={15}/> SECURE SOFTWARE ENGINEERING</div><h1>Security Starts<br/><em>Before Code.</em></h1><p>Design secure software, review architectural risks and track mitigations throughout your development lifecycle.</p><div className="row flex-wrap"><Button variant="default" onClick={()=>open("Get started")}>Create Your First Project <ArrowRight/></Button><Button disabled={busy} onClick={demo}><Play/> {busy?"Opening…":"Explore Demo"}</Button></div></div><Blueprint/></section>
 <section id="features"><small>01 / FEATURES</small><h2>One workspace for secure design</h2><div className="cards">{modules.map(([I,title,info])=><article key={title}><I/><h3>{title}</h3><p>{info}</p></article>)}</div></section>
 <section id="workflow"><small>02 / HOW IT WORKS</small><h2>From scope to sign-off</h2><div className="steps">{["Create","Define","Design","Review","Mitigate","Report"].map((t,i)=><span key={t}>0{i+1} &nbsp; {t}</span>)}</div></section>
 <footer id="about" className="row flex-wrap"><Brand/><p>ICS226 · Secure Software Engineering · Academic project</p><a className="ml-auto" href="#features">Features ↑</a></footer></main></div>
}
