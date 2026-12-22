import {RouteAnchor} from './route-link'
import {useState} from 'react'
import type {CSSProperties} from 'react'
import {asset,cars,carTitle,price,cssAsset} from './data'
import type {Car} from './data'
import {CarPhotoGallery} from './car-photo-gallery'
import {brandStories} from './brand-stories'
import {useFigmaPopup} from './figma-popups'
import {UsedCard} from './used-favorites'
import {compareLimit} from './vehicle-compare'
import {usedSelectionBack} from './selection-query'
import {usedBack} from './used-catalog-query'
import './used-detail-page.css'

function jump(id:string){const el=document.getElementById(id);if(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'})}}
function UsedCredit({car}:{car:Car}){
 const [percent,setPercent]=useState(20),[term,setTerm]=useState(24)
 return <section className="used-detail-credit" aria-labelledby="used-detail-credit-title">
  <h2 id="used-detail-credit-title">Предварительный расчёт</h2>
  <div>
   <label>Первоначальный взнос <output>{percent}%</output><input type="range" min={0} max={80} step={5} value={percent} onChange={e=>setPercent(Number(e.target.value))} aria-label="Первоначальный взнос" aria-valuetext={percent+' процентов'}/></label>
   <label>Срок <output>{term} мес.</output><input type="range" min={6} max={84} step={6} value={term} onChange={e=>setTerm(Number(e.target.value))} aria-label="Срок кредита" aria-valuetext={term+' месяцев'}/></label>
   <div className="used-detail-sum"><span>Сумма после взноса</span><strong aria-live="polite">{price(car.price-Math.round(car.price*percent/100))}</strong><small>Без ставки и ежемесячного платежа</small></div>
  </div>
 </section>
}
export function UsedDetailPage({car,query,saved,compare,toggle,toggleCompare}:{car:Car;query:string;saved:string[];compare:string[];toggle:(id:string)=>void;toggleCompare:(id:string)=>void}){
 const name=carTitle(car),show=useFigmaPopup()
 const marked=saved.includes(car.id),compared=compare.includes(car.id)
 const [all,setAll]=useState(false)
 const params=new URLSearchParams(query), source=params.get('from'), back=source==='favorites'?'#/favorites?tab=used':source==='used-selection'?usedSelectionBack(query):usedBack(query)
 const related=cars.filter(c=>c.id!==car.id).sort((a,b)=>Math.abs(a.price-car.price)-Math.abs(b.price-car.price)).slice(0,3)
 const specs=[['Двигатель',car.engine],['Мощность',car.hp+' л. с.'],['Коробка передач',car.gear],['Привод',car.drive],...(all?[['Кузов',car.body],['Год в карточке',String(car.year)],['Цвет в карточке',car.color],['Пробег конкретной машины','Не подтверждён']]:[])]
 return <div className="used-detail">
  <div className="used-detail-shell">
   <nav className="used-detail-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href={back}>{source==='favorites'?'Избранное с пробегом':source==='used-selection'?'Подбор авто с пробегом':'Авто с пробегом'}</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">{name}</span></nav>
   <section className="used-detail-top" aria-labelledby="used-detail-title">
    <div className="used-detail-title"><h1 id="used-detail-title">{name} {car.year}</h1><p>{car.trim} · справочная карточка модели</p></div>
    <div className="used-detail-gallery"><CarPhotoGallery key={car.id} car={car}/></div>
    <div className="used-detail-digest">
     <div className="used-detail-price"><strong>{price(car.price)}</strong><span>Ориентир по модели</span></div>
     <p>Не объявление о продаже: пробег, состояние и наличие конкретной машины не подтверждены.</p>
     <div className="used-detail-actions"><button className="button" type="button" onClick={e=>show('offer',e.currentTarget,car)}>Посмотреть предложение</button><button className="button secondary" type="button" onClick={()=>jump('used-detail-credit-title')}>К расчёту</button><button className="button secondary" type="button" onClick={e=>show('installment',e.currentTarget,car)}>Рассрочка</button></div>
     <dl><div><dt>Кузов</dt><dd>{car.body}</dd></div><div><dt>Привод</dt><dd>{car.drive}</dd></div><div><dt>Год</dt><dd>{car.year}</dd></div><div><dt>Пробег</dt><dd>Не указан</dd></div></dl>
     <div className="used-detail-tools"><button type="button" aria-pressed={marked} onClick={()=>toggle(car.id)}>{marked?'Убрать из избранного':'Сохранить в избранное'}</button><button type="button" aria-pressed={compared} disabled={!compared&&compare.length>=compareLimit} onClick={()=>toggleCompare(car.id)}>{compared?'Убрать из сравнения':'Сравнить'}</button></div>
    </div>
   </section>
   <section className="used-detail-service" aria-label="Что проверить перед покупкой">
    <article><h3>Документы</h3><p>Сверьте идентификационные данные и историю обслуживания.</p><RouteAnchor href="#/insurance">Страхование</RouteAnchor></article>
    <article><h3>Обмен автомобиля</h3><p>Уточните, какие документы понадобятся для Trade-in.</p><button type="button" onClick={e=>show('trade',e.currentTarget,car)}>Условия Trade-in</button></article>
    <article><h3>Осмотр</h3><p>Сравните состояние машины с описанием и проверьте комплектацию.</p><button type="button" onClick={()=>jump('used-detail-specs')}>Характеристики</button></article>
   </section>
   <UsedCredit key={car.id} car={car}/>
   <section className="used-detail-info">
    <h2>Описание {name}</h2>
    <p>{brandStories[car.brand]}</p>
    <p>Показано исполнение {car.trim}: {car.body.toLowerCase()}, двигатель {car.engine}, коробка {car.gear.toLowerCase()}. У экземпляра из объявления характеристики и оснащение могут отличаться.</p>
   </section>
   <section className="used-detail-info used-detail-specs">
    <h2 id="used-detail-specs">Комплектация {name}</h2>
    <dl id="used-detail-spec-list">{specs.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <button type="button" className="button" aria-controls="used-detail-spec-list" aria-expanded={all} onClick={()=>setAll(t=>!t)}>{all?'Свернуть характеристики':'Показать ещё характеристики'}</button>
   </section>
  </div>
  <aside className="used-detail-trade" aria-label="Выгодный Trade-in" style={{'--used-trade':cssAsset('used-detail-trade')} as CSSProperties}>
   <div className="used-detail-shell"><div><h2>Обмен по Trade-in</h2><p>Проверьте, какие документы нужны для оценки. Форма не отправляет заявку.</p>
   <button type="button" className="button" onClick={e=>show('trade',e.currentTarget,car)}>Открыть форму Trade-in</button></div></div>
  </aside>
  <section className="used-detail-shell used-detail-related" aria-labelledby="used-detail-related-title">
   <h2 id="used-detail-related-title">Похожие модели по бюджету</h2>
   <div className="car-grid catalog-fig-grid favorite-used-grid">{related.map(c=><UsedCard key={c.id} car={c} href={'#/used/'+c.id+(query?'?'+query:'')} saved={saved.includes(c.id)} compare={compare.includes(c.id)} limit={compare.length>=compareLimit} toggle={()=>toggle(c.id)} toggleCompare={()=>toggleCompare(c.id)}/>)}</div>
   <RouteAnchor className="button catalog-more" href={back}>{source==='favorites'?'Вернуться в избранное':'Вернуться к подбору'}</RouteAnchor>
  </section>
 </div>
}
