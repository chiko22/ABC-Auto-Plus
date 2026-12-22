import {useEffect} from 'react'
import type {AppRoute} from './app-route'
import {resolveRoute} from './app-route'
import {seoForRoute} from './seo-metadata'
import {isWebRouteMode} from './route-mode'
import {hashFromWebPath,webPathForHash} from './web-paths'

type Node={ '@type':string;'@id'?:string;[key:string]:unknown }
type Config={base:string;siteBase:string}
const siteName='ABC Auto+'
const scriptId='abc-structured-data'
const compact=(s:string)=>s.replace(/\s+/g,' ').trim()
const nameOf=(e:Element|null)=>compact(e?.textContent??'')
const collectionKinds=new Set(['catalog','used','collection','collections','selection','taxi','blog'])
const cardSelectors:Partial<Record<AppRoute['kind'],string>>={
 catalog:'#catalog-results .car-card',used:'#used-catalog-results .car-card',
 collection:'#collection-models .car-card',collections:'#collections-grid .abc-collection-tile',
 selection:'#new-selection-list .selection-card',taxi:'#taxi-credit-grid .taxi-credit-card',blog:'#editorial-articles .editorial-tile',
}

function config():Config{
 const base=import.meta.env.BASE_URL
 const preview=window as Window&{__ABC_BUILD_SNAPSHOT__?:boolean;__ABC_BUILD_SITE_URL__?:string}
 const candidate=document.querySelector<HTMLMetaElement>('meta[name="abc-site-url"]')?.content||
  (preview.__ABC_BUILD_SNAPSHOT__?preview.__ABC_BUILD_SITE_URL__:'')||''
 let siteBase=''
 try{
  const u=new URL(candidate)
  if(u.protocol==='https:'&&u.pathname===base&&!u.username&&!u.password&&!u.search&&!u.hash)siteBase=u.href
 }catch{/* local build: use only deployment-relative references */}
 return {base,siteBase}
}
function routeUrl(key:string,c:Config){
 const relative=webPathForHash('#'+key).slice(1)
 return c.siteBase?new URL(relative,c.siteBase).href:c.base+relative
}
function localLink(href:string,c:Config,keepSection=false):string|undefined{
 try{
  const url=new URL(href,window.location.origin+c.base)
  if(url.origin!==window.location.origin||!url.pathname.startsWith(c.base)||url.hash)return
  const hash=hashFromWebPath('/'+url.pathname.slice(c.base.length),url.search)
  const m=seoForRoute(resolveRoute(hash))
  if(m.robots!=='index,follow')return
  // Breadcrumbs can identify a real section of the home page, not a made-up page.
  if(keepSection&&m.key==='/'&&url.searchParams.has('section'))return routeUrl('/?'+new URLSearchParams({section:url.searchParams.get('section')!}),c)
  return routeUrl(m.key,c)
 }catch{return}
}
function localImage(img:HTMLImageElement|null,c:Config):string|undefined{
 const src=img?.getAttribute('src')
 if(!src)return
 try{
  const u=new URL(src,window.location.origin+c.base)
  if(u.origin!==window.location.origin||!u.pathname.startsWith(c.base+'assets/')||u.search||u.hash)return
  const rel=u.pathname.slice(c.base.length)
  return c.siteBase?new URL(rel,c.siteBase).href:c.base+rel
 }catch{return}
}
function visible(el:Element){
 return el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[hidden]')
}
function breadcrumb(main:HTMLElement,url:string,c:Config,heading:string):Node|undefined{
 const nav=main.querySelector('nav[aria-label="Навигационная цепочка"]')
 if(!nav)return
 const links=[...nav.children].filter(e=>e.getAttribute('aria-hidden')!=='true'&&visible(e))
 const trail:{name:string;item:string}[]=[]
 for(const child of links){
  const name=nameOf(child)
  if(!name)continue
  const a=child instanceof HTMLAnchorElement?child:child.querySelector('a')
  const item=a?localLink(a.getAttribute('href')||'',c,true):url
  if(!item||trail.some(row=>row.item===item))continue
  trail.push({name,item})
 }
 if(!trail.some(row=>row.item===url))trail.push({name:heading,item:url})
 if(trail.length<2)return
 return {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:trail.map((row,i)=>({'@type':'ListItem',position:i+1,...row}))}
}
function itemList(route:AppRoute,main:HTMLElement,url:string,c:Config):Node|undefined{
 const selector=cardSelectors[route.kind]
 if(!selector)return
 const items:{name:string;url:string}[]=[]
 for(const card of main.querySelectorAll(selector)){
  if(!visible(card))continue
  const h=card.querySelector('h2,h3')
  const name=nameOf(h)
  const a=h?.querySelector('a')||card.querySelector('.taxi-credit-actions a, .abc-collection-tile-caption a')
  const link=a?localLink(a.getAttribute('href')||'',c):undefined
  if(!name||!link||items.some(row=>row.url===link))continue
  items.push({name,url:link})
 }
 if(!items.length)return
 return {'@type':'ItemList','@id':url+'#items',numberOfItems:items.length,itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,item:{'@type':'WebPage',...item}}))}
}
function primaryEntity(route:AppRoute,main:HTMLElement,url:string,c:Config,heading:string):Node|undefined{
 if(route.kind==='article'){
  const a=route.article,image=localImage(main.querySelector<HTMLImageElement>('.editorial-story figure img'),c)
  return {'@type':'BlogPosting','@id':url+'#article',headline:a.title,description:a.summary,
   articleSection:a.category,inLanguage:'ru',mainEntityOfPage:{'@id':url+'#page'},...(image?{image}:{})}
 }
 if(route.kind==='taxi-detail'){
  const m=route.model
  // A model reference, not a licensed taxi or an available vehicle.
  return {'@type':'Car','@id':url+'#vehicle',name:m.name,brand:{'@type':'Brand',name:m.brand},bodyType:m.body,description:seoForRoute(route).description,mainEntityOfPage:{'@id':url+'#page'}}
 }
 if(route.kind==='car'||route.kind==='trim'||route.kind==='used-detail'){
  const v=route.car,archive=route.kind==='trim'&&route.variant.code!=='current'
  const modelName=v.brand+' '+v.model
  const image=route.kind==='car'&&v.catalogPhoto?.kind!=='generated'&&!v.illustration?
   localImage(main.querySelector<HTMLImageElement>('.model-hero-image img'),c):undefined
  const description=route.kind==='used-detail'?'Справочная карточка модели. Пробег и состояние конкретного автомобиля неизвестны.':
   archive?'Архивная комплектация для российского рынка. Цена не указана.':
   'Характеристики модели в каталоге. Цвет и оснащение конкретного автомобиля могут отличаться.'
  // Do not infer a production/release date, fuel type or inventory from the catalog year.
  return {'@type':v.body==='Пикап'?'Vehicle':'Car','@id':url+'#vehicle',name:route.kind==='trim'?heading:modelName,
   brand:{'@type':'Brand',name:v.brand},model:v.model,bodyType:v.body,
   vehicleConfiguration:route.kind==='trim'?route.variant.label:v.trim,
   vehicleTransmission:archive?'6-ступенчатая АКПП':v.gear,
   description,mainEntityOfPage:{'@id':url+'#page'},...(image?{image}:{})}
 }
 return itemList(route,main,url,c)
}
export function structuredDataForDocument(route:AppRoute,main:HTMLElement,c:Config){
 const meta=seoForRoute(route)
 if(meta.robots!=='index,follow')return null
 const title=main.querySelector('h1')
 if(!title||!visible(title)||main.querySelector('.route-loading'))return null
 const heading=nameOf(title)
 if(!heading)return null
 const url=routeUrl(meta.key,c),home=routeUrl('/',c)
 const type=collectionKinds.has(route.kind)?'CollectionPage':
  route.kind==='about'?'AboutPage':route.kind==='contacts'?'ContactPage':
  ['car','trim','used-detail','taxi-detail','article'].includes(route.kind)?'ItemPage':'WebPage'
 const page:Node={'@type':type,'@id':url+'#page',url,name:heading,description:meta.description,inLanguage:'ru',isPartOf:{'@id':home+'#website'}}
 const graph:Node[]=[{'@type':'WebSite','@id':home+'#website',name:siteName,url:home,inLanguage:'ru'},page]
 const crumbs=breadcrumb(main,url,c,heading)
 if(crumbs){page.breadcrumb={'@id':crumbs['@id']};graph.push(crumbs)}
 const entity=primaryEntity(route,main,url,c,heading)
 if(entity){page.mainEntity={'@id':entity['@id']};graph.push(entity)}
 return {'@context':'https://schema.org','@graph':graph}
}
const safeJSON=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
export function useStructuredData(route:AppRoute){
 const {path,query,title}=route
 useEffect(()=>{
  if(!isWebRouteMode)return
  const main=document.getElementById('main')
  if(!main)return
  const key=seoForRoute(route).key,c=config()
  const liveList=collectionKinds.has(route.kind)
  let observer:MutationObserver|undefined,frame=0
  const update=()=>{
   frame=0
   const graph=structuredDataForDocument(route,main,c)
   let script=document.getElementById(scriptId)
   if(!graph){script?.remove();delete document.head.dataset.schemaKey;if(seoForRoute(route).robots==='noindex,follow'){document.head.dataset.schemaKey=key;return true}return false}
   const payload=safeJSON(graph)
   if(!script){script=document.createElement('script');script.id=scriptId;script.setAttribute('type','application/ld+json');document.head.append(script)}
   if(script.textContent!==payload)script.textContent=payload
   document.head.dataset.schemaKey=key
   if(!liveList)observer?.disconnect()
   return true
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)}
  const ready=update()
  if(liveList||!ready){observer=new MutationObserver(queue);observer.observe(main,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','data-expanded','href']})}
  if(liveList)window.addEventListener('resize',queue)
  return ()=>{observer?.disconnect();window.removeEventListener('resize',queue);if(frame)cancelAnimationFrame(frame);document.getElementById(scriptId)?.remove();delete document.head.dataset.schemaKey}
 },[path,query,title])
}
