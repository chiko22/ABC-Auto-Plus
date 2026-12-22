import {RouteAnchor} from './route-link'
import { amountError, parseRubles } from './finance-amount'
import './finance-amount.css'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent,ReactNode} from 'react'
import {asset,carImage,cars,carTitle,catalogHash,initial,price,cssAsset} from './data'
import type {Car} from './data'
import {CompetitorBanner} from './front-finance'
import {Reviews,Trust} from './front-lower'
import {modelCreditHref,scrollAndFocus} from './site-navigation'
import './model-credit-page.css'

const benefits=[
 ['Выбор модели','Сравните ориентиры по цене','M2 15l3-7h14l3 7m-20 0v4h20v-4M6 19v2m12-2v2M7 15h.01M17 15h.01'],
 ['Первоначальный взнос','Посмотрите, как меняется сумма','M3 7h18v13H3z M3 11h18 M7 16h4'],
 ['Срок','Запишите срок для сверки графика','M12 6v6l4 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
 ['Trade-in','Учтите уже известную оценку','M3 8h17l-4-4M21 16H4l4 4'],
] as const
const guides=[
 ['express-keys','Цена автомобиля','Какая сумма указана в договоре купли-продажи'],
 ['express-time','Срок кредита','Когда первый и последний платежи'],
 ['express-amount','Первоначальный взнос','Какую сумму нужно внести до оформления'],
 ['express-compare','Полная стоимость','Как сопоставить два предложения'],
 ['express-terms','Дополнительные услуги','Какие услуги включены, а какие добровольны'],
 ['express-documents','Документы','Что попросит конкретный кредитор'],
 ['trade-check','Досрочное погашение','Как подать заявление и пересчитать график'],
 ['trade-keys','Trade-in','Какую сумму продавец зачтёт за старое авто'],
] as const
function Step({n,title,children,extra}:{n:number;title:string;children:ReactNode;extra?:ReactNode}){
 return <section className={'express-step express-step-'+n} aria-labelledby={'model-credit-step-'+n}>
  <div className="express-step-head"><span className="express-step-num" aria-hidden="true">{n}</span><h2 id={'model-credit-step-'+n}>{title}</h2>{extra}</div>
  {children}
 </section>
}

function backQuery(query:string){const p=new URLSearchParams(query);p.delete('start');return p.toString()}
export function ModelCreditPage({car,query,renderCard}:{car:Car;query:string;renderCard:(c:Car)=>ReactNode}){
 const name=carTitle(car),q=backQuery(query),modelHref='#/car/'+car.id+(q?'?'+q:'')
 const calculator=useRef<HTMLDivElement>(null),result=useRef<HTMLDivElement>(null)
 const [brand,setBrand]=useState<string>(car.brand),[draft,setDraft]=useState(car.id)
 const choices=cars.filter(c=>c.brand===brand)
 const [useTrade,setUseTrade]=useState(false),[estimate,setEstimate]=useState(0),[estimateDraft,setEstimateDraft]=useState<string|null>(null)
 const invalidEstimate=useTrade&&estimateDraft!==null&&parseRubles(estimateDraft)===null
 const [down,setDown]=useState(0),[term,setTerm]=useState(36),[submitted,setSubmitted]=useState(false),[extra,setExtra]=useState(false)
 const creditTrade=useTrade?estimate:0,maxDown=car.price-creditTrade,principal=maxDown-down
 const alternatives=cars.filter(c=>c.id!==car.id).sort((a,b)=>Math.abs(a.price-car.price)-Math.abs(b.price-car.price))
 const media=car.catalogPhoto?.kind==='generated'?'ИИ-визуализация':'Фото модели'
 useEffect(()=>{
  if(new URLSearchParams(query).get('start')!=='calc')return
  const id=requestAnimationFrame(()=>calculator.current&&scrollAndFocus(calculator.current))
  return()=>cancelAnimationFrame(id)
 },[query])
 function updateTrade(on:boolean,amount:number){
  setUseTrade(on);setEstimate(amount);setDown(n=>Math.min(n,car.price-(on?amount:0)));setSubmitted(false)
 }
 function submit(e:FormEvent){
  e.preventDefault();if(invalidEstimate)return;setSubmitted(true)
  requestAnimationFrame(()=>result.current&&scrollAndFocus(result.current))
 }
 return <div className="express-page model-credit-page">
  <section className="model-credit-hero express-wide" aria-labelledby="model-credit-title" style={{'--model-credit-city':cssAsset('city')} as CSSProperties}>
   <div className="express-shell model-credit-hero-shell">
    <nav className="model-credit-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href="#/catalog">Каталог авто</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href={modelHref}>{name}</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">В кредит</span></nav>
    <div className="model-credit-hero-grid">
     <div><h1 id="model-credit-title">{name}<span className="model-credit-title-suffix"> в кредит</span></h1><p>{car.trim} · {car.year} г.</p>
      <div className="model-credit-hero-action"><div><strong>{price(car.price)}</strong><small>Ориентир по цене</small></div><button type="button" className="finance-red" onClick={()=>calculator.current&&scrollAndFocus(calculator.current)}>Рассчитать кредит</button></div>
      <ul><li>Взнос и срок по вашему выбору</li><li>Trade-in при известной оценке</li><li>Без заявки и персональных данных</li></ul>
     </div>
     <figure><img src={carImage(car)} alt={name} fetchPriority="high" decoding="async"/><figcaption>{media} · цвет и комплектация могут отличаться</figcaption></figure>
    </div>
   </div>
  </section>
  <section className="express-benefits express-shell" aria-labelledby="model-credit-benefits">
   <h2 id="model-credit-benefits">Что можно рассчитать</h2><div>{benefits.map(([title,body,d])=><article key={title}><svg width="58" height="58" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#b00000" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d={d}/></svg><strong>{title}</strong><p>{body}</p></article>)}</div>
  </section>
  <div className="express-shell express-steps model-credit-steps" ref={calculator} tabIndex={-1} aria-label="Калькулятор по выбранной модели">
   <Step n={1} title="Ваш будущий автомобиль">
    <div className="express-step-body">
     <div className="express-fields">
      <label>Марка<select value={brand} onChange={e=>{setBrand(e.target.value);setDraft(cars.find(c=>c.brand===e.target.value)?.id??'')}}>{[...new Set(cars.map(c=>c.brand))].sort((a,b)=>a.localeCompare(b,'ru')).map(b=><option key={b}>{b}</option>)}</select></label>
      <label>Модель<select value={draft} onChange={e=>setDraft(e.target.value)}>{choices.map(c=><option key={c.id} value={c.id}>{c.model}</option>)}</select></label>
      {draft!==car.id&&<RouteAnchor className="button secondary" href={modelCreditHref(draft,'start=calc')}>Перейти к выбранной модели</RouteAnchor>}
     </div>
     <div className="model-credit-preview"><img src={carImage(car)} alt="" loading="lazy" decoding="async"/><div><h3>{name}</h3><p>{car.trim} · {car.year} г.</p><strong>{price(car.price)}</strong><small>Ориентир по цене</small></div></div>
    </div>
   </Step>
   <Step n={2} title="Параметры кредита">
    <div className="express-step-body">
     <label className="express-range"><span>Первоначальный взнос <output>{price(down)}</output></span><input type="range" min={0} max={maxDown} step={1} disabled={!maxDown} value={down} aria-label="Первоначальный взнос" aria-valuetext={price(down)} onChange={e=>{setDown(Number(e.target.value));setSubmitted(false)}}/><small><span>{price(0)}</span><span>{price(maxDown)}</span></small></label>
     <label className="express-range"><span>Срок <output>{term} мес.</output></span><input type="range" min={6} max={84} step={6} value={term} aria-label="Срок кредита" aria-valuetext={term+' месяцев'} onChange={e=>{setTerm(Number(e.target.value));setSubmitted(false)}}/><small><span>6 мес.</span><span>84 мес.</span></small></label>
    </div>
    <div className="model-credit-amounts">{[0,10,20,30].map(p=><button key={p} className="express-switch" type="button" aria-label={'Взнос '+p+'% от цены'} disabled={!maxDown&&p>0} onClick={()=>{setDown(Math.min(maxDown,Math.round(car.price*p/100)));setSubmitted(false)}}>{p}%</button>)}</div>
    <p className="model-credit-disclaimer">Срок сохраняется для сверки с графиком кредитора и не меняет сумму без процентов.</p>
   </Step>
   <Step n={3} title="Программа Trade-in" extra={<button className="express-switch" type="button" aria-pressed={useTrade} aria-controls="model-credit-trade" onClick={()=>{setEstimateDraft(null);updateTrade(!useTrade,estimate)}}>{useTrade?'Учтён в расчёте':'Учесть Trade-in'}</button>}>
    <div className="express-step-body" id="model-credit-trade">
     <p>Укажите сумму, которую продавец уже предложил за ваш автомобиль. Сайт не оценивает машину и не отправляет данные продавцу.</p>
     {useTrade&&<div className="express-fields"><label>Подтверждённая вами оценка, ₽<input type="text" inputMode="numeric" value={estimateDraft??(estimate||'')} placeholder="0" aria-invalid={invalidEstimate||undefined} aria-describedby={invalidEstimate?'model-estimate-error':undefined} onChange={e=>{const raw=e.target.value,value=parseRubles(raw);setEstimateDraft(raw);setSubmitted(false);if(value!==null)updateTrade(true,Math.min(value,car.price))}} onBlur={()=>{if(!invalidEstimate)setEstimateDraft(null)}}/></label>{invalidEstimate&&<small id="model-estimate-error" className="finance-amount-error" role="alert">{amountError()}</small>}<small>Зачёт не превышает стоимость выбранного автомобиля.</small></div>}
    </div>
   </Step>
   <Step n={4} title="Проверка расчёта">
    <form className="express-step-body model-credit-review" onSubmit={submit}>
     <div><p>{name} · {price(car.price)}</p><p>{invalidEstimate?'Исправьте сумму зачёта для расчёта.':<>Взнос {price(down)} · Trade-in {price(creditTrade)} · {term} мес.</>}</p><small>Без ставки, комиссий, платежа в месяц и заявки в банк.</small></div>
     <button type="submit" disabled={invalidEstimate} className="finance-red">Рассчитать сумму кредита</button>
    </form>
    {submitted&&!invalidEstimate&&<div className="express-result" ref={result} tabIndex={-1} role="status" aria-label="Результат расчёта"><h3>Результат расчёта</h3><dl>
     {([['Цена модели',price(car.price)],['Первоначальный взнос',price(down)],['Зачёт Trade-in',price(creditTrade)],['Сумма без процентов',price(principal)]] as const).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl><p>{principal===0?'По этому сценарию взнос и зачёт покрывают цену модели.':'Сумма не включает проценты и другие расходы.'} Срок: {term} мес.</p></div>}
   </Step>
  </div>
  <section className="express-guide express-shell" aria-labelledby="model-credit-guide">
   <h2 id="model-credit-guide">Руководство для покупателей</h2><div className="express-guide-tiles">{guides.map(([src,title,text])=><article className="express-guide-tile" key={title}><img src={asset(src)} alt="" loading="lazy" decoding="async"/><div><strong>{title}</strong><p>{text}</p></div></article>)}</div>
   <div className="model-credit-checklist"><article><h3>Условия покупки</h3><ul><li>Цена и комплектация конкретной машины</li><li>Сумма первого взноса, срок и полная стоимость кредита</li><li>Что входит в цену и какие услуги оплачиваются отдельно</li></ul></article><article><h3>Какие документы могут запросить</h3><p>Список зависит от кредитора и программы. Уточните требования у банка. Через эту страницу документы не принимаются.</p></article></div>
  </section>
  <section className="express-wide express-terms model-credit-conditions" style={{'--express-district':cssAsset('model-district')} as CSSProperties} aria-labelledby="model-credit-conditions-title">
   <div className="express-shell express-terms-inner"><div className="express-terms-copy"><h2 id="model-credit-conditions-title">Что уточнить у кредитора</h2><ul><li>Как рассчитывается полная стоимость кредита.</li><li>Как выглядят график и условия досрочного погашения.</li><li>Какие услуги входят в договор и какие можно исключить.</li></ul></div>
    <div className="model-credit-conditions-art" aria-hidden="true"><img src={asset('express-silver')} alt="" loading="lazy"/><img src={asset('express-red')} alt="" loading="lazy"/></div>
   </div>
  </section>
  <section className="model-credit-banks express-shell" aria-labelledby="model-credit-bank-title">
   <h2 id="model-credit-bank-title">Как сравнить предложения банков</h2><div>{['Полная стоимость','График платежей','Дополнительные услуги','Досрочное погашение'].map(t=><article key={t}>{t}</article>)}</div><p>Партнёрства, ставки и условия одобрения не подтверждены.</p>
  </section>
  <CompetitorBanner/><Trust/><Reviews/>
  <section className="model-credit-alternatives express-shell catalog-fig" aria-labelledby="model-credit-alternatives">
   <h2 id="model-credit-alternatives">Аналоги за те же деньги</h2>
   <div className="car-grid catalog-fig-grid">{alternatives.slice(0,extra?6:3).map(renderCard)}</div>
   {!extra&&<button className="button catalog-more" type="button" onClick={()=>setExtra(true)}>Показать ещё</button>}
  </section>
  <section className="express-shell model-credit-bottom" aria-labelledby="model-credit-read-title"><h2 id="model-credit-read-title">Перед покупкой {name}</h2>
   <h3>Как читать расчёт</h3><p>Из цены вычитаются взнос и указанная оценка Trade-in. Это остаток без процентов, а не ежемесячный платёж.</p>
   <h3>Как сравнить две версии</h3><p>Сверьте год, комплектацию и цену машины. Сохраните расчёт для ориентировки и отдельно проверьте письменные условия продавца и кредитора.</p>
   <div><RouteAnchor className="button secondary" href={modelHref}>Вернуться к модели</RouteAnchor><RouteAnchor className="text-link" href="#/credit">Кредит и рассрочка</RouteAnchor></div>
  </section>
 </div>
}
