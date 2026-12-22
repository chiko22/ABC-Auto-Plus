import {asset,carImage,cars} from './data'
import {newSelectionLink} from './selection-query'

function selection(key:string,value:string){return newSelectionLink+'?'+new URLSearchParams([[key,value]])}
const base=[
 {id:'family', title:'Семейные автомобили', lines:['Семейные','автомобили'], photo:'fig-family', href:selection('class','family')},
 {id:'travel', title:'Автомобили для путешествий', lines:['Автомобили','для путешествий'], photo:'fig-travel',href:selection('class','travel')},
 {id:'city', title:'Городские автомобили', lines:['Городские','автомобили'], photo:'fig-city', href:selection('class','city')},
 {id:'pickups',title:'Пикапы',photo:'collection-pickups',href:selection('body','Пикап')},
 {id:'minivans',title:'Минивэны',photo:'collection-minivans',href:selection('body','Минивэн')},
 {id:'crossovers',title:'Кроссоверы',photo:'collection-crossovers',href:selection('body','Кроссовер')},
 {id:'vans',title:'Фургоны',photo:'collection-vans',href:selection('class','vans')},
 {id:'hatch',title:'Хэтчбеки',photo:'collection-hatch',href:selection('body','Хэтчбек')},
 {id:'offroad',title:'Внедорожники',photo:'collection-offroad',href:selection('body','Внедорожник')},
] satisfies {id:string;title:string;lines?:string[];photo:string;href:string}[]
const extras=[
 {id:'budget',title:'До 1,5 млн ₽',car:'kia-rio',href:selection('max','1500000')},
 {id:'automatic',title:'С автоматом',car:'toyota-camry',href:selection('gear','Автомат')},
 {id:'wagons',title:'Универсалы',car:'ford-focus',href:selection('body','Универсал')},
]
function photo(id:string){const car=cars.find(c=>c.id===id);return car?carImage(car):asset('fig-city')}
export const collectionDirectory=[...base.map(x=>({...x,src:asset(x.photo)})),...extras.map(x=>({...x,src:photo(x.car),lines:undefined}))]
export type Collection=(typeof collectionDirectory)[number]
export const findCollection=(id:string)=>collectionDirectory.find(x=>x.id===id)
export const firstCollectionCount=base.length

export function collectionBack(query:string){
 const p=new URLSearchParams(query),id=p.get('collection')
 if(!id||!findCollection(id))return '#/collections'
 p.delete('from');p.delete('collection')
 return '#/collections/'+id+(p.size?'?'+p:'')
}
