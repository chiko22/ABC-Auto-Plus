import {RouteAnchor} from './route-link'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties} from 'react'
import {compareChoices,compareFields,compareHash,compareLimit,comparisonTabs} from './comparison-data'
import type {CompareEntry,CompareLists,CompareTab} from './comparison-data'
import './compare-page.css'

const basketHref=(tab:CompareTab)=>tab==='used'?'#/used':tab==='taxi'?'#/taxi':'#/catalog'
const favHref=(tab:CompareTab)=>'#/favorites?tab='+tab
function CompareCard({car,marked,toggleFavorite,remove}:{car:CompareEntry;marked:boolean;toggleFavorite:()=>void;remove:()=>void}){
 return <div className="compare-page-car">
  <div><h2><RouteAnchor href={car.href}>{car.name}</RouteAnchor></h2><p>{car.sub}</p></div>
  <div className="compare-page-tools">
   <button type="button" aria-label={'В избранном: '+car.name} aria-pressed={marked} onClick={toggleFavorite}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 4 13a5 5 0 0 1 7-7l1 1 1-1a5 5 0 0 1 7 7z"/></svg></button>
   <button type="button" aria-label={'Убрать из сравнения: '+car.name} onClick={remove}>×</button>
  </div>
  <RouteAnchor href={car.href} className="compare-page-photo" tabIndex={-1} aria-hidden="true"><img src={car.photo} alt="" decoding="async"/></RouteAnchor>
  {car.media&&<small>{car.media}</small>}
 </div>
}
export function ComparePage({tab,lists,favorites,toggle,favorite}:{tab:CompareTab;lists:CompareLists;favorites:CompareLists;toggle:(tab:CompareTab,id:string)=>void;favorite:(tab:CompareTab,id:string)=>void}){
 const ids=lists[tab],all=compareChoices(tab),[diff,setDiff]=useState(false),[query,setQuery]=useState(''),[offset,setOffset]=useState(0)
 const [picker,setPicker]=useState(false)
 const mobile=useRef<HTMLDivElement>(null),desktop=useRef<HTMLDivElement>(null),heading=useRef<HTMLHeadingElement>(null),tabs=useRef<HTMLElement>(null)
 useEffect(()=>{
  const rail=tabs.current,active=rail?.querySelector<HTMLElement>('[aria-current=page]')
  if(!rail||!active)return
  const reveal=()=>{const r=rail.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.right>r.right)rail.scrollLeft+=a.right-r.right;else if(a.left<r.left)rail.scrollLeft+=a.left-r.left}
  reveal()
  const observer=new ResizeObserver(reveal);observer.observe(rail);observer.observe(active)
  return()=>observer.disconnect()
 },[tab])
 const selected=ids.flatMap(id=>{const car=all.find(c=>c.id===id);return car?[car]:[]})
 const count=selected.length,isDiff=diff&&count>1
 const ordered=selected.map((_,i)=>selected[(i+offset)%count])
 const columns=Math.max(3,count)
 const fields=compareFields.filter(field=>!isDiff||new Set(selected.map(c=>c.fields[field])).size>1)
 const results=all.filter(c=>(c.name+' '+c.sub).toLocaleLowerCase('ru').normalize('NFD').replace(/\p{M}/gu,'').includes(query.trim().toLocaleLowerCase('ru').normalize('NFD').replace(/\p{M}/gu,'')))
 function step(direction:number,el=window.matchMedia('(max-width:660px)').matches?mobile.current:desktop.current){
  if(count<2||!el)return
  const end=el.scrollWidth-el.clientWidth
  if(end>2){
   const item=el.querySelector<HTMLElement>('.compare-page-mobile-col,.compare-page-car')
   const distance=(item?.getBoundingClientRect().width??180)+8
   const next=direction>0?(el.scrollLeft>=end-2?0:Math.min(end,el.scrollLeft+distance)):(el.scrollLeft<=2?end:Math.max(0,el.scrollLeft-distance))
   el.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }else setOffset(n=>(n+direction+count)%count)
 }
 function remove(id:string){
  const next=ordered.find(c=>c.id!==id)
  toggle(tab,id)
  requestAnimationFrame(()=>{
   const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('.abc-compare-page .compare-page-tools button[aria-label^="Убрать"]')).filter(e=>e.getClientRects().length)
   const target=next&&buttons.find(e=>e.getAttribute('aria-label')==='Убрать из сравнения: '+next.name)
   if(target)target.focus({preventScroll:true});else heading.current?.focus({preventScroll:true})
  })
 }
 const arrows=(visible:'desktop'|'mobile')=><div className={'compare-page-arrows compare-arrows-'+visible}><button type="button" aria-label="Предыдущий автомобиль" onClick={()=>step(-1)} disabled={count<2}>‹</button><button type="button" aria-label="Следующий автомобиль" onClick={()=>step(1)} disabled={count<2}>›</button></div>
 const difference=<label className="compare-page-difference"><input type="checkbox" checked={isDiff} disabled={count<2} onChange={e=>setDiff(e.target.checked)}/> Показать различия</label>
 const card=(car:CompareEntry)=><CompareCard car={car} marked={favorites[tab].includes(car.id)} toggleFavorite={()=>favorite(tab,car.id)} remove={()=>remove(car.id)}/>
 return <section className="abc-compare-page" data-compare-tab={tab} aria-labelledby="compare-page-title">
  <div className="compare-page-shell">
   <nav className="compare-page-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">Сравнение</span></nav>
   <div className="compare-page-heading"><h1 id="compare-page-title" tabIndex={-1} ref={heading}>Сравнение</h1>
    <nav className="compare-page-tabs" aria-label="Категория сравнения" ref={tabs}>{comparisonTabs.map(([key,label])=><RouteAnchor key={key} href={compareHash(key)} aria-current={key===tab?'page':undefined}>{label} <span>{lists[key].length}</span></RouteAnchor>)}</nav>
    {arrows('desktop')}
   </div>
   <div className="compare-page-status"><span role="status">Выбрано {count} из {compareLimit}</span><RouteAnchor href={favHref(tab)}>Избранное</RouteAnchor></div>
   {count>0?<><div className="compare-page-mobile-controls">{difference}{arrows('mobile')}</div>
    {isDiff&&!fields.length&&<p className="compare-page-note" role="status">У выбранных моделей нет различий по указанным характеристикам.</p>}
    <div className="compare-page-desktop" tabIndex={0} role="region" aria-label="Таблица сравнения" ref={desktop}>
     <table style={{'--compare-columns':columns} as CSSProperties}>
      <caption className="sr">{isDiff?'Различия автомобилей':'Характеристики автомобилей'}</caption>
      <colgroup>{Array.from({length:columns+1},(_,i)=><col key={i}/>)}</colgroup>
      <thead><tr><th scope="col"><div className="compare-page-labels"><strong>Автомобили</strong>{difference}</div></th>{ordered.map(c=><th scope="col" key={c.id}>{card(c)}</th>)}{Array.from({length:columns-count},(_,i)=><td className="compare-page-hole" aria-hidden="true" key={'empty'+i}/>)}</tr></thead>
      <tbody>{fields.map(field=><tr key={field}><th scope="row">{field}</th>{ordered.map(c=><td key={c.id}>{c.fields[field]}</td>)}{Array.from({length:columns-count},(_,i)=><td aria-hidden="true" key={i}/>)}</tr>)}</tbody>
     </table>
    </div>
    <div className="compare-page-mobile" style={{'--compare-field-count':fields.length} as CSSProperties} tabIndex={0} role="region" aria-label="Карточки сравнения, прокручиваются вбок" ref={mobile}>
     {ordered.map(c=><article className="compare-page-mobile-col" key={c.id}>{card(c)}{fields.length>0&&<dl>{fields.map(field=><div key={field}><dt>{field}</dt><dd>{c.fields[field]}</dd></div>)}</dl>}</article>)}
    </div>
   </>:<div className="compare-page-empty"><h2>Нет автомобилей для сравнения</h2><p>Добавьте до трёх моделей здесь или выберите их в каталоге.</p><div className="compare-page-empty-actions"><RouteAnchor className="button" href={basketHref(tab)}>Открыть каталог</RouteAnchor>{tab==='taxi'&&<button className="button secondary" type="button" onClick={()=>{toggle('taxi','taxi-granta');toggle('taxi','taxi-volkswagen-polo')}}>Добавить Granta и Polo</button>}</div></div>}
   <p className="compare-page-note">Параметры и цены справочные. Где нет данных, указано «Не указано».</p>
   <section className="compare-page-picker" aria-label="Управление списком">
    <button className="button secondary" type="button" aria-expanded={picker} aria-controls="compare-picker-fields" onClick={()=>setPicker(x=>!x)}>{picker?'Скрыть список моделей':'Изменить список моделей'}</button>
    <div id="compare-picker-fields" hidden={!picker} inert={!picker}>
     <label className="compare-page-input">Марка или модель <input type="search" value={query} placeholder="Найти автомобиль" onChange={e=>setQuery(e.target.value)}/></label>
     {count===compareLimit&&<p className="compare-page-note">Выбраны три модели. Уберите одну, чтобы добавить другую.</p>}
     <div className="compare-page-options" role="group" aria-label="Выбор автомобилей">{results.map(c=><label key={c.id}><input type="checkbox" checked={ids.includes(c.id)} disabled={count===compareLimit&&!ids.includes(c.id)} onChange={()=>toggle(tab,c.id)}/> {c.name}</label>)}</div>
     {!results.length&&<p role="status">Нет моделей с таким названием.</p>}
    </div>
   </section>
  </div>
 </section>
}
