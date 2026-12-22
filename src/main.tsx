import {seoForRoute,applySeoMetadata} from './seo-metadata'
import {useStructuredData} from './structured-data'
import {isWebRouteMode} from './route-mode'
import {initializeRoute,readRouteHash} from './route-mode'
import {navigateRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {Suspense,useEffect,useRef,useState,useSyncExternalStore} from 'react'
import type { FormEvent, ReactNode } from 'react'
import {createRoot} from 'react-dom/client'
import {prepareInitialPage,ModelPage,TrimPage,InsurancePage,ExpressCredit,CollectionsPage,CollectionDetailPage,EditorialBlog,EditorialArticle,ModelCreditPage,NotFoundPage,NewSelectionPage,ContactsPage,CustomerReviewsPage,TechcenterPage,AboutPage,CreditPage,UsedCatalogPage,UsedDetailPage,ComparePage,TaxiDetailPage,TaxiCreditPage} from './page-views'
import {compareHash,compareLimit} from './comparison-data'
import {frameVehicle} from './photo-framing'
import {cars,carImage,carMediaBadge,brands,bodies,gears,MIN,MAX,STEP,initial,asset,price,carTitle,catalogHash,parseFilters,filterCars,cssAsset} from './data'
import type {Car,Filters} from './data'
import {brandColumns,brandLogo} from './brands'
import './styles.css'
import './home-motion.css'
import './disclosure-motion.css'
import {useHomeMotion} from './home-motion'
import {Header} from './header'
import type {HeaderControls} from './header'
import {Hero} from './hero'
import {Collections,StockShowcase} from './front-showcase'
import {AutoCredit,CompetitorBanner,SpecialOffers} from './front-finance'
import {LowerHome,SiteFooter} from './front-lower'
import {homeTarget,scrollAndFocus,useRepeatHomeLinks} from './site-navigation'
import './home-responsive.css'
import './catalog-figma.css'
import './collection-detail-page.css'
import './favorites-figma.css'
import {TaxiFavorites} from './taxi-favorites'
import {UsedFavorites} from './used-favorites'
import {BrandHero,BrandModelsTitle,BrandTail,BrandTrade} from './brand-page'
import {creditFor} from './site-navigation'
import {FigmaPopups,useFigmaPopup} from './figma-popups'
import {useAppRoute,resolveRoute,staticRouteKeys} from './app-route'
import {routeHref} from './route-mode'
import {useSelections} from './selection-state'

type IconName = 'heart'|'left'|'right'|'down'|'menu'|'close'|'filter'|'engine'|'gear'|'drive'|'pin'|'check'|'grid'|'compare'
const icons:Record<IconName,string> = {
 heart:'M20.8 5.5a5.2 5.2 0 0 0-7.35 0L12 7l-1.45-1.5A5.2 5.2 0 1 0 3.2 13l1.4 1.4L12 22l7.4-7.6 1.4-1.4a5.2 5.2 0 0 0 0-7.5Z',
 left:'M19 12H5m7-7-7 7 7 7',right:'M5 12h14m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',
 menu:'M3 6h18M3 12h18M3 18h18',close:'m6 6 12 12M18 6 6 18',
 filter:'M4 7h16M4 17h16M9 4v6m6 4v6',engine:'M3 10h4l2-3h8l2 3h2v7h-3l-2 2H8l-2-3H3zM10 4h6m-3 0v3M3 8v10',
 gear:'M7 4v9h10V4m-5 0v16M5 4h4m1 0h4m1 0h4',
 drive:'M6 6v12m12-12v12m-8-6h4M3 3h6v5H3zM15 3h6v5h-6zM3 16h6v5H3zM15 16h6v5h-6z',
 pin:'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
 compare:'M4 3h6v18H4zM14 8h6v13h-6z',check:'m5 12 5 5L20 7',grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
}
function Icon({name,size=20}:{name:IconName;size?:number}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>
}
function SaveButton({car,saved,onToggle}:{car:Car;saved:boolean;onToggle:()=>void}){
 return <button type="button" className={'save icon-button'+(saved?' saved':'')} aria-pressed={saved} aria-label={(saved?'Убрать из избранного: ':'В избранное: ')+carTitle(car)} onClick={onToggle}><Icon name="heart" size={19}/></button>
}
type CompareProps={compare:string[];toggleCompare:(id:string)=>void}
function CompareButton({car,compare,toggleCompare}:{car:Car}&CompareProps){
 const picked=compare.includes(car.id),limited=!picked&&compare.length>=compareLimit
 return <button type="button" className="button secondary compare-pick" aria-pressed={picked} disabled={limited} aria-label={(picked?'Убрать из сравнения: ':'Сравнить: ')+carTitle(car)} onClick={()=>toggleCompare(car.id)}><Icon name="compare" size={17}/>{picked?'В сравнении':limited?'Лимит сравнения':'Сравнить'}</button>
}
function CarCard({car,saved,onToggle,back,...compareProps}: {car:Car;saved:boolean;onToggle:()=>void;back?:Filters}&CompareProps){
 const mediaLabel=carMediaBadge(car)
 const framing=frameVehicle(car.id)
 const href='#/car/'+car.id+(back?(catalogHash(back).split('?')[1]?'?'+catalogHash(back).split('?')[1]:''):'')
 return <article className="car-card">
  <div className="car-head"><div><span className="card-kicker">{car.body} · {car.year}</span><h3><RouteAnchor href={href}>{carTitle(car)}</RouteAnchor></h3><p>{car.trim}</p></div><SaveButton car={car} saved={saved} onToggle={onToggle}/></div>
  <RouteAnchor href={href} tabIndex={-1} aria-hidden="true" className={'car-photo'+(car.catalogPhoto?' photo-exemplar':'')+(framing?' is-framed':'')}>{mediaLabel&&<span className="car-badge">{mediaLabel}</span>}<img src={carImage(car)} alt="" loading="lazy" decoding="async" style={framing}/></RouteAnchor>
  <ul className="spec-strip" aria-label="Характеристики"><li><Icon name="engine" size={16}/>{car.hp} л. с.</li><li><Icon name="gear" size={16}/>{car.gear}</li><li><Icon name="drive" size={16}/>{car.drive}</li></ul>
  <div className="car-price"><strong>{price(car.price)}</strong>{car.old&&<del>{price(car.old)}</del>}</div>
  <div className="card-actions"><RouteAnchor href={href} className="button secondary card-action" aria-label={'Подробнее: '+carTitle(car)}>Подробнее <Icon name="right" size={17}/></RouteAnchor><CompareButton car={car} {...compareProps}/></div>
 </article>
}
type SelectedProps={saved:string[];toggle:(id:string)=>void}&CompareProps
function CarGrid({rows,saved,toggle,back,...compareProps}:{rows:Car[];back?:Filters}&SelectedProps){
 return <div className="car-grid">{rows.map(car=><CarCard key={car.id} car={car} saved={saved.includes(car.id)} onToggle={()=>toggle(car.id)} back={back} {...compareProps}/>)}</div>
}
function Fields({f,set,showBrand=true,compact=false}: {f:Filters;set:(f:Filters)=>void;showBrand?:boolean;compact?:boolean}){
 return <>
  <label className="range"><span>Бюджет до <strong>{price(f.max)}</strong></span>
   <input type="range" min={MIN} max={MAX} step={STEP} value={f.max} aria-label="Максимальная цена" aria-valuetext={price(f.max)} onChange={e=>set({...f,max:Number(e.target.value)})} />
   <small><span>{price(MIN)}</span><span>{price(MAX)}</span></small>
  </label>
  <div className="fields">
   {showBrand&&<label>Марка<select aria-label="Марка" value={f.brand} onChange={e=>set({...f,brand:e.target.value as Filters['brand']})}><option value="">Все марки</option>{brands.map(v=><option key={v}>{v}</option>)}</select></label>}
   <label>{!compact&&"Кузов"}<select aria-label="Кузов" value={f.body} onChange={e=>set({...f,body:e.target.value as Filters['body']})}><option value="">{compact?"Все типы кузова":"Все типы"}</option>{bodies.map(v=><option key={v}>{v}</option>)}</select></label>
   <label>{!compact&&"Коробка"}<select aria-label="Коробка" value={f.gear} onChange={e=>set({...f,gear:e.target.value as Filters['gear']})}><option value="">{compact?"Любая коробка":"Любая"}</option>{gears.map(v=><option key={v}>{v}</option>)}</select></label>
  </div>
 </>
}
// The phone artboard has an independent three-column text directory.
const phoneBrandColumns=[
 [...brandColumns[0],'Škoda','Chery','Dongfeng','GAC','Honda'],
 ['Mitsubishi','Renault','Toyota','Chevrolet','FAW','Great Wall','Hyundai','Changan','Datsun','Foton','Haval','Mazda','Ravon'],
 ['Zotye',...brandColumns[3],'Lada','Opel','Suzuki'],
] as const
const textBrandsQuery=()=>matchMedia('(max-width: 660px)')
const subscribeTextBrands=(fn:()=>void)=>{const m=textBrandsQuery();m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const hasTextBrands=()=>textBrandsQuery().matches
function QuickFilters(){
 const [f,set]=useState(initial)
 const textBrands=useSyncExternalStore(subscribeTextBrands,hasTextBrands,()=>false)
 const columns=textBrands?phoneBrandColumns:brandColumns
 const search=(e:FormEvent)=>{e.preventDefault();navigateRoute(catalogHash(f))}
 return <section className="wrap quick quick-full" id="quick" aria-labelledby="quick-title">
  <nav className="quick-brands" aria-label="Марки автомобилей">
   <ul className="brand-directory">
    {columns.map((col,ci)=><li className="brand-column" key={ci}><ul>{col.map((brand,ri)=><li key={brand}><RouteAnchor href={catalogHash({...f,brand})}>{!textBrands&&<img src={brandLogo(ci,ri)} alt="" width="38" height="38" loading="lazy" decoding="async"/>}<span>{brand}</span></RouteAnchor></li>)}</ul></li>)}
   </ul>
  </nav>
  <form onSubmit={search} className="quick-form">
   <h2 id="quick-title">Быстрый подбор авто</h2><Fields f={f} set={set} showBrand={false} compact={textBrands}/>
   <button className="button" type="submit">Показать: {filterCars(f).length} <Icon name="right" size={18}/></button>
  </form>
 </section>
}
function Home(props:SelectedProps & {openComparison:(button:HTMLButtonElement)=>void}){
 const root=useRef<HTMLDivElement>(null)
 useHomeMotion(root)
 return <div className="abc-home" ref={root}><Hero/><QuickFilters/><StockShowcase {...props}/><Collections/>
  <CompetitorBanner/><SpecialOffers/><AutoCredit/><LowerHome/>
 </div>
}
function Crumbs({children}:{children:ReactNode}){return <nav className="crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span>{children}</nav>}
function Empty({title,text,action,href,secondary}:{title:string;text:string;action:string;href:string;secondary?:{label:string;href:string}}){
 return <div className="empty"><div><Icon name="grid" size={24}/></div><h2>{title}</h2><p>{text}</p><RouteAnchor href={href} className="button">{action}<Icon name="right" size={17}/></RouteAnchor>{secondary&&<RouteAnchor className="text-link" href={secondary.href}>{secondary.label}</RouteAnchor>}</div>
}
const catalogPhone=()=>matchMedia('(max-width: 600px)')
const listenCatalogPhone=(fn:()=>void)=>{const m=catalogPhone();m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const isCatalogPhone=()=>catalogPhone().matches
function CatalogCard({car,saved,toggle,compare,toggleCompare,back,detailHref}:{car:Car;back:Filters;detailHref?:string}&SelectedProps){
 const showPopup=useFigmaPopup()
 const title=carTitle(car), query=catalogHash(back).split('?')[1], href=detailHref??('#/car/'+car.id+(query?'?'+query:''))
 const framed=frameVehicle(car.id)
 const picked=compare.includes(car.id)
 return <article className="car-card catalog-fig-card">
  <div className="catalog-card-head"><div><h3><RouteAnchor href={href}>{title}</RouteAnchor></h3><p>{car.trim}</p></div>
   <div className="catalog-card-tools">
    <button type="button" aria-label={(picked?'Убрать из сравнения: ':'Сравнить: ')+title} aria-pressed={picked} disabled={!picked&&compare.length>=compareLimit} onClick={()=>toggleCompare(car.id)}><Icon name="compare" size={21}/></button>
    <SaveButton car={car} saved={saved.includes(car.id)} onToggle={()=>toggle(car.id)}/>
   </div>
  </div>
  <div className="catalog-card-picture" style={{backgroundImage:cssAsset('fig-stock-city')}}>
   <RouteAnchor href={href} aria-label={'Фото: '+title} className={'car-photo catalog-card-photo'+(framed?' is-framed':'')}><img src={carImage(car)} alt="" style={framed} loading="lazy" decoding="async"/></RouteAnchor>
   <div className="catalog-card-caption">
    <span className="catalog-media-tag">{carMediaBadge(car)??car.body}</span>
    <ul><li><Icon name="check" size={13}/>{car.year} г.</li><li><Icon name="check" size={13}/>{car.body}</li><li><Icon name="check" size={13}/>{car.color}</li></ul>
   </div>
  </div>
  <div className="catalog-card-price car-price"><strong>{price(car.price)}</strong><span>Ориентир по цене</span></div>
  <ul className="catalog-card-specs spec-strip" aria-label="Характеристики"><li><Icon name="engine" size={16}/>{car.hp} л. с.</li><li>{car.engine}</li><li><Icon name="gear" size={16}/>{car.gear==='Автомат'?'АКПП':'МКПП'}</li><li><Icon name="drive" size={16}/>{car.drive}</li></ul>
  <div className="catalog-card-actions">
   <button type="button" aria-label={'Забронировать авто: '+title} onClick={e=>showPopup('reserve',e.currentTarget,car)}>Резерв онлайн</button>
   <RouteAnchor href={creditFor(car.id)} aria-label={'К расчёту: '+title}>К расчёту</RouteAnchor>
   <RouteAnchor href={href} aria-label={'Подробнее: '+title}>Подробнее</RouteAnchor>
  </div>
 </article>
}
function CatalogGuide(){return <section className="catalog-guide" aria-labelledby="catalog-guide-title">
 <div><h2 id="catalog-guide-title">Как выбрать автомобиль</h2><p>Начните с задач, для которых нужен автомобиль: город, семейные поездки или дальние маршруты. Для города сравните габариты и тип коробки, а для регулярных поездок с пассажирами обратите внимание на удобство заднего ряда и объём багажника.</p></div>
 <div><h3>Сравните несколько моделей</h3><p>Выберите кузов, коробку и диапазон цен, затем добавьте до трёх моделей к сравнению. Если ещё не определились с маркой, оставьте в списке все марки. Избранное позволит вернуться к выбранным моделям после перезагрузки.</p></div>
 <div><h3>Проверьте комплектацию и расходы</h3><p>Фото показывают модель, а не конкретный автомобиль в продаже. Цены в каталоге служат ориентиром. Уточняйте комплектацию, наличие и итоговую цену перед покупкой. В расчёте автокредита можно оценить размер взноса и сумму кредита без обещания ставки.</p></div>
 </section>}
function Catalog({query,...props}:{query:string}&SelectedProps){
 const current=parseFilters(query)
 const filterKey=catalogHash({...current,sort:'default'})
 const pageKey=catalogHash(current)
 const [draft,setDraft]=useState(current)
 useEffect(()=>setDraft(parseFilters(filterKey.split('?')[1]??'')),[filterKey])
 const phone=useSyncExternalStore(listenCatalogPhone,isCatalogPhone,()=>false)
 const textBrands=useSyncExternalStore(subscribeTextBrands,hasTextBrands,()=>false)
 const count=phone?3:6
 const [more,setMore]=useState({key:pageKey,step:1})
 const visible=(more.key===pageKey?more.step:1)*count
 const matches=filterCars(current)
 const resultCount=useRef<HTMLElement>(null)
 const focusAfterFilter=useRef<string|null>(null)
 useEffect(()=>{
  if(focusAfterFilter.current!==pageKey)return
  focusAfterFilter.current=null
  const frame=requestAnimationFrame(()=>resultCount.current?.focus())
  return ()=>cancelAnimationFrame(frame)
 },[pageKey])
 const chips: {key:keyof Omit<Filters,'sort'>;label:string;remove:string;expand:string}[]=[]
 if(current.brand)chips.push({key:'brand',label:current.brand,remove:'Убрать марку: '+current.brand,expand:'Искать среди всех марок'})
 if(current.body)chips.push({key:'body',label:current.body,remove:'Убрать тип кузова: '+current.body,expand:'Искать среди всех типов кузова'})
 if(current.gear)chips.push({key:'gear',label:current.gear,remove:'Убрать тип коробки: '+current.gear,expand:'Искать с любой коробкой'})
 if(current.min)chips.push({key:'min',label:'От '+price(current.min),remove:'Сбросить нижнюю границу цены',expand:'Включить более дешёвые модели'})
 if(current.max!==MAX)chips.push({key:'max',label:'До '+price(current.max),remove:'Сбросить ограничение по бюджету',expand:'Расширить бюджет'})
 const without=(key:typeof chips[number]['key'])=>({...current,[key]:initial[key]})
 const broader=matches.length?undefined:chips.map(chip=>({label:chip.expand,f:without(chip.key)})).find(option=>filterCars(option.f).length>0)
 const clear=catalogHash({...initial,sort:current.sort})
 const apply=(e:FormEvent)=>{e.preventDefault();setMore({key:catalogHash({...draft,sort:current.sort}),step:1});navigateRoute(catalogHash({...draft,sort:current.sort}))}
 const cols=textBrands?phoneBrandColumns:brandColumns
 const bottom=draft.min??0
 const brand=current.brand
 return <>{brand&&<BrandHero brand={brand}/>}<div className={'wrap catalog-fig'+(brand?' brand-lineup':'')}>
  {!brand&&<><Crumbs><span>Каталог авто</span></Crumbs>
  <h1 aria-label="Каталог автомобилей">Каталог авто</h1></>}
  {brand&&<BrandModelsTitle brand={brand}/>}
  <section className="catalog-fig-select" aria-label="Подбор автомобилей">
   {!brand&&<nav className="catalog-brand-nav" aria-label="Марки в каталоге"><ul className="brand-directory">
    {cols.map((col,ci)=><li className="brand-column" key={ci}><ul>{col.map((brand,ri)=><li key={brand}><RouteAnchor href={catalogHash({...current,brand})} aria-current={current.brand===brand?'true':undefined}>{!textBrands&&<img src={brandLogo(ci,ri)} alt="" width="38" height="38" loading="lazy" decoding="async"/>}<span>{brand}</span></RouteAnchor></li>)}</ul></li>)}
   </ul></nav>}
   <form className="catalog-filter" onSubmit={apply}>
    <h2>Быстрый подбор авто</h2>
    <div className="catalog-budget"><div><span>Цена</span><output>{price(bottom)} – {price(draft.max)}</output></div>
     <div className="catalog-range-track" style={{'--min-pct':100*bottom/MAX+'%','--max-pct':100*draft.max/MAX+'%'} as import('react').CSSProperties}>
      <input type="range" min={0} max={MAX} step={STEP} value={bottom} aria-label="Минимальная цена" aria-valuetext={price(bottom)} onChange={e=>setDraft({...draft,min:Math.min(Number(e.target.value),draft.max)})}/>
      <input type="range" min={0} max={MAX} step={STEP} value={draft.max} aria-label="Максимальная цена" aria-valuetext={price(draft.max)} onChange={e=>setDraft({...draft,max:Math.max(MIN,Number(e.target.value),bottom)})}/>
     </div><div className="catalog-budget-ticks" aria-hidden="true">{['0','500 т','1 млн','1,5 млн','2 млн','2,5 млн','3 млн','3,5 млн'].map(t=><span key={t}>{t}</span>)}</div>
    </div>
    <div className="catalog-fig-choices">
     <label><span className="sr">Кузов</span><select aria-label="Кузов" value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value as Filters['body']})}><option value="">Тип кузова</option>{bodies.map(v=><option key={v}>{v}</option>)}</select></label>
     <label><span className="sr">Коробка</span><select aria-label="Коробка" value={draft.gear} onChange={e=>setDraft({...draft,gear:e.target.value as Filters['gear']})}><option value="">Коробка</option>{gears.map(v=><option key={v}>{v}</option>)}</select></label>
    </div>
    <button type="submit" className="button">Показать: {filterCars(draft).length}</button>
   </form>
  </section>
  <div className="catalog-results-bar results-bar"><strong ref={resultCount} tabIndex={-1} aria-live="polite">Найдено: {matches.length}</strong>
   <div className="catalog-results-controls">
    <label><span className="sr">Марка</span><select aria-label="Марка" value={current.brand} onChange={e=>{navigateRoute(catalogHash({...current,brand:e.target.value as Filters['brand']}))}}><option value="">Все марки</option>{brands.map(v=><option key={v}>{v}</option>)}</select></label>
    <label><span className="sr">Сортировка</span><select aria-label="Сортировка" value={current.sort} onChange={e=>{navigateRoute(catalogHash({...current,sort:e.target.value as Filters['sort']}))}}><option value="default">По умолчанию</option><option value="low">Сначала дешевле</option><option value="high">Сначала дороже</option></select></label>
    {chips.length>0&&<RouteAnchor href={clear} className="link-button">Сбросить</RouteAnchor>}
   </div>
  </div>
  {chips.length>0&&<ul className="active-filters" aria-label="Применённые фильтры">{chips.map(chip=><li key={chip.key}><button type="button" aria-label={chip.remove} onClick={()=>{const next=catalogHash(without(chip.key));focusAfterFilter.current=next;navigateRoute(next)}}>{chip.label} <Icon name="close" size={15}/></button></li>)}</ul>}
  {matches.length?<><div className="car-grid catalog-fig-grid" id="catalog-results">{matches.slice(0,visible).map(car=><CatalogCard car={car} key={car.id} back={current} {...props}/>)}</div>
   {visible<matches.length&&<button type="button" className="button catalog-more" aria-controls="catalog-results" onClick={()=>{setMore(x=>({key:pageKey,step:(x.key===pageKey?x.step:1)+1}));requestAnimationFrame(()=>document.querySelectorAll<HTMLElement>('#catalog-results h3 a')[visible]?.focus({preventScroll:true}))}}>Показать ещё</button>}
  </>:<Empty title="Ничего не найдено" text={broader?'Можно изменить одно условие и сохранить остальные фильтры.':'Попробуй расширить поиск: сбрось фильтры или выбери другие условия.'} action={broader?broader.label:'Показать все авто'} href={broader?catalogHash(broader.f):clear} secondary={broader?{label:'Показать все авто',href:clear}:undefined}/>}
  {!brand&&<CatalogGuide/>}
 </div>{brand&&<><BrandTrade brand={brand}/><BrandTail brand={brand}/></>}
 </>
}
function Details({car,query,saved,toggle,...compareProps}:{car:Car;query:string}&SelectedProps){
 const selected=saved.includes(car.id)
 const similar=cars.filter(c=>c.id!==car.id).sort((a,b)=>Number(b.body===car.body)-Number(a.body===car.body)||Math.abs(a.price-car.price)-Math.abs(b.price-car.price)).slice(0,3)
 return <ModelPage key={car.id} car={car} query={query} controls={<>
  <button className={'button detail-save secondary'+(selected?' saved':'')} type="button" aria-pressed={selected} onClick={()=>toggle(car.id)}><Icon name="heart" size={18}/>{selected?'Убрать из избранного':'В избранное'}</button>
  <CompareButton car={car} {...compareProps}/>
 </>} similar={<CarGrid rows={similar} saved={saved} toggle={toggle} {...compareProps}/>}/>
}
const favoriteTabs=[{id:'new',label:'Новые авто'},{id:'used',label:'С пробегом'},{id:'taxi',label:'Такси'}] as const
function Favorites({query,usedSaved,toggleUsed,usedCompare,toggleUsedCompare,taxiSaved,toggleTaxi,taxiCompare,toggleTaxiCompare,...props}:{query:string;usedSaved:string[];toggleUsed:(id:string)=>void;usedCompare:string[];toggleUsedCompare:(id:string)=>void;taxiSaved:string[];toggleTaxi:(id:string)=>void;taxiCompare:string[];toggleTaxiCompare:(id:string)=>void}&SelectedProps){
 const tab=new URLSearchParams(query).get('tab')
 const active=favoriteTabs.find(t=>t.id===tab)??favoriteTabs[0]
 const rows=props.saved.flatMap(id=>{const car=cars.find(c=>c.id===id);return car?[car]:[]})
 const grid=useRef<HTMLDivElement>(null)
 const emptyLink=useRef<HTMLAnchorElement>(null)
 const pendingFocus=useRef<number|null>(null)
 useEffect(()=>{
  const i=pendingFocus.current
  if(i===null)return
  pendingFocus.current=null
  const hearts=grid.current?.querySelectorAll<HTMLButtonElement>('.save')
  const target=hearts?.[Math.min(i,hearts.length-1)]??emptyLink.current
  target?.focus({preventScroll:true})
 },[rows.length])
 const emptyText=active.id==='used'?'Здесь пока нет сохранённых автомобилей с пробегом.':active.id==='taxi'?'Здесь пока нет сохранённых автомобилей для такси.':'Нажми на сердечко в каталоге или карточке модели, чтобы сохранить авто.'
 return <div className="wrap catalog-fig favorites-fig">
  <Crumbs><span>Избранное</span></Crumbs>
  <header className="favorites-heading">
   <h1>Избранное</h1>
   <nav className="favorites-tabs" aria-label="Категории избранного">{favoriteTabs.map(t=><RouteAnchor key={t.id} className="favorites-tab" href={t.id==='new'?'#/favorites':'#/favorites?tab='+t.id} aria-current={active.id===t.id?'page':undefined}>{t.label} <span>{t.id==='new'?rows.length:t.id==='used'?usedSaved.length:taxiSaved.length}</span></RouteAnchor>)}</nav>
   <p className="favorites-count" aria-live="polite">В избранном <strong>{rows.length+usedSaved.length+taxiSaved.length} авто</strong></p>
  </header>
  <section aria-labelledby="favorites-section-title">
   <h2 id="favorites-section-title" className={active.id==='new'?undefined:'favorites-section-heading'}>{active.id==='used'?(usedSaved.length?'Сохранённые авто с пробегом':'Рекомендации: авто с пробегом'):active.id==='taxi'?(taxiSaved.length?'Сохранённые модели для такси':'Рекомендации для такси'):active.label}</h2>
   {active.id==='used'?<UsedFavorites saved={usedSaved} compare={usedCompare} toggle={toggleUsed} toggleCompare={toggleUsedCompare}/>:active.id==='taxi'?<TaxiFavorites saved={taxiSaved} toggle={toggleTaxi} compare={taxiCompare} toggleCompare={toggleTaxiCompare}/>:active.id==='new'&&rows.length>0?<><div className="car-grid catalog-fig-grid favorites-grid" ref={grid}>
    {rows.map((car,i)=><CatalogCard key={car.id} car={car} back={initial} {...props} toggle={id=>{pendingFocus.current=i;props.toggle(id)}}/>)}
   </div><p className="favorites-note">Список хранится в этом браузере. Цены ориентировочные; состояние и наличие автомобилей не подтверждены.</p></>:
   <div className="empty favorites-empty">
    <span className="favorites-empty-icon"><Icon name="heart" size={26}/></span>
    <h3>{active.id==='new'?'В избранном пока ничего нет':'Пока нет сохранённых авто'}</h3><p>{emptyText}</p>
    <RouteAnchor ref={emptyLink} href="#/catalog" className="button">Открыть каталог <Icon name="right" size={17}/></RouteAnchor>
   </div>}
  </section>
 </div>
}

function PageContent({route,selection,openComparison}:{
 route:ReturnType<typeof useAppRoute>
 selection:ReturnType<typeof useSelections>
 openComparison:(button:HTMLButtonElement)=>void
}){
 const {path,query,tab}=route
 const {new:newCars,used,taxi,comparisons,favorites,toggleComparison,toggleFavorite}=selection
 switch(route.kind){
  case 'home':return <Home {...newCars} openComparison={openComparison}/>
  case 'compare':return <ComparePage key={tab} tab={tab} lists={comparisons} favorites={favorites} toggle={toggleComparison} favorite={toggleFavorite}/>
  case 'collections':return <CollectionsPage/>
  case 'collection':return <CollectionDetailPage key={route.collection.id} entry={route.collection} query={query}
   renderCard={(car,href)=><CatalogCard key={car.id} car={car} detailHref={href} back={initial} {...newCars}/>}/>
  case 'contacts':return <ContactsPage/>
  case 'selection':return <NewSelectionPage query={query} used={tab==='used'} {...(tab==='used'?used:newCars)}/>
  case 'reviews':return <CustomerReviewsPage/>
  case 'techcenter':return <TechcenterPage/>
  case 'about':return <AboutPage/>
  case 'insurance':return <InsurancePage/>
  case 'credit-program':return <ExpressCredit key={path} variant={route.variant}/>
  case 'credit':return <CreditPage query={query}/>
  case 'taxi':{
   const plannedId=new URLSearchParams(query).get('car')??undefined
   return <TaxiCreditPage key={plannedId??'list'} plannedId={plannedId} {...taxi}/>
  }
  case 'taxi-detail':{
   const {model}=route
   return <TaxiDetailPage key={model.id} model={model} query={query} saved={taxi.saved.includes(model.id)}
    toggle={()=>taxi.toggle(model.id)} compared={taxi.compare.includes(model.id)} compareFull={taxi.compare.length>=compareLimit}
    toggleCompare={()=>taxi.toggleCompare(model.id)}/>
  }
  case 'used':return <UsedCatalogPage query={query} {...used}/>
  case 'blog':return <EditorialBlog query={query}/>
  case 'catalog':return <Catalog query={query} {...newCars}/>
  case 'favorites':return <Favorites query={query} usedSaved={used.saved} toggleUsed={used.toggle} usedCompare={used.compare}
   toggleUsedCompare={used.toggleCompare} taxiSaved={taxi.saved} toggleTaxi={taxi.toggle} taxiCompare={taxi.compare}
   toggleTaxiCompare={taxi.toggleCompare} {...newCars}/>
  case 'article':return <EditorialArticle key={route.article.id} article={route.article} query={query}/>
  case 'used-detail':return <UsedDetailPage key={route.car.id} car={route.car} query={query} {...used}/>
  case 'model-credit':return <ModelCreditPage key={route.car.id} car={route.car} query={query}
   renderCard={car=><CatalogCard key={car.id} car={car} back={initial} {...newCars}/>}/>
  case 'car':return <Details car={route.car} query={query} {...newCars}/>
  case 'trim':{
   const {car,variant}=route
   const similar=cars.filter(c=>c.id!==car.id).sort((a,b)=>Math.abs(a.price-car.price)-Math.abs(b.price-car.price)).slice(0,3)
   return <TrimPage key={path} car={car} query={query} variant={variant} similar={<CarGrid rows={similar} {...newCars}/>}/>
  }
  case 'not-found':return <NotFoundPage/>
 }
}

function App(){
 useRepeatHomeLinks()
 const route=useAppRoute()
 const {path,query,tab,activeBrand,title}=route
 const selection=useSelections()
 const {favorites,comparisons,toggleComparison}=selection
 const currentCompare=comparisons[tab]
 const first=useRef(true)
 const main=useRef<HTMLElement>(null)
 const headerControls=useRef<HeaderControls>(null)

 useEffect(()=>{
  if(!first.current){
   window.scrollTo({top:0,behavior:'instant'})
   main.current?.focus({preventScroll:true})
  }
  first.current=false
 },[path,activeBrand])
 useEffect(()=>{
  if(path!=='/')return
  const section=homeTarget('#/?'+query)
  if(!section)return
  const frame=requestAnimationFrame(()=>{if(section.isConnected)scrollAndFocus(section)})
  return ()=>cancelAnimationFrame(frame)
 },[path,query])
 useEffect(()=>{
  if(isWebRouteMode){applySeoMetadata(seoForRoute(route));document.getElementById('root')?.removeAttribute('data-prerendered')}
  else document.title=title+' · ABC Auto+'
 },[path,query,title])

 useStructuredData(route)

 const loading=<p className="route-loading" role="status">Загрузка страницы…</p>
 const openComparison=(button:HTMLButtonElement)=>headerControls.current?.openCompare(button)
 if(route.kind==='not-found')return <main id="main" tabIndex={-1} ref={main}><Suspense fallback={loading}><NotFoundPage/></Suspense></main>
 const home=route.kind==='home'
 return <>
  <RouteAnchor href="#main" className="skip" onClick={e=>{e.preventDefault();main.current?.focus()}}>К содержимому</RouteAnchor>
  <Header path={path} query={query} count={favorites.new.length+favorites.used.length+favorites.taxi.length}
   compare={currentCompare} toggleCompare={id=>toggleComparison(tab,id)} compareTab={tab} compareHref={compareHash(tab)} controlsRef={headerControls}/>
  <main id="main" tabIndex={-1} ref={main}><Suspense fallback={loading}><PageContent route={route} selection={selection} openComparison={openComparison}/></Suspense></main>
  <SiteFooter home={home} catalog={!home}/>
  {route.dock&&currentCompare.length>=2&&
   <div className="mobile-compare-dock"><button type="button" className="button mobile-compare-shortcut" aria-controls="header-dialog" aria-haspopup="dialog"
    onClick={e=>openComparison(e.currentTarget)}><Icon name="compare" size={18}/>Сравнить {currentCompare.length} авто</button></div>}
 </>
}

initializeRoute()
if(isWebRouteMode){
 const buildWindow=window as Window & {__ABC_BUILD_SNAPSHOT__?:boolean;__ABC_STATIC_ROUTES__?:{url:string;key:string;title:string;description:string;robots:string}[]}
 if(buildWindow.__ABC_BUILD_SNAPSHOT__)buildWindow.__ABC_STATIC_ROUTES__=staticRouteKeys().map(key=>{const m=seoForRoute(resolveRoute('#'+key));return{url:routeHref('#'+key)!,...m}})
}
const entry=document.getElementById('root')!
const mount=()=>createRoot(entry).render(<FigmaPopups><App/></FigmaPopups>)
if(isWebRouteMode&&entry.hasAttribute('data-prerendered')){
 prepareInitialPage(resolveRoute(readRouteHash()).kind).then(mount,error=>{
  // Keep the readable static page when a route chunk cannot be downloaded.
  console.error('Initial route could not be loaded',error)
 })
}else mount()
