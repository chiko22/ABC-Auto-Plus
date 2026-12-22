import {RouteAnchor} from './route-link'
import {useEffect,useRef,useState} from 'react'
import {asset,brands,cars} from './data'
import './about-page.css'

const photos=[
 {label:'Общий план зала',position:'50% 50%',zoom:1},
 {label:'Левая часть зала',position:'0% 49%',zoom:1.35},
 {label:'Правая часть зала',position:'100% 49%',zoom:1.35},
] as const
const actions=[
 ['Каталог автомобилей','#/catalog','Марки, модели, кузова и фильтры'],
 ['Кредит и рассрочка','#/credit','Взнос, срок и условный расчёт'],
 ['Страхование','#/insurance','Вопросы перед оформлением полиса'],
 ['Избранное','#/favorites','Сохранённые модели в этом браузере'],
] as const
const uses=[
 'Подобрать автомобиль по марке, кузову и бюджету.',
 'Сопоставить характеристики нескольких моделей в таблице сравнения.',
 'Посмотреть фото и комплектации интересующей модели.',
 'Отдельно искать новые автомобили, варианты с пробегом и модели для такси.',
 'Сохранить модели в избранном и вернуться к ним позже.',
 'Посчитать остаток после первоначального взноса.',
 'Узнать, какие условия стоит уточнить перед покупкой или обменом.',
] as const
function next(i:number,delta:number){return (i+delta+photos.length)%photos.length}
export function AboutPage(){
 const [start,setStart]=useState(0),[photo,setPhoto]=useState<number|null>(null)
 const rail=useRef<HTMLDivElement>(null), dialog=useRef<HTMLDialogElement>(null), trigger=useRef<HTMLElement|null>(null)
 useEffect(()=>{if(photo!==null&&!dialog.current?.open)dialog.current?.showModal()},[photo])
 function roll(delta:number){setStart(v=>next(v,delta));rail.current?.scrollTo({left:0,behavior:'instant'})}
 function closePhoto(){setPhoto(null);trigger.current?.focus({preventScroll:true});trigger.current=null}
 const chosen=photo!==null?photos[photo]:null
 return <div className="abc-about-page">
  <div className="abc-about-shell">
   <nav className="abc-about-crumbs" aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">О компании</span></nav>
   <h1>О компании</h1>
   <section className="abc-about-intro" aria-labelledby="about-intro-title">
    <h2 id="about-intro-title">ABC Auto+: подбор автомобиля</h2>
    <p>ABC Auto+ объединяет каталог, сравнение и избранное. Начните с бюджета и нужного кузова, затем откройте карточки подходящих моделей: там собраны фотографии, основные характеристики и комплектации.</p>
    <p>На сайте можно:</p>
    <ul>{uses.map(use=><li key={use}>{use}</li>)}</ul>
    <p>Фотографии могут показывать другой цвет или комплектацию той же модели. Цены в каталоге ориентировочные, наличие автомобилей не подтверждено.</p>
    <p>Калькуляторы помогают сравнить варианты по взносу и сроку. Сайт не принимает оплату, не бронирует машины и не отправляет заявки.</p>
   </section>
   <section className="abc-about-gallery" aria-labelledby="about-gallery-title">
    <div className="abc-about-section-head"><h2 id="about-gallery-title">Фото автосалона</h2><div className="abc-about-arrows"><button type="button" aria-label="Предыдущий кадр" onClick={()=>roll(-1)}>←</button><button type="button" aria-label="Следующий кадр" onClick={()=>roll(1)}>→</button></div></div>
    <div className="abc-about-photo-rail" ref={rail} aria-label="Галерея автосалона">
     {photos.map((_,offset)=>{const i=next(start,offset),v=photos[i];return <button type="button" className="abc-about-photo" key={v.label} aria-label={'Увеличить: '+v.label} onClick={e=>{trigger.current=e.currentTarget;setPhoto(i)}}><img src={asset('dealer')} alt="" loading="lazy" style={{objectPosition:v.position,transform:'scale('+v.zoom+')',transformOrigin:v.position}}/><span>{v.label}</span></button>})}
    </div>
    <p>Кадры одного интерьерного фото из макета. Они не подтверждают адрес или наличие салона.</p>
   </section>
   <section className="abc-about-map" aria-labelledby="about-map-title">
    <div className="abc-about-stat"><span>{cars.length}</span><h2 id="about-map-title">Моделей в каталоге</h2>
     <div className="abc-about-stat-sub"><RouteAnchor href="#/catalog"><b>{brands.length}</b><span>марок</span></RouteAnchor><RouteAnchor href="#/favorites"><b>3</b><span>категории избранного</span></RouteAnchor></div>
    </div>
    <div className="abc-about-map-view"><img src="./assets/about-map.svg" alt="" loading="lazy"/><p>Иллюстрация из макета. Адреса салонов пока не опубликованы.</p></div>
   </section>
   <section className="abc-about-next" aria-labelledby="about-next-title">
    <div className="abc-about-section-head"><h2 id="about-next-title">Разделы сайта</h2></div>
    <div>{actions.map(([name,href,description])=><RouteAnchor key={href} href={href}><strong>{name} <span aria-hidden="true">→</span></strong><small>{description}</small></RouteAnchor>)}</div>
   </section>
  </div>
  {chosen&&<dialog ref={dialog} className="source-dialog abc-about-viewer" aria-labelledby="abc-about-viewer-title" onClose={closePhoto} onKeyDown={e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();setPhoto(i=>i===null?null:next(i,e.key==='ArrowLeft'?-1:1))}
  }}>
   <div className="dialog-title"><h2 id="abc-about-viewer-title">{chosen.label}</h2><button className="header-control plain" type="button" aria-label="Закрыть фото" autoFocus onClick={()=>dialog.current?.close()}>×</button></div>
   <div className="abc-about-viewer-photo"><img src={asset('dealer')} alt={chosen.label+' · фото из макета'} style={{objectPosition:chosen.position,transform:'scale('+chosen.zoom+')',transformOrigin:chosen.position}}/></div>
   <div className="abc-about-viewer-controls"><button type="button" aria-label="Предыдущее фото" onClick={()=>setPhoto(i=>i===null?null:next(i,-1))}>←</button><span aria-live="polite">{(photo??0)+1} / {photos.length}</span><button type="button" aria-label="Следующее фото" onClick={()=>setPhoto(i=>i===null?null:next(i,1))}>→</button></div>
  </dialog>}
 </div>
}
