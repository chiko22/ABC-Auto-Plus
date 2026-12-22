import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import {useRef} from 'react'
import type {CSSProperties} from 'react'
import {asset,cars,price,cssAsset} from './data'
import {scrollAndFocus} from './site-navigation'
import {TaxiMark,taxiNotes,TaxiOwnershipCompare} from './taxi-credit-page'
import type {taxiModels} from './taxi-favorites'
import './taxi-detail-page.css'

const preparation=[
 ['Пассажиры и багаж',['Проверьте место на заднем ряду и удобство посадки.','Вместимость багажника лучше оценить на конкретном автомобиле.','Проверьте работу кондиционера и отопления.']],
 ['Расходы и комплектация',['Сравните обслуживание, расход топлива и стоимость расходников.','Сверьте комплектацию с документами и оснащением машины.','Заранее уточните расходы на оснащение и оформление.']],
 ['Документы и страхование',['Уточните требования к модели в вашем регионе и у сервиса.','Спросите у страховщика про использование автомобиля в такси.','Цены и наличие уточняйте у продавца.']],
] as const
export function TaxiDetailPage({model,query,saved,toggle,compared,compareFull,toggleCompare}:{model:(typeof taxiModels)[number];query:string;saved:boolean;toggle:()=>void;compared:boolean;compareFull:boolean;toggleCompare:()=>void}){
 const specs=useRef<HTMLElement>(null)
 const source=new URLSearchParams(query).get('from')
 const fromFavorites=source==='favorites',fromCompare=source==='compare'
 const polo=model.id==='taxi-volkswagen-polo'
 const image=polo?asset('taxi-polo'):model.photo
 const car=cars.find(c=>model.route==='#/car/'+c.id)
 const calculate='#/taxi?car='+encodeURIComponent(model.id)
 const pictureNote=polo?'Оклейка на иллюстрации из Figma. Это не фото автомобиля из каталога.':model.source
 function viewSpecs(){if(specs.current)scrollAndFocus(specs.current)}
 return <div className="taxi-credit-page taxi-detail-page">
  <section className={'taxi-credit-hero taxi-credit-wide taxi-detail-hero'+(polo||!car?' taxi-detail-cutout':'')} style={{'--taxi-skyline':cssAsset('hero-city')} as CSSProperties} aria-labelledby="taxi-detail-title">
   <div className="taxi-credit-shell taxi-credit-hero-inner">
    <nav aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><RouteAnchor href="#/taxi">Такси в кредит</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">{model.name}</span></nav>
    <div className="taxi-credit-hero-copy"><h1 id="taxi-detail-title">{model.name}<small>Автомобиль для такси</small></h1>
     <span className="express-pill">Модель для сравнения</span>
     <ul><li>{model.body}</li><li>Параметры модели</li><li>Взнос и срок</li><li>Проверка расходов</li></ul>
    </div>
    <img className="taxi-credit-hero-car" src={image} alt={model.name+(polo?' · иллюстрация такси':'')} decoding="async"/>
   </div>
  </section>
  <HeroOffer actions={<button type="button" onClick={viewSpecs}>Посмотреть параметры</button>}/>
  <section className="taxi-credit-points taxi-credit-shell" aria-labelledby="taxi-detail-points-title">
   <h2 id="taxi-detail-points-title">Что важно перед покупкой</h2>
   <p>Уточните требования к выбранной модели, условия страховки и расходы на содержание.</p>
   <div>{taxiNotes.map(([name,text],i)=><article key={name}><TaxiMark index={i}/><strong>{name}</strong><span>{text}</span></article>)}</div>
  </section>
  <section ref={specs} tabIndex={-1} className="taxi-detail-specs taxi-credit-shell" aria-labelledby="taxi-detail-specs-title">
   <h2 id="taxi-detail-specs-title">Автомобиль и комплектация</h2>
   <p>{pictureNote} Наличие, условия финансирования и допуск к работе не подтверждены.</p>
   <details className="taxi-detail-config" open>
    <summary><strong>{model.sub}</strong><span>{model.body}</span><span>{model.price?price(model.price):'Цена не подтверждена'}</span></summary>
    <div className="taxi-detail-config-body">
     <div className="taxi-detail-config-photo"><img src={image} alt={model.name} loading="lazy"/><small>{pictureNote}</small></div>
     <dl>
      <div><dt>Модель</dt><dd>{model.name}</dd></div><div><dt>Кузов</dt><dd>{model.body}</dd></div>
      {car&&<><div><dt>Год модели</dt><dd>{car.year}</dd></div><div><dt>Двигатель</dt><dd>{car.engine} · {car.hp} л.с.</dd></div><div><dt>Коробка передач</dt><dd>{car.gear}</dd></div></>}
     </dl>
     <div className="taxi-detail-actions"><RouteAnchor className="finance-red" href={calculate}>К расчёту</RouteAnchor>
      <button className="button secondary" type="button" aria-pressed={saved} onClick={toggle}>{saved?'Убрать из избранного':'В избранное для такси'}</button>
      <button className="button secondary" type="button" aria-pressed={compared} disabled={!compared&&compareFull} onClick={toggleCompare}>{compared?'Убрать из сравнения':'Сравнить'}</button>{model.route&&<RouteAnchor className="text-link" href={model.route}>Карточка в каталоге</RouteAnchor>}
     </div>
    </div>
    <div className="taxi-detail-guides">{preparation.map(([name,items])=><section key={name}><h3>{name}</h3><ul>{items.map(x=><li key={x}>{x}</li>)}</ul></section>)}</div>
   </details>
   <details className="taxi-detail-more"><summary>Как сравнить варианты оплаты</summary><p>Возьмите цену автомобиля, вычтите взнос и сравните остаток по разным вариантам. Ставки и ежемесячный платёж здесь не рассчитываются.</p><RouteAnchor href={calculate} className="text-link">Открыть калькулятор</RouteAnchor></details>
   <details className="taxi-detail-more"><summary>Что узнать о страховании</summary><p>Уточните у страховщика, покрывает ли договор использование машины для перевозки пассажиров.</p><RouteAnchor href="#/insurance" className="text-link">Раздел страхования</RouteAnchor></details>
   <RouteAnchor className="text-link taxi-detail-back" href={fromCompare?'#/compare?tab=taxi':fromFavorites?'#/favorites?tab=taxi':'#/taxi'}>{fromCompare?'← К сравнению такси':fromFavorites?'← К избранному для такси':'← К автомобилям для такси'}</RouteAnchor>
  </section>
  <TaxiOwnershipCompare/>
 </div>
}
