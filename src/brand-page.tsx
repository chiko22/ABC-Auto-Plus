import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import {useRef} from 'react'
import type {CSSProperties} from 'react'
import {asset,cars,carImage,carTitle,catalogHash,initial,price,cssAsset} from './data'
import type {Brand} from './data'
import {brandColumns,brandLogo} from './brands'
import {brandStories} from './brand-stories'
import {creditFor} from './site-navigation'
import {useFigmaPopup} from './figma-popups'
import {SpecialOffers} from './front-finance'
import {Blog,Trust,Reviews} from './front-lower'
import './brand-page.css'

export const brandRows=(brand:Brand)=>cars.filter(c=>c.brand===brand)
const logos=new Map<Brand,string>(brandColumns.flatMap((col,i)=>col.map((b,j)=>[b,brandLogo(i,j)] as const)))
const sourceBg=(name:string)=>({ '--brand-bg':cssAsset(name) } as CSSProperties)
const modelHeading=(b:Brand)=>'Модельный ряд и цены автомобилей '+b
export function BrandHero({brand}:{brand:Brand}){
 const show=useFigmaPopup()
 const rows=brandRows(brand), first=rows[0]
 return <div className="brand-intro">
  <section className="brand-hero" style={sourceBg('popup-city')} aria-labelledby="brand-title">
   <div className="brand-hero-content">
    <nav className="brand-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href="#/catalog">Каталог авто</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">{brand}</span></nav>
    <p className="brand-hero-label"><img src={logos.get(brand)} alt="" width="38" height="38"/><span>Каталог автомобилей</span></p>
    <h1 id="brand-title">Автомобили {brand}</h1>
    <p className="brand-intro-note">{brandStories[brand]}</p>
    <div className="brand-hero-tools">
     <button type="button" onClick={()=>{const el=document.getElementById('brand-models');el?.focus({preventScroll:true});el?.scrollIntoView({block:'start'})}}>Модели и цены</button>
     <RouteAnchor href={creditFor(first.id)}>Расчёт кредита</RouteAnchor>
     <button type="button" onClick={e=>show('trade',e.currentTarget,first)}>Trade-in</button>
     <RouteAnchor href="#/favorites">Избранное</RouteAnchor>
    </div>
    <div className="brand-hero-art">
     <span className="brand-watermark" aria-hidden="true">{brand}</span>
     {rows.map(c=><figure key={c.id} className={c.catalogPhoto?'brand-hero-photo':'brand-hero-cutout'}>
      <img src={carImage(c)} alt={carTitle(c)}/><figcaption>{c.model}{c.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''}</figcaption>
     </figure>)}
    </div>
   </div>
  </section>
  <HeroOffer actions={<button type="button" onClick={e=>show('offer',e.currentTarget,first)}>Получить предложение</button>}/>
 </div>
}
export function BrandModelsTitle({brand}:{brand:Brand}){
 return <h2 className="brand-models-title" id="brand-models" tabIndex={-1}>{modelHeading(brand)}</h2>
}
const uniqueRelated=(brand:Brand)=>{
 const own=brandRows(brand)
 const low=Math.min(...own.map(c=>c.price))
 const type=new Set(own.map(c=>c.body))
 return cars.filter(c=>c.brand!==brand).sort((a,b)=>Number(type.has(b.body))-Number(type.has(a.body))||Math.abs(a.price-low)-Math.abs(b.price-low)).slice(0,4)
}
function BrandRelated({brand}:{brand:Brand}){
 const rail=useRef<HTMLDivElement>(null)
 const step=(dir:number)=>{
  const el=rail.current, card=el?.firstElementChild
  if(!el||!card)return
  const last=el.scrollWidth-el.clientWidth
  const stride=card.getBoundingClientRect().width+16
  const x=el.scrollLeft
  const next=dir>0?(x>=last-3?0:Math.min(x+stride,last)):(x<=3?last:Math.max(0,x-stride))
  el.scrollTo({left:next,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 }
 return <section className="brand-content brand-related" aria-labelledby="brand-related-heading">
  <div className="brand-section-heading"><h2 id="brand-related-heading">Похожие модели других марок</h2><div className="brand-rail-controls"><button type="button" aria-label="Предыдущие похожие модели" aria-controls="brand-related-rail" onClick={()=>step(-1)}>←</button><button type="button" aria-label="Следующие похожие модели" aria-controls="brand-related-rail" onClick={()=>step(1)}>→</button></div></div>
  <div className="brand-rail" ref={rail} id="brand-related-rail">{uniqueRelated(brand).map(c=><article key={c.id}>
   <img src={carImage(c)} alt={carTitle(c)} loading="lazy"/>
   <h3>{carTitle(c)}</h3><p>{c.body} · {c.gear}</p><strong>от {price(c.price)}</strong>
   {c.catalogPhoto?.kind==='generated'&&<small>ИИ-визуализация</small>}
   <RouteAnchor className="button" href={'#/car/'+c.id}>Подробнее</RouteAnchor>
  </article>)}</div>
 </section>
}
export function BrandTrade({brand}:{brand:Brand}){
 const show=useFigmaPopup()
 return <aside className="brand-content brand-trade" aria-label="Trade-in">
  <img src={carImage(brandRows(brand)[0])} alt="" loading="lazy"/>
  <div><h2>Trade-in</h2><p>Что сверить перед обменом: документы, историю обслуживания и состояние автомобиля.</p>
   <button className="button" type="button" onClick={e=>show('trade',e.currentTarget,brandRows(brand)[0])}>Как проходит обмен</button>
  </div>
 </aside>
}
const toyotaFeatures=[
 ['Модели для разных задач','Camry и RAV4 можно сравнить по кузову, приводу и характеристикам.','feature-lineup'],
 ['Что проверить в комплектации','Сверьте год, рынок поставки и оборудование конкретной версии.','feature-badge'],
 ['Пробная поездка','Оцените обзорность, посадку и поведение машины на привычных маршрутах.','feature-road'],
 ['Запчасти и обслуживание','Уточните наличие расходников и стоимость планового обслуживания.','feature-parts'],
 ['Оснащение салона','Проверьте, удобно ли пользоваться органами управления и хватает ли места пассажирам.','feature-cabin'],
 ['Документы и история','Перед покупкой проверьте историю обслуживания и сопоставьте комплектацию с документами.','feature-check'],
] as const

function BrandArchive({brand}:{brand:Brand}){
 if(brand!=='Toyota')return null
 return <section className="brand-content brand-archive" aria-labelledby="brand-archive-title">
  <h2 id="brand-archive-title">Архивные модели</h2>
  <article className="brand-archive-card">
   <img src={asset('brand-archive-prius')} alt="Toyota Prius, вид сбоку" width="316" height="198" loading="lazy"/>
   <h3>Toyota Prius</h3><p>Архивная модель из макета, не объявление о продаже.</p>
   <details><summary>Подробнее о модели</summary><p>Гибридный лифтбек. Год, комплектация, цена и наличие конкретного автомобиля не подтверждены.</p></details>
  </article>
 </section>
}
export function BrandTail({brand}:{brand:Brand}){
 const first=brandRows(brand)[0]
 const show=useFigmaPopup()
 return <>
  <BrandArchive brand={brand}/>
  <BrandRelated brand={brand}/>
  <div className="brand-content brand-special"><SpecialOffers/></div>
  <section className="brand-finance" style={sourceBg('brand-finance-backdrop')} aria-labelledby="brand-finance-title">
   <div className="brand-finance-content">
    <h2 id="brand-finance-title">Расчёт автокредита</h2>
    <p>Оцените первоначальный взнос, сумму и срок для выбранной модели. Ставка и ежемесячный платёж не рассчитываются.</p>
    <div><RouteAnchor className="button" href={creditFor(first.id)}>Открыть калькулятор</RouteAnchor><button className="button secondary" type="button" onClick={e=>show('credit',e.currentTarget,first)}>Форма расчёта</button></div>
    <img src={asset('popup-credit')} alt="" loading="lazy"/>
   </div>
  </section>
  <section className="brand-content brand-feature" aria-labelledby="brand-feature-title">
   <h2 id="brand-feature-title">Что проверить при выборе {brand}</h2>
   {brand==='Toyota'?<div className="brand-feature-grid">{toyotaFeatures.map(([title,note,art],i)=><article key={title}><img src={asset('brand-'+art)} alt="" loading="lazy"/><small>{String(i+1).padStart(2,'0')}</small><h3>{title}</h3><p>{note}</p></article>)}</div>:
    <div className="brand-feature-grid">
     <article><img src={carImage(first)} alt={carTitle(first)} loading="lazy"/><small>01</small><h3>{carTitle(first)}</h3><p>{brandStories[brand]}</p></article>
     <article><img className="brand-feature-logo" src={logos.get(brand)} alt="" loading="lazy"/><small>02</small><h3>Комплектация и обслуживание</h3><p>Сверьте год, двигатель и коробку с документами и проверьте, что входит в комплектацию конкретной машины.</p></article>
     <article className="brand-feature-note"><span aria-hidden="true">✓</span><small>03</small><h3>Пробная поездка</h3><p>Проверьте посадку, обзор и удобство парковки, прежде чем принимать решение.</p></article>
    </div>}
  </section>
  <div className="brand-content brand-help"><Trust/><Reviews/><Blog/></div>
  <section className="brand-content brand-guide">
   <h2>Как подобрать автомобиль {brand}</h2><p>{brandStories[brand]}</p>
   <h3>Модель, цена и оснащение</h3><p>В карточках можно сравнить кузов, двигатель, коробку и привод. Цены ориентировочные, а фотографии показывают модель, не конкретную машину в продаже.</p>
   <h3>Сравните с альтернативами</h3><p>Если нужного двигателя или кузова нет в подборке марки, вернитесь к общему каталогу и сохраните подходящие варианты в избранное.</p>
   <RouteAnchor href={catalogHash(initial)} className="text-link">Весь каталог</RouteAnchor>
  </section>
 </>
}
