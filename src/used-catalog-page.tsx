import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import type {CSSProperties,FormEvent} from 'react'
import {bodies,cars,gears,MAX,MIN,price,STEP} from './data'
import type {Filters} from './data'
import {brandColumns,brandLogo} from './brands'
import {UsedCard} from './used-favorites'
import {Blog} from './front-lower'
import {compareLimit} from './vehicle-compare'
import {empty,fromUsedQuery,selectRows,usedHash,years} from './used-catalog-query'
import type {UsedFilters} from './used-catalog-query'
import './used-catalog-page.css'

const phoneColumns=[
 [...brandColumns[0],'Škoda','Chery','Dongfeng','GAC','Honda'],
 ['Mitsubishi','Renault','Toyota','Chevrolet','FAW','Great Wall','Hyundai','Changan','Datsun','Foton','Haval','Mazda','Ravon'],
 ['Zotye',...brandColumns[3],'Lada','Opel','Suzuki'],
] as const
const observe=(query:string)=>(fn:()=>void)=>{const m=matchMedia(query);m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const phone='(max-width:600px)', textOnly='(max-width:660px)'
const listenPhone=observe(phone),listenText=observe(textOnly)
export function UsedCatalogPage({query,saved,compare,toggle,toggleCompare}:{query:string;saved:string[];compare:string[];toggle:(id:string)=>void;toggleCompare:(id:string)=>void}){
 const f=fromUsedQuery(query), key=usedHash(f)
 const [draft,setDraft]=useState(f)
 useEffect(()=>setDraft(fromUsedQuery(key.split('?')[1]??'')),[key])
 const small=useSyncExternalStore(listenPhone,()=>matchMedia(phone).matches,()=>false)
 const words=useSyncExternalStore(listenText,()=>matchMedia(textOnly).matches,()=>false)
 const cols=words?phoneColumns:brandColumns
 const [page,setPage]=useState({key,step:1})
 const rows=selectRows(f), visible=(page.key===key?page.step:1)*(small?3:6)
 const options=cars.filter(c=>!draft.brand||c.brand===draft.brand)
 const result=useRef<HTMLElement>(null)
 const grid=useRef<HTMLDivElement>(null)
 const bottom=draft.min??0
 function apply(e:FormEvent){
  e.preventDefault()
  const hash=usedHash(draft);setPage({key:hash,step:1});navigateRoute(hash)
 }
 const filters=[
  f.brand&&[f.brand,{...f,brand:'',model:''}],
  f.model&&[cars.find(c=>c.id===f.model)?.model??f.model,{...f,model:''}],
  f.body&&[f.body,{...f,body:''}],
  f.gear&&[f.gear,{...f,gear:''}],
  f.year&&[String(f.year),{...f,year:0}],
  f.min&&['От '+price(f.min),{...f,min:0}],
  f.max!==MAX&&['До '+price(f.max),{...f,max:MAX}]
 ].filter(Boolean) as [string,UsedFilters][]
 const modelQuery=new URLSearchParams(key.split('?')[1]??'')
 modelQuery.set('from','used')
 return <div className="wrap catalog-fig used-catalog">
  <nav className="crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span>Авто с пробегом</span></nav>
  <h1>Авто с пробегом</h1>
  <section className="catalog-fig-select" aria-label="Поиск моделей автомобиля">
   <nav className="catalog-brand-nav" aria-label="Марки авто с пробегом"><ul className="brand-directory">
    {cols.map((col,ci)=><li className="brand-column" key={ci}><ul>{col.map((brand,ri)=><li key={brand}><RouteAnchor href={usedHash({...f,brand,model:''})} aria-current={f.brand===brand?'true':undefined}>{!words&&<img src={brandLogo(ci,ri)} alt="" width="38" height="38" loading="lazy"/>}<span>{brand}</span></RouteAnchor></li>)}</ul></li>)}
   </ul></nav>
   <form className="catalog-filter used-catalog-filter" onSubmit={apply} aria-label="Быстрый подбор авто">
    <h2>Быстрый подбор авто</h2>
    <div className="catalog-budget"><div><span>Цена</span><output>{price(bottom)} – {price(draft.max)}</output></div>
     <div className="catalog-range-track" style={{'--min-pct':100*bottom/MAX+'%','--max-pct':100*draft.max/MAX+'%'} as CSSProperties}>
      <input type="range" min={0} max={MAX} step={STEP} value={bottom} aria-label="Минимальная цена" aria-valuetext={price(bottom)} onChange={e=>setDraft({...draft,min:Math.min(Number(e.target.value),draft.max)})}/>
      <input type="range" min={0} max={MAX} step={STEP} value={draft.max} aria-label="Максимальная цена" aria-valuetext={price(draft.max)} onChange={e=>setDraft({...draft,max:Math.max(MIN,Number(e.target.value),bottom)})}/>
     </div><div className="catalog-budget-ticks" aria-hidden="true">{['0','500 т','1 млн','1,5 млн','2 млн','2,5 млн','3 млн','3,5 млн'].map(x=><span key={x}>{x}</span>)}</div>
    </div>
    <div className="catalog-fig-choices used-catalog-fields">
     <select aria-label="Модель" value={draft.model} onChange={e=>setDraft({...draft,model:e.target.value})}><option value="">Все модели</option>{options.map(c=><option key={c.id} value={c.id}>{draft.brand?c.model:c.brand+' '+c.model}</option>)}</select>
     <select aria-label="Год выпуска" value={draft.year} onChange={e=>setDraft({...draft,year:Number(e.target.value)})}><option value={0}>Любой год</option>{years.map(y=><option key={y} value={y}>{y}</option>)}</select>
     <select aria-label="Кузов" value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value as Filters['body']})}><option value="">Тип кузова</option>{bodies.map(v=><option key={v}>{v}</option>)}</select>
     <select aria-label="Коробка" value={draft.gear} onChange={e=>setDraft({...draft,gear:e.target.value as Filters['gear']})}><option value="">Коробка</option>{gears.map(v=><option key={v}>{v}</option>)}</select>
    </div>
    <button className="button" type="submit">Показать: {selectRows(draft).length}</button>
   </form>
  </section>
  <div className="used-catalog-summary"><strong ref={result} tabIndex={-1} aria-live="polite">Найдено моделей: {rows.length}</strong><RouteAnchor href="#/favorites?tab=used">Избранное с пробегом · {saved.length}</RouteAnchor></div>
  <p className="used-catalog-note">Подборка моделей для поиска, не объявления. Фото и цены справочные; пробег, состояние и наличие не подтверждены.</p>
  {filters.length>0&&<ul className="active-filters" aria-label="Применённые фильтры">{filters.map(([label,next])=><li key={label}><button type="button" aria-label={'Убрать фильтр: '+label} onClick={()=>{navigateRoute(usedHash(next));result.current?.focus()}}>{label} ×</button></li>)}</ul>}
  {rows.length?<><div className="car-grid catalog-fig-grid favorite-used-grid" id="used-catalog-results" ref={grid}>{rows.slice(0,visible).map(car=>
    <UsedCard car={car} key={car.id} href={'#/used/'+car.id+'?'+modelQuery} saved={saved.includes(car.id)} compare={compare.includes(car.id)} limit={compare.length>=compareLimit} toggle={()=>toggle(car.id)} toggleCompare={()=>toggleCompare(car.id)}/>)}</div>
   {visible<rows.length&&<button type="button" className="button catalog-more" aria-controls="used-catalog-results" onClick={()=>{setPage(x=>({key,step:(x.key===key?x.step:1)+1}));requestAnimationFrame(()=>grid.current?.querySelectorAll<HTMLAnchorElement>('h3 a')[visible]?.focus({preventScroll:true}))}}>Показать ещё</button>}
  </>:<div className="empty"><h2>Подходящих моделей нет</h2><p>Измените год, бюджет или другие фильтры.</p><RouteAnchor href={usedHash(empty)} className="button">Сбросить фильтры</RouteAnchor></div>}
  <Blog/>
  <section className="catalog-guide" aria-labelledby="used-guide-title">
   <div><h2 id="used-guide-title">Как выбирать автомобиль с пробегом</h2><p>Начните с модели и бюджета, а пробег и состояние проверяйте уже у конкретной машины. Сравните год и оснащение нескольких предложений, чтобы не ориентироваться на одну цену.</p></div>
   <div><h3>Что посмотреть при осмотре</h3><p>Сверьте документы и сведения об обслуживании. Осмотрите кузов и салон при дневном свете и проверьте работу оборудования на пробной поездке.</p></div>
   <div><h3>Что заложить в бюджет</h3><p>Кроме цены автомобиля учтите возможную диагностику, ближайшее обслуживание и расходники. Перед покупкой уточните список работ у сервиса.</p></div>
  </section>
 </div>
}
