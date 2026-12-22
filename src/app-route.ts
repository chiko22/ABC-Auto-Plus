import {readRouteHash,subscribeRoute} from './route-mode'
import {useSyncExternalStore} from 'react'
import {findCollection,collectionDirectory} from './collection-directory'
import {brands} from './brands'
import {compareTabFromQuery} from './comparison-data'
import type {CompareTab} from './comparison-data'
import {cars,carTitle,parseFilters} from './data'
import {blogArticles} from './journal'
import {taxiModels} from './taxi-favorites'
import {trimVariant,variants} from './trim-data'

type RoutePresentation = {title:string; tab?:CompareTab; dock?:true; activeBrand?:string}
const pages={
 '/':{kind:'home',title:'Автомобили'},
 '/compare':{kind:'compare',title:'Сравнение'},
 '/collections':{kind:'collections',title:'Наши подборки'},
 '/contacts':{kind:'contacts',title:'Контакты'},
 '/selection/new':{kind:'selection',title:'Подбор авто - Новые',tab:'new',dock:true},
 '/selection/used':{kind:'selection',title:'Подбор авто - С пробегом',tab:'used',dock:true},
 '/reviews':{kind:'reviews',title:'Отзывы'},
 '/techcenter':{kind:'techcenter',title:'Техцентр'},
 '/about':{kind:'about',title:'О компании'},
 '/insurance':{kind:'insurance',title:'Страхование'},
 '/credit/express':{kind:'credit-program',title:'Экспресс-кредит',variant:'express'},
 '/credit/family':{kind:'credit-program',title:'Семейный автомобиль',variant:'family'},
 '/credit/first':{kind:'credit-program',title:'Первый автомобиль',variant:'first'},
 '/credit/trade-in':{kind:'credit-program',title:'Программа Trade-in',variant:'trade'},
 '/credit/medical':{kind:'credit-program',title:'Работникам медицины',variant:'medical'},
 '/credit/installment':{kind:'credit-program',title:'Рассрочка',variant:'installment'},
 '/offers/recycling':{kind:'credit-program',title:'Утилизация авто',variant:'recycle'},
 '/credit':{kind:'credit',title:'Кредит и рассрочка'},
 '/taxi':{kind:'taxi',title:'Такси в кредит',tab:'taxi'},
 '/used':{kind:'used',title:'Авто с пробегом',tab:'used',dock:true},
 '/blog':{kind:'blog',title:'Блог'},
 '/favorites':{kind:'favorites',title:'Избранное',dock:true},
} as const satisfies Record<string,RoutePresentation&{kind:string;variant?:string}>

type StaticPage = (typeof pages)[keyof typeof pages]
type WithoutPresentation<T> = T extends StaticPage ? Omit<T,keyof RoutePresentation> : never

type ResolvedPage =
 | WithoutPresentation<StaticPage>
 | {kind:'catalog'}
 | {kind:'collection';collection:NonNullable<ReturnType<typeof findCollection>>}
 | {kind:'taxi-detail';model:(typeof taxiModels)[number]}
 | {kind:'article';article:(typeof blogArticles)[number]}
 | {kind:'car'|'used-detail'|'model-credit';car:(typeof cars)[number]}
 | {kind:'trim';car:(typeof cars)[number];variant:NonNullable<ReturnType<typeof trimVariant>>}
 | {kind:'not-found'}

export type AppRoute = ResolvedPage & {
 path:string
 query:string
 title:string
 tab:CompareTab
 dock:boolean
 activeBrand:string
}

export function resolveRoute(hash:string):AppRoute{
 const [path,query='']=(hash.replace(/^#/,'')||'/').split('?',2)
 const route=(page:ResolvedPage,{title,tab='new',dock=false,activeBrand=''}:{title:string;tab?:CompareTab;dock?:boolean;activeBrand?:string}):AppRoute=>
  ({...page,path,query,title,tab,dock,activeBrand})
 if(Object.hasOwn(pages,path)){
  const page=pages[path as keyof typeof pages]
  const tab=page.kind==='compare'||page.kind==='favorites'?compareTabFromQuery(query):'tab' in page?page.tab:'new'
  return route(page,{title:page.title,tab,dock:'dock' in page})
 }
 if(path==='/catalog'){
  const activeBrand=parseFilters(query).brand
  return route({kind:'catalog'},{title:activeBrand?'Автомобили '+activeBrand:'Каталог',activeBrand,dock:true})
 }
 const collection=path.startsWith('/collections/')?findCollection(path.slice('/collections/'.length)):undefined
 if(collection)return route({kind:'collection',collection},{title:collection.title,dock:true})
 const model=taxiModels.find(c=>path==='/taxi/'+c.id)
 if(model)return route({kind:'taxi-detail',model},{title:model.name+' для такси',tab:'taxi'})
 const article=blogArticles.find(a=>path==='/article/'+a.id)
 if(article)return route({kind:'article',article},{title:article.title})
 const [,,id,extra,...rest]=path.split('/')
 if(id&&rest.length===0){
  const car=cars.find(c=>c.id===id)
  if(car){
   if(path==='/car/'+id)return route({kind:'car',car},{title:carTitle(car),dock:true})
   if(path==='/used/'+id)return route({kind:'used-detail',car},{title:carTitle(car)+' с пробегом',tab:'used',dock:true})
   if(path==='/car/'+id+'/credit')return route({kind:'model-credit',car},{title:carTitle(car)+' в кредит',dock:true})
   const trimParts=path.match(/^\/trim\/([^/]+)(?:\/([^/]+))?$/)
   const variant=trimParts?trimVariant(car,extra??''):undefined
   if(variant)return route({kind:'trim',car,variant},{title:carTitle(car)+' '+variant.label,dock:true})
  }
 }
 return route({kind:'not-found'},{title:'404 · Страница не найдена'})
}

export function useAppRoute(){return resolveRoute(useSyncExternalStore(subscribeRoute,readRouteHash))}

// The build inventory is derived from the same source data and valid routes.
export function staticRouteKeys(){
 return [...new Set([
  ...Object.keys(pages),
  '/catalog',...brands.map(brand=>'/catalog?'+new URLSearchParams({brand})),
  ...cars.flatMap(c=>['/car/'+c.id,'/used/'+c.id,'/car/'+c.id+'/credit',...variants(c).map(v=>'/trim/'+c.id+'/'+v.code)]),
  ...collectionDirectory.map(c=>'/collections/'+c.id),...taxiModels.map(c=>'/taxi/'+c.id),...blogArticles.map(a=>'/article/'+a.id),'/404'
 ])]
}
