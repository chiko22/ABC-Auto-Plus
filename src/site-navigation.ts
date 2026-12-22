import {readRouteHash,routeHashFromAnchor,navigateRoute,isWebRouteMode,subscribeRoute} from './route-mode'
import {useEffect,useRef} from 'react'

const homeSections=new Set(['journal','offers','quick','about','autocredit','reviews','dealer','contacts'])
const revisit='abc:revisit-section'
export const creditLink='#/?section=autocredit'
export const creditFor=(carId:string)=>creditLink+'&car='+encodeURIComponent(carId)
export const modelCreditHref=(carId:string,query='')=>'#/car/'+encodeURIComponent(carId)+'/credit'+(query?'?'+query:'')
export function creditCarId(hash=readRouteHash()){
 if(hash.startsWith('#/credit?'))return new URLSearchParams(hash.slice('#/credit?'.length)).get('car')
 if(!hash.startsWith('#/?'))return null
 const params=new URLSearchParams(hash.slice(3))
 return params.get('section')==='autocredit'?params.get('car'):null
}

export function homeTarget(hash=readRouteHash()){
 if(!hash.startsWith('#/?'))return null
 const id=new URLSearchParams(hash.slice(3)).get('section')
 return id&&homeSections.has(id)?document.getElementById(id):null
}
export function scrollAndFocus(el:HTMLElement){
 el.tabIndex=-1
 el.scrollIntoView({block:'start',behavior:'instant'})
 el.focus({preventScroll:true})
}
export function revisitHome(hash:string){
 const el=hash==='#/'?document.getElementById('main'):homeTarget(hash)
 if(!el)return false
 window.dispatchEvent(new Event(revisit))
 requestAnimationFrame(()=>{
  if(!el.isConnected)return
  if(hash==='#/'){window.scrollTo({top:0,behavior:'instant'});el.focus({preventScroll:true})}
  else scrollAndFocus(el)
 })
 return true
}
export function useRepeatHomeLinks(){
 useEffect(()=>{
  const click=(e:MouseEvent)=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!(e.target instanceof Element))return
   const a=e.target.closest<HTMLAnchorElement>('a[href]')
   if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return
   const href=routeHashFromAnchor(a)
   if(!href)return
   if(href===readRouteHash()&&revisitHome(href)){e.preventDefault();return}
   if(isWebRouteMode){e.preventDefault();navigateRoute(href)}
  }
  document.addEventListener('click',click)
  return()=>document.removeEventListener('click',click)
 },[])
}
export function useOnRouteChange(action:()=>void){
 const latest=useRef(action)
 latest.current=action
 useEffect(()=>{
  const handler=()=>latest.current()
  const unsubscribe=subscribeRoute(handler)
  window.addEventListener(revisit,handler)
  return()=>{
   unsubscribe()
   window.removeEventListener(revisit,handler)
  }
 },[])
}
