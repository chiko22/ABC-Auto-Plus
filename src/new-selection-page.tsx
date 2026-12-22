import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {useRef,useState,useSyncExternalStore} from 'react'
import type {CSSProperties,FormEvent} from 'react'
import {asset,cars,carImage,carMediaBadge,carTitle,formatNumber,price,cssAsset} from './data'
import type {Car} from './data'
import {extraPhotos} from './garage-photos'
import {SpecialOffers} from './front-finance'
import './new-selection-page.css'

import {captions, empty, groups, knownMileage, matchingRows, newKeys, newSelectionLink, optionLabel, optionValue, options, origin, otherTab, paramsFor, read, toHash, trimOptions, useCases, usedKeys, usedSelectionLink} from './selection-query'
import type {SelectionFilters} from './selection-query'

const narrow='(max-width:660px)'
function subscribe(fn:()=>void){const m=matchMedia(narrow);m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const isPhone=()=>matchMedia(narrow).matches
type Props={saved:string[];toggle:(id:string)=>void;compare:string[];toggleCompare:(id:string)=>void}
function SelectionCard({car,query,used,saved,toggle,compare,toggleCompare}:Props&{car:Car;query:string;used:boolean}){
 const title=carTitle(car)
 const search=new URLSearchParams(query);search.set('from',used?'used-selection':'selection')
 const details=(used?'#/used/':'#/car/')+car.id+'?'+search
 const photos=[carImage(car),...(extraPhotos[car.id]??[]).map(x=>x.src)]
 const [index,setIndex]=useState(0)
 const savedThis=saved.includes(car.id), compared=compare.includes(car.id)
 return <article className="selection-card" aria-label={title}>
  <div className="selection-image">
   <RouteAnchor href={details} tabIndex={-1} aria-hidden="true"><img loading="lazy" decoding="async" src={photos[index]} alt=""/></RouteAnchor>
   <div className="selection-tools">
    <button type="button" aria-pressed={savedThis} aria-label={'В избранном: '+title} onClick={()=>toggle(car.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 4 13a5 5 0 0 1 7-7l1 1 1-1a5 5 0 0 1 7 7z"/></svg></button>
    <button type="button" aria-pressed={compared} aria-label={'В сравнении: '+title} onClick={()=>toggleCompare(car.id)} disabled={!compared&&compare.length>=3}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h6v18H4zM14 8h6v13h-6z"/></svg></button>
   </div>
   {photos.length>1&&<div className="selection-dots" role="group" aria-label={'Фото: '+title}>{photos.map((src,i)=><button key={src} type="button" aria-label={'Кадр '+(i+1)} aria-pressed={index===i} onClick={()=>setIndex(i)}/>)}</div>}
  </div>
  <div className="selection-summary">
   <h3><RouteAnchor href={details}>{title}{used?' ' + car.year:''}</RouteAnchor></h3><p>{car.trim}{!used&&' · '+car.year}</p>
   <ul aria-label="Основные характеристики"><li>{car.engine} · {car.hp} л.с.</li><li>{car.gear}</li><li>{car.drive} привод</li></ul>
  </div>
  <div className="selection-meta"><span>{car.body}</span><span>{used?(knownMileage[car.id]===undefined?'Пробег не подтверждён':formatNumber(knownMileage[car.id]!)+' км'):(origin(car)??'Страна марки не указана')}</span><span>{car.catalogPhoto?.kind==='generated'?'ИИ-визуализация':car.illustration?(carMediaBadge(car)??'Иллюстрация'):'Фото модели'}</span></div>
  <div className="selection-buy"><span>Ориентир по цене</span><strong>{price(car.price)}</strong>
   <div className="selection-actions"><RouteAnchor className="selection-red" href={details} aria-label={'Подробнее: '+title}>Подробнее</RouteAnchor><RouteAnchor href={'#/credit?car='+encodeURIComponent(car.id)}>К расчёту</RouteAnchor><RouteAnchor href={(used?'#/used?brand=':'#/catalog?brand=')+encodeURIComponent(car.brand)}>Все модели марки</RouteAnchor></div>
  </div>
 </article>
}
export function NewSelectionPage({query,used=false,...props}:{query:string;used?:boolean}&Props){
 const f=read(query,used),key=paramsFor(f),phone=useSyncExternalStore(subscribe,isPhone,()=>false)
 return <div className={'abc-new-selection'+(used?' abc-used-selection':'')}>
  <div className="selection-shell"><nav className="selection-crumb" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">Подбор авто</span></nav>
   <div className="selection-heading"><h1>Подбор авто - {used?'С пробегом':'Новые'}</h1><nav className="selection-tabs" aria-label="Категория автомобилей"><RouteAnchor href={used?otherTab(f,false):toHash(f)} aria-current={used?undefined:'page'}>Новые</RouteAnchor><RouteAnchor href={used?toHash(f,true):otherTab(f,true)} aria-current={used?'page':undefined}>С пробегом</RouteAnchor></nav></div>
   <SelectionResults key={(used?'used:':'new:')+key} f={f} query={key} phone={phone} used={used} {...props}/>
  </div>
  <SpecialOffers title="Спецпредложения"/>
  <div className="selection-shell selection-questions" style={{'--selection-room':cssAsset('selection-room')} as CSSProperties}>
   <div><h2>Остались вопросы?</h2><p>Где посмотреть контакты и информацию об автосалоне</p><RouteAnchor className="selection-red" href="#/contacts">Открыть контакты</RouteAnchor></div>
   <img src={asset('selection-person')} alt="" loading="lazy" decoding="async"/>
  </div>
 </div>
}
function SelectionResults({f,query,phone,used,...props}:{f:SelectionFilters;query:string;phone:boolean;used:boolean}&Props){
 const [draft,setDraft]=useState(f),[pages,setPages]=useState(1),[filtersOpen,setFiltersOpen]=useState(true)
 const refs=useRef<HTMLDivElement>(null),result=useRef<HTMLHeadingElement>(null),filter=useRef<HTMLFormElement>(null)
 const choices=options(draft), count=pages*(phone?3:6)
 const numericMileage=used&&f.mileage&&f.mileage!=='unknown'
 const rows=matchingRows(f,used)
 const title=(f.class==='vans'?'Фургоны':f.model?carTitle(cars.find(c=>c.id===f.model)!):f.brand?'Автомобили '+f.brand:'Подходящие автомобили')
 function jumpToResults(){requestAnimationFrame(()=>document.getElementById('selection-results-heading')?.focus())}
 function apply(e:FormEvent){e.preventDefault();navigateRoute(toHash(draft,used));setPages(1);jumpToResults()}
 function reset(){setDraft(empty);setPages(1);navigateRoute(used?usedSelectionLink:newSelectionLink)}
 return <>
  <form ref={filter} className="selection-filter" onSubmit={apply} aria-label="Фильтры подбора">
   <button className="selection-filter-toggle" type="button" aria-expanded={filtersOpen} aria-controls="selection-fields" onClick={()=>setFiltersOpen(o=>!o)}><span>☷ &nbsp;Фильтры</span><span aria-hidden="true">{filtersOpen?'⌃':'⌄'}</span></button>
   <div className={'selection-fields'+(filtersOpen?'':' closed')} id="selection-fields" inert={phone&&!filtersOpen}>
    {(used?usedKeys:newKeys).filter(k=>k!=='class'||!used).map(k=><label key={k}><span className="sr">{captions[k][0]}</span><select title={captions[k][1]} value={draft[k]} onChange={e=>{const next={...draft,[k]:e.target.value};if(k==='brand'){next.model='';next.trim=''}if(k==='model'&&!trimOptions(next).includes(next.trim))next.trim='';setDraft(next)}}><option value="">{captions[k][0]}</option>{choices[k].map(o=><option key={optionValue(o)} value={optionValue(o)}>{optionLabel(o)}</option>)}</select></label>)}
    <div className="selection-filter-actions"><button type="button" onClick={reset}>Сбросить</button><button className="selection-red" type="submit">Показать авто</button></div>
   </div>
  </form>
  <section className="selection-help" style={{'--selection-banner':cssAsset('selection-banner')} as CSSProperties} aria-labelledby="selection-help-title">
   <div><h2 id="selection-help-title">{used?'Подберите автомобиль с пробегом':'Подберите автомобиль под свои задачи'}</h2><ul><li>Поиск по марке и модели</li><li>Подбор в рамках бюджета</li><li>Сравнение характеристик</li><li>Ориентировочный расчёт кредита</li></ul></div>
   <aside><p>Начните с марки, типа кузова или бюджета.</p><button className="selection-red" type="button" onClick={()=>{setFiltersOpen(true);requestAnimationFrame(()=>filter.current?.querySelector('select')?.focus())}}>Помощь в подборе</button></aside>
  </section>
  <nav className="selection-chips" aria-label="Готовые варианты подбора">{groups.map(([text,k])=>{
   const cls=useCases.some(([,v])=>v===k),active=(cls?f.class:f.body)===k
   return <RouteAnchor key={k} href={toHash({...f,body:cls?'':active?'':k,class:cls&&!active?k:''},used)} aria-current={active?'true':undefined}>{text}</RouteAnchor>
  })}</nav>
  <section className="selection-results" aria-labelledby="selection-results-heading">
   <h2 id="selection-results-heading" ref={result} tabIndex={-1}>{title}{used&&f.year?' · '+f.year+' г.':''}{f.max&&<><br/>до {price(Number(f.max))}</>}</h2>
   <p className="selection-note" role="status">{rows.length?('Найдено моделей: '+rows.length+' · '):''}{used?'Модели для поиска, не объявления. Цены ориентировочные; наличие, пробег и состояние не подтверждены.':'Цены ориентировочные. Наличие и состояние не подтверждены.'}</p>
   {rows.length?<><div className="selection-list" id="new-selection-list" ref={refs}>{rows.slice(0,count).map(car=><SelectionCard car={car} query={query} used={used} key={car.id} {...props}/>)}</div>
    {count<rows.length&&<button className="selection-red selection-more" type="button" aria-controls="new-selection-list" onClick={()=>{setPages(p=>p+1);requestAnimationFrame(()=>refs.current?.querySelectorAll<HTMLAnchorElement>('h3 a')[count]?.focus({preventScroll:true}))}}>Показать ещё</button>}</>:<div className="selection-empty"><h3>По этим фильтрам ничего не найдено</h3><p>{f.class==='vans'?'В текущем каталоге нет грузовых фургонов. Посмотрите минивэны, если нужен пассажирский автомобиль.':numericMileage?'В каталоге пока нет подтверждённых показаний одометра. Выберите «Пробег не подтверждён» или уберите ограничение.':'Попробуйте увеличить бюджет или выбрать другой тип кузова.'}</p><button className="selection-red" type="button" onClick={reset}>Сбросить фильтры</button>{f.class==='vans'&&<RouteAnchor className="selection-vans-alt" href={toHash({...empty,body:'Минивэн'},used)}>Посмотреть минивэны</RouteAnchor>}</div>}
  </section>
 </>
}
