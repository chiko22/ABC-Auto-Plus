import type {Brand} from './brands'
import type {Body,Gear} from './data'

export const profiles = ['sedan','hatch','fastback','crossover','suv','utility','pickup','wagon','van'] as const
export type Profile = typeof profiles[number]
type Example = readonly [
 slug:string, brand:Brand, model:string, profile:Profile,
 paint:string, color:string, year:number, price:number, engine:string, power:number, gear?:Gear, awd?:boolean
]
export const profileBodies:Record<Profile,Body> = {
 sedan:'Седан', hatch:'Хэтчбек', fastback:'Лифтбек', crossover:'Кроссовер', suv:'Внедорожник',
 utility:'Внедорожник', pickup:'Пикап', wagon:'Универсал', van:'Минивэн'
}

// Sample listings for the prototype. Trim, price and configuration do not represent real offers.
export const examples = [
 ['brilliance-v5','Brilliance','V5','crossover','#7a3341','Бордовый',2018,1250000,'1,5 л',143],
 ['citroen-c4','Citroen','C4 Sedan','sedan','#677e93','Серо-синий',2020,1500000,'1,6 л',115,'Механика'],
 ['ford-focus','Ford','Focus','wagon','#1e6596','Синий',2019,1550000,'1,6 л',125],
 ['haima-7','Haima','7','crossover','#956d50','Бронзовый',2015,1050000,'2,0 л',150,'Механика'],
 ['lifan-x60','Lifan','X60','suv','#8d9398','Серебристый',2018,1100000,'1,8 л',128,'Механика'],
 ['peugeot-408','Peugeot','408','sedan','#4d5b65','Графитовый',2020,1500000,'1,6 л',115,'Механика'],
 ['uaz-patriot','UAZ','Patriot','utility','#566446','Оливковый',2022,1650000,'2,7 л',150,'Механика',true],
 ['hyundai-solaris','Hyundai','Solaris','sedan','#2e72a7','Синий',2021,1700000,'1,6 л',123],
 ['changan-cs35-plus','Changan','CS35 Plus','crossover','#b3b9bd','Серебристый',2023,2250000,'1,4 л',150],
 ['datsun-mi-do','Datsun','mi-DO','hatch','#ba6533','Оранжевый',2019,1050000,'1,6 л',87,'Механика'],
 ['foton-tunland','Foton','Tunland','pickup','#354450','Тёмно-синий',2018,1800000,'2,8 л',163,'Механика',true],
 ['haval-jolion','Haval','Jolion','crossover','#4e7773','Серо-зелёный',2023,2450000,'1,5 л',150,'Автомат',true],
 ['ravon-nexia-r3','Ravon','Nexia R3','sedan','#941f38','Красный',2019,1050000,'1,5 л',106],
 ['zotye-t600','Zotye','T600','suv','#abb1b8','Серебристый',2018,1300000,'1,5 л',149,'Механика'],
 ['chery-tiggo-4-pro','Chery','Tiggo 4 Pro','crossover','#b22135','Красный',2023,2200000,'1,5 л',147],
 ['dongfeng-ax7','Dongfeng','AX7','suv','#54657e','Сине-серый',2019,1500000,'2,0 л',140],
 ['gac-gs8','GAC','GS8','utility','#465c53','Тёмно-зелёный',2023,3450000,'2,0 л',231,'Автомат',true],
 ['honda-cr-v','Honda','CR-V','suv','#6a4f66','Сливовый',2020,3000000,'2,4 л',186,'Автомат',true],
 ['mitsubishi-outlander','Mitsubishi','Outlander','suv','#a2a8ad','Серебристый',2020,2550000,'2,0 л',146,'Автомат',true],
 ['renault-duster','Renault','Duster','utility','#977044','Песочный',2021,1750000,'1,6 л',117,'Механика',true],
 ['volkswagen-polo','Volkswagen','Polo','fastback','#3a6691','Синий',2021,1700000,'1,6 л',110],
 ['cheryexeed-txl','CheryExeed','TXL','suv','#313b4d','Тёмно-синий',2021,2600000,'1,6 л',186,'Автомат',true],
 ['dw-hower-h3','DW Hower','H3','utility','#7e8286','Серо-серебристый',2018,1400000,'2,0 л',150,'Механика',true],
 ['geely-coolray','Geely','Coolray','crossover','#a01e3b','Бордовый',2023,2500000,'1,5 л',147],
 ['jac-s3','JAC','S3','crossover','#b2aeaa','Светло-серый',2020,1350000,'1,6 л',109,'Механика'],
 ['nissan-qashqai','Nissan','Qashqai','crossover','#28698b','Синий',2021,2300000,'2,0 л',144,'Автомат',true],
 ['ssangyong-actyon','SsangYong','Actyon','suv','#89563d','Медный',2017,1300000,'2,0 л',149,'Автомат',true],
 ['chevrolet-cobalt','Chevrolet','Cobalt','sedan','#a49b89','Бежевый',2022,1450000,'1,5 л',106],
 ['faw-besturn-x80','FAW','Besturn X80','suv','#85978a','Серо-зелёный',2019,1350000,'2,0 л',142],
 ['great-wall-hover-h5','Great Wall','Hover H5','utility','#5f5e60','Графитовый',2015,1150000,'2,4 л',136,'Механика',true],
 ['lada-vesta-sw','Lada','Vesta SW','wagon','#ba5638','Терракотовый',2023,1600000,'1,6 л',106,'Механика'],
 ['opel-zafira','Opel','Zafira','van','#6c7898','Сине-серый',2016,1250000,'1,8 л',140,'Механика'],
 ['suzuki-swift','Suzuki','Swift','hatch','#a62438','Красный',2020,1550000,'1,2 л',90],
] as const satisfies readonly Example[]
export const exampleRows:readonly Example[]=examples
