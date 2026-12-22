import {cars,catalogHash,filterCars,initial,parseFilters} from './data'
import type {Filters} from './data'

export const years=[...new Set(cars.map(c=>c.year))].sort((a,b)=>b-a)
export type UsedFilters=Filters&{year:number;model:string}
export function fromUsedQuery(query:string):UsedFilters {
 const common=parseFilters(query), p=new URLSearchParams(query), year=Number(p.get('year')), model=p.get('model')??''
 return {...common,year:years.includes(year)?year:0,model:cars.some(c=>c.id===model&&(!common.brand||c.brand===common.brand))?model:''}
}
export function usedHash(f:UsedFilters){
 const p=new URLSearchParams(catalogHash(f).split('?')[1]??'')
 if(f.year)p.set('year',String(f.year))
 if(f.model)p.set('model',f.model)
 return '#/used'+(p.size?'?'+p:'')
}
export const empty={...initial,model:'',year:0}
export const selectRows=(f:UsedFilters)=>filterCars(f).filter(c=>(!f.year||c.year===f.year)&&(!f.model||c.id===f.model))
export function usedBack(query:string){
 const p=new URLSearchParams(query)
 p.delete('from')
 return usedHash(fromUsedQuery(p.toString()))
}
