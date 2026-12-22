import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import { amountError, parseRubles } from './finance-amount'
import './finance-amount.css'
import {useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent} from 'react'
import {asset,price,cssAsset} from './data'
import {scrollAndFocus} from './site-navigation'
import {compareLimit} from './comparison-data'
import {taxiModels} from './taxi-favorites'
import './express-credit.css'
import './taxi-credit-page.css'

const bodies=['Все','Седан','Лифтбек','Универсал'] as const
const makes=[...new Set(taxiModels.map(a=>a.brand))]
export const taxiNotes=[
 ['Кузов','Удобство посадки'],['Багаж','Объём багажника'],['Содержание','Расход и обслуживание'],['Комфорт','Задний ряд'],['Оснащение','Нужные опции'],
 ['Документы','Проверка требований'],['Осмотр','Состояние автомобиля'],['Страхование','Условия использования'],['Сравнение','Покупка или аренда'],
] as const
const costs=[
 ['Оплата автомобиля','Покупка и возможные расходы по договору кредита','Арендный платёж и залог'],
 ['Обслуживание','Расходы владельца','Что входит в договор аренды'],
 ['Страхование','Уточните покрытие для использования в такси','Проверьте, что покрывает договор'],
 ['Простой','Запланируйте расходы на ремонт и время без машины','Уточните замену автомобиля и оплату простоя'],
] as const

export function TaxiMark({index}:{index:number}){
 const paths=['M3 16v-4l2-5h14l2 5v4z M6 16v3m12-3v3 M6 12h12','M4 5h16v15H4z m0 5h16M8 5V3m8 2V3','M5 20V4h14v16z M8 8h8 M8 12h8 m-8 4h5','M12 3l8 4v5c0 5-8 9-8 9s-8-4-8-9V7z m-3 9 2 2 4-5']
 return <svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true"><path d={paths[index%paths.length]} stroke="currentColor" strokeWidth="1.35" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
export function TaxiCreditPage({saved,toggle,plannedId,compare,toggleCompare}:{saved:string[];toggle:(id:string)=>void;plannedId?:string;compare:string[];toggleCompare:(id:string)=>void}){
 const planned=taxiModels.find(m=>m.id===plannedId)
 const [body,setBody]=useState<(typeof bodies)[number]>('Все'),[filter,setFilter]=useState(''),[more,setMore]=useState(false)
 const [make,setMake]=useState(planned?.brand??''),[selected,setSelected]=useState(planned?.id??''),[amount,setAmount]=useState(planned?.price?String(planned.price):''),[down,setDown]=useState('')
 const [term,setTerm]=useState('36'),[result,setResult]=useState(false)
 const inventory=useRef<HTMLElement>(null),calc=useRef<HTMLElement>(null),output=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!planned)return
  const frame=requestAnimationFrame(()=>{if(calc.current)scrollAndFocus(calc.current)})
  return()=>cancelAnimationFrame(frame)
 },[planned])
 const matched=taxiModels.filter(a=>(body==='Все'||a.body===body)&&(!filter||a.brand===filter))
 const picked=taxiModels.find(a=>a.id===selected)
 const parsedCost=parseRubles(amount),parsedDown=parseRubles(down)
 const invalidCost=parsedCost===null,invalidDown=parsedDown===null
 const cost=parsedCost??0,contribution=Math.min(cost,parsedDown??0),remaining=cost-contribution
 const canCalculate=!!picked&&cost>0&&!invalidCost&&!invalidDown
 const change=(action:()=>void)=>{action();setResult(false)}
 const browse=()=>{if(inventory.current)scrollAndFocus(inventory.current)}
 function selectCar(id:string){const c=taxiModels.find(a=>a.id===id);change(()=>{setSelected(id);setAmount(c?.price?String(c.price):'');setDown('')})}
 function chooseCar(id:string){const c=taxiModels.find(a=>a.id===id);if(!c)return;setMake(c.brand);selectCar(id);if(calc.current)scrollAndFocus(calc.current)}
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!canCalculate)return;setResult(true);requestAnimationFrame(()=>{if(output.current)scrollAndFocus(output.current)})}
 return <div className="taxi-credit-page">
  <section className="taxi-credit-hero taxi-credit-wide" aria-labelledby="taxi-credit-title" style={{'--taxi-skyline':cssAsset('hero-city')} as CSSProperties}>
   <div className="taxi-credit-shell taxi-credit-hero-inner">
    <nav aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">Такси в кредит</span></nav>
    <div className="taxi-credit-hero-copy"><h1 id="taxi-credit-title">Автомобиль для такси в кредит</h1><p>Сравните модели и посчитайте, сколько останется после первого взноса.</p>
     <ul><li>Модели для сравнения</li><li>Расходы на содержание</li><li>Покупка или аренда</li><li>Расчёт без заявки</li></ul>
    </div>
    <img className="taxi-credit-hero-car" src={asset('taxi-credit-hero')} alt="" decoding="async"/>
   </div>
  </section>
  <HeroOffer actions={<button type="button" onClick={browse}>Посмотреть автомобили</button>}/>
  <section className="taxi-credit-points taxi-credit-shell" aria-labelledby="taxi-points-title">
   <h2 id="taxi-points-title">Что важно при выборе автомобиля для такси</h2>
   <p>Сопоставьте цену, удобство для пассажиров и расходы на содержание. Допуск модели к работе зависит от требований региона и сервиса.</p>
   <div>{taxiNotes.map(([name,text],i)=><article key={name}><TaxiMark index={i}/><strong>{name}</strong><span>{text}</span></article>)}</div>
  </section>
  <section ref={inventory} tabIndex={-1} className="taxi-credit-catalog taxi-credit-shell" aria-labelledby="taxi-models-title">
   <div className="taxi-credit-check-head"><h2 id="taxi-models-title">Автомобили для такси</h2><RouteAnchor className="taxi-catalog-compare-link" href="#/compare?tab=taxi">Сравнение такси{compare.length?' · '+compare.length:''}</RouteAnchor></div>
   <div className="taxi-credit-filters"><div role="group" aria-label="Кузов автомобиля"><span>Кузов</span>{bodies.map(b=><button key={b} type="button" aria-pressed={body===b} onClick={()=>{setBody(b);setMore(false)}}>{b}</button>)}</div>
    <label>Марка <select value={filter} onChange={e=>{setFilter(e.target.value);setMore(false)}}><option value="">Все марки</option>{makes.map(b=><option key={b}>{b}</option>)}</select></label>
   </div>
   <p className="taxi-credit-match-count" aria-live="polite">Моделей: {matched.length}. Наличие и допуск к работе не подтверждены.</p>
   <div className="taxi-credit-grid" data-expanded={more} id="taxi-credit-grid">{matched.map(a=>{
    const marked=saved.includes(a.id)
    return <article className="taxi-credit-card" key={a.id}>
     <div className="taxi-credit-photo"><span>{a.body}</span><button type="button" aria-label={(marked?'Убрать из избранного для такси: ':'В избранное для такси: ')+a.name} aria-pressed={marked} onClick={()=>toggle(a.id)}><span aria-hidden="true">{marked?'♥':'♡'}</span></button><img src={a.photo} alt={a.name} loading="lazy"/></div>
     <div className="taxi-credit-card-copy"><h3>{a.name}</h3><p>{a.sub}</p>
      <div className="taxi-credit-price">{a.price?'Ориентир: '+price(a.price):'Цена не подтверждена'}</div>
      <ul><li>{a.source}</li><li>Сверьте требования к модели</li><li>Уточните страхование для такси</li></ul>
      <button type="button" className="taxi-credit-compare-button link-button" aria-label={(compare.includes(a.id)?'Убрать из сравнения: ':'Сравнить: ')+a.name} aria-pressed={compare.includes(a.id)} disabled={!compare.includes(a.id)&&compare.length>=compareLimit} onClick={()=>toggleCompare(a.id)}>{compare.includes(a.id)?'В сравнении':'Сравнить'}</button>
      <div className="taxi-credit-actions"><RouteAnchor className="button secondary" href={'#/taxi/'+a.id} aria-label={'О модели: '+a.name}>О модели</RouteAnchor>
       <button type="button" className="button" aria-label={'Рассчитать: '+a.name} onClick={()=>chooseCar(a.id)}>Рассчитать</button>
      </div>
     </div>
    </article>
   })}</div>
   {!matched.length&&<p>Нет моделей с такими фильтрами. <button type="button" className="link-button" onClick={()=>{setBody('Все');setFilter('')}}>Сбросить фильтры</button></p>}
   {matched.length>2&&<button type="button" className="button taxi-credit-more" aria-expanded={more} aria-controls="taxi-credit-grid" onClick={()=>setMore(x=>!x)}>{more?'Показать меньше':'Показать ещё '+(matched.length-2)}</button>}
  </section>
  <TaxiOwnershipCompare/>
  <section className="taxi-credit-calculator taxi-credit-shell" ref={calc} tabIndex={-1} aria-labelledby="taxi-calculator-title">
   <h2 id="taxi-calculator-title">Кредитный калькулятор</h2>
   <form onSubmit={submit}>
    <fieldset><legend><span>1</span> Ваш будущий автомобиль</legend>
     <div className="taxi-credit-calc-fields"><label>Марка<select aria-label="Марка" value={make} onChange={e=>{setMake(e.target.value);selectCar('')}}><option value="">Выберите марку</option>{makes.map(m=><option key={m}>{m}</option>)}</select></label>
      <label>Модель<select aria-label="Модель" value={selected} disabled={!make} onChange={e=>selectCar(e.target.value)}><option value="">Выберите модель</option>{taxiModels.filter(m=>m.brand===make).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label></div>
     {picked&&<div className="taxi-credit-calc-preview"><div><strong>{picked.name}</strong><small>{picked.sub}</small></div><img src={picked.photo} alt={picked.name}/></div>}
    </fieldset>
    <fieldset><legend><span>2</span> Цена и первоначальный взнос</legend>
     <div className="taxi-credit-calc-fields"><label>Цена автомобиля, ₽<input type="text" inputMode="numeric" placeholder="Введите сумму" disabled={!picked} value={amount} aria-invalid={invalidCost||undefined} aria-describedby={invalidCost?'taxi-cost-error':undefined} onChange={e=>change(()=>setAmount(e.target.value))}/></label>
      <label>Первоначальный взнос, ₽<input type="text" inputMode="numeric" placeholder="0" disabled={!picked} value={down} aria-invalid={invalidDown||undefined} aria-describedby={invalidDown?'taxi-down-error':undefined} onChange={e=>change(()=>setDown(e.target.value))} onBlur={()=>{if(parsedDown!==null&&parsedCost!==null&&parsedDown>cost)setDown(String(cost))}}/></label></div>
     {invalidCost&&<small id="taxi-cost-error" className="finance-amount-error" role="alert">Цена: {amountError()}</small>}{invalidDown&&<small id="taxi-down-error" className="finance-amount-error" role="alert">Взнос: {amountError()}</small>}
    </fieldset>
    <fieldset><legend><span>3</span> Срок и сумма</legend>
     <label>Срок, месяцев <output htmlFor="taxi-credit-term">{term} мес.</output><input id="taxi-credit-term" aria-label="Срок, месяцев" type="range" min="6" max="84" step="6" disabled={!picked} value={term} onChange={e=>change(()=>setTerm(e.target.value))}/></label>
    </fieldset>
    <button type="submit" className="finance-red" disabled={!canCalculate}>Посмотреть расчёт</button>
    <small>Без процентов, ежемесячного платежа и обещаний дохода. Данные не сохраняются и не отправляются.</small>
   </form>
   {result&&canCalculate&&picked&&<div className="taxi-credit-output" tabIndex={-1} ref={output} aria-label="Итог расчёта для такси">
    <strong>{picked.name}</strong><dl><div><dt>Цена</dt><dd>{price(cost)}</dd></div><div><dt>Взнос</dt><dd>{price(contribution)}</dd></div><div><dt>Остаток после взноса</dt><dd>{price(remaining)}</dd></div><div><dt>Срок</dt><dd>{term} мес.</dd></div></dl>
   </div>}
  </section>
  <section className="taxi-credit-table taxi-credit-shell" aria-labelledby="taxi-table-title">
   <h2 id="taxi-table-title">Таблица расходов</h2>
   <table><thead><tr><th scope="col">Статья расходов</th><th scope="col">Свой автомобиль</th><th scope="col">Аренда</th></tr></thead><tbody>{costs.map(([label,a,b])=><tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
  </section>
  <section className="taxi-credit-links taxi-credit-shell" aria-labelledby="taxi-links-title"><h2 id="taxi-links-title">Что проверить дальше</h2><div><RouteAnchor href="#/insurance">Страхование</RouteAnchor><RouteAnchor href="#/credit">Варианты финансирования</RouteAnchor><RouteAnchor href="#/favorites?tab=taxi">Избранное для такси</RouteAnchor></div></section>
 </div>
}

export function TaxiOwnershipCompare(){
 return (
  <section className="taxi-credit-compare taxi-credit-shell" aria-labelledby="taxi-compare-title">
   <div><h2 id="taxi-compare-title">Своя машина или аренда?</h2><img src={asset('taxi-credit-compare')} alt="" loading="lazy"/></div>
   <article><h3>Свой автомобиль</h3><ul><li>Посчитайте покупку и содержание.</li><li>Заложите расходы на ремонт и страхование.</li><li>Уточните требования к оснащению.</li></ul></article>
   <article><h3>Аренда</h3><ul><li>Сверьте платёж, залог и лимиты.</li><li>Проверьте, кто оплачивает ремонт.</li><li>Уточните условия возврата машины.</li></ul></article>
  </section>
 )
}
