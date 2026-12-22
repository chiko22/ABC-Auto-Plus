import type {Car} from './data'
export type TrimCode='current'|'std-2020'|'plus-2020'
export const camryTech='https://marcar.ru/assets/images/tickets/632/toyota-camry-2020.pdf#page=22'
export const camryEquipment='https://agat-group.com/upload/eb/eb05c625d5ddb651b06c6c4216da3d2e.pdf#page=1'
export function trimHref(car:Car,query='',code?:TrimCode){
 const trim=code??(car.id==='toyota-camry'?'std-2020':'current')
 return '#/trim/'+car.id+'/'+trim+(query?'?'+query:'')
}
export function variants(car:Car){
 const current={code:'current' as const,label:car.trim+' '+car.year,year:car.year}
 if(car.id!=='toyota-camry')return [current]
 return [{code:'std-2020' as const,label:'2.0 AT Стандарт 2020',year:2020},{code:'plus-2020' as const,label:'2.0 AT Стандарт Плюс 2020',year:2020},current]
}
export function trimVariant(car:Car,code:string){
 return code?variants(car).find(v=>v.code===code):variants(car)[0]
}
