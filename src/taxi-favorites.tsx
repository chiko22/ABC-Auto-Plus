import {RouteAnchor} from './route-link'
import {Fragment,useEffect,useRef,useState} from 'react'
import {asset,carImage,cars,carTitle} from './data'
import './taxi-favorites.css'

export const taxiStorageKey='abc-auto-favorites-taxi-v1'
export const taxiModels=[
 {id:'taxi-granta',name:'Lada Granta Liftback',sub:'1.6 MT Comfort · версия из макета',photo:asset('taxi-granta'),source:'Изображение из макета',note:'Для лифтбека проверьте, удобно ли загружать багаж через широкий проём.',route:null,brand:'Lada',body:'Лифтбек',price:null},
 ...['kia-rio','hyundai-solaris','volkswagen-polo','chevrolet-cobalt','lada-vesta-sw'].map(id=>{
  const c=cars.find(car=>car.id===id)!
  return {id:'taxi-'+id.replace(/^kia-/,''),name:carTitle(c),sub:c.trim+' · '+c.year+' г.',photo:carImage(c),source:'Фото модели без оклейки',note:'Проверьте место на заднем ряду и объём багажника под ваши задачи.',route:'#/car/'+c.id,brand:c.brand,body:c.body,price:c.price}
 }),
]
const checks=[
 'Проверить место для пассажиров и багажа',
 'Уточнить расходы на обслуживание',
 'Сверить требования региона и сервиса',
 'Уточнить страхование для работы в такси',
] as const
type Option=(typeof taxiModels)[number]
export function readTaxiFavorites(){
 try{
  const raw:unknown=JSON.parse(localStorage.getItem(taxiStorageKey)??'[]')
  return Array.isArray(raw)?[...new Set(raw.filter((id):id is string=>taxiModels.some(c=>c.id===id)))]:[]
 }catch{return []}
}
function Heart(){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20.8 5.5a5.2 5.2 0 0 0-7.35 0L12 7l-1.45-1.5A5.2 5.2 0 1 0 3.2 13l1.4 1.4L12 22l7.4-7.6 1.4-1.4a5.2 5.2 0 0 0 0-7.5Z"/></svg>}
export function TaxiFavorites({saved,toggle,compare,toggleCompare}:{saved:string[];toggle:(id:string)=>void;compare:string[];toggleCompare:(id:string)=>void}){
 const [showAll,setShowAll]=useState(false)
 const [opened,setOpened]=useState<Option|null>(null)
 const opener=useRef<HTMLElement|null>(null)
 const dialog=useRef<HTMLDialogElement>(null)
 const grid=useRef<HTMLDivElement>(null)
 const focusIndex=useRef<number|null>(null)
 const stored=saved.flatMap(id=>{const c=taxiModels.find(t=>t.id===id);return c?[c]:[]})
 const recommendations=showAll||!saved.length?taxiModels.slice(0,2).filter(m=>!saved.includes(m.id)):[]
 const rows=[...stored,...recommendations]
 useEffect(()=>{if(opened&&!dialog.current?.open)dialog.current?.showModal()},[opened])
 useEffect(()=>{
  if(focusIndex.current===null)return
  const hearts=grid.current?.querySelectorAll<HTMLButtonElement>('.taxi-favorite-heart')
  hearts?.[Math.min(focusIndex.current,hearts.length-1)]?.focus({preventScroll:true});focusIndex.current=null
 },[saved.length])
 function details(c:Option,button:HTMLButtonElement){opener.current=button;setOpened(c)}
 return <>
  <div className="car-grid catalog-fig-grid favorite-taxi-grid" ref={grid}>
   {rows.map((c,i)=>{
    const marked=saved.includes(c.id)
    const choose=()=>{focusIndex.current=marked?i:saved.length;toggle(c.id)}
    return <Fragment key={c.id}>{stored.length>0&&i===stored.length&&<h3 className="favorites-group-title">Рекомендации для такси</h3>}<article className="car-card favorite-taxi-card">
     <div className="favorite-taxi-photo">
      <button type="button" className="taxi-favorite-heart" aria-label={(marked?'Убрать из избранного для такси: ':'В избранное для такси: ')+c.name} aria-pressed={marked} onClick={choose}><Heart/></button>
      <span className="favorite-taxi-tag">{marked?'Сохранено':'Рекомендация'}</span>
      <img src={c.photo} alt={c.name} loading="lazy"/>
     </div>
     <div className="favorite-taxi-copy">
      <h3>{c.name}</h3><p className="favorite-taxi-sub">{c.sub}</p>
      <p className="favorite-taxi-price">Условия не подтверждены<small>{c.source} · не объявление о продаже</small></p>
      <ul>{checks.map(x=><li key={x}><span aria-hidden="true">✓</span>{x}</li>)}</ul>
      <button className="taxi-credit-compare-button link-button" type="button" aria-pressed={compare.includes(c.id)} aria-label={(compare.includes(c.id)?'Убрать из сравнения: ':'Сравнить: ')+c.name} disabled={!compare.includes(c.id)&&compare.length>=3} onClick={()=>toggleCompare(c.id)}>{compare.includes(c.id)?'В сравнении':'Сравнить'}</button>
      <div className="favorite-taxi-actions">
       <button type="button" className="button secondary" aria-label={'Подробнее: '+c.name} onClick={e=>details(c,e.currentTarget)}>Подробнее</button>
       <button type="button" className="button" aria-label={(marked?'Убрать сохранённую модель: ':'Сохранить модель: ')+c.name} onClick={choose}>{marked?'Убрать':'Сохранить модель'}</button>
      </div>
     </div>
    </article></Fragment>
   })}
  </div>
  <RouteAnchor className="taxi-catalog-compare-link" href="#/compare?tab=taxi">Сравнение такси{compare.length?' · '+compare.length:''}</RouteAnchor>
  <p className="favorites-note">{saved.length?'Сохранённые модели хранятся в этом браузере.':'Здесь пока нет сохранённых автомобилей для такси.'} Это модели для сравнения: стоимость, наличие и допуск к работе на них не подтверждены.</p>
  {saved.length>0&&<button type="button" className="link-button favorite-used-toggle" onClick={()=>setShowAll(x=>!x)}>{showAll?'Только сохранённые':'Показать подборку'}</button>}
  {opened&&<dialog ref={dialog} className="source-dialog taxi-favorite-dialog" aria-labelledby="taxi-favorite-dialog-title" onClose={()=>{setOpened(null);opener.current?.focus({preventScroll:true});opener.current=null}} onClick={e=>{
   if(e.target!==e.currentTarget)return
   const r=e.currentTarget.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
  }}>
   <div className="dialog-title"><h2 id="taxi-favorite-dialog-title">{opened.name}</h2><button autoFocus className="header-control plain" type="button" aria-label="Закрыть окно" onClick={()=>dialog.current?.close()}>×</button></div>
   <p>{opened.note}</p>
   <p>Это справочная карточка. На сайте нет заявки на покупку, подтверждённых тарифов или условий допуска к работе.</p>
   <div><RouteAnchor href={'#/taxi/'+opened.id+'?from=favorites'} className="text-link">Страница для такси</RouteAnchor><RouteAnchor href="#/insurance" className="text-link">Страхование автомобиля</RouteAnchor>{opened.route&&<RouteAnchor href={opened.route} className="text-link">Открыть модель</RouteAnchor>}</div>
  </dialog>}
 </>
}
