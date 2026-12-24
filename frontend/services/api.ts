import {createClient} from "@supabase/supabase-js"
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
export const auth=url&&key?createClient(url,key,{auth:{persistSession:false,detectSessionInUrl:false}}).auth:null
const base=(process.env.NEXT_PUBLIC_API_URL||"http://localhost:8000")+"/api/v1"
export type Row={id:string,display_id:string,created_at:string,[field:string]:any}
export async function api<T=Row>(token:string,path:string,method="GET",body?:unknown,file?:string):Promise<T>{
 const r=await fetch(base+path,{method,headers:{...(token?{Authorization:"Bearer "+token}:{}),...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined,cache:"no-store"})
 if(!r.ok)throw Error((await r.json().catch(()=>null))?.detail||"Unable to complete request")
 if(file){const a=document.createElement("a");a.href=URL.createObjectURL(await r.blob());a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return undefined as T}
 return r.status===204?undefined as T:r.json()
}
export async function list(token:string,path:string){
 const rows:Row[]=[]
 for(let offset=0;;offset+=500){
 const page=await api<Row[]>(token,path+"?limit=500&offset="+offset)
 rows.push(...page)
 if(page.length<500)return rows
 }
}
