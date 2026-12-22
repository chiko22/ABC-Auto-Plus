import {useEffect} from 'react'
import type {RefObject} from 'react'

// Animate the first entrance only; content has no hidden-at-rest state.
const reveal=[
 '.quick-form','.quick-brands','.front-stock>h2','.showcase-card',
 '.front-collections-head','.front-collection','.match-glove','.match-copy',
 '.fig-special-head','.fig-special-card','.fig-credit-inner>h2','.fig-credit-preview',
 '.lower-heading','.partner-tile','.trust-mini','.trust-wide','.review-card',
 '.lower-company>h2','.company-poster','.lower-blog-card','.dealer-intro>div[role=tablist]',
].join(',')

export function useHomeMotion(ref:RefObject<HTMLDivElement|null>){
 useEffect(()=>{
  const root=ref.current
  if(!root||!('IntersectionObserver' in window)||typeof Element.prototype.animate!=='function')return
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  const seen=new WeakSet<Element>()
  const playing=new Map<Element,Animation>()
  let observer:IntersectionObserver|undefined

  const reconcile=()=>{
   observer?.disconnect()
   observer=undefined
   if(preference.matches){
    for(const a of playing.values())a.cancel()
    playing.clear()
    return
   }
   observer=new IntersectionObserver(entries=>{
    if(preference.matches)return
    let sequence=0
    for(const entry of entries){
     if(!entry.isIntersecting||seen.has(entry.target))continue
     const el=entry.target
     seen.add(el)
     observer?.unobserve(el)
     const focus=document.activeElement
     // An anchor jump or a keyboard user reaching a control should settle the section immediately.
     if(!el.isConnected||(focus&&(el.contains(focus)||focus.matches('section[tabindex="-1"]')&&focus.contains(el))))continue
     const a=el.animate([
      {opacity:.74,transform:'translateY(10px)'},
      {opacity:1,transform:'none'},
     ],{duration:320+Math.min(sequence++,3)*26,easing:'cubic-bezier(.2,.65,.25,1)'})
     playing.set(el,a)
     const remove=()=>{if(playing.get(el)===a)playing.delete(el)}
     a.onfinish=remove
     a.oncancel=remove
    }
   },{threshold:.16,rootMargin:'0px 0px -4% 0px'})
   root.querySelectorAll(reveal).forEach(el=>{if(!seen.has(el))observer?.observe(el)})
  }
  const focusIn=(e:FocusEvent)=>{
   if(!(e.target instanceof Element))return
   for(const [el,a] of playing)if(el.contains(e.target))a.cancel()
  }
  const stock=root.querySelector('.front-stock-grid')
  const followStock=stock&&('MutationObserver' in window)?new MutationObserver(changes=>{
   for(const change of changes)for(const node of change.addedNodes)
    if(node instanceof Element&&node.matches('.showcase-card')&&!seen.has(node))observer?.observe(node)
  }):undefined
  if(stock)followStock?.observe(stock,{childList:true})
  preference.addEventListener('change',reconcile)
  root.addEventListener('focusin',focusIn)
  reconcile()
  return()=>{
   preference.removeEventListener('change',reconcile)
   root.removeEventListener('focusin',focusIn)
   observer?.disconnect()
   followStock?.disconnect()
   for(const a of playing.values())a.cancel()
   playing.clear()
  }
 },[ref])
}
