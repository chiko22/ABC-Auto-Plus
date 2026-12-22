import {useId,useRef,useState} from 'react'
import type {FormEvent,ReactNode} from 'react'
import {contactInputEvents,isContactName,isContactPhone} from './contact-input'
import './hero-offer.css'

type Notice={message:string;field?:'name'|'phone'}
export function HeroOffer({actions,className=''}:{actions?:ReactNode;className?:string}){
 const id=useId(), name=useRef<HTMLInputElement>(null), phone=useRef<HTMLInputElement>(null)
 const [notice,setNotice]=useState<Notice|null>(null)
 function verify(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const person=name.current?.value??''
  const contact=phone.current?.value??''

  if(!isContactName(person)){setNotice({message:'Введите тестовое имя: не менее двух букв.',field:'name'});name.current?.focus();return}
  if(!isContactPhone(contact)){setNotice({message:'Введите тестовый номер: от 10 до 15 цифр.',field:'phone'});phone.current?.focus();return}
  e.currentTarget.reset()
  setNotice({message:'Форма проверена. Данные не отправлены.'})
 }
 function clear(){if(notice)setNotice(null)}
 return <>
  <section className={'hero-offer '+className} aria-labelledby={id+'-title'}>
   <div className="hero-offer-intro">
    <h2 id={id+'-title'} className="hero-offer-heading">Уточните <br/>условия покупки</h2>
    <span className="hero-offer-badge"><span>Без отправки</span></span>
   </div>
   <form className="hero-offer-form" onSubmit={verify} autoComplete="off" noValidate aria-label="Проверка формы предложения" aria-describedby={id+'-note'}>
    <input ref={name} type="text" placeholder="Ваше имя" aria-label="Ваше имя (для проверки)" aria-required="true" aria-invalid={notice?.field==='name'||undefined} aria-describedby={notice?.field==='name'?id+'-notice':undefined} {...contactInputEvents('name',clear)}/>
    <input ref={phone} type="tel" inputMode="numeric" placeholder="Ваш телефон" aria-label="Ваш телефон (для проверки)" aria-required="true" aria-invalid={notice?.field==='phone'||undefined} aria-describedby={notice?.field==='phone'?id+'-notice':undefined} {...contactInputEvents('phone',clear)}/>
    <button className="hero-offer-submit" type="submit">Проверить форму</button>
    <small id={id+'-note'} className="hero-offer-note">Не вводите реальные данные. Эта форма ничего не отправляет.</small>
    <span className={'hero-offer-notice'+(notice?' is-shown':'')} id={id+'-notice'} role="status">{notice?.message}</span>
   </form>
  </section>
  {actions&&<div className="hero-offer-actions">{actions}</div>}
 </>
}

