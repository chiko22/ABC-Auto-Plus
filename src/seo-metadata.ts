import {webPathForHash} from './web-paths.ts'
import type {AppRoute} from './app-route'

export type SeoMetadata={key:string;title:string;description:string;robots:'index,follow'|'noindex,follow';type:'website'|'article'}
const site='ABC Auto+'
const text=(value:string)=>value.replace(/\s+/g,' ').trim()
function meta(key:string,title:string,description:string,robots:SeoMetadata['robots']='index,follow',type:SeoMetadata['type']='website'):SeoMetadata{
 return {key,title:text(title)+' · '+site,description:text(description),robots,type}
}
export const homeSeo=meta('/','Каталог и подбор автомобилей','Каталог ABC Auto+: новые автомобили и модели с пробегом, подбор по марке, кузову и бюджету, сравнение характеристик и сохранение избранного.')
const creditCopy={
 express:'Рассчитайте сумму автокредита по цене автомобиля, первоначальному взносу и сроку. Сравните варианты и уточните условия в банке.',
 family:'Подберите семейный автомобиль по кузову, бюджету и вместимости; рассчитайте остаток после взноса и узнайте, какие условия кредита уточнить.',
 first:'Выберите первый автомобиль по марке, бюджету и характеристикам. Рассчитайте сумму финансирования и подготовьте вопросы перед оформлением кредита.',
 trade:'Укажите цену приобретаемого автомобиля и предполагаемую стоимость машины для обмена, чтобы рассчитать остаток без неподтверждённых скидок.',
 medical:'Посмотрите подбор автомобилей и расчёт суммы финансирования для работников медицины. Доступность программы и условия нужно уточнить.',
 installment:'Сопоставьте цену автомобиля и первоначальный взнос, рассчитайте остаток к оплате. Ставка и условия рассрочки требуют подтверждения.',
 recycle:'Узнайте, что уточнить перед сдачей автомобиля на утилизацию, выберите подходящую модель и рассчитайте остаток по введённым данным.',
} as const
const collectionCopy:Record<string,string>={
 family:'Сравните семейные автомобили по кузову, вместимости, коробке передач и бюджету; выберите подходящие модели из каталога.',
 travel:'Подберите автомобили для путешествий: сравните кузов, привод, пространство для багажа и ориентировочную стоимость.',
 city:'Выберите компактные модели для города по кузову, габаритам, удобству управления и бюджету; сравните фотографии и характеристики.',
 pickups:'Посмотрите подборку пикапов, сравните тип привода, характеристики и вместимость грузовой площадки, затем уточните оснащение.',
 minivans:'Сравните минивэны по характеристикам, типу кузова и семейным задачам; изучите фотографии и доступные в каталоге комплектации.',
 crossovers:'Подберите кроссовер по марке, бюджету, двигателю и приводу; сравните характеристики подходящих моделей.',
 vans:'Проверьте подборку фургонов и альтернативные варианты кузова. Подтверждённых грузовых фургонов в текущем каталоге пока нет.',
 hatch:'Сравните хэтчбеки по габаритам, двигателю, коробке передач и ориентировочной цене; изучите карточки моделей.',
 offroad:'Посмотрите внедорожники из каталога, сопоставьте привод, характеристики и кузов, оцените пригодность модели для своих поездок.',
 budget:'Подберите модели с ориентировочной ценой до 1,5 млн рублей, сравните характеристики и уточните актуальную стоимость перед покупкой.',
 automatic:'Выберите модели с автоматической коробкой передач по марке, кузову и бюджету; сопоставьте фотографии и характеристики.',
 wagons:'Сравните универсалы по типу кузова, двигателю, коробке передач и возможности перевозки багажа; изучите карточки моделей.',
}
const tabLabel={new:'новые автомобили',used:'авто с пробегом',taxi:'автомобили для такси'} as const
function unreachable(value:never):never{throw new Error('Missing SEO metadata for route: '+JSON.stringify(value))}
export function seoForRoute(route:AppRoute):SeoMetadata{
 const path=route.path
 switch(route.kind){
  case 'home':return homeSeo
  case 'catalog':{
   const brand=route.activeBrand
   return brand?meta('/catalog?'+new URLSearchParams({brand}),brand+' — модели, фото и характеристики','Модельный ряд '+brand+': сравните автомобили по кузову, двигателю, коробке передач и ориентировочной цене, откройте карточки и комплектации.'):meta(path,'Каталог новых автомобилей','Модели 37 марок: фотографии, характеристики, фильтры по модели, кузову, коробке передач и бюджету. Сравните понравившиеся автомобили.')
  }
  case 'used':return meta(path,'Каталог автомобилей с пробегом','Подбор моделей с пробегом по марке, кузову и бюджету. Смотрите фотографии и характеристики; пробег и состояние конкретного автомобиля уточняются.')
  case 'car':{
   const c=route.car,name=c.brand+' '+c.model
   return meta(path,name+' — характеристики и комплектации',name+', '+c.year+' г.: кузов — '+c.body.toLowerCase()+', двигатель '+c.engine+', коробка — '+c.gear.toLowerCase()+'. Фотографии модели, комплектации и сравнение.')
  }
  case 'used-detail':{
   const c=route.car,name=c.brand+' '+c.model
   return meta(path,name+' с пробегом — информация о модели',name+' '+c.year+' г.: фотографии, параметры двигателя и коробки передач, расчёт суммы финансирования. Пробег и состояние конкретной машины уточняются.')
  }
  case 'model-credit':{
   const c=route.car,name=c.brand+' '+c.model
   return meta(path,'Расчёт автокредита на '+name,'Рассчитайте сумму финансирования для '+name+': измените цену автомобиля, первоначальный взнос и стоимость Trade-in. Ставку и условия уточняйте в банке.')
  }
  case 'trim':{
   const c=route.car,v=route.variant,name=c.brand+' '+c.model
   return meta('/trim/'+c.id+'/'+v.code,name+' '+v.label+' — комплектация','Комплектация '+name+' '+v.label+': справочные характеристики, оснащение и фотографии модели. Сравните варианты; неподтверждённые параметры обозначены отдельно.')
  }
  case 'collection':return meta(path,route.collection.title+' — подборка авто',collectionCopy[route.collection.id]||'Подборка «'+route.collection.title+'»: сравните модели по характеристикам и бюджету, откройте фотографии и карточки автомобилей.')
  case 'collections':return meta(path,'Подборки автомобилей по задачам','Подберите автомобиль для семьи, города или путешествий. Готовые подборки по кузову, коробке передач и ориентировочному бюджету.')
  case 'selection':return route.tab==='used'?meta(path,'Подбор автомобиля с пробегом по параметрам','Выберите марку, модель, кузов, год, цену и параметры пробега. Сравните найденные варианты; сведения об одометре конкретной машины требуют подтверждения.'):meta(path,'Подбор нового автомобиля по параметрам','Подберите новую модель по марке, кузову, году, двигателю, коробке и бюджету. Сохраните подходящие автомобили и сравните их характеристики.')
  case 'taxi':return meta(path,'Автомобили для такси — подбор и расчёт кредита','Подбор моделей для такси по кузову и задачам перевозок, сравнение характеристик и расчёт суммы финансирования. Требования региона нужно уточнить.')
  case 'taxi-detail':return meta(path,route.model.name+' для такси — подбор и характеристики','Посмотрите '+route.model.name+' для такси: кузов '+route.model.body.toLowerCase()+', фотографии модели и варианты расчёта. Проверьте вместимость и требования к перевозкам.')
  case 'credit':return meta(path,'Автокредит и рассрочка — расчёт финансирования','Изучите варианты финансирования автомобиля: расчёт суммы кредита, взноса, срока и Trade-in. Банковские ставки и доступность программ требуют подтверждения.')
  case 'credit-program':return meta(path,route.title+' — условия и расчёт',creditCopy[route.variant])
  case 'insurance':return meta(path,'Страхование автомобиля — ОСАГО и КАСКО','Разберите различия ОСАГО и КАСКО, проверьте документы, риски и условия полиса. Отдельная памятка по страхованию автомобилей для такси.')
  case 'blog':return meta(path,'Блог об автомобилях — советы по выбору','Читайте советы по выбору автомобиля, сравнению моделей, проверке комплектаций и планированию бюджета перед покупкой.')
  case 'article':return meta(path,route.article.title,route.article.summary,'index,follow','article')
  case 'about':return meta(path,'О компании — возможности каталога','Узнайте о возможностях ABC Auto+: каталог моделей, сравнение характеристик, избранное, подбор по бюджету и фотографии интерьера из макета.')
  case 'techcenter':return meta(path,'Техцентр — обслуживание автомобиля','Памятки по диагностике, техническому обслуживанию и проверке автомобиля. Узнайте, что уточнить перед записью в сервисный центр.')
  case 'reviews':return meta(path,'Отзывы и советы по выбору автомобиля','Советы по проверке автомобилей, сравнению моделей и оценке характеристик перед покупкой. Публичные отзывы клиентов не подтверждены.')
  case 'contacts':return meta(path,'Контакты и информация об автосалоне','Раздел контактов ABC Auto+, схема из макета и фотографии интерьера. Подтверждённые адрес, телефон и режим работы ещё не опубликованы.')
  case 'favorites':return meta(path+'?tab='+route.tab,'Избранное — '+tabLabel[route.tab],'Ваш список сохранённых моделей: '+tabLabel[route.tab]+'. Избранное хранится локально в браузере и не является публичным каталогом.','noindex,follow')
  case 'compare':return meta(path+'?tab='+route.tab,'Сравнение — '+tabLabel[route.tab],'Сравните до трёх моделей: '+tabLabel[route.tab]+'. Выбранные автомобили и характеристики отображаются в вашем локальном списке.','noindex,follow')
  case 'not-found':return meta('/404','404 — страница не найдена','Страница не найдена. Вернитесь на главную, откройте каталог автомобилей или воспользуйтесь подбором модели.','noindex,follow')
  default:return unreachable(route)
 }
}
export function seoTags(m:SeoMetadata):{attr:'name'|'property';key:string;content:string}[]{
 return [
  {attr:'name',key:'description',content:m.description},
  {attr:'name',key:'robots',content:m.robots},
  {attr:'property',key:'og:title',content:m.title},
  {attr:'property',key:'og:description',content:m.description},
  {attr:'property',key:'og:type',content:m.type},
  {attr:'property',key:'og:locale',content:'ru_RU'},
  {attr:'property',key:'og:site_name',content:site},
  {attr:'name',key:'twitter:card',content:'summary'},
  {attr:'name',key:'twitter:title',content:m.title},
  {attr:'name',key:'twitter:description',content:m.description},
 ]
}
export function applySeoMetadata(m:SeoMetadata){
 document.title=m.title
 for(const {attr,key,content} of seoTags(m)){
  let node=document.head.querySelector<HTMLMetaElement>('meta['+attr+'="'+key+'"]')
  if(!node){node=document.createElement('meta');node.setAttribute(attr,key);document.head.append(node)}
  node.content=content
 }
 // The stable content key also supports regression checks and future prerendering.
 // A canonical and og:url are only emitted when the build has a confirmed public base.
 const configured=document.head.querySelector<HTMLMetaElement>('meta[name="abc-site-url"]')?.content
 const canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
 const ogUrl=document.head.querySelector<HTMLMetaElement>('meta[property="og:url"]')
 if(configured&&m.robots==='index,follow'){
  const href=new URL(webPathForHash('#'+m.key).slice(1),configured).href
  const link=canonical??document.createElement('link');link.rel='canonical';link.href=href;if(!canonical)document.head.append(link)
  const tag=ogUrl??document.createElement('meta');tag.setAttribute('property','og:url');tag.content=href;if(!ogUrl)document.head.append(tag)
 }else{canonical?.remove();ogUrl?.remove()}
 document.head.dataset.seoKey=m.key
}
