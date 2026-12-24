import {create} from "zustand"
type State={dirty:boolean,collapsed:boolean,light:boolean,set:(value:Partial<State>)=>void}
export const useUI=create<State>(set=>({dirty:false,collapsed:false,light:false,set}))
