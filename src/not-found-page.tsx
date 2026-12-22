import {RouteAnchor} from './route-link'
import {asset} from './data'
import './not-found-page.css'

const quickLinks=[
 ['Каталог авто','#/catalog'],
 ['Trade-in','#/credit/trade-in'],
 ['Экспресс-кредит','#/credit/express'],
 ['Контакты','#/contacts'],
] as const

export function NotFoundPage(){
 return <section className="abc-not-found" aria-labelledby="not-found-title">
  <div className="not-found-effect" aria-hidden="true"><img className="not-found-city" src={asset('city')} alt="" decoding="async"/></div>
  <nav className="not-found-nav" aria-label="Быстрые ссылки">{quickLinks.map(([label,href])=><RouteAnchor key={href} href={href}>{label}</RouteAnchor>)}</nav>
  <div className="not-found-numerals" aria-hidden="true">
   <img className="not-found-base" src="./assets/not-found-numerals.svg" alt="" width="255" height="112"/>
   <span className="not-found-car"><img src="./assets/hero-originals/rio.webp" alt="" width="1020" height="498"/></span>
   <img className="not-found-overlap" src="./assets/not-found-overlap.svg" alt="" width="255" height="112"/>
  </div>
  <h1 id="not-found-title"><span className="sr">404. </span>Страница не найдена!</h1>
  <p>Возможно, страница была перенесена или удалена. Проверьте адрес или вернитесь на главную. Другие разделы доступны по ссылкам выше.</p>
  <RouteAnchor className="not-found-home" href="#/">На главную</RouteAnchor>
 </section>
}
