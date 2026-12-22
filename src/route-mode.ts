import {webPathForHash,hashFromWebPath} from './web-paths'
// One internal route key for both builds; only web mode turns it into a URL.
export const isWebRouteMode=import.meta.env.MODE==='web'
const base=import.meta.env.BASE_URL
const event='abc:routechange'
const rootPath=base.endsWith('/')?base:base+'/'
function safeRoute(hash:string):boolean{
 const path=hash.split('?')[0]
 return path.startsWith('#/')&&!path.startsWith('#//')&&!path.includes('\\')&&!path.slice(2).includes('#')&&!path.slice(2).split('/').some(part=>/^(?:\.|%2e){1,2}$/i.test(part))
}
export function routeHref(href:string|undefined):string|undefined{
 return isWebRouteMode&&href?.startsWith('#/')?rootPath+webPathForHash(safeRoute(href)?href:'#/404').slice(1):href
}
export function readRouteHash():string{
 if(!isWebRouteMode)return window.location.hash
 const {pathname,search,hash}=window.location
 if(hash.startsWith('#/'))return safeRoute(hash)?hash:'#/404'
 if(pathname===rootPath.slice(0,-1)||pathname===rootPath||pathname===rootPath+'index.html')return '#/'+search
 if(!pathname.startsWith(rootPath))return '#/404'
 return hashFromWebPath('/'+pathname.slice(rootPath.length),search)
}
export function initializeRoute(){
 if(!isWebRouteMode)return
 const {pathname,search,hash}=window.location
 if(!pathname.startsWith(rootPath)&&pathname!==rootPath.slice(0,-1))return
 const target=routeHref(readRouteHash())!
 if(hash.startsWith('#/')||target!==pathname+search)window.history.replaceState(window.history.state,'',target+(hash&&!hash.startsWith('#/')?hash:''))
}
export function navigateRoute(hash:string){
 if(!hash.startsWith('#/'))return
 if(!isWebRouteMode){window.location.hash=hash;return}
 if(readRouteHash()===hash)return
 window.history.pushState(null,'',routeHref(hash)!)
 window.dispatchEvent(new Event(event))
}
export function routeHashFromAnchor(anchor:HTMLAnchorElement):string|undefined{
 const raw=anchor.getAttribute('href')||''
 if(!isWebRouteMode)return raw.startsWith('#/')?raw:undefined
 if(raw.startsWith('#/'))return safeRoute(raw)?raw:'#/404'
 if(!raw.startsWith(rootPath)||raw.startsWith('//'))return
 const url=new URL(raw,window.location.href)
 if(url.origin!==window.location.origin||url.hash||!url.pathname.startsWith(rootPath))return
 return hashFromWebPath('/'+url.pathname.slice(rootPath.length),url.search)
}
export function subscribeRoute(notify:()=>void){
 if(!isWebRouteMode){
  window.addEventListener('hashchange',notify)
  return ()=>window.removeEventListener('hashchange',notify)
 }
 const change=()=>{initializeRoute();notify()}
 const legacy=()=>{if(window.location.hash.startsWith('#/'))change()}
 window.addEventListener(event,notify)
 window.addEventListener('popstate',change)
 window.addEventListener('hashchange',legacy)
 return ()=>{window.removeEventListener(event,notify);window.removeEventListener('popstate',change);window.removeEventListener('hashchange',legacy)}
}
