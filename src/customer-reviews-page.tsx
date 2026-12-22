import {RouteAnchor} from './route-link'
import {useState} from 'react'
import {asset} from './data'
import './customer-reviews-page.css'

const guides=[
 {title:'Насколько отзыв конкретен?', intro:'Обращайте внимание на модель, этап покупки и описанные события, а не только на общую оценку.', details:['Полезный отзыв объясняет, что именно произошло: как менялась цена, сколько ждали автомобиль и какие документы выдали.','Сравните несколько таких отзывов. Одна удачная или неудачная покупка не описывает работу продавца в целом.']},
 {title:'Совпала ли цена с объявлением?',intro:'Проверьте, указал ли автор итоговую сумму и что в неё вошло.',details:['Посмотрите, отличались ли цена на сайте и цена в договоре, были ли страховка или услуги условием скидки.','Запросите итоговую стоимость письменно, чтобы сравнить несколько предложений на одинаковых условиях.']},
 {title:'Что можно узнать об осмотре?',intro:'Ценнее тот отзыв, в котором автор описал осмотр и состояние автомобиля.',details:['Ищите упоминания о проверке кузова, комплектации и возможности показать машину независимому специалисту.','Не переносите выводы об одном автомобиле на другой экземпляр той же модели.']},
 {title:'Как описано оформление?',intro:'Разделяйте впечатления от общения и конкретные условия договора.',details:['В полезном отзыве обычно понятно, когда покупатель увидел договор и дали ли ему время прочитать условия.','Особенно важны пункты о цене, дополнительных услугах, сроке передачи и возврате денег.']},
 {title:'Что произошло после покупки?',intro:'Проверьте, рассказывает ли автор о взаимодействии с продавцом после передачи автомобиля.',details:['Посмотрите, как долго разбирались с вопросом и какой ответ получил покупатель.','Сравнивайте обращения по схожим поводам: задержка документов и неисправность автомобиля — разные ситуации.']},
 {title:'Почему важна дата отзыва?',intro:'Условия продажи и работа конкретной точки могут меняться.',details:['Проверьте, когда действительно состоялась покупка: дата публикации и дата события могут различаться.','Сравните свежие отзывы с более ранними и уточните, относится ли отзыв к нужному филиалу.']},
 {title:'Как заметить рекламный текст?',intro:'У общих похвал без деталей меньше пользы, чем у конкретного рассказа.',details:['Проверьте, повторяется ли один и тот же текст в нескольких местах и есть ли у автора описанный личный опыт.','Одинаковые формулировки — повод проверить источник, но сами по себе не доказывают, что отзыв выдуман.']},
 {title:'Где сравнить отзывы?',intro:'Не ограничивайтесь одной площадкой или общим рейтингом.',details:['Сопоставьте отзывы на нескольких независимых площадках по одному и тому же адресу и названию.','Посмотрите, часто ли встречается одна и та же проблема и отвечает ли на неё продавец.']},
 {title:'О чём спросить продавца?',intro:'Составьте короткий список вопросов по темам, которые повторяются в отзывах.',details:['Уточните наличие модели, цену с допуслугами, время осмотра и комплект документов.','Сохраните ответы и сравните их с договором до оплаты.']},
] as const

export function CustomerReviewsPage(){
 const [expanded,setExpanded]=useState(false)
 return <div className="customer-reviews-page">
  <div className="customer-reviews-shell">
   <nav aria-label="Навигационная цепочка"><RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">/</span><span aria-current="page">Отзывы</span></nav>
   <h1>Отзывы</h1>
   <p className="customer-reviews-note">Отзывы клиентов пока не опубликованы. Ниже — памятки о том, как их читать и проверять.</p>
   <section id="customer-reviews-grid" className="customer-reviews-grid" data-expanded={expanded} aria-label="Памятки о проверке отзывов">
    {guides.map(({title,intro,details})=><article className="customer-review-card" key={title}>
     <div className="customer-review-poster"><img className="customer-review-mark" src={asset('low-review-mark')} alt="" loading="lazy"/><img className="customer-review-photo" src={asset('dealer')} alt="" loading="lazy"/><span className="customer-review-label">Памятка</span><span className="customer-review-photo-label">Фото из макета · памятка</span></div>
     <div className="customer-review-copy"><h2>{title}</h2><p>{intro}</p>
      <details><summary><span className="customer-review-more">Подробнее</span><span className="customer-review-less">Свернуть</span><span className="sr">: {title}</span></summary>
       <div className="customer-review-expanded">{details.map(d=><p key={d}>{d}</p>)}</div>
      </details>
     </div>
    </article>)}
   </section>
   <button type="button" className="finance-red customer-reviews-more" aria-expanded={expanded} aria-controls="customer-reviews-grid" onClick={()=>setExpanded(x=>!x)}>{expanded?'Показать меньше':'Показать ещё'}</button>
  </div>
 </div>
}
