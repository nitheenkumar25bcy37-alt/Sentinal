import {ReactFlow,Controls,Background,useNodesState,useEdgesState,MarkerType,Node,Edge,Connection} from "@xyflow/react"
import {useUI} from "../../stores/ui"
import {Button} from "../ui/button"
import type {Dialog} from "../ui/Form"
import {Row} from "../../services/api"
import {Plus,Save} from "lucide-react"

export function Editor({model,history,open,save}:{model:any,history:Row[],open:(spec:Dialog)=>void,save:(body:any)=>Promise<void>}){
 const {dirty,set,light}=useUI()
 const [nodes,setNodes,onNodesChange]=useNodesState<Node>(model.nodes.map((n:any)=>({id:n.id,position:{x:n.x,y:n.y},data:{...n,label:n.kind+" · "+n.name}})))
 const [edges,setEdges,onEdgesChange]=useEdgesState<Edge>(model.edges.map((e:any)=>({...e,markerEnd:{type:MarkerType.ArrowClosed}})))
 function mark(){set({dirty:true})}
 function node(n?:Node){
 open({title:n?"Edit component":"Add component",fields:[["name","Name","text",n?.data.name],["kind","Type","select",n?.data.kind||"Service",["Client","Service","Database","External","Queue"].map(t=>[t,t])]],submit:async data=>{
 const next={id:n?.id||crypto.randomUUID(),position:n?.position||{x:(nodes.length%3)*220,y:Math.floor(nodes.length/3)*120},data:{...data,label:data.kind+" · "+data.name}}
 setNodes(ns=>n?ns.map(x=>x.id===n.id?next:x):[...ns,next]);mark()
 }})
 }
 function flow(c?:Connection|Edge){
 const choices:[string,string][]=nodes.map(n=>[n.id,String(n.data.name)])
 open({title:"Data flow",fields:[["source","From","select",c?.source,choices],["target","To","select",c?.target,choices],["label","Data or protocol","text",c&&"label" in c?c.label:""]],submit:async v=>{
 const id=c&&"id" in c?c.id:crypto.randomUUID()
 setEdges(es=>[...es.filter(e=>e.id!==id),{id,...v,markerEnd:{type:MarkerType.ArrowClosed}}]);mark()
 }})
 }
 async function submit(){
 await save({version:model.version,nodes:nodes.map(({id,data,position})=>({id,name:data.name,kind:data.kind,...position})),edges:edges.map(({id,label,source,target})=>({id,label,source,target}))})
 set({dirty:false})
 }
 return <><div className="row flex-wrap"><Button onClick={()=>node()}><Plus/>Component</Button><Button disabled={!nodes.length} onClick={()=>flow()}>Add flow</Button><Button disabled={!dirty} variant="default" onClick={()=>submit().catch(()=>{})}><Save/>Save model</Button><span>v{model.version} {dirty?"· Unsaved":""}</span></div>
 <div className="canvas"><ReactFlow fitView colorMode={light?"light":"dark"} nodes={nodes} edges={edges} onNodesChange={changes=>{if(changes.some(c=>c.type==="position"||c.type==="remove"))mark();onNodesChange(changes)}} onEdgesChange={cs=>{if(cs.some(c=>c.type==="remove"))mark();onEdgesChange(cs)}} onConnect={flow} onNodeDoubleClick={(_,n)=>node(n)} onEdgeDoubleClick={(_,e)=>flow(e)}><Controls/><Background/></ReactFlow></div>
 <p>Drag to position, connect handles to add flows, or use the controls below. Reviewed components keep their identity.</p>
 <details><summary>Components and flows ({nodes.length+edges.length})</summary>
 {nodes.map(n=><div className="row item" key={n.id}>{String(n.data.label)}<Button onClick={()=>node(n)}>Edit</Button><Button onClick={()=>{setNodes(ns=>ns.filter(x=>x.id!==n.id));setEdges(es=>es.filter(e=>e.source!==n.id&&e.target!==n.id));mark()}}>Remove</Button></div>)}
 {edges.map(e=><div className="row item" key={e.id}>{e.label}<Button onClick={()=>flow(e)}>Edit</Button><Button onClick={()=>{setEdges(es=>es.filter(x=>x.id!==e.id));mark()}}>Remove</Button></div>)}</details>
 <details><summary>Revision history ({history.length})</summary>{history.map(r=><p key={r.id}>v{r.version} · {new Date(r.created_at).toLocaleString()} · {r.snapshot.nodes.length} components · {r.snapshot.edges.length} flows</p>)}</details></>
}
