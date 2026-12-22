import {readRouteHash} from './route-mode'
import {RouteAnchor} from './route-link'
import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import type {KeyboardEvent,PointerEvent,ReactNode} from 'react'
import {useFigmaPopup} from './figma-popups'
import {asset,cars,catalogHash,initial} from './data'
import type {Brand} from './data'
import {journal} from './journal'
import './front-lower.css'
import {useOnRouteChange} from './site-navigation'

const jump=(section:string)=>'#/?section='+section
function Dialog({title,children,close}:{title:string;children:ReactNode;close:()=>void}){
 const el=useRef<HTMLDialogElement>(null)
 useEffect(()=>{el.current?.showModal()},[])
 return <dialog ref={el} className="source-dialog lower-dialog" aria-label={title} onClose={close} onClick={e=>{
  if(e.target!==e.currentTarget)return
  const {left,right,top,bottom}=e.currentTarget.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)e.currentTarget.close()
 }}>
  <div className="dialog-title"><h2>{title}</h2><button type="button" className="header-control plain" aria-label="Закрыть окно" onClick={()=>el.current?.close()}>×</button></div>
  {children}
 </dialog>
}
type OpenInfo=(title:string,children:ReactNode,opener:HTMLElement)=>void
function useInfo(){
 const [info,set]=useState<{title:string;children:ReactNode}|null>(null)
 const trigger=useRef<HTMLElement|null>(null)
 const open:OpenInfo=(title,children,opener)=>{trigger.current=opener;set({title,children})}
 useOnRouteChange(()=>{trigger.current=null;set(null)})
 const box=info&&<Dialog {...info} close={()=>{set(null);trigger.current?.focus({preventScroll:true});trigger.current=null}}/>
 return {open,box}
}
function Arrows({label,next,previous}:{label:string;next:()=>void;previous:()=>void}){
 return <div className="lower-arrows">
 {([-1,1] as const).map(n=><button type="button" key={n} aria-label={label+(n<0?': назад':': вперед')} onClick={n<0?previous:next}>
 <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={n<0?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}/></svg></button>)}
 </div>
}
function Strip<T>({title,id,entries,render,extra}:{title:string;id:string;entries:readonly T[];render:(item:T)=>ReactNode;extra?:ReactNode}){
 const [first,setFirst]=useState(0)
 const rail=useRef<HTMLDivElement>(null)
 function move(direction:number){
  const el=rail.current
  if(el&&el.scrollWidth>el.clientWidth+2){
   const max=el.scrollWidth-el.clientWidth
   const nodes=[...el.children] as HTMLElement[],origin=nodes[0].offsetLeft
   const target=direction>0?nodes.find(i=>i.offsetLeft-origin>el.scrollLeft+2):nodes.slice().reverse().find(i=>i.offsetLeft-origin<el.scrollLeft-2)
   el.scrollTo({left:direction>0&&el.scrollLeft>=max-2?0:direction<0&&el.scrollLeft<2?max:target?target.offsetLeft-origin:direction>0?max:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }else setFirst(n=>(n+entries.length+direction)%entries.length)
 }
 return <><div className="lower-heading"><h2 id={id}>{title}</h2>{extra}<Arrows label={title} next={()=>move(1)} previous={()=>move(-1)}/></div>
 <div className="lower-strip" ref={rail}>{entries.map((_,i)=>render(entries[(first+i)%entries.length]))}</div></>
}
const insurance=[
 ['ОСАГО','Ответственность водителя'],
 ['КАСКО','Защита автомобиля'],
 ['Условия полиса','Что входит в покрытие'],
 ['Документы','Что уточнить до оформления'],
] as const
function Partners(){
 return <section className="lower-wrap lower-partners" aria-labelledby="lower-partner-heading">
  <Strip title="Страхование авто" id="lower-partner-heading" entries={insurance} extra={<RouteAnchor className="lower-tag-link" href="#/insurance">Подробнее о страховании</RouteAnchor>} render={([label,text])=><div className="partner-tile info-tile" key={label}><strong>{label}</strong><small>{text}</small></div>}/>
 </section>
}
const shoppingTools=[
 ['Подбор','Фильтры по цене, кузову и коробке',jump('quick')],
 ['Каталог','Марки, модели и комплектации','#/catalog'],
 ['Избранное','Модели, к которым вы хотите вернуться','#/favorites'],
 ['Блог','Советы по выбору автомобиля','#/blog'],
] as const
export function Trust(){
 return <section className="lower-wrap lower-trust" aria-labelledby="lower-trust-heading">
  <Strip title="Удобно выбирать" id="lower-trust-heading" entries={shoppingTools} render={([title,text,href])=><article key={title} className="trust-mini info-tile"><strong><RouteAnchor href={href}>{title}</RouteAnchor></strong><small>{text}</small></article>}/>
  <div className="trust-maps">
   <article className="trust-wide info-tile"><strong><RouteAnchor href="#/collections">Готовые подборки</RouteAnchor></strong><small>Для семьи, города и поездок</small></article>
   <article className="trust-wide info-tile"><strong><RouteAnchor href={jump('autocredit')}>Калькулятор автокредита</RouteAnchor></strong><small>Сумма, первоначальный взнос и срок</small></article>
  </div>
 </section>
}
const reviews=[
 {name:'Сравните характеристики',intro:'Сопоставьте двигатель, коробку передач и привод нескольких моделей.',body:'Нажмите значок сравнения на двух карточках. В таблице можно оставить только те строки, в которых модели отличаются.'},
 {name:'Подберите машину для семьи',intro:'Посмотрите кроссоверы и сопоставьте модели по размерам и оснащению.',body:'Начните с семейной подборки и ограничьте выдачу по бюджету. Откройте карточки интересующих моделей, чтобы изучить фотографии и комплектации.'},
 {name:'Сохраните варианты',intro:'Добавьте интересующие модели в избранное, чтобы не искать их заново.',body:'Нажмите на сердечко в карточке. Список хранится в этом браузере и доступен через значок избранного в шапке.'},
]
export function Reviews(){
 return <section className="lower-wrap lower-reviews" id="reviews" aria-labelledby="lower-reviews-heading"><div className="lower-heading"><h2 id="lower-reviews-heading">Как выбрать автомобиль</h2></div>
  <div className="review-cards">{reviews.map(r=><article key={r.name} className="review-card">
   <div className="review-poster"><img src={asset('low-review-mark')} alt="" loading="lazy"/><span className="review-guide-mark">Советы по выбору</span></div>
   <div className="review-copy"><h3>{r.name}</h3><p>{r.intro}</p><details><summary><span className="review-show">Подробнее</span><span className="review-hide">Свернуть</span></summary><p>{r.body}</p></details></div>
  </article>)}</div>
 </section>
}
function Company(){
 const {open,box}=useInfo()
 return <section className="lower-wrap lower-company" id="about" aria-labelledby="lower-company-heading">
  <h2 id="lower-company-heading">О компании</h2><p>ABC Auto+ помогает подобрать автомобиль. Изучите модели, сравните характеристики и сохраните варианты, к которым хотите вернуться.</p>
  <div className="company-poster"><img src={asset('low-company')} alt="" loading="lazy" decoding="async"/><button className="lower-red company-info-action" type="button" onClick={e=>open('О проекте',<><p>На ABC Auto+ можно подобрать автомобиль по бюджету и кузову, сравнить модели и сохранить их в избранном.</p><RouteAnchor className="button" href="#/catalog" onClick={e=>e.currentTarget.closest('dialog')?.close()}>Открыть каталог</RouteAnchor></>,e.currentTarget)}>О проекте</button></div>
  <RouteAnchor className="text-link" href="#/about">Подробнее о компании</RouteAnchor>
  {box}
 </section>
}
const dateLabel:Record<string,string>={karoq:'25 октября',budget:'22 октября','body-type':'18 октября',trim:'14 октября'}
function BlogCard({article:a}:{article:(typeof journal)[number]}){
 return <article className="lower-blog-card"><RouteAnchor className="lower-blog-image" href={'#/article/'+a.id} aria-hidden="true" tabIndex={-1}><img src={asset(a.image)} alt="" loading="lazy" decoding="async"/></RouteAnchor>
  <div className="lower-blog-copy"><time>{dateLabel[a.id]}</time><h3><RouteAnchor href={'#/article/'+a.id}>{a.title}</RouteAnchor></h3></div>
 </article>
}
export function Blog(){
 return <section className="lower-wrap lower-blog" id="journal" aria-labelledby="lower-blog-heading">
  <Strip title="Блог" id="lower-blog-heading" entries={journal} extra={<RouteAnchor className="lower-tag-link" href="#/blog">Все статьи</RouteAnchor>} render={a=><BlogCard key={a.id} article={a}/>}/>
 </section>
}
const dealerTabs=[
 {name:'Автосалон',heading:'Об автосалоне ABC',text:'В каталоге ABC Auto+ собраны модели разных марок. Используйте фильтры, чтобы сузить выбор, и сравнение, чтобы оценить отличия.'},
 {name:'Трейд-ин',heading:'Трейд-ин',text:'Трейд-ин позволяет зачесть стоимость прежнего автомобиля при покупке другого. Онлайн-оценка пока недоступна.'},
 {name:'Покупка',heading:'Покупка автомобиля',text:'Выберите модель и сравните комплектации. Оплата и бронирование на сайте недоступны.'},
]
const dealerTabIds=['showroom','trade-in','purchase'] as const
function dealerTabFromHash(){
 const query=new URLSearchParams(readRouteHash().split('?')[1]??'')
 if(query.get('section')!=='dealer')return 0
 return Math.max(0,dealerTabIds.findIndex(id=>id===query.get('tab')))
}
function DealerTabs(){
 const [tab,setTab]=useState(dealerTabFromHash)
 const [interacted,setInteracted]=useState(false)
 const choose=(i:number)=>{setInteracted(true);setTab(i)}
 const root=useRef<HTMLDivElement>(null)
 useOnRouteChange(()=>{
  const query=new URLSearchParams(readRouteHash().split('?')[1]??'')
  if(query.get('section')==='dealer')setTab(dealerTabFromHash())
 })
 return <section className="lower-wrap dealer-intro" aria-labelledby="dealer-title" id="dealer">
  <div role="tablist" aria-label="Разделы автосалона" ref={root}>
   {dealerTabs.map((d,i)=><button key={d.name} type="button" role="tab" id={'dealer-tab-'+i} aria-selected={i===tab} aria-controls="dealer-pane"
     tabIndex={i===tab?0:-1} onClick={()=>choose(i)} onKeyDown={e=>{
      const next=e.key==='ArrowRight'?(i+1)%dealerTabs.length:e.key==='ArrowLeft'?(i+dealerTabs.length-1)%dealerTabs.length:e.key==='Home'?0:e.key==='End'?dealerTabs.length-1:null
      if(next===null)return
      e.preventDefault();choose(next);root.current?.querySelectorAll('button')[next]?.focus()
     }}>{d.name}</button>)}
  </div>
  <div role="tabpanel" id="dealer-pane" aria-labelledby={'dealer-tab-'+tab} tabIndex={0}><h2 id="dealer-title" key={'title-'+tab} data-pane-enter={interacted?true:undefined}>{dealerTabs[tab].heading}</h2><p key={'body-'+tab} data-pane-enter={interacted?true:undefined}>{dealerTabs[tab].text}</p></div>
 </section>
}
function ContactMark({kind}:{kind:'phone'|'clock'|'pin'}){
 const mark=kind==='phone'?'M8 5 5 7c-1 1 1 5 4 8s7 5 8 4l2-3-4-2-2 1-4-4 1-2z':kind==='clock'?'M12 4a8 8 0 1 0 .01 0ZM12 7v5l3 2':'M12 21s6-6 6-10a6 6 0 1 0-12 0c0 4 6 10 6 10ZM12 8a2 2 0 1 0 .01 0Z'
 return <span className="contact-mark"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" aria-hidden="true"><path d={mark}/></svg></span>
}
function ContactList(){
 return <ul className="lower-contact-list">
  <li><ContactMark kind="phone"/><span>Телефон пока не опубликован</span></li>
  <li><ContactMark kind="clock"/><span>Часы работы уточняются</span></li>
  <li><ContactMark kind="pin"/><span>Адрес пока не опубликован</span></li>
 </ul>
}
const mapScales=[1,1.2,1.45,1.75] as const
const mapStart={zoom:0,x:0,y:0}
type MapView=typeof mapStart
function boundMap(v:MapView):MapView{
 const extra=mapScales[v.zoom]-1
 if(!extra)return mapStart
 // Bounds reflect the 50% / 49% CSS scale origin. Normalized offsets stay valid on resize.
 return {...v,x:Math.max(-extra*.5,Math.min(extra*.5,v.x)),y:Math.max(-extra*.51,Math.min(extra*.49,v.y))}
}
export function OfflineMap({helpId='lower-map-help'}:{helpId?:string}={}){
 const [{zoom,x,y},setView]=useState<MapView>(mapStart)
 const drag=useRef<{id:number;x:number;y:number}|null>(null)
 const [dragging,setDragging]=useState(false)
 const zoomBy=(step:number)=>setView(v=>boundMap({...v,zoom:Math.max(0,Math.min(mapScales.length-1,v.zoom+step))}))
 const pointerDown=(e:PointerEvent<HTMLDivElement>)=>{
  if(!zoom||!e.isPrimary||e.button!==0)return
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY}
  setDragging(true)
 }
 const pointerMove=(e:PointerEvent<HTMLDivElement>)=>{
  const active=drag.current
  if(!zoom||active?.id!==e.pointerId)return
  const dx=(e.clientX-active.x)/e.currentTarget.clientWidth,dy=(e.clientY-active.y)/e.currentTarget.clientHeight
  active.x=e.clientX;active.y=e.clientY
  setView(v=>boundMap({...v,x:v.x+dx,y:v.y+dy}))
 }
 const endDrag=(e:PointerEvent<HTMLDivElement>)=>{
  if(drag.current?.id!==e.pointerId)return
  drag.current=null
  setDragging(false)
 }
 const moveByKey=(e:KeyboardEvent<HTMLDivElement>)=>{
  if(!zoom||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  const shift={ArrowRight:[-1,0],ArrowLeft:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key]
  if(!shift)return
  e.preventDefault()
  const dx=shift[0]*40/e.currentTarget.clientWidth,dy=shift[1]*40/e.currentTarget.clientHeight
  setView(v=>boundMap({...v,x:v.x+dx,y:v.y+dy}))
 }
 return <div className="lower-map-viewport" role="group" aria-label="Обзор района">
   <div className="lower-map-tools"><div>
    <button type="button" aria-label="Приблизить карту" disabled={zoom===mapScales.length-1} onClick={()=>zoomBy(1)}>+</button>
    <button type="button" aria-label="Отдалить карту" disabled={zoom===0} onClick={()=>zoomBy(-1)}>−</button>
   </div><button type="button" aria-label="Вернуть исходный масштаб" onClick={()=>setView(mapStart)}>⌖</button></div>
   <div className="lower-map-surface" data-zoomed={zoom>0} data-dragging={zoom>0&&dragging} tabIndex={zoom>0?0:undefined}
    role="region" aria-label="Полотно карты" aria-describedby={zoom>0?helpId:undefined}
    onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}
    onLostPointerCapture={endDrag} onKeyDown={moveByKey}>
    <div className="lower-map-sheet" style={{transform:zoom?'translate('+x*100+'%,'+y*100+'%) scale('+mapScales[zoom]+')':'scale(1)'}}>
     <img src={asset('low-map')} alt="Схема района из макета; адрес автосалона не опубликован" loading="lazy" decoding="async" draggable={false}/>
     <svg className="lower-map-address-cover" viewBox="0 0 1852 837" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="917" y="382" width="264" height="86" rx="14" fill="#f6f5f0"/>
      <text x="1049" y="433" textAnchor="middle" fill="#454545" fontSize="24" fontWeight="700">Адрес не опубликован</text>
     </svg>
     
    </div>
   </div>
   {zoom>0&&<span className="lower-map-help" id={helpId}>Перетащи карту или используй стрелки</span>}
   <span className="sr" role="status">Масштаб карты: {Math.round(mapScales[zoom]*100)}%</span>
  </div>
}
function ContactMap(){
 const showPopup=useFigmaPopup()
 return <section className="lower-map" id="contacts" aria-labelledby="lower-contact-map-title">
  <h2 className="sr" id="lower-contact-map-title">Контакты и схема проезда</h2>
  <OfflineMap/>
  <div className="lower-map-inner lower-wrap"><div className="lower-contact-card">
   <ContactList/>
   <button className="lower-red" type="button" onClick={e=>showPopup('directions',e.currentTarget)}>Посмотреть схему</button>
   <small>Маршрут пока недоступен</small>
  </div></div>
 </section>
}
const compactQuery=()=>matchMedia('(max-width: 1100px)')
const listenCompact=(fn:()=>void)=>{const m=compactQuery();m.addEventListener('change',fn);return()=>m.removeEventListener('change',fn)}
const isCompact=()=>compactQuery().matches
export function LowerHome(){
 const compact=useSyncExternalStore(listenCompact,isCompact,()=>false)
 const blocks=[<DealerTabs key="dealer"/>,<ContactMap key="map"/>]
 return <><Partners/><Trust/><Reviews/><Company/><Blog/><div className="lower-dealer-map">{compact?blocks.reverse():blocks}</div></>
}

const footMain=[
 ['Каталог авто','#/catalog'],['Авто с пробегом','#/used'],['Кредит и рассрочка','#/credit'],['Подбор авто','#/selection/new'],['Такси в кредит','#/taxi'],
] as const
const footCredits=[['Калькулятор автокредита',jump('autocredit')],['Семейный автомобиль','#/credit/family'],['Первый автомобиль','#/credit/first'],['Trade-in','#/credit/trade-in'],['Страхование','#/insurance']] as const
const footCatalogColumns=[
 ['Kia','Hyundai','Škoda','Volkswagen','Toyota','Brilliance','GAC'],['Changan','Chery','CheryExeed','Chevrolet','Citroen','Datsun'],
 ['Dongfeng','DW Hower','FAW','Ford','Foton','Geely'],['Great Wall','Haima','Haval','Honda','JAC','Lada'],
 ['Lifan','Mazda','Mitsubishi','Nissan','Opel','Peugeot'],['Ravon','Renault','SsangYong','Suzuki','UAZ','Zotye'],
] as const
const footBrands=Array.from({length:7},(_,i)=>footCatalogColumns.flatMap(col=>i<col.length?[col[i]]:[])).flat()
const footerModels=footBrands.flatMap(brand=>{
 const models=[...new Map(cars.filter(car=>car.brand===brand).map(car=>[car.model,car])).values()]
 return models.length?[{brand,models}]:[]
})
const catalogBrand=(brand:Brand)=>catalogHash({...initial,brand})
export function SiteFooter({home,catalog=false}:{home:boolean;catalog?:boolean}){
 const {open,box}=useInfo()
 const detailRegion=useRef<HTMLDetailsElement>(null)
 const [directoryOpen,setDirectoryOpen]=useState(false)
 function showDirectory(){
  if(detailRegion.current?.open){setDirectoryOpen(false);return}
  setDirectoryOpen(true)
  requestAnimationFrame(()=>{
   detailRegion.current?.scrollIntoView({block:'start',behavior:'instant'})
   detailRegion.current?.querySelector('summary')?.focus({preventScroll:true})
  })
 }
 const directoryBody=<><p>Быстрый переход к разделам сайта.</p><div className="lower-sitemap">
 {([['Каталог','#/catalog'],['Подборки','#/collections'],['Варианты подбора',jump('offers')],['Автокредит',jump('autocredit')],['Как выбрать авто',jump('reviews')],['Блог','#/blog'],['Сравнение','#/compare'],['О компании','#/about'],['Контакты','#/contacts']] as const).map(([label,href])=><RouteAnchor key={href} href={href} onClick={e=>e.currentTarget.closest('dialog')?.close()}>{label}</RouteAnchor>)}</div></>
 function info(label:string,e:HTMLElement){open(label,<p>Этот раздел пока недоступен. Посмотрите модели в каталоге.</p>,e)}
 return <footer className={'lower-footer'+(home?' joins-map':'')+(catalog?' catalog-fig-footer':'')}>
  <nav className="lower-footer-top" aria-label="Разделы сайта"><div className="lower-wrap">
   {footMain.map(([label,href])=>href.startsWith('#')?<RouteAnchor key={label} href={href}>{label}</RouteAnchor>:<button type="button" key={label} onClick={e=>info(label,e.currentTarget)}>{label}</button>)}
  </div></nav>
  <div className="lower-footer-middle lower-wrap">
   <section className="lower-footer-brands" aria-labelledby="foot-brands-title"><div className="lower-foot-head"><h2 id="foot-brands-title">Каталог авто</h2>
    <button type="button" aria-controls="footer-modeldirectory" aria-expanded={directoryOpen} onClick={showDirectory} className="foot-brand-toggle">Модели</button>
    <button type="button" className="foot-sitemap-btn" onClick={e=>open('Карта сайта',directoryBody,e.currentTarget)}>Карта сайта</button></div>
    <div className="lower-brand-links" id="footer-brandlinks">{footBrands.map(brand=><RouteAnchor href={catalogBrand(brand)} key={brand}>{brand}</RouteAnchor>)}</div>
   </section>
   <section className="lower-footer-credit" aria-labelledby="foot-credit-title"><h2 id="foot-credit-title">Кредит и рассрочка</h2><div>{footCredits.map(([label,href])=><RouteAnchor href={href} key={label}>{label}</RouteAnchor>)}</div></section>
   <section className="lower-footer-contact" aria-labelledby="foot-contact-title"><h2 id="foot-contact-title"><RouteAnchor href="#/contacts">Контакты</RouteAnchor></h2><ContactList/>
    <RouteAnchor className="foot-map-link" href={jump('contacts')}>Офлайн-схема</RouteAnchor><p className="foot-contact-note">Здесь появится схема проезда после публикации адреса.</p></section>
  </div>
  <div className="lower-footer-legal"><div className="lower-wrap">
   <div><strong>© ABC AUTO+</strong><div className="lower-legal-links">
    <button type="button" onClick={e=>open('Политика конфиденциальности',<p>Сайт не отправляет контактные данные. Избранное, сравнение, комментарии и отметки «Полезно» хранятся в этом браузере. Сохранённые записи можно удалить в соответствующем разделе или очистив данные сайта.</p>,e.currentTarget)}>Политика конфиденциальности</button>
    <button type="button" onClick={e=>open('Пользовательское соглашение',<p>Цены ориентировочные. Наличие не подтверждено. На сайте нет оплаты, бронирования и отправки заявок.</p>,e.currentTarget)}>Пользовательское соглашение</button>
   </div></div>
   <p>Сравните модели, сохраните интересующие автомобили и проверьте расчёт автокредита.</p>
   <RouteAnchor className="lower-footer-catalog" href="#/catalog">Открыть каталог →</RouteAnchor>
  </div></div>
  <details id="footer-modeldirectory" ref={detailRegion} open={directoryOpen} onToggle={e=>setDirectoryOpen(e.currentTarget.open)} className="lower-footer-directory lower-wrap">
   <summary><span className="directory-show">Модели в каталоге</span><span className="directory-hide">Свернуть список моделей</span></summary>
   <div className="lower-directory-grid">{footerModels.map(({brand,models})=><section key={brand}>
    <h3><RouteAnchor href={catalogBrand(brand)}>{brand}</RouteAnchor></h3>
    <ul>{models.map(car=><li key={car.id}><RouteAnchor href={'#/car/'+car.id}>{car.model}</RouteAnchor></li>)}</ul>
   </section>)}</div>
  </details>{box}
 </footer>
}
