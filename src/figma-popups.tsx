import {subscribeRoute} from './route-mode'
import {RouteAnchor} from './route-link'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import type {CSSProperties,FormEvent,ReactNode} from 'react'
import {asset,carImage,carTitle,price,cssAsset} from './data'
import type {Car} from './data'
import {creditLink,creditFor} from './site-navigation'
import {contactInputEvents,isContactName,isContactPhone} from './contact-input'
import './figma-popups.css'

export type PopupKind='reserve'|'offer'|'callback'|'credit'|'express'|'trade'|'installment'|'discount'|'directions'
type Popup = {kind:PopupKind;car?:Car}
const names:Record<PopupKind,string>={reserve:'Забронировать автомобиль',offer:'Получить предложение',callback:'Обратный звонок',credit:'Рассчитать кредит',express:'Экспресс-кредит',trade:'Программа Trade-in',installment:'Рассрочка',discount:'Условия скидки',directions:'Посмотреть схему'}
const cta:Record<PopupKind,string>={reserve:'Проверить форму брони',offer:'Проверить форму предложения',callback:'Проверить форму звонка',credit:'Проверить форму',express:'Проверить форму',trade:'Проверить форму',installment:'Проверить форму',discount:'Проверить форму',directions:'Проверить сообщение'}
const openPopupContext=createContext<(kind:PopupKind,trigger:HTMLElement,car?:Car)=>void>(()=>{})
export const useFigmaPopup=()=>useContext(openPopupContext)

export function FigmaPopups({children}:{children:ReactNode}){
 const [popup,setPopup]=useState<Popup|null>(null)
 const [done,setDone]=useState(false)
 const [check,setCheck]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const origin=useRef<HTMLElement|null>(null)
 function show(kind:PopupKind,trigger:HTMLElement,car?:Car){
  origin.current=trigger
  setCheck('');setDone(false);setPopup({kind,car})
 }
 useEffect(()=>{
  if(!popup)return
  if(!dialog.current?.open)dialog.current?.showModal()
  heading.current?.focus({preventScroll:true})
 },[popup])
 useEffect(()=>{if(done)heading.current?.focus({preventScroll:true})},[done])
 useEffect(()=>{
  const leave=()=>dialog.current?.close()
  return subscribeRoute(leave)
 },[])
 function close(){
  setPopup(null);setCheck('');setDone(false)
  origin.current?.focus({preventScroll:true});origin.current=null
 }
 function verify(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget
  const fields=new FormData(form)
  const person=String(fields.get('name')??'')
  const tel=String(fields.get('phone')??'')
  const message=String(fields.get('message')??'').trim()
  const error=!isContactName(person)?['name','Введите имя: не менее двух букв.']:!isContactPhone(tel)?['phone','Введите от 10 до 15 цифр.']:popup?.kind==='directions'&&!message?['message','Введите текст сообщения.']:null
  if(error){
   setCheck(error[1]);(form.elements.namedItem(error[0]) as HTMLElement)?.focus();return
  }
  setCheck('');setDone(true)
 }
 const kind=popup?.kind, car=popup?.car
 const vehicle=kind==='offer'||kind==='reserve'
 const art=kind&&(['callback','credit','express','trade','installment','discount'].includes(kind)?kind:null)
 return <openPopupContext.Provider value={show}>
  {children}
  {kind&&<dialog ref={dialog} className="fig-popup" style={{'--popup-city':cssAsset('popup-city')} as CSSProperties} data-kind={done?'thanks':kind} aria-labelledby="fig-popup-title" onClose={close} onClick={e=>{
   if(e.target!==e.currentTarget)return
   const r=e.currentTarget.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close()
  }}>
   <button className="fig-popup-close" type="button" aria-label="Закрыть окно" onClick={()=>dialog.current?.close()}><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.6"><path d="m2 2 12 12M14 2 2 14"/></svg></button>
   {done?<div className="fig-popup-thanks">
    <div className="fig-popup-thanks-cars"><img src={asset('popup-thanks-rav4')} alt=""/><img src={asset('popup-thanks-rio')} alt=""/></div>
    <h2 ref={heading} tabIndex={-1} id="fig-popup-title">Спасибо за обращение!</h2>
    <p>Форма прошла проверку. Данные не отправлены.</p>
    <button className="fig-popup-primary" type="button" onClick={()=>dialog.current?.close()}>ОК</button>
   </div>:<>
    {kind==='directions'&&<aside className="fig-popup-directions" aria-label="Схема проезда">
     <h3>Как до нас добраться</h3>
     <p>Точный адрес пока не опубликован. Схема показывает район и не прокладывает маршрут.</p>
     <h3>На автомобиле</h3><p>Маршрут появится после подтверждения адреса.</p>
     <h3>На общественном транспорте</h3><p>Ближайшие остановки пока не указаны.</p>
    </aside>}
    <div className="fig-popup-form-side">
     <h2 id="fig-popup-title" ref={heading} tabIndex={-1} aria-label={kind==='directions'?names[kind]:undefined}>{kind==='directions'?'Обратная связь':names[kind]}</h2>
     {vehicle&&car&&<figure className="fig-popup-vehicle">
      <figcaption><strong>от {price(car.price)}</strong><small>Ориентир по цене</small></figcaption>
      <img src={carImage(car)} alt={carTitle(car)}/>
      <span>{carTitle(car)} · {car.color}{car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':''}</span>
     </figure>}
     {kind==='discount'&&<p className="fig-popup-kicker">{car?carTitle(car)+'. ':''}Размер и условия скидки не опубликованы.</p>}
     {kind==='installment'&&<p className="fig-popup-kicker">{car?carTitle(car)+'. ':''}Условия рассрочки не подтверждены.</p>}
     <form className="fig-popup-form" key={kind} onSubmit={verify} autoComplete="off">
      {kind==='reserve'&&car&&<><div className="fig-popup-row"><span>{car.brand}</span><span>{car.model}</span></div><div className="fig-popup-row"><span>{car.trim} · {car.year}</span></div></>}
      <div className={kind==='reserve'?'fig-popup-row':'fig-popup-fields'}>
       <input name="name" aria-label="Ваше имя" placeholder="Ваше имя" {...contactInputEvents('name',()=>setCheck(''))} required/>
       <input name="phone" type="tel" inputMode="numeric" aria-label="Ваш телефон" placeholder="Ваш телефон" {...contactInputEvents('phone',()=>setCheck(''))} required/>
      </div>
      {kind==='directions'&&<textarea name="message" aria-label="Текст сообщения" placeholder="Текст сообщения" maxLength={500} required/>}
      {kind==='reserve'&&<div className="fig-popup-row"><span>Подарки не подтверждены</span></div>}
      <button className="fig-popup-primary" type="submit">{cta[kind]}</button>
      <small className="fig-popup-notice">Только проверка формы. Не вводите реальные данные: они не сохраняются и не отправляются.</small>
      {check&&<span className="fig-popup-error" role="alert">{check}</span>}
      {kind==='offer'&&<button type="button" className="fig-popup-text" onClick={()=>{setCheck('');setPopup({kind:'discount',car})}}>Условия скидки</button>}
      {kind==='credit'&&<RouteAnchor className="fig-popup-text" href={car?creditFor(car.id):creditLink} onClick={()=>dialog.current?.close()}>Открыть калькулятор</RouteAnchor>}
      {kind==='installment'&&<RouteAnchor className="fig-popup-text" href="#/credit/installment" onClick={()=>dialog.current?.close()}>Открыть калькулятор рассрочки</RouteAnchor>}
      {kind==='trade'&&<RouteAnchor className="fig-popup-text" href="#/?section=dealer&tab=trade-in" onClick={()=>dialog.current?.close()}>Как работает Trade-in</RouteAnchor>}
     </form>
    </div>
    {art&&<div className="fig-popup-art"><img src={kind==='discount'&&car?carImage(car):asset('popup-'+art)} alt=""/></div>}
   </>}
  </dialog>}
 </openPopupContext.Provider>
}
