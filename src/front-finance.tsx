import {RouteAnchor} from './route-link'
import { amountError, parseRubles } from './finance-amount'
import './finance-amount.css'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent,ReactNode} from 'react'
import {useFigmaPopup} from './figma-popups'
import {asset,brands,cars,carImage,carTitle,catalogHash,initial,price} from './data'
import './front-finance.css'
import {creditCarId,creditLink,useOnRouteChange} from './site-navigation'
const rawNumber=(n:number)=>new Intl.NumberFormat('ru-RU').format(n)
const offerCards=[
 {id:'first',title:'Первый автомобиль',note:'Модели до 1,8 млн ₽',visual:'fig-offer-first',href:catalogHash({...initial,max:1800000})},
 {id:'family',title:'Семейный автомобиль',note:'Подборка кроссоверов',visual:'fig-offer-family',href:catalogHash({...initial,body:'Кроссовер'})},
 {id:'express',title:'Расчёт автокредита',note:'Взнос, сумма и срок',visual:'fig-offer-express',href:creditLink},
]
function Chevron({reverse=false}:{reverse?:boolean}){
 return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={reverse?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}/></svg>
}
function FinanceDialog({id,title,children,onClose}:{id:string;title:string;children:ReactNode;onClose:()=>void}){
 const box=useRef<HTMLDialogElement>(null)
 useEffect(()=>{box.current?.showModal()},[])
 return <dialog ref={box} className="source-dialog finance-dialog" aria-labelledby={id} onClose={onClose}>
  <div className="dialog-title"><h2 id={id}>{title}</h2><button type="button" className="header-control plain" aria-label="Закрыть окно" onClick={()=>box.current?.close()}>×</button></div>
  {children}
 </dialog>
}
export function CompetitorBanner(){
 return <section className="match-banner front-wrap" aria-labelledby="match-title">
  <img className="match-glove" src={asset('fig-match-glove')} alt="" loading="lazy" decoding="async"/>
  <div className="match-copy">
   <h2 id="match-title">Подберите авто по бюджету</h2>
   <p>Сравните модели по цене, кузову и коробке передач.</p>
   <div className="match-action"><RouteAnchor className="finance-red" href="#/?section=quick">Подобрать автомобиль</RouteAnchor></div>
  </div>
 </section>
}
function offerStops(rail:HTMLDivElement){
 const max=Math.max(0,rail.scrollWidth-rail.clientWidth)
 const first=rail.firstElementChild?.getBoundingClientRect().left??0
 return [0,...Array.from(rail.children,card=>Math.min(max,Math.max(0,card.getBoundingClientRect().left-first))),max]
  .filter((point,i,all)=>i===0||point-all[i-1]>2)
}
function nearestStop(stops:number[],left:number){
 return stops.reduce((best,point,i)=>Math.abs(point-left)<Math.abs(stops[best]-left)?i:best,0)
}
export function SpecialOffers({title='Варианты подбора'}:{title?:string}={}){
 const [{start,turn},setRail]=useState({start:0,turn:0})
 const rail=useRef<HTMLDivElement>(null)
 const pending=useRef<number|null>(null)
 const [view,setView]=useState({index:0,count:1})
 function syncRail(){
  const el=rail.current
  if(!el)return
  const stops=offerStops(el), index=nearestStop(stops,el.scrollLeft)
  if(pending.current!==null&&Math.abs(el.scrollLeft-pending.current)<2)pending.current=null
  setView(old=>old.index===index&&old.count===stops.length?old:{index,count:stops.length})
 }
 useEffect(()=>{
  const el=rail.current
  if(!el)return
  const resized=()=>{pending.current=null;syncRail()}
  const observer=new ResizeObserver(resized)
  observer.observe(el)
  for(const card of el.children)observer.observe(card)
  syncRail()
  return()=>observer.disconnect()
 },[])
 function scrollToStop(el:HTMLDivElement,point:number){
  pending.current=point
  el.scrollTo({left:point,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  if(Math.abs(el.scrollLeft-point)<2)syncRail()
 }
 function step(direction:number){
  const el=rail.current
  if(el&&el.scrollWidth>el.clientWidth+2){
   const stops=offerStops(el)
   const current=nearestStop(stops,pending.current??el.scrollLeft)
   scrollToStop(el,stops[(current+direction+stops.length)%stops.length])
   return
  }
  setRail(prev=>({start:(prev.start+direction+offerCards.length)%offerCards.length,turn:prev.turn+1}))
 }
 function gotoStop(index:number){
  const el=rail.current
  if(!el)return
  const point=offerStops(el)[index]
  if(point!==undefined)scrollToStop(el,point)
 }
 return <section className="fig-special front-wrap" aria-labelledby="offers-title" id="offers">
  <div className="fig-special-head"><h2 id="offers-title">{title}</h2>
   <div className="fig-special-arrows">
    <button type="button" aria-label="Предыдущий вариант подбора" aria-controls="special-offers-rail" onClick={()=>step(-1)}><Chevron reverse/></button>
    <button type="button" aria-label="Следующий вариант подбора" aria-controls="special-offers-rail" onClick={()=>step(1)}><Chevron/></button>
   </div>
  </div>
  <div className="fig-special-rail" id="special-offers-rail" ref={rail} onScroll={syncRail}
   onPointerDown={()=>{pending.current=null}} onWheel={()=>{pending.current=null}}>
  {offerCards.map((_,i)=>offerCards[(i+start)%offerCards.length]).map(o=><article className={'fig-special-card fig-special-'+o.id} key={o.id}>
   <img key={turn} data-rail-enter={turn>0?true:undefined} src={asset(o.visual)} alt="" loading="lazy" decoding="async"/>
   <div className="fig-special-copy"><h3>{o.title}</h3><p>{o.note}</p>
   <RouteAnchor href={o.href} aria-label={'Узнать больше: '+o.title}>Узнать больше</RouteAnchor></div>
  </article>)}</div>
  {view.count>1&&<div className="fig-special-dots" role="group" aria-label="Позиции подборок">
   {Array.from({length:view.count},(_,i)=><button key={i} type="button" aria-label={'Позиция '+(i+1)+' из '+view.count}
    aria-controls="special-offers-rail" aria-current={i===view.index?'true':undefined} onClick={()=>gotoStop(i)}/>)}
  </div>}
 </section>
}
function RangeControl({id,label,min,max,step,value,onChange,ticks,output,disabled=false}:{
 id:string;label:string;min:number;max:number;step:number;value:number;onChange:(v:number)=>void;ticks:readonly (readonly [number,string])[];output:string;disabled?:boolean
}){
 const progress=max>min?100*(value-min)/(max-min):0
 return <div className="fig-credit-slider">
  <div className="fig-slider-head"><label htmlFor={id}>{label}</label><output htmlFor={id}>{output}</output></div>
  <input type="range" id={id} aria-valuetext={output} disabled={disabled} min={min} max={max} step={step} value={value}
   style={{'--credit-progress':progress+'%'} as CSSProperties} onChange={e=>onChange(Number(e.target.value))}
   onKeyDown={e=>{
    if(id!=='credit-amount')return
    const delta:Record<string,number>={ArrowUp:50000,ArrowRight:50000,ArrowDown:-50000,ArrowLeft:-50000,PageUp:250000,PageDown:-250000}
    if(!delta[e.key])return
    e.preventDefault();onChange(clamp(value+delta[e.key],min,max))
   }}/>
  <div className="fig-credit-ticks" aria-hidden="true">{ticks.map(([n,label])=><span key={n} style={{left:(100*(n-min)/(max-min))+'%'}}>{label}</span>)}</div>
 </div>
}
const maxCredit=3_000_000
const amountTicks=[[0,'0'],[500000,'500т'],[800000,'800т'],[1100000,'1,1м'],[1400000,'1,4м'],[1700000,'1,7м'],[2000000,'2м'],[2300000,'2,3м'],[2700000,'2,7м'],[3000000,'3м']] as const
const termTicks=[6,12,24,36,48,60,72,84].map(n=>[n,String(n)] as const)
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,max))
export function AutoCredit(){
 const showPopup=useFigmaPopup()
 const [initialCar]=useState(()=>cars.find(c=>c.id===creditCarId()))
 const [brand,setBrand]=useState<string>(initialCar?.brand??'')
 const [model,setModel]=useState(initialCar?.model??'')
 const [id,setId]=useState(initialCar?.id??'')
 const [amount,setAmount]=useState(Math.min(initialCar?.price??0,maxCredit))
 const [term,setTerm]=useState(6)
 const [downDraft,setDownDraft]=useState<string|null>(null)
 const [open,setOpen]=useState(false)
 const [feedback,setFeedback]=useState(false)
 useOnRouteChange(()=>{
  setOpen(false);setFeedback(false)
  const target=cars.find(c=>c.id===creditCarId())
  if(!target||target.id===id)return
  setBrand(target.brand);setModel(target.model);setId(target.id)
  setAmount(Math.min(target.price,maxCredit));setDownDraft(null)
 })
 const brandField=useRef<HTMLSelectElement>(null), modelField=useRef<HTMLSelectElement>(null), trimField=useRef<HTMLSelectElement>(null)
 const trigger=useRef<HTMLButtonElement>(null)
 const forBrand=cars.filter(c=>c.brand===brand)
 const models=[...new Set(forBrand.map(c=>c.model))]
 const trims=forBrand.filter(c=>c.model===model)
 const car=trims.find(c=>c.id===id)
 const total=car?.price??0
 const down=car?total-amount:0
 const parsedDown=downDraft===null?null:parseRubles(downDraft,8)
 const invalidDown=downDraft!==null&&parsedDown===null
 const minDown=Math.max(0,total-maxCredit)
 const maxAmount=car?Math.min(total,maxCredit):maxCredit
 function changeAmount(value:number){setAmount(clamp(value,0,maxAmount));setDownDraft(null)}
 function selectCar(next:string){
  setId(next);setAmount(Math.min(trims.find(c=>c.id===next)?.price??0,maxCredit));setDownDraft(null);setFeedback(false)
 }
 function commitDown(){
  if(!car||parsedDown===null)return
  changeAmount(total-clamp(parsedDown,minDown,total))
 }
 function request(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(invalidDown)return
  commitDown()
  if(!car){
   setFeedback(true)
   if(!brand)brandField.current?.focus()
   else if(!model)modelField.current?.focus()
   else trimField.current?.focus()
   return
  }
  setFeedback(false)
  setOpen(true)
 }
 return <section className="fig-credit" id="autocredit" aria-labelledby="fig-credit-title">
  <div className="fig-credit-inner front-wrap">
   <h2 id="fig-credit-title">Расчёт автокредита</h2>
   <div className="fig-credit-grid">
    <div className="fig-credit-selection">
     <label><span className="sr">Марка автомобиля для автокредита</span><select ref={brandField} value={brand} onChange={e=>{setBrand(e.target.value);setModel('');selectCar('')}}><option value="">Марка</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
     <label><span className="sr">Модель автомобиля для автокредита</span><select ref={modelField} value={model} disabled={!brand} onChange={e=>{setModel(e.target.value);selectCar('')}}><option value="">Модель</option>{models.map(m=><option key={m}>{m}</option>)}</select></label>
     <label><span className="sr">Комплектация для автокредита</span><select ref={trimField} value={id} disabled={!model} onChange={e=>selectCar(e.target.value)}><option value="">Комплектация</option>{trims.map(c=><option key={c.id} value={c.id}>{c.trim}</option>)}</select></label>
    </div>
    <div className="fig-credit-preview">
     <div className="fig-credit-car-price">{car?price(car.price):"Автомобиль не выбран"}</div>
     <div className="fig-credit-car" data-chosen={car?true:undefined}><img key={car?.id??'cover'} src={car?carImage(car):asset('fig-credit-cover')} alt={car?carTitle(car)+(car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''):'Автомобиль под чехлом'} loading="lazy" decoding="async"/>{car?.catalogPhoto?.kind==='generated'&&<span className="figure-ai-label">ИИ-визуализация</span>}</div>
     <div className="fig-credit-split">
      <div className="fig-credit-split-amounts" aria-live="polite"><span>{invalidDown?'—':rawNumber(down)}</span><span>{invalidDown?'—':rawNumber(amount)}</span></div>
      <div className="fig-credit-split-line" aria-hidden="true"><span style={{width:total&&!invalidDown?down/total*100+'%':'0%'}}/></div>
      <div className="fig-credit-split-labels"><span>Первоначальный<br/>взнос</span><span>Остаток<br/>по кредиту</span></div>
     </div>
    </div>
    <div className="fig-credit-controls">
     <RangeControl id="credit-amount" label="Сумма кредита, руб" output={invalidDown?'—':rawNumber(amount)} min={0} max={maxAmount} step={1} disabled={!car}
      value={amount} onChange={changeAmount} ticks={maxAmount===maxCredit?amountTicks:[[0,'0'],[Math.round(maxAmount/2),rawNumber(Math.round(maxAmount/2))],[maxAmount,rawNumber(maxAmount)]]}/>
     <RangeControl id="credit-term" label="Срок кредита, мес." output={term+' мес.'} min={6} max={84} step={6} disabled={!car}
      value={term} onChange={setTerm} ticks={termTicks}/>
     <label className="fig-credit-down"><span>Первоначальный<br/>взнос, руб</span><input type="text" inputMode="numeric" disabled={!car}
      value={downDraft??rawNumber(down)} onFocus={e=>{if(car)e.target.select()}} aria-invalid={invalidDown||undefined} aria-describedby={invalidDown?'credit-down-error':undefined} onChange={e=>setDownDraft(e.target.value)}
      onBlur={commitDown} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}}}/></label>
     {invalidDown&&<small id="credit-down-error" className="finance-amount-error" role="alert">{amountError(8)}</small>}
    </div>
    <form className="fig-credit-submit" onSubmit={request} aria-label="Параметры расчёта">
     <h3>Параметры <strong>автокредита</strong></h3>
     <p>Выберите автомобиль, укажите взнос и срок. Ставка и ежемесячный платёж не рассчитываются.</p>
     <button type="submit" className="finance-red" ref={trigger} disabled={invalidDown}>Посмотреть расчёт</button>
     <button className="finance-popup-open" type="button" onClick={e=>showPopup('express',e.currentTarget)}>Экспресс-кредит</button>
     <span id="credit-status" className="credit-feedback" role="status">{feedback?'Выберите марку, модель и комплектацию.':''}</span>
    </form>
   </div>
  </div>
  {open&&car&&<FinanceDialog id="credit-dialog-title" title="Параметры расчёта" onClose={()=>{setOpen(false);trigger.current?.focus()}}>
   <p><strong>{carTitle(car)}</strong></p>
   <dl><div><dt>Первоначальный взнос</dt><dd>{price(down)}</dd></div><div><dt>Сумма кредита</dt><dd>{price(amount)}</dd></div><div><dt>Срок</dt><dd>{term} мес.</dd></div></dl>
   <p>Расчёт не включает процентную ставку и ежемесячный платёж.</p>
  </FinanceDialog>}
 </section>
}
