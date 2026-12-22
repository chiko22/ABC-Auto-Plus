import type {CompositionEvent,FormEvent} from 'react'

type ContactKind='name'|'phone'
const normalizeName=(value:string)=>[...value.normalize('NFC').replace(/[^\p{L}]/gu,'')].slice(0,60).join('')
const normalizePhone=(value:string)=>value.replace(/[^0-9]/g,'').slice(0,15)
export const isContactName=(value:string)=>[...value].length>=2&&normalizeName(value)===value
export const isContactPhone=(value:string)=>/^[0-9]{10,15}$/.test(value)

function filterInput(input:HTMLInputElement,kind:ContactKind){
 const filter=kind==='name'?normalizeName:normalizePhone
 const original=input.value
 const normalized=filter(original)
 if(original===normalized)return
 const start=input.selectionStart,end=input.selectionEnd,direction=input.selectionDirection??'none'
 input.value=normalized
 if(start!==null&&end!==null){
  input.setSelectionRange(filter(original.slice(0,start)).length,filter(original.slice(0,end)).length,direction)
 }
}
export function contactInputEvents(kind:ContactKind,refresh?:()=>void){
 return {
  onInput(event:FormEvent<HTMLInputElement>){
   if((event.nativeEvent as InputEvent).isComposing)return
   filterInput(event.currentTarget,kind)
   refresh?.()
  },
  onCompositionEnd(event:CompositionEvent<HTMLInputElement>){
   filterInput(event.currentTarget,kind)
   refresh?.()
  },
 }
}

