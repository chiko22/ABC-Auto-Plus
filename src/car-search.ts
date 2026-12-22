import {cars,carTitle} from './data'
import type {Brand} from './data'

const brands:Partial<Record<Brand,string>>={
 Kia:'Киа Кия', Hyundai:'Хёндэ Хендай Хундай', Škoda:'Шкода',
 Volkswagen:'Фольксваген Фолксваген VW', Toyota:'Тойота', Brilliance:'Бриллианс',
 Citroen:'Ситроен', Ford:'Форд', Haima:'Хайма', Lifan:'Лифан', Peugeot:'Пежо', UAZ:'УАЗ',
 Changan:'Чанган', Datsun:'Датсун', Foton:'Фотон', Haval:'Хавал Хавейл', Mazda:'Мазда',
 Ravon:'Равон', Zotye:'Зоти Зотье', Chery:'Чери', Dongfeng:'Донгфенг Донфенг', GAC:'ГАК',
 Honda:'Хонда', Mitsubishi:'Мицубиси Митсубиси', Renault:'Рено', CheryExeed:'Чери Эксид Эксид',
 'DW Hower':'ДВ Ховер', Geely:'Джили', JAC:'Джак', Nissan:'Ниссан', SsangYong:'Ссангйонг Сангйонг',
 Chevrolet:'Шевроле', FAW:'ФАВ', 'Great Wall':'Грейт Волл', Lada:'Лада', Opel:'Опель', Suzuki:'Сузуки',
}
const modelAliases:Record<string,string>={
 'skoda-octavia':'Октавия', 'skoda-karoq':'Карок', 'kia-rio':'Рио',
 'toyota-camry':'Камри', 'toyota-rav4':'РАВ4 РАВ 4 RAV 4', 'mazda-3':'Мазда 3 Mazda3',
 'hyundai-solaris':'Солярис', 'haval-jolion':'Джолион Джулион', 'renault-duster':'Дастер',
}
function normalize(value:string){
 return value.toLocaleLowerCase('ru').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}
const searchRows=cars.map(car=>({
 car,
 haystack:normalize([carTitle(car),car.trim,brands[car.brand],modelAliases[car.id]].filter(Boolean).join(' ')),
}))
export function searchCars(query:string){
 const tokens=normalize(query).split(' ').filter(Boolean)
 return searchRows.filter(({haystack})=>tokens.every(token=>haystack.includes(token))).map(({car})=>car)
}
