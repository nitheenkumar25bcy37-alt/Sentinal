"use client"
import {useEffect,useState} from "react"
import {QueryClient,QueryClientProvider} from "@tanstack/react-query"
import Landing from "../components/layout/Landing"
import {Dialog,Form} from "../components/ui/Form"
import {api,auth} from "../services/api"
import Workspace from "../components/layout/Workspace"

export default function Page(){
 const [client]=useState(()=>new QueryClient({defaultOptions:{queries:{retry:1,refetchOnWindowFocus:false}}}))
 const [session,setSession]=useState({token:"",name:""})
 const [modal,setModal]=useState<Dialog>()
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("")
 useEffect(()=>{const s=auth?.onAuthStateChange((_,v)=>{if(v)setSession({token:v.access_token,name:v.user.email||"Member"})})
 return()=>s?.data.subscription.unsubscribe()},[])
 function open(mode:string){
 setMessage("")
 setModal({title:mode,action:mode,info:"Use your email and a password of at least 8 characters. Sessions stay in this tab until reload.",fields:[["email","Email","email"],["password","Password","password"]],submit:async v=>{
 if(!auth)throw Error("Supabase is not configured. Use Explore Demo or configure authentication.")
 const {data,error}=mode==="Sign in"?await auth.signInWithPassword(v):await auth.signUp(v)
 if(error)throw error
 if(!data.session)setMessage("Check your email to confirm your account, then sign in.")
 }})
 }
 async function demo(){
 setBusy(true);setMessage("")
 try{
 const {token}=await api<{token:string}>("","/demo","POST")
 const p=await api(token,"/projects","POST",{name:"Atlas Store",description:"Fictional online storefront for reviewing order processing.",assets:["Order details","Customer profiles"],goals:["Privacy","Availability"]})
 const root="/projects/"+p.id
 const nodes=["Web client","API gateway","Identity","Orders DB","Job queue"].map((name,i)=>({id:crypto.randomUUID(),name,kind:["Client","Service","External","Database","Queue"][i],x:[0,240,490,490,490][i],y:[140,140,0,140,280][i]}))
 const edges=[0,2,3,4].map((n,i)=>({id:crypto.randomUUID(),source:nodes[n?1:0].id,target:nodes[n||1].id,label:["HTTPS","Identity","Orders","Events"][i]}))
 await api(token,root+"/architecture","PUT",{version:0,nodes,edges})
 await api(token,root+"/requirements/generate","POST")
 await api(token,root+"/reviews/generate","POST")
 setSession({name:"Demo · 2 hours",token})
 }catch(e){setMessage("Demo unavailable. Check that the API is running with ALLOW_DEMO=true. "+(e as Error).message)}finally{setBusy(false)}
 }
 return <QueryClientProvider client={client}>{session.token?<Workspace {...session} logout={async()=>{if(auth&&!session.name.startsWith("Demo"))await auth.signOut({scope:"local"});client.clear();setSession({token:"",name:""})}}/>:<Landing open={open} demo={demo} busy={busy}/>}
 {modal&&<Form spec={modal} close={()=>setModal(undefined)}/>}
 {message&&<button role="status" className="toast" onClick={()=>setMessage("")}>{message} ×</button>}</QueryClientProvider>
}
