import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import { amountError, parseRubles } from './finance-amount'
import './finance-amount.css'
import {useRef,useState} from 'react'
import type {CSSProperties,ReactNode} from 'react'
import {asset,brands,cars,carImage,carTitle,catalogHash,gears,initial,price,cssAsset} from './data'
import {CompetitorBanner} from './front-finance'
import {Trust,Reviews} from './front-lower'
import {scrollAndFocus} from './site-navigation'
import {useFigmaPopup} from './figma-popups'
import './express-credit.css'

const advantages=[
 ['Взнос','Выберите комфортную сумму','M3 7h18v13H3z M3 11h18 M7 16h4'],
 ['Срок','Сравните несколько сроков','M12 6v6l4 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
 ['Бюджет','Посчитайте остаток','M5 3h14v18H5z M8 7h8 M8 11h2m4 0h2m-8 4h2m4 0h2'],
 ['Условия','Сверьте данные договора','M5 12l5 5 9-10 M21 12a9 9 0 1 1-3-7'],
] as const
const tradeAdvantages=[
 ['Автомобиль на замену','Выберите модель заранее',advantages[0][2]],['Документы','Подготовьте данные автомобиля',advantages[2][2]],['Осмотр','Уточните порядок оценки',advantages[3][2]],
 ['Стоимость обмена','Введите известную сумму',advantages[2][2]],['Оплата разницы','Сравните варианты расчёта',advantages[0][2]],['Проверка условий','Проверьте, что вошло в цену',advantages[3][2]],
] as const
const tradeGuide=[
 ['trade-docs','Документы на автомобиль'],['express-time','Выбор нового автомобиля'],['trade-service','Осмотр и диагностика'],
 ['trade-drive','Комплектация и состояние'],['trade-check','Условия зачёта'],['trade-keys','Передача комплекта ключей'],
] as const
const guide=[
 ['keys','Выбор автомобиля'],['time','Срок кредита'],['amount','Сумма кредита'],['compare','Сравнение условий'],
 ['','Первоначальный взнос'],['','Полная стоимость'],['terms','Досрочное погашение'],['documents','Список документов'],
] as const
const terms=[
 ['Документы','Какие документы нужны и как кредитор проверяет доход.'],
 ['Первоначальный взнос','Какая сумма нужна при покупке и что входит в стоимость автомобиля.'],
 ['Полная стоимость кредита','Сравните полную стоимость, график платежей и дополнительные услуги в договоре.'],
] as const
const familyBodies=['Кроссовер','Универсал','Минивэн'] as const
const familyBodyText=['Кроссоверы','Универсалы','Минивэны'] as const
const familyTerms=[
 ['Перед выбором автомобиля','Сравните вместимость багажника, крепления детских кресел и удобство заднего ряда.'],
 ['Перед подписанием договора','Проверьте цену автомобиля, полную стоимость кредита, график платежей и платные услуги.'],
 ['Если рассматриваете льготную программу','Уточните у кредитора, доступна ли программа и какие условия действуют. Здесь участие не подтверждается.'],
 ['Если сдаёте автомобиль в Trade-in','Запросите оценку отдельно: она не входит в расчёт на сайте.'],
] as const
const firstTerms=[
 ['Определите бюджет','Учтите не только цену машины, но и будущие расходы на страхование и обслуживание.'],
 ['Сравните комплектации','Проверьте, что входит в цену и какие опции оплачиваются отдельно.'],
 ['Уточните условия программы','Если кредитор предлагает льготу, запросите действующие требования и список подходящих моделей.'],
 ['Сверьте договор','Проверьте полную стоимость кредита, график платежей и условия досрочного погашения.'],
] as const
const medicalTerms=[
 ['Доступность программы','Уточните у кредитора, есть ли предложение для вашей должности и места работы.'],
 ['Подтверждение работы','Спросите, нужно ли подтверждать занятость и какие документы принимает кредитор.'],
 ['Подходящие автомобили','Проверьте, подходит ли выбранная модель и комплектация под условия предложения.'],
 ['Условия договора','Сравните полную стоимость кредита, взнос, график платежей и дополнительные услуги.'],
] as const
const recycleTerms=[
 ['Доступность программы','Уточните у продавца, действует ли программа и какие автомобили в неё входят.'],
 ['Документы и передача автомобиля','Спросите, какие документы нужны и кто принимает машину. Не отправляйте документы через эту страницу.'],
 ['Итоговая цена','Попросите письменно указать, влияет ли сдача автомобиля на цену покупки. Утилизация и обмен по Trade-in не одно и то же.'],
] as const
const installmentTerms=[
 ['Цена по договору','Сверьте итоговую цену автомобиля и обязательные дополнительные расходы.'],
 ['Взнос и график платежей','Уточните размер первого взноса, число платежей, суммы и даты.'],
 ['Условия оплаты','Проверьте правила досрочной оплаты и последствия просрочки.'],
] as const
const installmentPrice=(cents:number)=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',minimumFractionDigits:2}).format(cents/100)
const firstBudget=[1_800_000,2_200_000] as const
const years=Array.from({length:47},(_,i)=>2026-i)
function Step({n,title,children,extra}:{n:number;title:string;children:ReactNode;extra?:ReactNode}){
 return <section className={'express-step express-step-'+n} aria-labelledby={'express-step-'+n}>
  <span className="express-step-num" aria-hidden="true">{n}</span>
  <div className="express-step-head"><h2 id={'express-step-'+n}>{title}</h2>{extra}</div>
  {children}
 </section>
}
export function ExpressCredit({variant='express'}:{variant?:'express'|'family'|'first'|'trade'|'medical'|'installment'|'recycle'}){
 const show=useFigmaPopup()
 const isTrade=variant==='trade', medical=variant==='medical', installment=variant==='installment', recycle=variant==='recycle'
 const family=variant==='family', first=variant==='first', withGuide=family||first||medical
 const title=recycle?'Утилизация авто':installment?'Рассрочка':medical?'Работникам медицины':isTrade?'Программа Trade-in':first?'Первый автомобиль':family?'Семейный автомобиль':'Экспресс-кредит'
 const hero=variant+'-hero'
 const guideTerms=medical?medicalTerms:first?firstTerms:familyTerms
 const guideHref=medical?'#/catalog':first?catalogHash({...initial,max:firstBudget[0]}):catalogHash({...initial,body:'Кроссовер'})
 const steps=useRef<HTMLDivElement>(null), result=useRef<HTMLDivElement>(null), medicalGuide=useRef<HTMLElement>(null)
 const [brand,setBrand]=useState(''),[model,setModel]=useState(''),[id,setId]=useState('')
 const [down,setDown]=useState(''),[term,setTerm]=useState(36),[trade,setTrade]=useState(isTrade)
 const [onCredit,setOnCredit]=useState(!isTrade),[creditValue,setCreditValue]=useState('')
 const [tradeBrand,setTradeBrand]=useState(''),[tradeModel,setTradeModel]=useState(''),[year,setYear]=useState(''),[gear,setGear]=useState('')
 const [submitted,setSubmitted]=useState(false),[downPercent,setDownPercent]=useState(0)
 const models=[...new Set(cars.filter(c=>c.brand===brand).map(c=>c.model))]
 const trims=cars.filter(c=>c.brand===brand&&c.model===model)
 const chosen=trims.find(c=>c.id===id)
 const tradeModels=[...new Set(cars.filter(c=>c.brand===tradeBrand).map(c=>c.model))]
 const tradeComplete=trade&&!!(tradeBrand&&tradeModel&&year&&gear)
 const parsedDown=parseRubles(down),parsedEstimate=parseRubles(creditValue)
 const invalidDown=onCredit&&!installment&&parsedDown===null,invalidEstimate=isTrade&&parsedEstimate===null
 const canCalculate=!!chosen&&!invalidDown&&!invalidEstimate
 const estimate=isTrade?(parsedEstimate??0):0
 const creditedValue=chosen?Math.min(chosen.price,estimate):0
 const downValue=chosen&&onCredit?(installment?Math.round(chosen.price*downPercent/100):Math.min(chosen.price-creditedValue,parsedDown??0)):0
 const total=chosen?chosen.price-creditedValue-downValue:0
 const basePayment=Math.floor(total*100/term)
 const lastPayment=total*100-basePayment*(term-1)
 const termLabel=installment?'Срок рассрочки, мес.':'Срок кредита, мес.'
 const formChange=(action:()=>void)=>{action();setSubmitted(false)}
 const resetTrade=()=>{setTrade(false);setTradeBrand('');setTradeModel('');setYear('');setGear('')}
 const scrollSteps=()=>{if(steps.current)scrollAndFocus(steps.current)}
 return <div className={'express-page'+(withGuide?' family-page':'')+(first?' first-credit-page':'')+(isTrade?' trade-credit-page':'')+(medical?' medical-credit-page':'')+(installment?' installment-credit-page':'')+(recycle?' recycle-credit-page':'')}>
  <section className="express-hero express-wide" style={{'--express-hero':cssAsset(hero)} as CSSProperties} aria-labelledby="express-title">
   <div className="express-hero-inner express-shell">
    <nav aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><RouteAnchor href={recycle?'#/?section=offers':'#/credit'}>{recycle?'Спецпредложения':'Кредит и рассрочка'}</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
    <h1 id="express-title">{title}</h1>
    <p>{recycle?'Подберите автомобиль на замену и узнайте, что уточнить перед сдачей старой машины. Условия программы не опубликованы.':installment?'Выберите автомобиль и посчитайте, как можно разделить остаток после взноса. Условия рассрочки не подтверждены.':medical?'Подберите автомобиль и узнайте, что уточнить у кредитора. Условия льготной программы не подтверждены.':isTrade?'Выберите автомобиль на замену и посчитайте разницу с учётом стоимости вашего авто.':first?'Подберите первую машину по бюджету и посчитайте остаток после первоначального взноса.':family?'Подберите автомобиль для семьи и сравните цену, первоначальный взнос и срок.':'Выберите автомобиль, укажите первоначальный взнос и сравните варианты по сроку.'}</p>
    <strong className="express-hero-badge">Расчёт <small>без заявки</small></strong>
    {medical?<div className="medical-guide-link"><button type="button" onClick={()=>medicalGuide.current&&scrollAndFocus(medicalGuide.current)}>Что уточнить у кредитора</button></div>:first?<nav className="family-body-links first-budget-links" aria-label="Фильтры по бюджету">{firstBudget.map(max=><RouteAnchor key={max} href={catalogHash({...initial,max})}>До {price(max)}</RouteAnchor>)}</nav>:family?<nav className="family-body-links" aria-label="Семейные авто по кузову">{familyBodies.map((body,i)=><RouteAnchor key={body} href={catalogHash({...initial,body})}>{familyBodyText[i]}</RouteAnchor>)}</nav>:installment||recycle?null:<ul className="express-hero-points"><li>Выбор автомобиля</li><li>{isTrade?'Параметры обмена':'Взнос и срок'}</li><li>{isTrade?'Расчёт доплаты':'Возможность Trade-in'}</li></ul>}
   </div>
  </section>
  <HeroOffer actions={<><button type="button" onClick={scrollSteps}>Начать расчёт</button>{installment&&<button type="button" onClick={e=>show('installment',e.currentTarget,chosen)}>Открыть окно рассрочки</button>}</>}/>
  {!installment&&!recycle&&<section className="express-benefits express-shell" aria-labelledby="express-benefits-title">
   <h2 id="express-benefits-title">{isTrade?'Преимущества покупки в Trade-in':'Преимущества программы'}</h2>
   <div>{(isTrade?tradeAdvantages:advantages).map(([title,caption,d])=><article key={title}>
    <svg viewBox="0 0 24 24" width="53" height="53" aria-hidden="true"><circle cx="12" cy="12" r="11" stroke="#e9b0ae" fill="#fff7f7"/><path d={d} stroke="#ca0100" strokeWidth="1.25" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(3 3) scale(.75)"/></svg>
    <strong>{title}</strong><p>{caption}</p>
   </article>)}</div>
  </section>}
  <div ref={steps} tabIndex={-1} className="express-steps express-shell" aria-label="Шаги расчёта">
   <Step n={1} title="Ваш будущий автомобиль">
    <div className="express-step-body">
     <div className="express-fields">
      <select aria-label="Марка будущего автомобиля" value={brand} onChange={e=>formChange(()=>{setBrand(e.target.value);setModel('');setId('');setDown('');setDownPercent(0)})}><option value="">Марка</option>{brands.map(b=><option key={b}>{b}</option>)}</select>
      <select aria-label="Модель будущего автомобиля" disabled={!brand} value={model} onChange={e=>formChange(()=>{setModel(e.target.value);setId('');setDown('');setDownPercent(0)})}><option value="">Модель</option>{models.map(m=><option key={m}>{m}</option>)}</select>
      <select aria-label="Комплектация будущего автомобиля" disabled={!model} value={id} onChange={e=>formChange(()=>{setId(e.target.value);setDown('');setDownPercent(0)})}><option value="">Комплектация</option>{trims.map(c=><option key={c.id} value={c.id}>{c.trim}</option>)}</select>
     </div>
     <div className="express-car">
      <div className="express-car-art">{(first||isTrade||medical||installment||recycle)&&!chosen?<picture><source media="(max-width:660px)" srcSet={asset('fig-credit-cover')}/><img src={asset('first-preview')} alt="" decoding="async"/></picture>:<img src={chosen?carImage(chosen):asset('fig-credit-cover')} alt={chosen?carTitle(chosen)+(chosen.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''):'Автомобиль под чехлом'} decoding="async"/>}{chosen?.catalogPhoto?.kind==='generated'&&<small>ИИ-визуализация</small>}</div>
      <div className="express-car-copy" aria-live="polite"><strong>{chosen?carTitle(chosen):'Автомобиль не выбран'}</strong>
       {chosen&&<><small>{chosen.trim} · {chosen.year}</small><small>Ориентир цены</small><b>{price(chosen.price)}</b><RouteAnchor className="express-pill" href={'#/car/'+chosen.id}>О модели</RouteAnchor></>}
      </div>
     </div>
    </div>
   </Step>
   <Step n={2} title={installment?'Купить в рассрочку':'Купить в кредит'} extra={isTrade?<button type="button" className="express-switch" aria-expanded={onCredit} aria-controls="express-credit-fields" onClick={()=>formChange(()=>{setOnCredit(!onCredit);setDown('')})}>{onCredit?'Убрать кредит':'Добавить кредит'}</button>:undefined}>
    <div id="express-credit-fields" hidden={!onCredit} inert={!onCredit}>
    <div className="express-step-body">
     <div className="express-fields">
      <label className="express-range"><span>{termLabel} <output htmlFor="express-term">{term} мес.</output></span><input id="express-term" aria-label={termLabel} type="range" min="6" max="84" step="6" disabled={!chosen} value={term} onChange={e=>formChange(()=>setTerm(Number(e.target.value)))}/><small aria-hidden="true"><span>6</span><span>24</span><span>48</span><span>72</span><span>84</span></small></label>
     </div>
     <div className="express-fields">
       {installment?<label className="express-range"><span>Первоначальный взнос <output htmlFor="installment-down">{downPercent}% · {price(downValue)}</output></span><input id="installment-down" type="range" aria-label="Первоначальный взнос, проценты" min="0" max="100" step="1" disabled={!chosen} value={downPercent} onChange={e=>formChange(()=>setDownPercent(Number(e.target.value)))}/><small aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></small></label>:<label className="express-input-label">Первоначальный взнос, ₽<input type="text" inputMode="numeric" disabled={!chosen} value={down} placeholder="0" aria-invalid={invalidDown||undefined} aria-describedby={invalidDown?'express-down-error':undefined} onChange={e=>formChange(()=>setDown(e.target.value))} onBlur={()=>{if(chosen&&!invalidEstimate&&parsedDown!==null&&parsedDown>chosen.price-creditedValue)setDown(String(chosen.price-creditedValue))}}/></label>}
       {invalidDown&&<small id="express-down-error" className="finance-amount-error" role="alert">{amountError()}</small>}
     </div>
    </div>
    <div className="express-cost"><span>{isTrade?'Остаток после зачёта и взноса':'Остаток после взноса'}</span><strong>{chosen?price(total):'Сначала выберите автомобиль'}</strong></div>
    </div>
   </Step>
   {!installment&&<Step n={3} title={recycle?'Данные текущего автомобиля':'Программа Trade-in'} extra={isTrade?undefined:<button className="express-switch" type="button" aria-expanded={trade} aria-controls="express-trade-fields" onClick={()=>formChange(()=>trade?resetTrade():setTrade(true))}>{trade?(recycle?'Убрать авто':'Убрать'):(recycle?'Добавить авто':'Добавить')}</button>}>
    <div id="express-trade-fields" className="express-trade-fields" hidden={!trade} inert={!trade}>
     <div className="express-step-body">
      <div className="express-fields">
       <select aria-label={recycle?'Марка текущего автомобиля':'Марка для Trade-in'} value={tradeBrand} onChange={e=>formChange(()=>{setTradeBrand(e.target.value);setTradeModel('')})}><option value="">Марка текущего авто</option>{brands.map(b=><option key={b}>{b}</option>)}{isTrade&&<option>Другая марка</option>}</select>
       <select aria-label={recycle?'Модель текущего автомобиля':'Модель для Trade-in'} disabled={!tradeBrand} value={tradeModel} onChange={e=>formChange(()=>setTradeModel(e.target.value))}><option value="">Модель</option>{tradeModels.map(m=><option key={m}>{m}</option>)}{tradeBrand&&<option>Другая модель</option>}</select>
      </div>
      <div className="express-fields">
       <select aria-label={recycle?'Год выпуска текущего автомобиля':'Год выпуска для Trade-in'} value={year} onChange={e=>formChange(()=>setYear(e.target.value))}><option value="">Год выпуска</option>{years.map(y=><option key={y}>{y}</option>)}<option>До 1980</option></select>
       <select aria-label={recycle?'Коробка передач текущего автомобиля':'Коробка передач для Trade-in'} value={gear} onChange={e=>formChange(()=>setGear(e.target.value))}><option value="">Коробка передач</option>{gears.map(g=><option key={g}>{g}</option>)}</select>
      </div>
     </div>
    </div>
    {isTrade?<p>Сумму зачёта укажите ниже, если она вам известна. Сайт не оценивает автомобиль.</p>:recycle?<p>Эти данные нужны только для памятки. Право на участие и скидка не рассчитываются.</p>:(!withGuide||trade)&&<p>Можно добавить свой автомобиль для обмена. Оценка Trade-in не входит в расчёт.</p>}
   </Step>}
   <Step n={installment?3:4} title={installment?'График платежей':isTrade?'Сумма доплаты':recycle?'Итог подбора':'Проверка расчёта'}>
    <div className="express-step-body express-review-summary">
     <div>{isTrade?<label className="express-fields express-assumption">Предполагаемая сумма зачёта, ₽<input type="text" inputMode="numeric" value={creditValue} placeholder="0" aria-invalid={invalidEstimate||undefined} aria-describedby={invalidEstimate?'express-estimate-error':undefined} onChange={e=>formChange(()=>setCreditValue(e.target.value))}/></label>:<p>{installment?'Посмотрите пример распределения суммы по месяцам.':recycle?'Сверьте выбранную модель и остаток после взноса. Скидка за утилизацию не учитывается.':'Проверьте автомобиль, взнос и срок перед сравнением предложений.'}</p>}{invalidEstimate&&<small id="express-estimate-error" className="finance-amount-error" role="alert">{amountError()}</small>}<small>{installment?'Расчёт не включает проценты, комиссии и допуслуги. Это не предложение продавца и не заявка.':'Данные не сохраняются и не отправляются. Ставка и ежемесячный платёж не рассчитываются.'}</small></div>
     <button type="button" className="finance-red" disabled={!canCalculate} onClick={()=>{if(!canCalculate)return;setSubmitted(true);requestAnimationFrame(()=>result.current&&scrollAndFocus(result.current))}}>Посмотреть расчёт</button>
    </div>
    {submitted&&canCalculate&&chosen&&<div className="express-result" ref={result} tabIndex={-1} aria-label="Итог расчёта">
     <h3>{carTitle(chosen)} · {chosen.trim}</h3><dl><div><dt>Ориентир цены</dt><dd>{price(chosen.price)}</dd></div><div><dt>{isTrade?'Учтено за ваше авто':'Первоначальный взнос'}</dt><dd>{price(isTrade?creditedValue:downValue)}</dd></div><div><dt>{isTrade?'Остаток к оплате':'Остаток после взноса'}</dt><dd>{price(total)}</dd></div>{onCredit&&<div><dt>Срок</dt><dd>{term} мес.</dd></div>}{isTrade&&onCredit&&<div><dt>Взнос деньгами</dt><dd>{price(downValue)}</dd></div>}</dl>
     {installment&&<p className="installment-schedule"><strong>{total===0?'После взноса остатка нет.':lastPayment===basePayment?term+' платежей по '+installmentPrice(basePayment):'Первые '+(term-1)+' платежей по '+installmentPrice(basePayment)+', последний '+installmentPrice(lastPayment)+'.'}</strong> Условный график без процентов, комиссий и допуслуг.</p>}
     {trade&&<p>{tradeComplete?(recycle?'Текущий автомобиль: ':'Trade-in: ')+[tradeBrand,tradeModel,year,gear].join(' · '):recycle?'Параметры текущего автомобиля заполнены не полностью.':'Параметры Trade-in заполнены не полностью.'} {isTrade?'В расчёте использована введённая вами сумма. Это не оценка дилера.':recycle?'Скидка за утилизацию не учтена.':'Стоимость обмена не учтена.'}</p>}
     {isTrade&&chosen.price<estimate&&<p>Введённая сумма выше цены выбранного авто. В расчёте учтено не больше цены; возврат разницы не предполагается.</p>}
    </div>}
   </Step>
  </div>
  <section className="express-guide express-shell" aria-labelledby="express-guide-title">
   <h2 id="express-guide-title">{installment?'Параметры рассрочки':isTrade?'Преимущества программы Trade-in':'Преимущества автокредита'}</h2>
   <div className="express-guide-tiles">{(isTrade?tradeGuide:guide).map(([file,label],i)=><div className="express-guide-tile" key={label}>{file?<img src={asset(isTrade?file:'express-'+file)} alt="" loading="lazy"/>:<span aria-hidden="true">{i===4?'₽':'%'}</span>}<strong>{label}</strong></div>)}</div>
   <div className="express-lists"><div><h3>Условия покупки</h3><ul><li>Итоговая цена автомобиля</li><li>Первоначальный взнос</li><li>Срок и график платежей</li><li>Дополнительные услуги</li></ul><ul aria-label="Условия договора"><li>Полная стоимость кредита</li><li>Требования к страхованию</li><li>Досрочное погашение</li><li>Условия Trade-in</li></ul></div>
    <div><h3>Необходимые документы</h3><p>{isTrade?'Уточните у продавца, какие документы и комплекты ключей нужно взять для осмотра автомобиля.':'Список документов зависит от кредитора. Уточните, достаточно ли паспорта или нужны дополнительные документы.'}</p></div></div>
  </section>
  {isTrade?null:withGuide?<section ref={medical?medicalGuide:undefined} className="family-terms express-wide" style={{'--family-district':cssAsset('brand-finance-backdrop')} as CSSProperties} aria-labelledby="family-terms-title">
   <div className="family-terms-inner express-shell">
    <div className="family-terms-copy"><h2 id="family-terms-title">{medical?'Что уточнить перед покупкой':first?'Подберите свой первый автомобиль':'Подберите новый автомобиль для семьи'}</h2>
     <p>{medical?'Перечень документов и условия участия нужно уточнять у кредитора. На сайте можно сравнить модели и посчитать остаток после взноса.':first?'Начните с бюджета, сравните несколько моделей и проверьте, что входит в цену.':'Сопоставьте модели по размеру и оснащению, затем сравните условия покупки.'}</p>
     <div className="family-terms-check"><h3>{medical?'Вопросы кредитору':'Что проверить перед покупкой'}</h3>
      <ul>{guideTerms.map(([label,desc])=><li key={label}><strong>{label}</strong><span>{desc}</span></li>)}</ul>
     </div>
     <RouteAnchor className="finance-red" href={guideHref}>{medical?'Открыть каталог':first?'Посмотреть авто по бюджету':'Посмотреть кроссоверы'}</RouteAnchor>
    </div>
    <div className="family-terms-art" aria-hidden="true"><img src={asset('mazda3')} alt="" loading="lazy"/><img src={asset('popup-trade')} alt="" loading="lazy"/></div>
   </div>
  </section>:<section className="express-terms express-wide" style={{'--express-district':cssAsset('model-district')} as CSSProperties} aria-labelledby="express-terms-title">
   <div className="express-terms-inner express-shell">
    <div className="express-terms-copy"><h2 id="express-terms-title">{recycle?'Условия участия в программе':installment?'Условия получения рассрочки':'Условия получения кредита'}</h2>
     <ul>{(recycle?recycleTerms:installment?installmentTerms:terms).map(([heading,desc])=><li key={heading}><h3>{heading}</h3><p>{desc}</p></li>)}</ul>
    </div>
    <div className="express-terms-car" aria-hidden="true"><img src={asset('express-silver')} alt="" loading="lazy"/><img src={asset('express-red')} alt="" loading="lazy"/></div>
   </div>
  </section>}
  {!isTrade&&<section className="express-bank express-shell" aria-labelledby="express-bank-title">
   <h2 id="express-bank-title">{installment?'Как сравнить условия оплаты':'Как сравнить предложения банков'}</h2>
   <div>{['Полная стоимость','График платежей','Дополнительные услуги','Досрочное погашение'].map(s=><span key={s}>{s}</span>)}</div>
  </section>}
  {!isTrade&&<CompetitorBanner/>}<Trust/><Reviews/>
 </div>
}
