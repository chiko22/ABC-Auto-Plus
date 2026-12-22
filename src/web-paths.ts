import {brands} from './brands.ts'

// Stable slugs for individual brand documents; the internal resolver keeps its
// original filter keys so offline routes and saved navigation remain compatible.
export const brandPaths=Object.fromEntries(brands.map(brand=>[
 brand,brand.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
])) as Record<string,string>
export const brandsByPath=Object.fromEntries(Object.entries(brandPaths).map(([name,slug])=>[slug,name]))
if(Object.keys(brandsByPath).length!==brands.length)throw new Error('Duplicate brand URL slug')
export function webPathForHash(hash:string):string{
 const [raw,query='']=hash.replace(/^#/,'').split('?',2)
 let path=raw||'/'
 const params=new URLSearchParams(query)
 if(path==='/catalog'){
  const brand=params.get('brand')||''
  const slug=Object.hasOwn(brandPaths,brand)?brandPaths[brand]:undefined
  if(slug){path='/catalog/brand/'+slug;params.delete('brand')}
 }
 const trim=path.match(/^\/trim\/([^/]+)$/)
 if(trim)path+='/'+(trim[1]==='toyota-camry'?'std-2020':'current')
 return (path==='/'?'/':path.replace(/\/+$/,'')+'/')+(params.size?'?'+params:'')
}
export function hashFromWebPath(pathname:string,search:string):string{
 let path=pathname.replace(/\/+$/,'')||'/'
 const params=new URLSearchParams(search)
 if(path==='/index.html')path='/'
 const brand=path.match(/^\/catalog\/brand\/([^/]+)$/)
 if(brand){
  const name=Object.hasOwn(brandsByPath,brand[1])?brandsByPath[brand[1]]:undefined
  if(!name)return '#/404'
  params.delete('brand')
  const original=new URLSearchParams({brand:name})
  for(const [k,v] of params)original.append(k,v)
  return '#/catalog?'+original
 }
 return '#'+path+(params.size?'?'+params:'')
}
