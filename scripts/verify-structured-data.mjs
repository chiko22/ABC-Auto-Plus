import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile,access} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {startStaticServer} from './static-http.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright')
const root=path.resolve('dist-web'),local=await startStaticServer({root}),{origin,manifest}=local
const {base,siteBase,records}=manifest
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
const known=new Set(records.map(r=>r.url))
const href=route=>siteBase?new URL(route.slice(base.length),siteBase).href:route
const count={},clean=s=>s.replace(/\s+/g,' ').trim()
const denied=new Set(['offers','offer','price','priceCurrency','availability','aggregateRating','review','ratingValue','reviewCount','telephone','address','openingHours','vin','vehicleIdentificationNumber','mileageFromOdometer','datePublished','dateModified','author','seller','brandLogo','itemCondition','interactionStatistic'])
const graphTypes=['WebSite','WebPage','CollectionPage','ItemPage','AboutPage','ContactPage','BreadcrumbList','ItemList','Car','Vehicle','BlogPosting']
const allowedDataKeys=new Set(['@context','@graph','@type','@id','url','name','description','inLanguage','isPartOf','breadcrumb','mainEntity','itemListElement','position','item','numberOfItems','headline','articleSection','mainEntityOfPage','image','brand','model','bodyType','vehicleConfiguration','vehicleTransmission'])
function validateObject(v){
 if(Array.isArray(v)){for(const x of v)validateObject(x);return}
 if(!v||typeof v!=='object')return
 for(const [k,x] of Object.entries(v)){assert(!denied.has(k),'Unconfirmed field '+k);assert(allowedDataKeys.has(k),'Unexpected schema property '+k);validateObject(x)}
}
function validateUrl(value,record,{asset=false}={}){
 assert.equal(typeof value,'string',record.url)
 if(siteBase)assert(value.startsWith(siteBase),'Wrong configured base '+value)
 else assert(value.startsWith(base)&&!value.startsWith('//'),'External or fake domain '+value)
 const u=new URL(value,siteBase||origin+base)
 assert.equal(u.origin,siteBase?new URL(siteBase).origin:origin)
 assert(u.pathname.startsWith(base))
 if(asset){assert(u.pathname.startsWith(base+'assets/'));return path.join(root,u.pathname.slice(base.length))}
 assert(known.has(u.pathname),'Unresolved schema link '+value+' in '+record.url)
 if(u.search)assert.equal(u.pathname,base,'Noncanonical link '+value)
 return u
}
try{
 const parser=await browser.newPage()
 for(const record of records){
  const rel=record.url.slice(base.length),html=await readFile(path.join(root,rel,'index.html'),'utf8')
  const parsed=await parser.evaluate(raw=>{
   const d=new DOMParser().parseFromString(raw,'text/html'),scripts=[...d.querySelectorAll('script[type="application/ld+json"]')],main=d.querySelector('main')
   return {scripts:scripts.map(s=>({id:s.id,text:s.textContent})),h1:main.querySelector('h1').textContent,mainText:main.textContent,links:[...main.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),images:[...main.querySelectorAll('img[src]')].map(i=>i.getAttribute('src'))}
  },html)
  if(record.robots==='noindex,follow'){assert.equal(parsed.scripts.length,0,record.url);continue}
  assert.equal(parsed.scripts.length,1,record.url)
  assert.equal(parsed.scripts[0].id,'abc-structured-data')
  const value=JSON.parse(parsed.scripts[0].text)
  assert.equal(value['@context'],'https://schema.org');assert(Array.isArray(value['@graph']))
  validateObject(value)
  const graph=value['@graph'],ids=new Set(graph.map(n=>n['@id']))
  assert.equal(ids.size,graph.length,record.url)
  for(const node of graph){
   assert(graphTypes.includes(node['@type']),node['@type'])
   count[node['@type']]=(count[node['@type']]||0)+1
   validateUrl(node['@id'],record)
  }
  const url=href(record.url),site=graph.find(n=>n['@type']==='WebSite'),page=graph.find(n=>n['@id']===url+'#page')
  assert.equal(site.url,href(base));assert.equal(site.name,'ABC Auto+')
  assert(page,record.url);assert.equal(page.url,url);assert.equal(page.name,clean(parsed.h1));assert.equal(page.description,record.description);assert.equal(page.isPartOf['@id'],site['@id'])
  for(const ref of ['breadcrumb','mainEntity'])if(page[ref])assert(ids.has(page[ref]['@id']))
  const crumb=graph.find(n=>n['@type']==='BreadcrumbList')
  if(record.url!==base)assert(crumb,'Missing breadcrumb '+record.url)
  if(crumb){
   const rows=crumb.itemListElement
   assert(rows.length>=2);assert.equal(rows.at(-1).item,url)
   assert.deepEqual(rows.map(r=>r.position),rows.map((_,i)=>i+1))
   assert.equal(new Set(rows.map(r=>r.item)).size,rows.length)
   for(const row of rows){assert.equal(row['@type'],'ListItem');assert(clean(parsed.mainText).includes(row.name),row.name);validateUrl(row.item,record)}
  }
  const entity=graph.find(n=>n['@id']===page.mainEntity?.['@id'])
  const key=record.key
  if(/^\/article\//.test(key)){
   assert.equal(entity?.['@type'],'BlogPosting');assert.equal(entity.headline,page.name)
   assert.equal(entity.description,record.description);assert(parsed.mainText.includes(entity.description))
   assert(entity.image);await access(validateUrl(entity.image,record,{asset:true}))
  }
  if(/^(?:\/car\/[^/]+|\/trim\/[^/]+\/[^/]+|\/used\/[^/]+|\/taxi\/[^/]+)$/.test(key)){
   assert(['Car','Vehicle'].includes(entity?.['@type']),key)
   assert(clean(parsed.mainText).includes(entity.name),key+' name')
   assert(clean(parsed.mainText).includes(entity.brand.name),key+' brand')
   assert(clean(parsed.mainText).includes(entity.bodyType),key+' body')
   if(entity.vehicleTransmission)assert(clean(parsed.mainText).includes(entity.vehicleTransmission),key+' transmission')
   if(entity.image){await access(validateUrl(entity.image,record,{asset:true}));assert(parsed.images.some(img=>entity.image.endsWith(img.replace(/^\.\//,''))),key+' image')}
  }
  if(entity?.['@type']==='ItemList'){
   const rows=entity.itemListElement
   assert.equal(entity.numberOfItems,rows.length);assert(rows.length>0)
   assert.equal(new Set(rows.map(r=>r.item.url)).size,rows.length)
   assert.deepEqual(rows.map(r=>r.position),rows.map((_,i)=>i+1))
   for(const row of rows){
    assert.equal(row['@type'],'ListItem');assert.equal(row.item['@type'],'WebPage')
    assert(clean(parsed.mainText).includes(row.item.name),record.url+' '+row.item.name)
    validateUrl(row.item.url,record)
    const expected=new URL(row.item.url,siteBase||origin+base).pathname
    assert(parsed.links.some(link=>{try{return new URL(link,origin+base).pathname===expected}catch{return false}}),'List entry not linked '+row.item.url)
   }
  }
 }
 assert.equal(count.WebSite,250);assert.equal(count.BreadcrumbList,249);assert.equal((count.Car||0)+(count.Vehicle||0),125);assert.equal(count.BlogPosting,16)
 assert.equal(['WebPage','CollectionPage','ItemPage','AboutPage','ContactPage'].reduce((n,k)=>n+(count[k]||0),0),250)
 console.log('Static JSON-LD:',JSON.stringify(count),'3 noindex documents unmarked',siteBase?'absolute URLs':'deployment-relative URLs')
 const ctx=await browser.newContext({viewport:{width:390,height:900},reducedMotion:'reduce'})
 const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message))
 const read=()=>p.locator('#abc-structured-data').textContent().then(JSON.parse)
 const wait=async key=>p.waitForFunction(key=>document.head.dataset.seoKey===key&&document.head.dataset.schemaKey===key&&!document.querySelector('#root[data-prerendered]'),key)
 const listCount=async()=>{const data=await read();return data['@graph'].find(n=>n['@type']==='ItemList')?.numberOfItems||0}
 await p.goto(origin+base+'catalog/');await wait('/catalog')
 const start=await listCount();assert(start>0)
 await p.locator('.catalog-more').click()
 await p.waitForFunction(n=>JSON.parse(document.getElementById('abc-structured-data').textContent)['@graph'].find(x=>x['@type']==='ItemList').numberOfItems>n,start)
 await p.locator('.catalog-results-controls select[aria-label="Марка"]').selectOption('Toyota')
 await wait('/catalog?brand=Toyota');assert.equal(await listCount(),2)
 await p.goto(origin+base+'car/toyota-camry/');await wait('/car/toyota-camry')
 let g=await read();assert(g['@graph'].some(n=>n['@type']==='Car'&&n.model==='Camry'))
 await p.locator('.source-logo').click();await wait('/')
 g=await read();assert(!g['@graph'].some(n=>n['@type']==='Car'))
 await p.goto(origin+base+'favorites/');await wait('/favorites?tab=new');assert.equal(await p.locator('script[type="application/ld+json"]').count(),0)
 await p.goto(origin+base+'blog/');await wait('/blog');assert.equal(await listCount(),12)
 await p.getByRole('button',{name:'Показать все',exact:true}).click()
 await p.waitForFunction(()=>JSON.parse(document.getElementById('abc-structured-data').textContent)['@graph'].find(n=>n['@type']==='ItemList').numberOfItems===16)
 await p.locator('.editorial-tile h2 a').first().click();await p.waitForFunction(()=>document.head.dataset.schemaKey==='/article/karoq')
 g=await read();assert(g['@graph'].some(n=>n['@type']==='BlogPosting'));assert(!g['@graph'].some(n=>n['@type']==='ItemList'))
 assert.deepEqual(errors,[])
 await ctx.close()
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}}),np=await nojs.newPage()
 await np.goto(origin+base+'car/toyota-camry/');assert(JSON.parse(await np.locator('#abc-structured-data').textContent())['@graph'].some(n=>n['@type']==='Car'))
 const nf=await np.goto(origin+base+'never-existent/');assert.equal(nf.status(),404);assert.equal(await np.locator('script[type="application/ld+json"]').count(),0)
 await nojs.close()
 console.log('PASS live filter, expanded lists, route changes, noindex cleanup, no-JS and HTTP 404.')
}finally{await browser.close();await local.close()}
