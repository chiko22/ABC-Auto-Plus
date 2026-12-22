import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent} from 'react'
import {asset,cssAsset} from './data'
import './insurance-page.css'

const sources={
 osago:'https://www.cbr.ru/faq/insh/osago/',
 kasko:'https://www.cbr.ru/insurance/faq_insurance/',
 registry:'https://www.cbr.ru/finorg/',
 check:'https://nsis.ru/products/osago/',
} as const
type Cover='ОСАГО'|'КАСКО'
type Use='Личный автомобиль'|'Такси'|'Автомобиль организации'
const choices=[
 ['Основные риски','Уточните, какие события входят в договор.','Проверьте, как описаны угон, полная гибель и повреждения.','Сопоставьте исключения и ограничения.'],
 ['КАСКО с франшизой','Проверьте, какую часть убытка вы оплачиваете сами.','Уточните, применяется ли франшиза к каждому случаю.','Сравните условия ремонта и выплаты.'],
 ['Расширенное покрытие','Сопоставьте перечень рисков и исключений.','Проверьте, где действует покрытие и кто может управлять машиной.','Уточните, куда обращаться и в какие сроки.'],
] as const
const resources=[
 ['Страховщик','Проверка по реестру Банка России',sources.registry],
 ['Полис ОСАГО','Проверка полиса через НСИС',sources.check],
 ['ОСАГО','Ответы Банка России',sources.osago],
 ['КАСКО','Справка по страхованию',sources.kasko],
] as const
const topics=['ОСАГО для такси','Данные автомобиля','Область действия','Условия покрытия','Срок полиса','Проверка страховщика']
const checklist={
 ОСАГО:['Сверьте сведения об автомобиле и период действия полиса.','Проверьте, кто допущен к управлению.','Проверьте страховщика и реквизиты полиса через официальные сервисы.'],
 КАСКО:['Сравните покрываемые риски и исключения.','Уточните франшизу: какая часть ущерба остаётся за вами.','Проверьте правила ремонта, выплаты и обращения при страховом случае.'],
} as const
const external={target:'_blank',rel:'noopener noreferrer'}
function Check(){return <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="m7.8 12.2 2.7 2.7 5.9-6" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>}

export function InsurancePage(){
 const [cover,setCover]=useState<Cover>('ОСАГО')
 const [usage,setUsage]=useState<Use>('Личный автомобиль')
 const [sheet,setSheet]=useState<{cover:Cover;usage:Use;variant?:number}|null>(null)
 const dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLElement|null>(null)
 useEffect(()=>{if(sheet&&!dialog.current?.open)dialog.current?.showModal()},[sheet])
 function show(c:Cover,origin:HTMLElement,variant?:number,use:Use=usage){
  trigger.current=origin;setSheet({cover:c,usage:use,variant})
 }
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const native=e.nativeEvent as SubmitEvent
  show(cover,native.submitter??e.currentTarget)
 }
 function jump(id:string){const el=document.getElementById(id);if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'})}}
 return <div className="insurance-page">
  <section className="insurance-hero" aria-labelledby="insurance-title" style={{'--insurance-hero':cssAsset('insurance-hero')} as CSSProperties}>
   <div className="insurance-shell insurance-hero-inner">
    <nav className="insurance-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">Страхование</span></nav>
    <h1 id="insurance-title">Страхование автомобиля</h1>
    <p>ОСАГО и КАСКО: чем отличаются полисы и что проверить перед оформлением.</p>
    <ul>{topics.map(x=><li key={x}><Check/>{x==='ОСАГО для такси'?<button className="insurance-taxi-quick" type="button" onClick={e=>show('ОСАГО',e.currentTarget,undefined,'Такси')}>{x}</button>:x}</li>)}</ul>
   </div>
  </section>
  <HeroOffer/>
  <form className="insurance-shell insurance-picker" aria-label="Подготовка к оформлению" onSubmit={submit}>
   <div><h2>Подготовьтесь к оформлению</h2><p>Без регистрации и ввода личных данных</p></div>
   <label><span>Тип полиса</span><select value={cover} onChange={e=>setCover(e.target.value as Cover)}><option>ОСАГО</option><option>КАСКО</option></select></label>
   <label><span>Как используется авто</span><select value={usage} onChange={e=>setUsage(e.target.value as Use)}><option>Личный автомобиль</option><option>Такси</option><option>Автомобиль организации</option></select></label>
   <button type="submit" className="button">Подготовить список</button>
  </form>
  <section className="insurance-shell insurance-types" aria-label="Виды автострахования">
   {([{id:'insurance-kasko',name:'КАСКО',text:'Добровольное страхование самого автомобиля. Условия защиты зависят от договора.',art:'kasko-car',overlay:'umbrella'},{id:'insurance-osago',name:'ОСАГО',text:'Обязательное страхование гражданской ответственности владельца автомобиля в России.',art:'osago-car',overlay:'policy'}] as const).map(x=><article key={x.id}>
    <div className="insurance-type-art"><img src={asset('insurance-'+x.art)} alt="" loading="lazy"/><img src={asset('insurance-'+x.overlay)} alt="" loading="lazy"/></div>
    <div><h2>{x.name}</h2><p>{x.text}</p></div>
    <button type="button" className="button" onClick={()=>jump(x.id)} aria-label={'Подробнее о '+x.name}>Подробнее</button>
   </article>)}
  </section>
  <section className="insurance-shell insurance-osago" aria-labelledby="insurance-osago">
   <div>
    <h2 id="insurance-osago" tabIndex={-1}>ОСАГО: что проверить перед оформлением</h2>
    <p>ОСАГО покрывает ответственность перед потерпевшими в ДТП, а не ремонт собственного автомобиля виновника. Условия для России уточняйте у страховщика.</p>
    <h3>Электронный полис</h3><ul>{checklist.ОСАГО.map(x=><li key={x}><Check/>{x}</li>)}</ul>
    <button type="button" className="button" onClick={e=>show('ОСАГО',e.currentTarget)}>Список для ОСАГО</button>
   </div>
   <img src={asset('insurance-flyer')} alt="Иллюстрация страховых бланков" loading="lazy"/>
  </section>
  <section className="insurance-shell insurance-kasko" aria-labelledby="insurance-kasko">
   <h2 id="insurance-kasko" tabIndex={-1}>На что обратить внимание при выборе КАСКО</h2>
   <div>{choices.map(([title,...items],i)=><article key={title}><h3>{title}</h3><ul>{items.map(x=><li key={x}><Check/>{x}</li>)}</ul><button type="button" className="button" onClick={e=>show('КАСКО',e.currentTarget,i)} aria-label={'Список КАСКО: '+title}>Что проверить</button></article>)}</div>
  </section>
  <section className="insurance-shell insurance-resources" aria-labelledby="insurance-resources">
   <h2 id="insurance-resources">Где проверить полис и страховщика</h2>
   <div>{resources.map(([label,description,href])=><RouteAnchor key={href} href={href} {...external}><strong>{label}</strong><small>{description}</small></RouteAnchor>)}</div>
  </section>
  <p className="insurance-shell insurance-disclaimer">Справочная страница. ABC Auto+ не рассчитывает страховую премию, не оформляет полисы и не принимает оплату.</p>
  {sheet&&<dialog ref={dialog} className="source-dialog insurance-dialog" aria-labelledby="insurance-dialog-title" onClose={()=>{setSheet(null);trigger.current?.focus({preventScroll:true});trigger.current=null}} onClick={e=>{
   if(e.target!==e.currentTarget)return
   const r=e.currentTarget.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
  }}>
   <div className="dialog-title"><h2 id="insurance-dialog-title">{sheet.cover}: {sheet.variant===undefined?'что проверить':choices[sheet.variant][0]}</h2><button autoFocus className="header-control plain" type="button" aria-label="Закрыть окно" onClick={()=>dialog.current?.close()}>×</button></div>
   <p>{sheet.usage}</p>
   <ul>{(sheet.variant===undefined?checklist[sheet.cover]:choices[sheet.variant].slice(1)).map(x=><li key={x}>{x}</li>)}</ul>
   {sheet.usage!=='Личный автомобиль'&&<p>{sheet.usage==='Такси'?'Сообщите страховщику, что машина используется для перевозок. Уточните, как это отразится в полисе и какие сведения о водителях ему нужны.':'Уточните у страховщика, как указать фактическое использование машины.'}</p>}
   <p>Это список для самопроверки, не заявка и не расчёт цены.</p>
   <RouteAnchor className="text-link" href={sheet.cover==='ОСАГО'?sources.osago:sources.kasko} {...external}>Справка Банка России ↗</RouteAnchor>
  </dialog>}
 </div>
}
