import {RouteAnchor} from './route-link'
import {useRef,useState} from 'react'
import {asset} from './data'
import {OfflineMap} from './front-lower'
import {scrollAndFocus} from './site-navigation'
import './contacts-page.css'

const contactItems=[
 ['Телефон','Номер телефона пока не опубликован.','M8 5 5 7c-1 1 1 5 4 8s7 5 8 4l2-3-4-2-2 1-4-4 1-2z'],
 ['Адрес','Адрес и часы работы пока не опубликованы.','M12 21s6-6 6-10a6 6 0 1 0-12 0c0 4 6 10 6 10ZM12 8a2 2 0 1 0 .01 0Z'],
 ['Как проехать','Маршрут станет доступен после публикации адреса.','M3 8h17l-4-4 M20 16H3l4-4'],
] as const
const crops=[
 ['Общий план зала','50% 50%',1],
 ['Левая часть зала','0% 50%',1.3],
 ['Центр зала','52% 50%',1.2],
 ['Правая часть зала','100% 50%',1.3],
] as const
export function ContactsPage(){
 const [frame,setFrame]=useState(0)
 const map=useRef<HTMLElement>(null)
 const [caption,position,zoom]=crops[frame]
 function shift(d:number){setFrame(i=>(i+d+crops.length)%crops.length)}
 return <div className="abc-contacts-page">
  <div className="abc-contacts-shell">
   <nav aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">Контакты</span></nav>
   <h1>Контакты</h1>
   <div className="abc-contacts-summary">
    {contactItems.map(([title,desc,path],i)=><section key={title}>
     <span className="abc-contacts-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={path}/></svg></span>
     <div><h2>{title}</h2><p>{desc}</p>{i===2&&<button className="link-button" type="button" onClick={()=>map.current&&scrollAndFocus(map.current)}>Посмотреть схему</button>}</div>
    </section>)}
   </div>
   <section className="abc-contacts-map" ref={map} tabIndex={-1} aria-labelledby="abc-contacts-map-title">
    <h2 id="abc-contacts-map-title" className="sr">Схема района</h2>
    <OfflineMap helpId="abc-contacts-map-help"/>
    <p>Схема из макета, не маршрут к автосалону.</p>
   </section>
   <section className="abc-contacts-about" aria-labelledby="abc-contacts-about-title">
    <div>
     <h2 id="abc-contacts-about-title">О компании</h2>
     <p>На ABC Auto+ можно сравнить автомобили по кузову, цене и оснащению, сохранить модели и посчитать остаток после первоначального взноса.</p>
     <RouteAnchor href="#/about" className="text-link">Подробнее о компании</RouteAnchor>
    </div>
    <figure className="abc-contacts-gallery" onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}}}>
     <div className="abc-contacts-photo"><img src={asset('dealer')} alt={caption+' · фотография из макета'} loading="lazy" style={{objectPosition:position,transform:'scale('+zoom+')',transformOrigin:position}}/></div>
     <div className="abc-contacts-photo-arrows"><button type="button" aria-label="Предыдущий кадр" onClick={()=>shift(-1)}>←</button><button type="button" aria-label="Следующий кадр" onClick={()=>shift(1)}>→</button></div>
     <div className="abc-contacts-photo-dots" role="group" aria-label="Виды зала из макета">{crops.map(([label],i)=><button key={label} type="button" aria-label={label} aria-pressed={i===frame} onClick={()=>setFrame(i)}/>)}</div>
     <figcaption aria-live="polite">{caption}. Иллюстрация из Figma.</figcaption>
    </figure>
   </section>
  </div>
 </div>
}
