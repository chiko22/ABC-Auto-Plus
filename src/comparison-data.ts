import {asset,carImage,cars,carTitle,price} from './data'
import {taxiModels} from './taxi-favorites'
export const compareLimit=3
export const comparisonTabs=[['new','Новые авто'],['used','С пробегом'],['taxi','Такси']] as const
export type CompareTab=typeof comparisonTabs[number][0]
export type CompareLists=Record<CompareTab,string[]>
export const comparisonKey='abc-auto-comparison-v1'
export const compareHash=(tab:CompareTab)=>'#/compare'+(tab==='new'?'':'?tab='+tab)
export function parseCompareTab(value:unknown):CompareTab{return value==='used'||value==='taxi'?value:'new'}
export const compareTabFromQuery=(q:string)=>parseCompareTab(new URLSearchParams(q).get('tab'))
export const compareFields=['Стоимость','Марка','Модель','Комплектация','Объём двигателя','Мощность','Коробка передач','Тип кузова','Привод','Год выпуска','Цвет'] as const
type Field=typeof compareFields[number]
export type CompareEntry={id:string;name:string;sub:string;photo:string;href:string;media?:string;fields:Record<Field,string>}
const unknown='Не указано'
function fromCar(c:(typeof cars)[number],used=false):CompareEntry{
 return {id:c.id,name:carTitle(c),sub:c.trim,photo:carImage(c),href:(used?'#/used/':'#/car/')+c.id,
 media:c.catalogPhoto?.kind==='generated'?'ИИ-визуализация':undefined,
 fields:{'Стоимость':price(c.price),'Марка':c.brand,'Модель':c.model,'Комплектация':c.trim.includes(' · ')?c.trim:unknown,'Объём двигателя':c.engine,'Мощность':c.hp+' л. с.','Коробка передач':c.gear,'Тип кузова':c.body,'Привод':c.drive,'Год выпуска':String(c.year),'Цвет':c.color}}
}
const sources:Record<CompareTab,CompareEntry[]>={
 new:cars.map(c=>fromCar(c)),
 used:cars.map(c=>fromCar(c,true)),
 taxi:taxiModels.map(t=>{
  const car=t.route?cars.find(c=>t.route==='#/car/'+c.id):undefined
  const fields=car?fromCar(car).fields:{'Стоимость':unknown,'Марка':t.brand,'Модель':'Granta Liftback','Комплектация':'1.6 MT Comfort','Объём двигателя':'1,6 л','Мощность':unknown,'Коробка передач':'Механика','Тип кузова':t.body,'Привод':unknown,'Год выпуска':unknown,'Цвет':unknown}
  const granta=t.id==='taxi-granta',polo=t.id==='taxi-volkswagen-polo'
  return {id:t.id,name:t.name,sub:t.sub,photo:polo?asset('taxi-polo'):t.photo,href:'#/taxi/'+t.id+'?from=compare',
   media:granta||polo?'Жёлтая окраска на изображении из макета':'Фото модели без оклейки',
   fields:granta||polo?{...fields,'Цвет':'Жёлтый на изображении'}:fields}
 }),
}
export const compareChoices=(tab:CompareTab)=>sources[tab]
export function normalizedLists(value:unknown):CompareLists{
 const input=value&&typeof value==='object'?value as Partial<Record<CompareTab,unknown>>:{}
 return Object.fromEntries(comparisonTabs.map(([k])=>{
  const raw=input[k]
  return [k,Array.isArray(raw)?[...new Set(raw.filter((v):v is string=>sources[k].some(c=>c.id===v)))].slice(0,compareLimit):[]]
 })) as CompareLists
}
export function readCompareLists():CompareLists{
 try{return normalizedLists(JSON.parse(localStorage.getItem(comparisonKey)??'null'))}catch{return normalizedLists(null)}
}
