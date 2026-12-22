import {RouteAnchor} from './route-link'
import type {MouseEvent} from 'react'
import {asset,catalogHash,initial} from './data'
import type {Body,Brand} from './data'
import {brandColumns,brandLogo} from './brands'
import {useFigmaPopup} from './figma-popups'
import type {PopupKind} from './figma-popups'
import {creditLink} from './site-navigation'

export type MenuType='main'|'catalog'|'credit'|'offers'
export const menuNames={main:'Основное меню',catalog:'Каталог: быстрые ссылки',credit:'Кредит и рассрочка',offers:'Спецпредложения'}
type LinkHandler=(event:MouseEvent<HTMLAnchorElement>)=>void
type Entry={title:string;note:string;art:string;href?:string;popup?:PopupKind;cta:string}
const byBody=(body:Body)=>catalogHash({...initial,body})
const brandLinks=brandColumns.flatMap((column,ci)=>column.map((brand,ri)=>[brand,brandLogo(ci,ri)] as const))
const brandArt=new Map<Brand,string>(brandLinks)
const menuBrands=[
 ['Kia','Changan','Dongfeng','Great Wall','Lifan','Ravon'],
 ['Hyundai','Chery','DW Hower','Haima','Mazda','Renault'],
 ['Škoda','CheryExeed','FAW','Haval','Mitsubishi','SsangYong'],
 ['Volkswagen','Chevrolet','Ford','Honda','Nissan','Suzuki'],
 ['Toyota','Citroen','Foton','JAC','Opel','UAZ'],
 ['Brilliance','Datsun','Geely','Lada','Peugeot','Zotye','GAC'],
] satisfies Brand[][]
const bodyLinks=[
 ['Внедорожник','suv'],['Седан','sedan'],['Хэтчбек','hatch'],['Лифтбек','liftback'],['Универсал','wagon'],['Минивэн','van'],['Пикап','pickup'],['Кроссовер','crossover'],
] satisfies [Body,string][]
const trade={title:'Трейд-ин',note:'Как зачесть текущий автомобиль',art:'menu-trade',popup:'trade',href:'#/?section=dealer&tab=trade-in',cta:'Подробнее'} satisfies Entry
export const creditEntries:Entry[]=[
 {title:'Первый автомобиль',note:'Подбор по бюджету',art:'fig-offer-first',href:'#/credit/first',cta:'Подобрать'},
 {title:'Семейный автомобиль',note:'Подбор по кузову и бюджету',art:'fig-offer-family',href:'#/credit/family',cta:'Посмотреть'},
 {title:'Расчёт автокредита',note:'Взнос, сумма и срок',art:'fig-offer-express',popup:'credit',href:creditLink,cta:'К расчёту'},
 {title:'Работникам медицины',note:'Условия не опубликованы',art:'menu-medic',href:'#/credit/medical',cta:'Узнать больше'},
 {title:'Рассрочка',note:'Условия не опубликованы',art:'menu-installment',href:'#/credit/installment',cta:'Узнать больше'},
 {...trade,popup:undefined,href:'#/credit/trade-in'},
]
const specials:Entry[]=[
 {title:'Утилизация',note:'Условия не опубликованы',art:'menu-recycle',href:'#/offers/recycling',cta:'Подробнее'},
 trade,
]
export function CatalogDirectory({follow}:{follow:LinkHandler}){
 return <>
  <div className="menu-brand-directory">
   {menuBrands.map((col,index)=><ul key={index}>{col.map(brand=><li key={brand}><RouteAnchor href={catalogHash({...initial,brand})} onClick={follow}><img src={brandArt.get(brand)} alt="" width={48} height={48}/><span>{brand}</span></RouteAnchor></li>)}</ul>)}
  </div>
  <ul className="menu-body-types">{bodyLinks.map(([body,art])=><li key={art}><RouteAnchor href={byBody(body)} onClick={follow}><img src={asset('menu-body-'+art)} width={91} height={44} alt=""/><span>{body}</span></RouteAnchor></li>)}<li><span title="Фургонов пока нет в каталоге"><img src={asset('menu-body-cargo')} width={91} height={44} alt=""/><span>Фургон</span></span></li></ul>
  <RouteAnchor className="menu-page-link button" href="#/catalog" onClick={follow}>Все автомобили</RouteAnchor>
 </>
}
export function MenuCards({kind,follow}:{kind:'credit'|'offers';follow:LinkHandler}){
 const showPopup=useFigmaPopup()
 return <>
  <div className="menu-promo-grid">{(kind==='credit'?creditEntries:specials).map(entry=><article className="menu-promo-card" key={entry.title}>
   <img src={asset(entry.art)} alt=""/>
   <h3>{entry.title}</h3><p>{entry.note}</p>
   {entry.popup?<button type="button" aria-label={entry.title+' · '+entry.cta} onClick={e=>showPopup(entry.popup!,e.currentTarget)}>{entry.cta}</button>:<RouteAnchor aria-label={entry.title+' · '+entry.cta} href={entry.href} onClick={follow}>{entry.cta}</RouteAnchor>}
  </article>)}</div>
  <RouteAnchor className="menu-page-link button" href={kind==='credit'?'#/credit':'#/?section=offers'} onClick={follow}>{kind==='credit'?'Кредит и рассрочка: все варианты':'Все варианты подбора'}</RouteAnchor>
 </>
}
export function MenuOverview({follow}:{follow:LinkHandler}){
 return <div className="menu-overview">
  <div>
   <h3><RouteAnchor href="#/credit" onClick={follow}>Кредит и рассрочка</RouteAnchor></h3>
   <ul>{creditEntries.map(entry=><li key={entry.title}><RouteAnchor href={entry.href} onClick={follow}>{entry.title}</RouteAnchor></li>)}</ul>
   <h3>Спецпредложения</h3>
   <ul><li><RouteAnchor href="#/offers/recycling" onClick={follow}>Утилизация</RouteAnchor></li><li><RouteAnchor href={trade.href} onClick={follow}>Трейд-ин</RouteAnchor></li></ul>
   <h3><RouteAnchor href="#/taxi" onClick={follow}>Такси в кредит</RouteAnchor></h3>
   <RouteAnchor href="#/insurance" onClick={follow}>Страхование</RouteAnchor>
  </div>
  <div>
   <h3><RouteAnchor href="#/catalog" onClick={follow}>Каталог автомобилей</RouteAnchor></h3>
   <ul className="menu-overview-brands">{brandLinks.map(([brand])=><li key={brand}><RouteAnchor href={catalogHash({...initial,brand})} onClick={follow}>{brand}</RouteAnchor></li>)}</ul>
  </div>
  <div>
   <h3>Авто с пробегом</h3>
   <p>Подберите модели по году, кузову, коробке и бюджету.</p>
   <RouteAnchor className="menu-used-more" href="#/used" onClick={follow}>Открыть подборку</RouteAnchor>
  </div>
 </div>
}
