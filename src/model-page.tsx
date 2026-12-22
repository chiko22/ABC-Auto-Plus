import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import {modelCreditHref} from './site-navigation'
import {useRef,useState} from 'react'
import type {CSSProperties,ReactNode} from 'react'
import {asset,carImage,carTitle,catalogHash,parseFilters,price,cssAsset} from './data'
import type {Car} from './data'
import {brandStories} from './brand-stories'
import {CarPhotoGallery} from './car-photo-gallery'
import {useFigmaPopup} from './figma-popups'
import {Blog,Reviews,Trust} from './front-lower'
import './model-page.css'
import {trimHref,variants} from './trim-data'
import {SpecialOffers} from './front-finance'
import {collectionBack} from './collection-directory'
import {newSelectionBack} from './selection-query'
import {usedBack} from './used-catalog-query'

const layers=(name:string)=>({'--model-bg':cssAsset(name)} as CSSProperties)
const anchors=[['Комплектация','model-trim'],['Особенности модели','model-features'],['Характеристики','model-specs'],['Расчёт','model-calculation'],['Галерея','model-gallery']] as const
const ctas=[
 ['Кредит','Посчитать сумму после первоначального взноса','credit'],
 ['Trade-in','Что проверяют перед обменом автомобиля','trade'],
 ['Рассрочка','Проверить вариант оплаты без отправки заявки','installment'],
 ['Резерв онлайн','Посмотреть форму без отправки заявки','reserve'],
] as const
function jump(id:string){const node=document.getElementById(id);if(node){node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start',behavior:'instant'})}}
const checks:Record<string,string>={
 'toyota-camry':'Для Camry проверьте, удобно ли сидеть сзади, как работает коробка в городе и какие опции входят в выбранную версию.',
 'toyota-rav4':'У RAV4 сравните передний и полный привод. Проверьте размер багажника и удобство погрузки.',
 'skoda-octavia':'Для Octavia проверьте, подходят ли объём и проём багажника лифтбека под ваши задачи.',
 'skoda-karoq':'В Karoq оцените обзор, удобство посадки и место на заднем ряду. Сверьте двигатель и коробку по документам.',
}
const note=(c:Car)=>checks[c.id]??brandStories[c.brand]
const built=(c:Car)=>[
 ['Модель',carTitle(c)],['Комплектация',c.trim],['Год',c.year+' г.'],['Кузов',c.body],['Двигатель',c.engine],['Мощность',c.hp+' л. с.'],['Коробка',c.gear],['Привод',c.drive],['Цвет в карточке',c.color],
] as const
function FeatureColumns({car}:{car:Car}){
 return <section className="model-shell model-feature-columns" aria-labelledby="model-features">
  <h2 id="model-features">Особенности {carTitle(car)}</h2>
  <div>
   <article><h3>Экстерьер</h3><p>{car.body} · {car.color.toLowerCase()} цвет в карточке. Проверьте кузов при дневном свете, а размеры и обзор на парковке.</p></article>
   <article><h3>Салон</h3><p>{note(car)}</p></article>
   <article><h3>Безопасность</h3><p>Сверьте набор подушек и электронных помощников с документами конкретной версии. Оснащение может отличаться.</p></article>
  </div>
 </section>
}
function ModelCalculation({car}:{car:Car}){
 const [down,setDown]=useState(0)
 const [term,setTerm]=useState(36)
 return <section className="model-shell model-finance" aria-labelledby="model-calculation">
  <h2 id="model-calculation">Параметры покупки</h2>
  <p>Сумма кредита рассчитывается без ставки, комиссий и ежемесячного платежа.</p>
  <div className="model-calculation">
   <label>Первоначальный взнос <output>{price(down)}</output><input type="range" min={0} max={car.price} step={1} value={down} onChange={e=>setDown(Number(e.target.value))} aria-label="Первоначальный взнос" aria-valuetext={price(down)}/></label>
   <label>Срок <output>{term} мес.</output><input type="range" min={6} max={84} step={6} value={term} onChange={e=>setTerm(Number(e.target.value))} aria-label="Срок кредита" aria-valuetext={term+' месяцев'}/></label>
   <div className="model-total"><span>Сумма без процентов</span><strong aria-live="polite">{price(car.price-down)}</strong></div>
  </div>
 </section>
}
function ModelGallery({car}:{car:Car}){
 const [view,setView]=useState<'outside'|'inside'>('outside')
 return <section className="model-shell model-gallery-section" aria-labelledby="model-gallery">
  <h2 id="model-gallery">Галерея {carTitle(car)}</h2>
  <div className="model-gallery-switch" role="group" aria-label="Раздел галереи">
   <button type="button" onClick={()=>setView('outside')} aria-controls="model-gallery-exterior" aria-pressed={view==='outside'}>Экстерьер</button>
   <button type="button" onClick={()=>setView('inside')} aria-controls="model-gallery-interior" aria-pressed={view==='inside'}>Интерьер</button>
  </div>
  <div hidden={view!=='outside'} id="model-gallery-exterior"><CarPhotoGallery key={car.id} car={car}/></div>
  <div hidden={view!=='inside'} id="model-gallery-interior" className="model-interior-note">
   <h3>Что проверить в салоне</h3>
   <p>Подтверждённых фотографий салона для этой комплектации пока нет. {note(car)}</p>
  </div>
 </section>
}
export function ModelPage({car,query,controls,similar}:{car:Car;query:string;controls:ReactNode;similar:ReactNode}){
 const show=useFigmaPopup()
 const name=carTitle(car)
 const filters=parseFilters(query)
 const back={...filters,brand:car.brand}
 const fromCollection=new URLSearchParams(query).get('from')==='collection'
 const fromSelection=new URLSearchParams(query).get('from')==='selection'
 const fromUsed=new URLSearchParams(query).get('from')==='used'
 const related=useRef<HTMLDivElement>(null)
 function stepRelated(direction:number){
  const el=related.current
  const card=el?.querySelector('.car-card')
  if(!el||!card)return
  const max=el.scrollWidth-el.clientWidth,x=el.scrollLeft,delta=card.getBoundingClientRect().width+14
  el.scrollTo({left:direction>0?(x>=max-2?0:Math.min(max,x+delta)):(x<2?max:Math.max(0,x-delta)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
 }
 const media=car.catalogPhoto?.kind==='generated'?'ИИ-визуализация':'Фото модели'
 return <div className="model-page">
  <section className="model-hero" style={layers('popup-city')} aria-labelledby="model-title">
   <div className="model-shell model-hero-inner">
    <nav className="model-crumbs" aria-label="Навигационная цепочка">
     <RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span>
     <RouteAnchor href={fromCollection?collectionBack(query):fromSelection?newSelectionBack(query):fromUsed?usedBack(query):catalogHash({...filters,brand:''})}>{fromCollection?'Подборка':fromSelection?'Подбор авто':fromUsed?'Авто с пробегом':'Каталог авто'}</RouteAnchor><span aria-hidden="true">›</span>
     <RouteAnchor data-model-brand href={catalogHash(back)}>{car.brand}</RouteAnchor><span aria-hidden="true">›</span>
     <span aria-current="page">{name}</span>
    </nav>
    <div className="model-hero-copy detail-copy">
     <h1 id="model-title">{name}</h1>
     <p className="model-kicker">{car.trim} · {car.year} г.</p>
     <div className="model-hero-price"><strong>от {price(car.price)}</strong><span>Ориентир по цене</span></div>
     <ul className="model-hero-specs"><li>{car.body}</li><li>{car.engine} · {car.hp} л. с.</li><li>{car.gear} · {car.drive.toLowerCase()} привод</li></ul>
     <div className="model-hero-tools"><button type="button" className="button" onClick={()=>jump('model-trim')}>Комплектация</button><button className="button secondary" type="button" onClick={()=>jump('model-gallery')}>Галерея</button><RouteAnchor className="button secondary" href={modelCreditHref(car.id,query)}>В кредит</RouteAnchor>{controls}</div>
    </div>
    <figure className={'model-hero-image'+(car.catalogPhoto?' model-hero-photo':'')}>
     <img src={carImage(car)} alt={name+(car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':'')} fetchPriority="high"/>
     <figcaption>{media} · цвет и оснащение могут отличаться</figcaption>
    </figure>
   </div>
  </section>
  <HeroOffer actions={<button type="button" onClick={e=>show('offer',e.currentTarget,car)}>Получить предложение</button>}/>
  <nav className="model-shell model-local-nav" aria-label="На странице модели">{anchors.map(([label,id])=><button type="button" key={id} onClick={()=>jump(id)}>{label}</button>)}</nav>
  <section className="model-shell model-trim">
   <h2 id="model-trim">Комплектация {name}</h2>
   <details className="model-trim-details" open>
    <summary><span>{car.trim}</span><small>{car.gear} · {car.drive.toLowerCase()} привод</small><strong>{price(car.price)}</strong></summary>
    <div className="model-trim-row"><img src={carImage(car)} alt={name+(car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':'')} loading="lazy"/>
     <div><h3>{name}</h3><p>{car.year} г. · {car.body}</p><p>{car.engine} · {car.hp} л. с.</p><p>{car.color} цвет в карточке</p></div>
     <div className="model-trim-actions"><RouteAnchor className="button secondary" href={trimHref(car,query,'current')}>Открыть комплектацию</RouteAnchor><button className="button" type="button" onClick={e=>show('reserve',e.currentTarget,car)}>Резерв онлайн</button><button className="button secondary" type="button" onClick={()=>jump('model-calculation')}>К расчёту</button></div>
    </div>
   </details>
   {car.id==='toyota-camry'&&<div className="model-historic-options"><h3>Архивные комплектации Toyota Camry</h3><p>Справочные версии 2020 года, не объявления о продаже.</p>{variants(car).filter(v=>v.code!=='current').map(v=><RouteAnchor key={v.code} className="model-historic-trim" href={trimHref(car,query,v.code)}><strong>{v.label}</strong><span>2,0 л · 150 л. с. · 6-ступенчатая АКПП · цена не указана</span><span aria-hidden="true">→</span></RouteAnchor>)}</div>}
  </section>
  <FeatureColumns car={car}/>
  <section className="model-shell model-spec-table" aria-labelledby="model-specs">
   <details open><summary><h2 id="model-specs">Характеристики</h2></summary><dl>{built(car).map(([label,val])=><div key={label}><dt>{label}</dt><dd>{val}</dd></div>)}</dl></details>
  </section>
  <section className="model-shell model-services" aria-labelledby="model-services-title">
   <h2 id="model-services-title">Варианты покупки</h2><div>{ctas.map(([title,text,kind])=><article key={kind}><h3>{title}</h3><p>{text}</p>{kind==='credit'?<RouteAnchor className="text-link model-credit-service-link" href={modelCreditHref(car.id,query)}>Подробнее <span aria-hidden="true">→</span></RouteAnchor>:<button type="button" onClick={e=>show(kind,e.currentTarget,car)}>Подробнее <span aria-hidden="true">→</span></button>}</article>)}</div>
  </section>
  <div className="model-shell model-special"><SpecialOffers title="Программы покупки"/></div>
  <ModelCalculation key={car.id} car={car}/>
  <section className="model-banner" style={layers('model-district')} aria-label="Связаться по модели">
   <div className="model-shell"><div><h2>Уточнить детали о {name}</h2><p>Сравните параметры и проверьте выбранную комплектацию. Форма не отправляет заявки.</p><button className="button" type="button" onClick={e=>show('offer',e.currentTarget,car)}>Посмотреть предложение</button></div>
    <img src={car.id==='toyota-camry'?asset('model-camry-white'):carImage(car)} alt="" loading="lazy"/>
   </div>
  </section>
  <ModelGallery key={car.id} car={car}/>
  <section className="model-shell model-related" aria-labelledby="model-related-title">
   <div className="section-head"><h2 id="model-related-title">Похожие предложения</h2><div className="model-related-controls"><button type="button" aria-label="Предыдущие похожие модели" aria-controls="model-related-rail" onClick={()=>stepRelated(-1)}>←</button><button type="button" aria-label="Следующие похожие модели" aria-controls="model-related-rail" onClick={()=>stepRelated(1)}>→</button></div><RouteAnchor href="#/catalog" className="text-link">Весь каталог</RouteAnchor></div>
   <div className="model-related-rail" ref={related} id="model-related-rail">{similar}</div>
  </section>
  <div className="model-shell model-help"><Trust/><Reviews/><Blog/></div>
  <section className="model-shell model-guide" aria-labelledby="model-guide-title">
   <h2 id="model-guide-title">На что обратить внимание при выборе {name}</h2><p>{note(car)}</p>
   <h3>Документы и комплектация</h3><p>Сопоставьте характеристики с документами и проверьте оснащение конкретного автомобиля. Изображения показывают модель, а не конкретную машину в продаже.</p>
   <h3>Проверьте альтернативы</h3><p>Откройте страницу марки, чтобы вернуться к подборке, или сравните похожие модели из каталога.</p>
   <RouteAnchor href={fromCollection?collectionBack(query):catalogHash(back)} className="text-link">{fromCollection?'Вернуться в подборку':'Вернуться к '+car.brand}</RouteAnchor>
  </section>
 </div>
}
