import {Slot} from "@radix-ui/react-slot"
import {cva} from "class-variance-authority"
import type {ComponentProps} from "react"
const styles=cva("btn",{variants:{variant:{default:"primary",outline:"outlineBtn",ghost:"ghost"}}})
export function Button({asChild,variant="outline",className="",...props}:ComponentProps<"button">&{asChild?:boolean,variant?:"default"|"outline"|"ghost"}){
 const Comp=asChild?Slot:"button"
 return <Comp className={styles({variant,className})} {...props}/>
}
