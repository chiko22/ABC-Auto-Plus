import {RouteAnchor} from './route-link'
import {HeroOffer} from './hero-offer'
import type {CSSProperties,ReactNode} from 'react'
import {asset,carImage,carTitle,catalogHash,parseFilters,price,cssAsset} from './data'
import type {Car} from './data'
import {brandStories} from './brand-stories'
import {camryEquipment,camryTech,trimHref,variants} from './trim-data'
import type {TrimCode} from './trim-data'
import {useFigmaPopup} from './figma-popups'
import {creditFor,modelCreditHref} from './site-navigation'
import {SpecialOffers} from './front-finance'
import {Trust,Reviews} from './front-lower'
import './trim-page.css'

const bg=(n:string)=>({'--model-bg':cssAsset(n)} as CSSProperties)
const title=(car:Car,v:{label:string})=>carTitle(car)+' '+v.label
function jump(id:string){const node=document.getElementById(id);if(node){node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'start',behavior:'instant'})}}
function DimensionDiagram(){
 return <svg viewBox="0 0 620 180" role="img" aria-label="Схема габаритов седана, не в масштабе">
  <g fill="none" stroke="#777" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
   <path d="M48 115v-15l8-18 87-12 61-35q12-6 30-6h125q16 0 29 8l55 42 63 9 21 17v15h-43m-69 0H173m-69 0H48m113-50 55-30h143l50 34-250-2m115-30v30m81-30 11 33"/>
   <circle cx="140" cy="117" r="28"/><circle cx="450" cy="117" r="28"/><circle cx="140" cy="117" r="11"/><circle cx="450" cy="117" r="11"/>
   <path d="M48 148v23m479-23v23M49 160h478m-471-5-8 5 8 5m463-10 8 5-8 5" stroke="#a00000"/>
  </g>
 </svg>
}
const brochureDimensions=[['Длина','4 885 мм'],['Ширина','1 840 мм'],['Высота','1 455 мм'],['Колёсная база','2 825 мм']] as const
function TrimSpecs({car,archive,name}:{car:Car;archive:boolean;name:string}){
 const rows:readonly (readonly [string,readonly (readonly [string,string])[]])[]=[
  ['Двигатель',archive?[['Рабочий объём','1 998 см³'],['Тип','Бензиновый, 4 цилиндра'],['Мощность','150 л. с. при 6 500 об/мин'],['Крутящий момент','192 Н·м при 4 700 об/мин'],['Диаметр цилиндра / ход поршня','86 × 86 мм'],['Степень сжатия','12,7:1'],['Топливо','Бензин, октановое число не ниже 91']]:[['Рабочий объём',car.engine],['Мощность',car.hp+' л. с.']]],
  ['Трансмиссия',[['Коробка',archive?'6-ступенчатая АКПП':car.gear],['Привод',archive?'Передний':car.drive]]],
  ...(archive?[
   ['Рулевое управление',[['Механизм','Реечный'],['Усилитель','Электрический (EPS)']]],
   ['Подвеска',[['Передняя','Независимая, стойки Макферсон'],['Задняя','Независимая, многорычажная'],['Стабилизаторы','Передний и задний']]],
   ['Тормозная система',[['Передние','Дисковые, вентилируемые'],['Задние','Дисковые, без вентиляции']]],
   ['Масса и объёмы',[['Снаряжённая масса','1 570–1 580 кг'],['Полная масса','2 030 кг'],['Топливный бак','60 л']]],
   ['Кузов и салон',[['Кузов','Седан'],['Дверей','4'],['Мест','5'],['Багажник','469–493 л по брошюре модели']]],
   ['Динамика',[['Максимальная скорость','210 км/ч (паспортное значение)'],['Разгон до 100 км/ч','В российской брошюре не указан']]],
  ] as const:[
   ['Рулевое управление',[['Тип и усилитель','Не указаны для версии каталога']]],
   ['Подвеска',[['Передняя и задняя','Не указаны для версии каталога']]],
   ['Кузов и салон',[['Кузов',car.body],['Цвет в карточке',car.color],['Год',car.year+' г.']]],
   ['Динамика',[['Разгон и максимальная скорость','Не указаны для версии каталога']]],
  ] as const),
 ]
 return <section className="model-shell trim-specs" aria-labelledby="trim-specs-title">
  <h2 id="trim-specs-title">Технические характеристики {name}</h2>
  <div className="trim-dimensions">
   {archive?<div><DimensionDiagram/><small>Схема не в масштабе</small></div>:<img src={carImage(car)} alt={carTitle(car)+(car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':'')} loading="lazy"/>}
   <dl>{(archive?brochureDimensions:[['Кузов',car.body],['Год',car.year+' г.'],['Двигатель',car.engine],['Привод',car.drive]]).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </div>
  <div className="trim-spec-groups">{rows.map(([group,spec],i)=><details key={group} open={i===0}><summary>{group}</summary><dl>{spec.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>)}</div>
  {archive&&<p className="trim-sources">Источники: <RouteAnchor href={camryTech} target="_blank" rel="noopener noreferrer">брошюра Toyota Camry 2020</RouteAnchor> · <RouteAnchor href={camryEquipment} target="_blank" rel="noopener noreferrer">таблица комплектаций Toyota</RouteAnchor>. Данные для российского рынка.</p>}
 </section>
}
function TrimEquipment({car,code}:{car:Car;code:TrimCode}){
 const archive=code!=='current',plus=code==='plus-2020'
 const groups=archive?[
  ['Безопасность',['Фронтальные и боковые подушки переднего ряда','Шторки безопасности','Крепления ISOFIX']],
  ['Экстерьер',['Светодиодные фары','Легкосплавные диски с шинами 205/65 R16','Боковые зеркала с электроприводом складывания']],
  ['Интерьер',['Тканевая обивка','Климат-контроль с двумя зонами','Складная спинка заднего ряда 60:40',...(plus?['Камера заднего вида и датчики парковки']:[])]],
 ]:[
  ['Безопасность',['Набор подушек и электронных помощников нужно сверить по VIN.','Спросите историю обслуживания и проверьте состояние шин.']],
  ['Экстерьер',[car.body+' · '+car.color.toLowerCase()+' цвет в карточке','Проверьте состояние кузова и оптики на конкретной машине.']],
  ['Интерьер',[brandStories[car.brand],'Проверьте оснащение салона по документам выбранной комплектации.']],
 ]
 return <section className="model-shell trim-equipment" aria-labelledby="trim-equipment-title">
  <h2 id="trim-equipment-title">Что входит в комплектацию</h2>
  <p>{archive?'Оснащение по брошюре Toyota для российской версии.':'Оснащение конкретного автомобиля не подтверждено. Ниже параметры карточки и что стоит уточнить.'}</p>
  <div>{groups.map(([label,items])=><article key={String(label)}><h3>{label}</h3><ul>{(items as string[]).map(v=><li key={v}>{v}</li>)}</ul></article>)}</div>
 </section>
}
export function TrimPage({car,query,variant,similar}:{car:Car;query:string;variant:{code:TrimCode;label:string;year:number};similar:ReactNode}){
 const {code}=variant
 const archive=code!=='current'
 const show=useFigmaPopup()
 const filters=parseFilters(query)
 const modelLink='#/car/'+car.id+(query?'?'+query:'')
 const name=title(car,variant)
 const other=variants(car).filter(v=>v.code!==code)
 const cta=archive?<RouteAnchor className="button" href={trimHref(car,query,'current')}>К версии {car.year} года</RouteAnchor>:<button type="button" className="button" onClick={e=>show('offer',e.currentTarget,car)}>Получить предложение</button>
 return <div className="model-page trim-page">
  <section className="model-hero trim-hero" style={bg('popup-city')} aria-labelledby="trim-title">
   <div className="model-shell model-hero-inner">
    <nav className="model-crumbs trim-crumbs" aria-label="Навигационная цепочка">
     <RouteAnchor href="#/">Главная</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href={catalogHash({...filters,brand:''})}>Каталог авто</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor href={catalogHash({...filters,brand:car.brand})}>{car.brand}</RouteAnchor><span aria-hidden="true">›</span><RouteAnchor data-trim-model href={modelLink}>{carTitle(car)}</RouteAnchor><span aria-hidden="true">›</span><span aria-current="page">{variant.label}</span>
    </nav>
    <div className="model-hero-copy detail-copy">
     <h1 id="trim-title">{name}</h1>
     <p className="model-kicker">{archive?'Архивная комплектация · российский рынок':'Комплектация в каталоге'}</p>
     <div className="model-hero-price"><strong>{archive?'Цена не указана':'от '+price(car.price)}</strong>{!archive&&<span>Ориентир по цене</span>}</div>
     <ul className="model-hero-specs"><li>{car.body}</li><li>{archive?'2,0 л · 150 л. с.':car.engine+' · '+car.hp+' л. с.'}</li><li>{archive?'6-ступенчатая АКПП':car.gear} · {car.drive.toLowerCase()} привод</li></ul>
     <div className="model-hero-tools"><button type="button" className="button" onClick={()=>jump('trim-equipment-title')}>Оснащение</button><button type="button" className="button secondary" onClick={()=>jump('trim-specs-title')}>Характеристики</button></div>
    </div>
    <figure className={'model-hero-image'+(car.catalogPhoto?' model-hero-photo':'')}><img src={carImage(car)} alt={carTitle(car)+(car.catalogPhoto?.kind==='generated'?' · ИИ-визуализация':'')} fetchPriority="high"/><figcaption>{car.catalogPhoto?.kind==='generated'?'ИИ-визуализация':'Фото модели · цвет и оснащение могут отличаться'}</figcaption></figure>
   </div>
  </section>
  <HeroOffer actions={cta}/>
  <TrimEquipment car={car} code={code}/>
  <div className="model-shell trim-promos"><SpecialOffers/></div>
  <aside className="model-shell trim-trade" aria-labelledby="trim-trade-title"><img src={carImage(car)} alt="" loading="lazy"/><div><h2 id="trim-trade-title">Обмен по Trade-in</h2><p>Уточните, какие документы нужны и что проверяют перед оценкой автомобиля.</p><button type="button" className="button" onClick={e=>show('trade',e.currentTarget,car)}>Как проходит обмен</button></div></aside>
  <TrimSpecs car={car} archive={archive} name={name}/>
  <section className="model-shell trim-other" aria-labelledby="trim-other-title">
   <h2 id="trim-other-title">Другие комплектации</h2>
   {other.length?<ul>{other.map(v=><li key={v.code}><RouteAnchor href={trimHref(car,query,v.code)}><strong>{v.label}</strong><span>{v.code==='current'?'Версия из каталога · '+car.engine+' · '+car.gear+' · ориентир: '+price(car.price):'2,0 л · 150 л. с. · 6-ступенчатая АКПП · архивная цена не указана'}</span><span aria-hidden="true">→</span></RouteAnchor></li>)}</ul>:<p>В каталоге представлена одна комплектация этой модели. Ниже можно сравнить её с похожими автомобилями.</p>}
  </section>
  <section className="model-banner trim-finance" style={bg('brand-finance-backdrop')} aria-label="Расчёт автокредита"><div className="model-shell">
   <div><h2>Рассчитать автокредит</h2><p>{archive?'Расчёт доступен для версии '+car.year+' года из каталога, не для архивной комплектации.':'Посмотрите сумму после первоначального взноса. Банк не получает заявку.'}</p><RouteAnchor href={creditFor(car.id)} className="button">Открыть калькулятор</RouteAnchor>{!archive&&<RouteAnchor href={modelCreditHref(car.id)} className="text-link">Страница кредита по модели</RouteAnchor>}</div>
   <img src={asset('popup-callback')} alt="" loading="lazy"/>
  </div></section>
  <section className="model-shell model-related" aria-labelledby="trim-similar-title"><div className="section-head"><h2 id="trim-similar-title">{archive?'Похожие автомобили':'Аналоги по бюджету'}</h2><RouteAnchor href="#/catalog" className="text-link">Весь каталог</RouteAnchor></div>{similar}</section>
  <div className="model-shell trim-help"><Trust/><Reviews/></div>
  <section className="model-shell trim-guide">
   <h2>Перед выбором {carTitle(car)}</h2><p>{brandStories[car.brand]}</p>
   <h3>Сверьте конкретную машину</h3><p>Сравните комплектацию с документами и проверьте историю обслуживания. Наличие, состояние и итоговая цена уточняются отдельно.</p>
   <RouteAnchor className="text-link" href={modelLink}>Вернуться к модели {carTitle(car)}</RouteAnchor>
  </section>
 </div>
}
