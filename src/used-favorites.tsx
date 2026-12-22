import {RouteAnchor} from './route-link'
import {Fragment,useEffect,useRef,useState} from 'react'
import {cars,carImage,carTitle,price} from './data'
import type {Car} from './data'
import {extraPhotos} from './garage-photos'
import {compareLimit} from './vehicle-compare'
import {creditFor} from './site-navigation'
import './used-favorites.css'

export const usedStorageKey='abc-auto-favorites-used-v1'
const ids=['toyota-camry','kia-rio','toyota-rav4'] as const
const models=ids.map(id=>cars.find(c=>c.id===id)!)
export function readUsedFavorites(){
 try{
  const raw:unknown=JSON.parse(localStorage.getItem(usedStorageKey)??'[]')
  return Array.isArray(raw)?[...new Set(raw.filter((id):id is string=>cars.some(c=>c.id===id)))]:[]
 }catch{return []}
}
function FavoriteMark(){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M20.8 5.5a5.2 5.2 0 0 0-7.35 0L12 7l-1.45-1.5A5.2 5.2 0 1 0 3.2 13l1.4 1.4L12 22l7.4-7.6 1.4-1.4a5.2 5.2 0 0 0 0-7.5Z"/></svg>}
export function UsedCard({car,saved,compare,limit,toggle,toggleCompare,href='#/car/'+car.id}:{car:Car;saved:boolean;compare:boolean;limit:boolean;toggle:()=>void;toggleCompare:()=>void;href?:string}){
 const name=carTitle(car)
 const photos=[...[...(extraPhotos[car.id]??[])].reverse().map(x=>({src:x.src,label:x.label})),{src:carImage(car),label:car.catalogPhoto?'Фото модели':'Фото из макета'}]
 const [index,setIndex]=useState(0)
 const next=(step:number)=>setIndex(i=>(i+step+photos.length)%photos.length)
 const swipe=useRef<{x:number;y:number}|null>(null)
 return <article className="car-card favorite-used-card">
  <div className="favorite-used-photo" onTouchStart={e=>{swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}} onTouchEnd={e=>{
   if(!swipe.current)return
   const x=e.changedTouches[0].clientX-swipe.current.x,y=e.changedTouches[0].clientY-swipe.current.y
   swipe.current=null
   if(Math.abs(x)>36&&Math.abs(x)>Math.abs(y)*1.3)next(x<0?1:-1)
  }}>
   <img src={photos[index].src} alt={name+' · '+(car.catalogPhoto?.kind==='generated'?'ИИ-визуализация':photos[index].label)} loading="lazy"/>
   <div className="favorite-used-tools">
    <button type="button" aria-label={(compare?'Убрать из сравнения: ':'Сравнить: ')+name} aria-pressed={compare} disabled={limit&&!compare} onClick={toggleCompare}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 3h6v18H4zM14 8h6v13h-6z"/></svg></button>
    <button type="button" className="favorite-used-heart" aria-label={(saved?'Убрать из избранного с пробегом: ':'В избранное с пробегом: ')+name} aria-pressed={saved} onClick={toggle}><FavoriteMark/></button>
   </div>
   {photos.length>1&&<div className="favorite-used-arrows"><button type="button" aria-label={'Предыдущее фото: '+name} onClick={()=>next(-1)}>‹</button><button type="button" aria-label={'Следующее фото: '+name} onClick={()=>next(1)}>›</button></div>}
   {photos.length>1&&<div className="favorite-used-dots" role="group" aria-label={'Фотографии '+name}>{photos.map((p,i)=><button type="button" key={p.src} aria-label={p.label} aria-current={i===index?'true':undefined} onClick={()=>setIndex(i)}/>)}</div>}
  </div>
  <div className="favorite-used-copy">
   <h3><RouteAnchor href={href}>{name} {car.year}</RouteAnchor></h3><p className="favorite-used-kicker">{saved?'Сохранённая модель':'Модель для поиска с пробегом'}{car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''}</p>
   <dl>
    <div><dt>Мощность</dt><dd>{car.hp} л. с.</dd></div>
    <div><dt>Двигатель</dt><dd>{car.engine}</dd></div>
    <div><dt>Привод</dt><dd>{car.drive}</dd></div>
    <div><dt>Кузов</dt><dd>{car.body}</dd></div>
    <div><dt>Коробка</dt><dd>{car.gear}</dd></div>
    <div><dt>Пробег</dt><dd>Не указан</dd></div>
   </dl>
   <div className="favorite-used-value"><strong>{price(car.price)}</strong><small>Ориентир по модели</small></div>
   <div className="catalog-card-actions favorite-used-actions">
    <button type="button" onClick={toggle} aria-label={(saved?'Убрать сохранённую модель: ':'Сохранить модель: ')+name}>{saved?'Убрать':'Сохранить'}</button>
    <RouteAnchor href={creditFor(car.id)} aria-label={'К расчёту: '+name}>К расчёту</RouteAnchor>
    <RouteAnchor href={href} aria-label={'Подробнее: '+name}>Подробнее</RouteAnchor>
   </div>
  </div>
 </article>
}
export function UsedFavorites({saved,compare,toggle,toggleCompare}:{saved:string[];compare:string[];toggle:(id:string)=>void;toggleCompare:(id:string)=>void}){
 const [selection,setSelection]=useState(false)
 const list=useRef<HTMLDivElement>(null)
 const nextFocus=useRef<number|null>(null)
 const browse=!saved.length||selection
 const stored=saved.flatMap(id=>{const c=cars.find(x=>x.id===id);return c?[c]:[]})
 const recommendations=browse?models.filter(c=>!saved.includes(c.id)):[]
 const rows=[...stored,...recommendations]
 useEffect(()=>{
  const i=nextFocus.current
  if(i===null)return
  const hearts=list.current?.querySelectorAll<HTMLButtonElement>('.favorite-used-heart')
  hearts?.[Math.min(i,hearts.length-1)]?.focus({preventScroll:true})
  nextFocus.current=null
 },[saved.length])
 return <>
  <div className="car-grid catalog-fig-grid favorite-used-grid" ref={list}>
   {rows.map((car,i)=><Fragment key={car.id}>{stored.length>0&&i===stored.length&&<h3 className="favorites-group-title">Рекомендации для поиска с пробегом</h3>}<UsedCard car={car} href={'#/used/'+car.id+'?from=favorites'} saved={saved.includes(car.id)} compare={compare.includes(car.id)} limit={compare.length>=compareLimit} toggleCompare={()=>toggleCompare(car.id)} toggle={()=>{nextFocus.current=saved.includes(car.id)?i:saved.length;toggle(car.id)}}/></Fragment>)}
  </div>
  <p className="favorites-note favorite-used-note">{saved.length?'Сохранённые модели хранятся в этом браузере.':'Здесь пока нет сохранённых автомобилей с пробегом.'} Подборка помогает выбрать модель для поиска. Фото и цены справочные; пробег, состояние и наличие не подтверждены.</p>
  {saved.length>0&&<button type="button" className="link-button favorite-used-toggle" onClick={()=>setSelection(s=>!s)}>{selection?'Только сохранённые':'Показать подборку'}</button>}
 </>
}
