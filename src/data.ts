import {exampleRows, profileBodies} from './catalog-seed'
import {brands} from './brands'
import {catalogPhotos} from './catalog-photos'
import type {CatalogPhoto} from './catalog-photos'
import type {Brand} from './brands'
export {brands} from './brands'
export type {Brand} from './brands'
export type Body = 'Седан'|'Кроссовер'|'Хэтчбек'|'Лифтбек'|'Внедорожник'|'Пикап'|'Универсал'|'Минивэн'
export type Gear = 'Автомат'|'Механика'
export type Car = {
  id:string; brand:Brand; model:string; trim:string; price:number; old?:number; year:number;
  body:Body; gear:Gear; engine:string; hp:number; drive:string; color:string; photo:string;
  badge?:string; illustration?: true; catalogPhoto?:CatalogPhoto; feature:string; description:string
}
export const featuredCars: Car[] = [
 {id:'skoda-octavia',brand:'Škoda',model:'Octavia',trim:'1.6 MPI · Active',price:1615000,old:1915000,year:2020,body:'Лифтбек',gear:'Механика',engine:'1,6 л',hp:110,drive:'Передний',color:'Чёрный',photo:'octavia',badge:'Выбор недели',feature:'Удобный семейный автомобиль', description:'Сдержанный дизайн и практичный салон для повседневных поездок. Этот пример показывает, как в витрине могут выглядеть цена, оснащение и основные характеристики.'},
 {id:'kia-rio',brand:'Kia',model:'Rio',trim:'1.6 · Comfort',price:1499000,old:1699000,year:2021,body:'Седан',gear:'Автомат',engine:'1,6 л',hp:123,drive:'Передний',color:'Красный',photo:'rio',badge:'Для города',feature:'Компактный городской седан',description:'Лёгкий в повседневном использовании седан с автоматической коробкой. Красный кузов хорошо виден на фотографии из макета.'},
 {id:'toyota-camry',brand:'Toyota',model:'Camry',trim:'2.0 · Стандарт',price:2589000,old:2799000,year:2022,body:'Седан',gear:'Автомат',engine:'2,0 л',hp:150,drive:'Передний',color:'Чёрный',photo:'camry',badge:'Популярная модель',feature:'Седан для дальних поездок',description:'Просторный салон и классические пропорции. В карточке собраны ключевые данные, чтобы сравнить этот пример с другими моделями в подборке.'},
 {id:'toyota-rav4',brand:'Toyota',model:'RAV4',trim:'2.0 · Comfort',price:3159000,year:2022,body:'Кроссовер',gear:'Автомат',engine:'2,0 л',hp:149,drive:'Полный',color:'Серебристый',photo:'rav4',badge:'Для поездок',feature:'Кроссовер с полным приводом',description:'Высокая посадка и универсальный кузов. Этот вариант удобно найти через фильтр «Кроссовер» и сравнить с седанами по бюджету.'},
 {id:'mazda-3',brand:'Mazda',model:'3',trim:'2.0 · Supreme',price:2249000,year:2021,body:'Седан',gear:'Автомат',engine:'2,0 л',hp:150,drive:'Передний',color:'Красный',photo:'mazda3',badge:'Яркий дизайн',feature:'Выразительный кузов',description:'Красный седан с плавным силуэтом. Фото и краткое описание помогают отличить модель до перехода к подробным параметрам.'},
 {id:'skoda-karoq',brand:'Škoda',model:'Karoq',trim:'1.4 TSI · Ambition',price:2399000,year:2021,body:'Кроссовер',gear:'Автомат',engine:'1,4 л',hp:150,drive:'Передний',color:'Синий',photo:'karoq',badge:'Для города и поездок',feature:'Компактный кроссовер на каждый день',description:'Компактный кузов и высокая посадка. У этого примера своя карточка, фото и характеристики, поэтому его удобно сравнивать с другими кроссоверами по бюджету и приводу.'},
]
export const cars:Car[] = [...featuredCars, ...exampleRows.map(([id,brand,model,profile,,color,year,price,engine,hp,gear='Автомат',awd]):Car=>{
 const catalogPhoto=catalogPhotos[id]
 return {
 id,brand,model,price,year,engine,hp,gear,color,body:profileBodies[profile],drive:awd?'Полный':profile==='pickup'?'Задний':'Передний',
 photo:id,catalogPhoto,illustration:catalogPhoto?undefined:true,trim:engine,feature:brand+' '+model,
 description:catalogPhoto?.kind==='photo'?'На фото пример этой модели. Цена и характеристики ориентировочные. Наличие не подтверждено.':catalogPhoto?.kind==='generated'?'Изображение сгенерировано по референсу модели и не является фотографией. Цена и характеристики ориентировочные.':'На карточке показана схема кузова. Подтверждённой фотографии пока нет. Цена и комплектация ориентировочные.'
 }
})]
export const bodies: Body[] = ['Седан','Кроссовер','Хэтчбек','Лифтбек','Внедорожник','Пикап','Универсал','Минивэн']
export const gears: Gear[] = ['Автомат','Механика']
export const MAX=3_500_000, MIN=1_000_000, STEP=50_000
export type Filters = {brand:Brand|''; body:Body|''; gear:Gear|''; min?:number; max:number; sort:'default'|'low'|'high'}
export const initial: Filters={brand:'',body:'',gear:'',max:MAX,sort:'default'}
export const carTitle=(c:Car)=>[c.brand,c.model].join(' ')
const ruNumber=new Intl.NumberFormat('ru-RU')
export const formatNumber=(n:number)=>ruNumber.format(n)
export const price=(n:number)=>formatNumber(n)+' ₽'
export const asset=(name:string)=>'./assets/'+name+'.webp'
// A CSS variable may be resolved relative to a split stylesheet, not the document.
export const cssAsset=(name:string)=>'url('+JSON.stringify(new URL(asset(name),document.baseURI).href)+')'
export const carImage=(c:Car)=>c.catalogPhoto?.src??(c.illustration?'./assets/catalog-art/'+c.photo+'.svg':asset(c.photo))
export const carMediaBadge=(c:Car)=>c.catalogPhoto?.kind==='generated'?'ИИ-визуализация':c.catalogPhoto?'Фото модели':c.illustration?'Иллюстрация':c.badge
export function catalogHash(f:Filters){
 const p=new URLSearchParams()
 if(f.brand)p.set('brand',f.brand)
 if(f.body)p.set('body',f.body)
 if(f.gear)p.set('gear',f.gear)
 if(f.min)p.set('min',String(f.min))
 if(f.max!==MAX)p.set('max',String(f.max))
 if(f.sort!=='default')p.set('sort',f.sort)
 return '#/catalog'+(p.size?'?'+p:'')
}
export function parseFilters(s:string):Filters{
 const p=new URLSearchParams(s), raw=Number(p.get('max')??MAX)
 const pick=<T extends string>(k:string,list:readonly T[])=>list.find(v=>v===p.get(k))??''
 const max=Number.isFinite(raw)?Math.max(MIN,Math.min(MAX,Math.round(raw/STEP)*STEP)):MAX
 const low=Number(p.get('min')??0), min=Number.isFinite(low)?Math.max(0,Math.min(max,Math.round(low/STEP)*STEP)):0
 return {brand:pick('brand',brands),body:pick('body',bodies),gear:pick('gear',gears),...(min?{min}:{}),max,sort:pick('sort',['low','high'] as const)||'default'}
}
export function filterCars(f:Filters){
 const a=cars.filter(c=>(!f.brand||c.brand===f.brand)&&(!f.body||c.body===f.body)&&(!f.gear||c.gear===f.gear)&&c.price>=(f.min??0)&&c.price<=f.max)
 return f.sort==='default'?a:a.sort((a,b)=>(a.price-b.price)*(f.sort==='low'?1:-1))
}
