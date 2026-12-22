import {RouteAnchor} from './route-link'
import {useEffect,useRef} from 'react'
import {asset} from './data'
import {AutoCredit} from './front-finance'
import {Reviews,Trust} from './front-lower'
import './credit-page.css'

const calcHref='#/credit?calculator=1'
const programs=[
 {title:'Первый автомобиль',note:'Подбор по бюджету',art:'fig-offer-first',href:'#/credit/first',cta:'Подробнее'},
 {title:'Семейный автомобиль',note:'Подбор по кузову и бюджету',art:'fig-offer-family',href:'#/credit/family',cta:'Подробнее'},
 {title:'Экспресс-кредит',note:'Взнос, сумма и срок',art:'fig-offer-express',href:'#/credit/express',cta:'Подробнее'},
 {title:'Работникам медицины',note:'Условия не подтверждены',art:'menu-medic',href:'#/credit/medical',cta:'Узнать больше'},
 {title:'Рассрочка',note:'Что сравнить в договоре',art:'menu-installment',href:'#/credit/installment',cta:'Узнать больше'},
 {title:'Trade-in',note:'Обмен текущего автомобиля',art:'menu-trade',href:'#/credit/trade-in',cta:'Подробнее'},
] as const
export function CreditPage({query}:{query:string}){
 const params=new URLSearchParams(query), calc=params.get('calculator')==='1'||params.has('car')
 const calculator=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(!calc)return
  const r=requestAnimationFrame(()=>{calculator.current?.focus({preventScroll:true});calculator.current?.scrollIntoView({block:'start',behavior:'instant'})})
  return()=>cancelAnimationFrame(r)
 },[calc])
 return <div className="credit-page">
  <div className="credit-page-shell">
   <nav className="credit-page-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span>Кредит и рассрочка</span></nav>
   <h1>Кредит и рассрочка</h1>
   {calc&&<div className="credit-page-calc" ref={calculator} tabIndex={-1} aria-label="Калькулятор автокредита">
    <RouteAnchor className="text-link" href="#/credit">← К вариантам финансирования</RouteAnchor>
    <AutoCredit/>
   </div>}
   <section className="credit-page-grid" aria-label="Варианты финансирования">
    {programs.map(p=><article className="menu-promo-card credit-page-card" key={p.title}>
     <img src={asset(p.art)} alt="" loading="lazy"/>
     <h2>{p.title}</h2><p>{p.note}</p>
     <RouteAnchor href={p.href} aria-label={p.title+' · '+p.cta}>{p.cta}</RouteAnchor>
    </article>)}
   </section>
   <section className="match-banner credit-page-banner" aria-labelledby="credit-compare-title"><img className="match-glove" src={asset('fig-match-glove')} alt="" loading="lazy"/>
    <div className="match-copy">
     <h2 id="credit-compare-title">Сравните параметры кредита</h2>
     <p>Посмотрите, какая сумма останется после первоначального взноса.</p>
     <div className="match-action"><RouteAnchor className="finance-red" href={calcHref}>Открыть калькулятор</RouteAnchor></div>
     <small>Без ставок, ежемесячного платежа, отправки заявки и подтверждения одобрения.</small>
    </div>
   </section>
  </div>
  <div className="credit-page-help"><Trust/><Reviews/></div>
 </div>
}
