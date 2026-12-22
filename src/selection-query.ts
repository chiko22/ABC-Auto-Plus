import {brands,bodies,cars,carTitle,formatNumber,gears,price} from './data'
import type {Car} from './data'

export const newSelectionLink='#/selection/new'
export const usedSelectionLink='#/selection/used'
const origins=[
 ['Япония','Toyota','Honda','Mazda','Mitsubishi','Nissan','Suzuki','Datsun'],
 ['Южная Корея','Kia','Hyundai','SsangYong'],
 ['Китай','Brilliance','Changan','Chery','CheryExeed','Dongfeng','FAW','Foton','GAC','Geely','Great Wall','Haima','Haval','JAC','Lifan','Zotye'],
 ['Россия','Lada','UAZ','DW Hower'],['США','Chevrolet','Ford'],['Франция','Citroen','Peugeot','Renault'],['Чехия','Škoda'],['Германия','Opel','Volkswagen'],['Узбекистан','Ravon'],
] as const
export const origin=(c:Car)=>origins.find(([, ...makes])=>(makes as readonly string[]).includes(c.brand))?.[0]
function motor(c:Car){
 if(c.id==='foton-tunland')return 'Дизель'
 return ['skoda-octavia','kia-rio','toyota-camry','toyota-rav4','mazda-3','skoda-karoq'].includes(c.id)?'Бензин':'Не указан'
}
export const groups=[
 ['Семейные автомобили','family'],['Автомобили для путешествий','travel'],['Городские автомобили','city'],
 ['Пикапы','Пикап'],['Минивэны','Минивэн'],['Кроссоверы','Кроссовер'],['Универсалы','Универсал'],['Хэтчбеки','Хэтчбек'],['Внедорожники','Внедорожник'],
] as const
export const useCases=[['Городские','city'],['Семейные','family'],['Для путешествий','travel'],['Фургоны','vans']] as const
const forUse=(c:Car,k:string)=>k==='vans'?['Фургон'].includes(c.body):k==='city'?['Седан','Хэтчбек','Лифтбек'].includes(c.body):k==='family'?(['Кроссовер','Универсал','Минивэн'].includes(c.body)||['skoda-octavia','toyota-camry'].includes(c.id)):['Внедорожник','Кроссовер','Пикап','Универсал'].includes(c.body)
const budgets=[400000,600000,800000,1000000,1200000,1500000,1800000,2000000,2500000,3000000,3500000]
const years=[...new Set(cars.map(c=>String(c.year)))].sort((a,b)=>b.localeCompare(a))
export const newKeys=['brand','model','trim','body','max','country','year','engine','gear','drive','class'] as const
export const usedKeys=['brand','model','body','max','year','mileage','drive','class'] as const
const keys=[...newKeys,'mileage'] as const
const mileageMax=[30000,50000,75000,100000,150000,200000]
// The catalogue contains model examples, not verified listings with odometer readings.
export const knownMileage:Readonly<Partial<Record<string,number>>>={}
type Key=typeof keys[number]
export type SelectionFilters=Record<Key,string>
export const empty=Object.fromEntries(keys.map(k=>[k,''])) as SelectionFilters
type Opt=string|readonly [string,string]
export const optionValue=(o:Opt)=>typeof o==='string'?o:o[0]
export const optionLabel=(o:Opt)=>typeof o==='string'?o:o[1]
export const trimOptions=(f:SelectionFilters)=>[...new Set(cars.filter(c=>(!f.brand||c.brand===f.brand)&&(!f.model||c.id===f.model)&&c.trim.includes(' · ')).map(c=>c.trim))]
const staticOptions={
 brand:brands,body:bodies,max:budgets.map(b=>[String(b),'До '+price(b)] as const),
 country:origins.map(o=>o[0]),year:years,engine:['Бензин','Дизель','Не указан'],gear:gears,
 mileage:[...mileageMax.map(n=>[String(n),'До '+formatNumber(n)+' км'] as const),['unknown','Пробег не подтверждён']],
 drive:['Передний','Полный','Задний'],class:useCases.map(([l,v])=>[v,l] as const),
} satisfies Record<Exclude<Key,'model'|'trim'>,readonly Opt[]>
function modelOptions(brand:string){
 return cars.filter(c=>!brand||c.brand===brand).map(c=>[c.id,brand?c.model:carTitle(c)] as const)
}
export function options(f:SelectionFilters):Record<Key,readonly Opt[]>{
 return {...staticOptions,model:modelOptions(f.brand),trim:trimOptions(f)}
}
export function read(query:string,used=false){
 const params=new URLSearchParams(query),f={...empty}
 for(const k of (used?usedKeys:newKeys)){
  const next=params.get(k)
  if(!next)continue
  const allowed=k==='model'?modelOptions(f.brand):k==='trim'?trimOptions(f):staticOptions[k]
  if(allowed.some(o=>optionValue(o)===next))f[k]=next
 }
 return f
}
export const paramsFor=(f:SelectionFilters)=>new URLSearchParams(keys.flatMap(k=>f[k]?[[k,f[k]]]:[])).toString()
export const toHash=(f:SelectionFilters,used=false)=>{const q=paramsFor(f);return (used?usedSelectionLink:newSelectionLink)+(q?'?'+q:'')}
export function otherTab(f:SelectionFilters,used:boolean){return toHash(read(paramsFor(f),used),used)}
export function newSelectionBack(query:string){return toHash(read(query))}
export function usedSelectionBack(query:string){return toHash(read(query,true),true)}
export function matchingRows(f:SelectionFilters,used:boolean){return cars.filter(c=>(!used||!f.mileage||(f.mileage==='unknown'?knownMileage[c.id]===undefined:(knownMileage[c.id]??Infinity)<=Number(f.mileage)))&&(!f.brand||c.brand===f.brand)&&(!f.model||c.id===f.model)&&(!f.trim||c.trim===f.trim)&&(!f.body||c.body===f.body)&&(!f.max||c.price<=Number(f.max))&&(!f.country||origin(c)===f.country)&&(!f.year||String(c.year)===f.year)&&(!f.engine||motor(c)===f.engine)&&(!f.gear||c.gear===f.gear)&&(!f.drive||c.drive===f.drive)&&(!f.class||forUse(c,f.class)))}
export const selectionModels=(query:string)=>matchingRows(read(query),false)
export const captions:Record<Key,[string,string?]>={brand:['Марка'],model:['Модель'],trim:['Комплектация'],body:['Тип кузова'],max:['Стоимость'],country:['Страна марки','Страна происхождения бренда, не место сборки'],year:['Год выпуска'],engine:['Тип двигателя','Тип двигателя показан только там, где указан'],gear:['Коробка передач'],drive:['Тип привода'],class:['Класс авто','Подборка по задаче: город, семья или путешествия'],mileage:['Пробег','Учитывается только подтверждённый пробег']}
