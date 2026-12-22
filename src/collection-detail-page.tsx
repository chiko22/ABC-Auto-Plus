import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {useRef,useState,useSyncExternalStore} from 'react'
import type {CSSProperties,FormEvent,ReactNode} from 'react'
import {bodies,brands,gears,MAX,price,STEP} from './data'
import type {Brand,Car} from './data'
import {CollectionTile} from './collections-page'
import {collectionDirectory} from './collection-directory'
import type {Collection} from './collection-directory'
import {selectionModels} from './selection-query'

const hints:Record<string,[string,string,string]> = {
 family:['Сравните место для семьи','Возьмите на осмотр детское кресло и проверьте, как оно встаёт на задний ряд. Посмотрите, остаётся ли место для пассажира рядом.','Проверьте, помещается ли в багажник коляска или вещи для поездки без складывания задних сидений. Сравните комплектации: крепления, подушки безопасности и оснащение могут различаться.'],
 travel:['Подготовьтесь к дальней поездке','Сравните вместимость, обзор с водительского места и запас хода. Обратите внимание на размер колёс и возможность установки полноразмерной запаски.','Если маршрут проходит по плохой дороге, проверьте клиренс и тип привода именно у выбранной версии.'],
 city:['Прикиньте размеры для города','Сопоставьте габариты с привычным парковочным местом. На пробной поездке проверьте обзорность и удобство работы коробки в трафике.','Проверьте, хватает ли пространства для пассажиров и повседневного багажа.'],
 pickups:['Проверьте размеры грузовой платформы','Сравните длину кузова, высоту борта и полезную нагрузку конкретной версии.','Если нужен прицеп, уточните допустимую массу и совместимость сцепного устройства.'],
 minivans:['Оцените салон в поездке','Проверьте доступ к задним сиденьям и удобство их складывания.','Сравните место для багажа при всех поднятых сиденьях.'],
 crossovers:['Сравните оснащение кроссоверов','Посадка и багажник отличаются даже у моделей похожего размера. Сядьте за руль и попробуйте загрузить привычный багаж.','Тип привода и оснащение сверяйте по комплектации.'],
 vans:['Подберите кузов под груз','Уточните размеры грузового отсека, высоту проёма и допустимую нагрузку.','Пассажирский минивэн и грузовой фургон не взаимозаменяемы: выбирайте по задаче.'],
 hatch:['Сравните полезное пространство','Проверьте проём багажника и посмотрите, как складываются задние сиденья.','На пробной поездке оцените обзор назад и удобство парковки.'],
 offroad:['Сверьте возможности на плохой дороге','Уточните тип полного привода, клиренс и допустимую нагрузку именно у выбранного исполнения.','У подержанного автомобиля отдельно проверьте состояние днища и работу трансмиссии.'],
 budget:['Заложите бюджет с запасом','Сравнивайте не только цену модели. Учтите обслуживание, шины, страховку и другие расходы после покупки.','Цены здесь справочные; итоговую цену и наличие уточняйте до поездки.'],
 automatic:['Посмотрите работу коробки','Уточните, какая коробка стоит у нужной комплектации. На пробной поездке проверьте, насколько удобно трогаться и двигаться в пробке.','Автоматические коробки разных типов отличаются по обслуживанию.'],
 wagons:['Сравните багажники универсалов','Проверьте длину грузовой площадки и высоту порога. Для длинных вещей полезно попробовать сложить сиденья.','Оцените пространство, которое остаётся при пассажирах на заднем ряду.'],
}
const phoneQuery='(max-width: 660px)'
function listenPhone(fn:()=>void){const m=matchMedia(phoneQuery);m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const phone=()=>matchMedia(phoneQuery).matches
type State={makes:Brand[];min:number;max:number;body:string;gear:string}
function readFilters(query:string,cap:number){
 const p=new URLSearchParams(query)
 const number=(k:string,fallback:number)=>{
  const raw=p.get(k); const n=raw===null?fallback:Number(raw)
  return Number.isFinite(n)?Math.max(0,Math.min(cap,Math.round(n/STEP)*STEP)):fallback
 }
 const max=number('max',cap)
 return {makes:brands.filter(b=>p.getAll('brand').includes(b)),min:Math.min(number('min',0),max),max,body:bodies.find(x=>x===p.get('body'))??'',gear:gears.find(x=>x===p.get('gear'))??''}
}
function params(f:State,cap:number){
 const p=new URLSearchParams()
 brands.filter(b=>f.makes.includes(b)).forEach(b=>p.append('brand',b))
 if(f.min)p.set('min',String(f.min));if(f.max!==cap)p.set('max',String(f.max));if(f.body)p.set('body',f.body);if(f.gear)p.set('gear',f.gear)
 return p.toString()
}
function RelatedCollections({current}:{current:string}){
 const rail=useRef<HTMLDivElement>(null)
 const others=collectionDirectory.filter(x=>x.id!==current)
 function step(direction:number){
  const box=rail.current
  if(!box)return
  const cards=[...box.querySelectorAll('article')]
  if(!cards.length)return
  const end=box.scrollWidth-box.clientWidth
  const stops=cards.map(c=>c.offsetLeft-cards[0].offsetLeft)
  const next=direction>0?(box.scrollLeft>=end-2?0:stops.find(x=>x>box.scrollLeft+2)??end):(box.scrollLeft<=2?end:stops.slice().reverse().find(x=>x<box.scrollLeft-2)??0)
  box.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 return <section className="collection-related" aria-labelledby="collection-related-title">
  <div className="collection-related-head"><h2 id="collection-related-title">Другие подборки</h2><div>
   <button type="button" aria-controls="collection-related-rail" aria-label="Предыдущая подборка" onClick={()=>step(-1)}>‹</button>
   <button type="button" aria-controls="collection-related-rail" aria-label="Следующая подборка" onClick={()=>step(1)}>›</button>
  </div></div>
  <div className="collection-related-rail" id="collection-related-rail" ref={rail}>{others.map(x=><CollectionTile entry={x} key={x.id}/>)}</div>
 </section>
}
export function CollectionDetailPage({entry,query,renderCard}:{entry:Collection;query:string;renderCard:(car:Car,href:string)=>ReactNode}){
 const preset=entry.href.split('?')[1]??''
 const cap=Number(new URLSearchParams(preset).get('max'))||MAX
 const applied=readFilters(query,cap), current=params(applied,cap)
 return <div className="wrap catalog-fig collection-detail">
  <nav className="crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href="#/collections">Наши подборки</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">{entry.title}</span></nav>
  <h1>{entry.title}</h1>
  <CollectionResults key={entry.id+'?'+current} entry={entry} cap={cap} applied={applied} current={current} models={selectionModels(preset)} renderCard={renderCard}/>
  <section className="collection-detail-guide" aria-labelledby="collection-guide-title"><h2 id="collection-guide-title">{hints[entry.id][0]}</h2><p>{hints[entry.id][1]}</p><p>{hints[entry.id][2]}</p></section>
  <RelatedCollections key={entry.id} current={entry.id}/>
 </div>
}
function CollectionResults({entry,models,cap,applied,current,renderCard}:{entry:Collection;models:Car[];cap:number;applied:State;current:string;renderCard:(car:Car,href:string)=>ReactNode}){
 const [draft,setDraft]=useState(applied),[page,setPage]=useState(1)
 const small=useSyncExternalStore(listenPhone,phone,()=>false),limit=page*(small?3:6)
 const grid=useRef<HTMLDivElement>(null)
 const counts=new Map<Brand,number>()
 for(const c of models)counts.set(c.brand,(counts.get(c.brand)??0)+1)
 const rows=models.filter(c=>(applied.makes.length===0||applied.makes.includes(c.brand))&&(!applied.body||c.body===applied.body)&&(!applied.gear||c.gear===applied.gear)&&c.price>=applied.min&&c.price<=applied.max)
 const draftRows=models.filter(c=>(draft.makes.length===0||draft.makes.includes(c.brand))&&(!draft.body||c.body===draft.body)&&(!draft.gear||c.gear===draft.gear)&&c.price>=draft.min&&c.price<=draft.max)
 const bodyOptions=bodies.filter(x=>models.some(c=>c.body===x)),gearOptions=gears.filter(x=>models.some(c=>c.gear===x))
 const root='#/collections/'+entry.id
 const makeLink=(f:State)=>{const q=params(f,cap);return root+(q?'?'+q:'')}
 function submit(e:FormEvent){
  e.preventDefault();navigateRoute(makeLink(draft));setPage(1)
  requestAnimationFrame(()=>document.getElementById('collection-result-count')?.focus())
 }
 const p=new URLSearchParams(current);p.set('from','collection');p.set('collection',entry.id)
 const order=[...brands].sort((a,b)=>a.localeCompare(b,'ru'))
 return <>
  <form className="catalog-fig-select collection-detail-filter" onSubmit={submit} aria-label="Фильтры подборки">
   <fieldset className="collection-makes"><legend className="sr">Марки автомобилей</legend>
    <div>{order.map(brand=><label key={brand}><input type="checkbox" checked={draft.makes.includes(brand)} disabled={!counts.has(brand)&&!draft.makes.includes(brand)} onChange={e=>setDraft({...draft,makes:e.target.checked?[...draft.makes,brand]:draft.makes.filter(x=>x!==brand)})}/><span>{brand} ({counts.get(brand)??0})</span></label>)}</div>
   </fieldset>
   <div className="catalog-filter collection-range">
    <h2>Быстрый подбор авто</h2>
    <div className="catalog-budget"><div><span>Цена</span><output>{price(draft.min)} – {price(draft.max)}</output></div>
     <div className="catalog-range-track" style={{'--min-pct':100*draft.min/cap+'%','--max-pct':100*draft.max/cap+'%'} as CSSProperties}>
      <input type="range" min={0} max={cap} step={STEP} value={draft.min} aria-label="Минимальная цена" aria-valuetext={price(draft.min)} onChange={e=>setDraft({...draft,min:Math.min(Number(e.target.value),draft.max)})}/>
      <input type="range" min={0} max={cap} step={STEP} value={draft.max} aria-label="Максимальная цена" aria-valuetext={price(draft.max)} onChange={e=>setDraft({...draft,max:Math.max(Number(e.target.value),draft.min)})}/>
     </div><div className="catalog-budget-ticks" aria-hidden="true">{['0','0,5 млн','1 млн','1,5 млн',...(cap>1500000?['2 млн','2,5 млн','3 млн','3,5 млн']:[])].map(x=><span key={x}>{x}</span>)}</div>
    </div>
    <div className="catalog-fig-choices">
     <label><span className="sr">Тип кузова</span><select value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}><option value="">Тип кузова</option>{bodyOptions.map(x=><option key={x}>{x}</option>)}</select></label>
     <label><span className="sr">Коробка</span><select value={draft.gear} onChange={e=>setDraft({...draft,gear:e.target.value})}><option value="">Коробка</option>{gearOptions.map(x=><option key={x}>{x}</option>)}</select></label>
    </div>
    <button type="submit" className="button">Показать: {draftRows.length}</button>
   </div>
  </form>
  <section className="collection-detail-results" aria-label="Модели подборки">
   <div className="collection-result-line"><p id="collection-result-count" tabIndex={-1} role="status">Найдено моделей: {rows.length}</p>{current&&<RouteAnchor href={root}>Сбросить фильтры</RouteAnchor>}</div>
   {rows.length?<><div className="car-grid catalog-fig-grid" id="collection-models" ref={grid}>{rows.slice(0,limit).map(car=>renderCard(car,'#/car/'+car.id+'?'+p))}</div>
    {rows.length>limit&&<button className="button catalog-more" type="button" aria-controls="collection-models" onClick={()=>{setPage(x=>x+1);requestAnimationFrame(()=>grid.current?.querySelectorAll<HTMLAnchorElement>('h3 a')[limit]?.focus({preventScroll:true}))}}>Показать ещё</button>}</>:
    <div className="empty"><h2>{entry.id==='vans'?'Фургонов пока нет':'По этим фильтрам ничего не найдено'}</h2><p>{entry.id==='vans'?'В каталоге нет грузовых фургонов. Для пассажирских поездок можно посмотреть минивэны.':'Измените диапазон цен или отключите один из фильтров.'}</p><RouteAnchor className="button" href={entry.id==='vans'?'#/collections/minivans':current?root:'#/collections'}>{entry.id==='vans'?'Посмотреть минивэны':current?'Сбросить фильтры':'К списку подборок'}</RouteAnchor></div>}
  </section>
 </>
}
