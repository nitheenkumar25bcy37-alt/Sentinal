import {useEffect,useRef,useState} from "react"
import {useForm} from "react-hook-form"
import {z} from "zod"
import {zodResolver} from "@hookform/resolvers/zod"
import {X} from "lucide-react"
import {Button} from "./button"
export type Field=[name:string,label:string,type?:string,initial?:any,options?:[string,string][]]
export type Dialog={title:string,info?:string,fields:Field[],submit:(v:any)=>Promise<unknown>,action?:string}
export function Form({spec,close}:{spec:Dialog,close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [error,setError]=useState("")
 const shape:Record<string,z.ZodType>={}
 for(const [name,,type] of spec.fields){
 shape[name]=type==="multi"?z.array(z.string()):type==="email"?z.email():type==="password"?z.string().min(8).max(128):type==="scale"?z.coerce.number().int().min(1).max(5):type==="date"||type==="list"?z.string().max(3000):z.string().trim().min(1).max(type==="area"?3000:240)
 }
 const {register,handleSubmit,formState:{errors,isSubmitting,isDirty}}=useForm({resolver:zodResolver(z.object(shape)),defaultValues:Object.fromEntries(spec.fields.map(([key,,type,v])=>[key,v??(type==="multi"?[]:"")]))})
 useEffect(()=>{ref.current?.showModal();return ()=>ref.current?.close()},[])
 function cancel(){if(!isSubmitting&&(!isDirty||confirm("Discard unsaved changes?")))close()}
 useEffect(()=>{if(!isDirty)return;const warn=(e:BeforeUnloadEvent)=>e.preventDefault();window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[isDirty])
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();cancel()}}><form onSubmit={handleSubmit(async v=>{try{await spec.submit(v);close()}catch(e){setError((e as Error).message)}})}>
 <div className="row"><h3>{spec.title}</h3><Button type="button" className="ml-auto" aria-label="Cancel" onClick={cancel}><X/></Button></div>
 {spec.info&&<p>{spec.info}</p>}
 {spec.fields.map(([key,label,type,,opts])=><label key={key}>{label}
 {type==="area"||type==="list"?<textarea aria-label={label} rows={3} {...register(key)}/>:opts?<select aria-label={label} multiple={type==="multi"} {...register(key)}>{type!=="multi"&&<option value="">Choose…</option>}{opts.map(([id,t])=><option key={id} value={id}>{t}</option>)}</select>:<input aria-label={label} type={type==="scale"?"number":type||"text"} min={type==="scale"?1:undefined} max={type==="scale"?5:undefined} {...register(key)}/>}
 {errors[key]&&<span className="error" role="alert">{String(errors[key]?.message)}</span>}</label>)}
 {error&&<p className="error" role="alert">{error}</p>}
 <Button variant="default" disabled={isSubmitting}>{isSubmitting?"Working…":spec.action||"Save"}</Button></form></dialog>
}
