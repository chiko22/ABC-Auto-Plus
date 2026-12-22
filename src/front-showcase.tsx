import {RouteAnchor} from './route-link'
import {useRef,useState} from 'react'
import type {ReactNode} from 'react'
import {useFigmaPopup} from './figma-popups'
import {asset,carImage,carMediaBadge,cars,carTitle,catalogHash,initial,price,cssAsset} from './data'
import type {Car,Filters} from './data'
import './front-showcase.css'
import {creditFor} from './site-navigation'


const iconPaths={
 heart:'M12 21 4 13a5 5 0 0 1 7-7l1 1 1-1a5 5 0 0 1 7 7z',
 compare:'M4 3h6v18H4zM14 8h6v13h-6z',gift:'M3 10h18v3H3zM5 13h14v8H5zM12 9v12m0-11c-2 0-7-1-7-4 0-4 6-3 7 4 1-7 7-8 7-4 0 3-5 4-7 4Z',
 engine:'M3 10h4l2-3h8l2 3h2v7h-3l-2 2H8l-2-3H3zM10 4h6m-3 0v3M3 8v10',
 fuel:'M4 21V5h10v16M4 12h10m-12 9h14m-2-6h2l1 4h3V8l-3-4',
 gear:'M7 4v9h10V4m-5 0v16M5 4h4m1 0h4m1 0h4',
 drive:'M6 6v12m12-12v12m-8-6h4M3 3h6v5H3zM15 3h6v5h-6zM3 16h6v5H3zM15 16h6v5h-6z',
 left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',
}
function SymbolIcon({name,size=18}:{name:keyof typeof iconPaths;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]}/></svg>
}
type ToolProps={saved:string[];toggle:(id:string)=>void;compare:string[];toggleCompare:(id:string)=>void}
function ShowcaseCard({car,saved,toggle,compare,toggleCompare}:ToolProps & {car:Car}){
 const showPopup=useFigmaPopup()
 const selected=saved.includes(car.id), compared=compare.includes(car.id)
 const title=carTitle(car), href='#/car/'+car.id
 return <article className="showcase-card" aria-label={title}>
  <div className="showcase-card-title"><div><h3><RouteAnchor href={href}>{title}</RouteAnchor></h3><p>{car.id==='skoda-octavia'?'1.6 MPI MT Active':car.trim.replace(' · ',' ')}</p></div>
   <div className="showcase-tools">
    <button type="button" aria-pressed={selected} aria-label={(selected?'Убрать из избранного: ':'В избранное: ')+title} onClick={()=>toggle(car.id)}><SymbolIcon name="heart" size={21}/></button>
    <button type="button" aria-pressed={compared} disabled={!compared&&compare.length>=3} aria-label={(compared?'Убрать из сравнения: ':'Сравнить: ')+title} onClick={()=>toggleCompare(car.id)}><SymbolIcon name="compare" size={19}/></button>
   </div>
  </div>
  <div className="showcase-art">
   <div className="showcase-flagline"><span className="showcase-flag">{car.body}</span><span>{car.year} г.</span></div>
   <RouteAnchor href={href} className={'showcase-art-link'+(car.catalogPhoto?' photo-exemplar':'')} tabIndex={-1} aria-hidden="true"><img src={carImage(car)} alt="" loading="lazy" decoding="async"/></RouteAnchor>
   {(car.illustration||car.catalogPhoto)&&<span className="showcase-illustration">{carMediaBadge(car)}</span>}
  </div>
  <div className="showcase-price"><strong>от {price(car.price)}</strong><span>Ориентир по цене</span></div>
  <ul className="showcase-specs" aria-label="Характеристики">
   {([['engine',car.hp+' л.с.','Мощность'],['fuel',car.engine,'Объём двигателя'],['gear',car.gear==='Автомат'?'АКПП':'МКПП','Коробка передач'],['drive',car.drive,'Привод']] as const).map(([icon,value,label])=><li key={icon} title={label}><span className="sr">{label}: </span><SymbolIcon name={icon} size={16}/>{value}</li>)}
  </ul>
  <div className="showcase-actions">
   <RouteAnchor className="showcase-reserve" href={catalogHash({...initial,brand:car.brand})} aria-label={'Все модели '+car.brand}>По марке</RouteAnchor>
   <RouteAnchor className="showcase-buy" href={creditFor(car.id)} aria-label={'К расчёту: '+title}>К расчёту</RouteAnchor>
   <RouteAnchor className="showcase-details" href={href} aria-label={'Подробнее: '+title}>Подробнее</RouteAnchor>
  </div>
  <div className="fig-popup-stock-actions">
   <button type="button" onClick={e=>showPopup('reserve',e.currentTarget,car)} aria-label={'Забронировать авто: '+title}>Резерв онлайн</button>
   <button type="button" onClick={e=>showPopup('offer',e.currentTarget,car)} aria-label={'Получить предложение: '+title}>Предложение</button>
  </div>
 </article>
}
export function StockShowcase({openComparison,...props}:ToolProps & {openComparison:(button:HTMLButtonElement)=>void}){
 const [limit,setLimit]=useState(6)
 return <section className="front-stock front-wrap" style={{"--fig-stock-city":cssAsset('fig-stock-city')} as import("react").CSSProperties} aria-labelledby="stock-title">
  <h2 id="stock-title">Автомобили в каталоге</h2>
  <p className="stock-price-note" id="front-price-note">Цены ориентировочные. Наличие не подтверждено.</p>
  <div className="front-stock-grid" id="home-stock" aria-describedby="front-price-note">
   {cars.slice(0,limit).map(car=><ShowcaseCard key={car.id} car={car} {...props}/>)}
  </div>
  <div className="front-stock-more">
   {limit<cars.length?<button type="button" aria-controls="home-stock" onClick={()=>{const old=limit;setLimit(n=>n+6);requestAnimationFrame(()=>{
    const card=document.querySelector<HTMLElement>('.front-stock-grid .showcase-card:nth-child('+(old+1)+')')
    card?.scrollIntoView({block:'nearest',inline:'start',behavior:'instant'})
    card?.querySelector<HTMLElement>('h3 a')?.focus({preventScroll:true})
   })}}>Показать еще<span className="sr"> автомобили</span></button>:<RouteAnchor href="#/catalog">Открыть каталог</RouteAnchor>}
  </div>
  {props.compare.length>=2&&<button type="button" className="button secondary showcase-compare-open" aria-controls="header-dialog" aria-haspopup="dialog" onClick={e=>openComparison(e.currentTarget)}><SymbolIcon name="compare" size={18}/>Сравнить {props.compare.length} авто</button>}

 </section>
}
const picks=[
 {name:<>Семейные<br/>автомобили</>,label:'Семейные автомобили',image:'fig-family',body:'Кроссовер'},
 {name:<>Автомобили<br/>для путешествий</>,label:'Автомобили для путешествий',image:'fig-travel',body:'Внедорожник'},
 {name:<>Городские<br/>автомобили</>,label:'Городские автомобили',image:'fig-city',body:'Седан'},
] satisfies {name:ReactNode;label:string;image:string;body:Filters['body']}[]
export function Collections({standalone=false}:{standalone?:boolean}){
 const [{start,turn},setRail]=useState({start:0,turn:0})
 const rail=useRef<HTMLDivElement>(null)
 const step=(direction:number)=>{
  const el=rail.current
  if(!el)return
  if(el.scrollWidth<=el.clientWidth+2){setRail(prev=>({start:(prev.start+direction+picks.length)%picks.length,turn:prev.turn+1}));return}
  const items=[...el.querySelectorAll<HTMLElement>('article')], origin=items[0].offsetLeft
  const max=el.scrollWidth-el.clientWidth, found=direction>0?items.find(i=>i.offsetLeft-origin>el.scrollLeft+2):items.slice().reverse().find(i=>i.offsetLeft-origin<el.scrollLeft-2)
  const target=direction>0&&el.scrollLeft>=max-2?0:direction<0&&el.scrollLeft<2?max:found?found.offsetLeft-origin:direction>0?max:0
  el.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 return <section className={'front-collections front-wrap'+(standalone?' standalone':'')} aria-labelledby="collections-title">
  <div className="front-collections-head">{standalone?<h1 id="collections-title">Наши подборки</h1>:<h2 id="collections-title">Наши подборки</h2>}
   {!standalone&&<RouteAnchor className="front-collections-all" href="#/collections">Все подборки</RouteAnchor>}
   {!standalone&&<div className="front-collections-nav"><button type="button" aria-label="Предыдущая подборка" aria-controls="collections-rail" onClick={()=>step(-1)}><SymbolIcon name="left"/></button><button type="button" aria-label="Следующая подборка" aria-controls="collections-rail" onClick={()=>step(1)}><SymbolIcon name="right"/></button></div>}
  </div>
  <div id="collections-rail" className="front-collections-rail" ref={rail}>
  {picks.map((_,i)=>picks[(i+start)%picks.length]).map(p=><article key={p.image} className={'front-collection front-'+p.image}>
    <img key={turn} data-rail-enter={turn>0?true:undefined} src={asset(p.image)} alt="" loading="lazy" decoding="async"/>
    <div><h3>{p.name}</h3><RouteAnchor href={catalogHash({...initial,body:p.body})} aria-label={'Посмотреть: '+p.label}>Посмотреть</RouteAnchor></div>
  </article>)}
  </div>
 </section>
}
