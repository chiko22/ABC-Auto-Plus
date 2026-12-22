import {webPathForHash,hashFromWebPath,brandsByPath} from '../src/web-paths.ts'
import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const root=path.resolve('dist-web'),html=await readFile(path.join(root,'index.html'),'utf8')
const base=html.match(/<base\s+href="([^"]+)"/)?.[1]
assert(base?.startsWith('/')&&base.endsWith('/'))
const origin='http://abc-preview.test'
const offline=process.env.QA_ROUTE_MANIFEST?JSON.parse(await readFile(process.env.QA_ROUTE_MANIFEST,'utf8')):null
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'}
const routeKeys=['/','/catalog','/used','/collections','/blog','/blog?count=16','/compare','/compare?tab=used','/compare?tab=taxi','/favorites','/favorites?tab=used','/favorites?tab=taxi','/selection/new','/selection/used','/taxi','/insurance','/credit','/credit?calculator=1','/contacts','/about','/techcenter','/reviews','/offers/recycling','/404']
const href=key=>base+webPathForHash('#'+key).slice(1)
function canonical(link){
 if(!link.startsWith(base)||link.startsWith('//'))return null
 const parsed=new URL(link,origin)
 if(parsed.origin!==origin||parsed.hash)return null
 const logical=hashFromWebPath('/'+parsed.pathname.slice(base.length),parsed.search)
 const [key,query='']=logical.slice(1).split('?',2)
 const p=new URLSearchParams(query);p.sort()
 if(key==='/'&&p.get('section'))return '/?section='+p.get('section')
 if(key==='/catalog'&&p.get('brand'))return key+'?'+new URLSearchParams({brand:p.get('brand')})
 if(['/favorites','/compare','/blog','/credit'].includes(key)&&p.size)return key+'?'+p
 return key
}
function metadataKey(key){
 const parsed=new URL(key,origin),path=parsed.pathname,p=parsed.searchParams
 if(path==='/catalog'&&p.get('brand'))return '/catalog?'+new URLSearchParams({brand:p.get('brand')})
 if(path==='/compare'||path==='/favorites')return path+'?tab='+(['used','taxi'].includes(p.get('tab'))?p.get('tab'):'new')
 const trim=path.match(/^\/trim\/([^/]+)$/)
 if(trim)return path+'/'+(trim[1]==='toyota-camry'?'std-2020':'current')
 return path
}
const metas=new Map()
assert.match(html,/<title>Каталог и подбор автомобилей · ABC Auto\+<\/title>/)
assert.equal((html.match(/<meta[^>]+name="description"/g)||[]).length,1)
assert(!/<meta[^>]+name="robots"[^>]+noindex/.test(html))
const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
try{
 for(const width of [320,1920]){
  const page=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(15000)
  const expected=Object.fromEntries(Object.entries(offline?.[width]||{}).map(([key,value])=>[canonical(href(key.slice(1))),{...value,links:value.links.map(link=>'#'+canonical(href(link.slice(1))))}]))
  const issues=[],queue=new Set([...routeKeys,...Object.keys(expected)])
  page.on('pageerror',e=>issues.push(e.message))
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url())
   if(url.origin!==origin||!url.pathname.startsWith(base)){issues.push('External request '+url);return route.abort()}
   const relative=decodeURIComponent(url.pathname.slice(base.length))||'index.html'
   const target=path.resolve(root,relative)
   if(!target.startsWith(root+path.sep)){issues.push('Invalid asset path '+target);return route.abort()}
   try{await route.fulfill({status:200,contentType:types[path.extname(target)]||'application/octet-stream',body:await readFile(target)})}
   catch{if(route.request().resourceType()==='document'&&!relative.includes('.'))await route.fulfill({status:200,contentType:types['.html'],body:html});else{issues.push('Missing '+relative);await route.fulfill({status:404,body:'Missing'})}}
  })
  try{
   await page.goto(origin+base)
   for(const key of queue){
    assert(queue.size<450,'Runaway route list')
    await page.evaluate(async url=>{
     if(location.pathname+location.search!==url){history.pushState(null,'',url);dispatchEvent(new PopStateEvent('popstate'))}
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    },href(key))
    await page.locator('main h1').waitFor({state:'attached'})
    if(expected[key]){
     await page.waitForFunction(({expect,base,metaKey,brandsByPath})=>{
      if(document.head.dataset.seoKey!==metaKey||JSON.stringify([...document.querySelectorAll('main h1')].map(h=>h.textContent.trim()))!==JSON.stringify(expect.headings))return false
      const current=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(a=>a.startsWith(base)&&!a.startsWith('//')).map(a=>{const url=new URL(a,location.origin);let path=('/'+url.pathname.slice(base.length)).replace(/\/+$/,'')||'/';const p=url.searchParams;const brand=path.match(/^\/catalog\/brand\/([^/]+)$/);if(brand&&brandsByPath[brand[1]]){path='/catalog';p.set('brand',brandsByPath[brand[1]])}p.sort();if(path==='/'&&p.get('section'))return '#/?section='+p.get('section');if(path==='/catalog'&&p.get('brand'))return '#'+path+'?'+new URLSearchParams({brand:p.get('brand')});if(['/favorites','/compare','/blog','/credit'].includes(path)&&p.size)return '#'+path+'?'+p;return '#'+path});
      return expect.links.every(a=>current.includes(a))
     },{expect:expected[key],base,metaKey:metadataKey(key),brandsByPath})
    }
    await page.waitForFunction(key=>document.head.dataset.seoKey===key&&document.head.dataset.schemaKey===key&&document.title.endsWith(' · ABC Auto+')&&!!document.querySelector('main h1'),metadataKey(key))
    const d=await page.evaluate(()=>({
     headings:[...document.querySelectorAll('main h1')].map(h=>h.textContent.trim()),
     title:document.title,path:location.pathname+location.search,hash:location.hash,width:document.documentElement.scrollWidth,
     broken:[...document.querySelectorAll('main img')].filter(i=>i.complete&&!i.naturalWidth&&i.getClientRects().length).map(i=>i.src),
     links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),
     meta:[...document.head.querySelectorAll('meta[name],meta[property]')].map(e=>[e.getAttribute('name')||e.getAttribute('property'),e.content]),
     seoKey:document.head.dataset.seoKey,schemaKey:document.head.dataset.schemaKey,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)),
    }))
    assert.equal(d.path,href(key),key);assert.equal(d.hash,'',key)
    assert.equal(d.headings.length,1,key);assert.equal(d.width,width,key)
    assert.equal(/^404\b/.test(d.title),key==='/404',key)
    assert.deepEqual(d.broken,[],key)
    assert(!d.links.some(x=>x?.startsWith('#/')),'Legacy links on '+key)
    assert.equal(d.seoKey,metadataKey(key))
    const one=name=>{const matches=d.meta.filter(([k])=>k===name);assert.equal(matches.length,1,key+' duplicate or missing '+name);return matches[0][1]}
    const description=one('description'),robots=one('robots')
    assert(description.length>=30&&description.length<=300,key+' description length')
    assert(d.title.length>12&&d.title.length<=160,key+' title length')
    assert.equal(one('og:title'),d.title);assert.equal(one('og:description'),description)
    assert.equal(one('twitter:title'),d.title);assert.equal(one('twitter:description'),description)
    assert.equal(one('og:type'),key.startsWith('/article/')?'article':'website')
    assert.equal(one('og:locale'),'ru_RU');assert.equal(one('og:site_name'),'ABC Auto+')
    assert.equal(one('twitter:card'),'summary')
    assert.equal(robots,/^\/(compare|favorites)(\?|$)|^\/404$/.test(key)?'noindex,follow':'index,follow',key)
    assert.equal(d.schemaKey,d.seoKey,key+' stale structured data')
    if(robots==='noindex,follow')assert.deepEqual(d.schema,[],key+' personal/service markup')
    else{
     assert.equal(d.schema.length,1,key+' missing or duplicate graph')
     const graph=d.schema[0]['@graph'],page=graph.find(n=>n['@id']?.endsWith('#page'))
     assert(page,key+' missing page')
     assert.equal(page.name,d.headings[0].replace(/\s+/g,' ').trim(),key+' schema page mismatch')
     assert.equal(page.description,description,key+' schema metadata mismatch')
    }
    const data={title:d.title,description,robots}
    if(metas.has(d.seoKey))assert.deepEqual(metas.get(d.seoKey),data,key+' query/viewport metadata drift')
    else metas.set(d.seoKey,data)
    for(const a of d.links){const next=canonical(a);if(next)queue.add(next)}
    const car=key.match(/^\/car\/([^/?]+)$/);if(car)queue.add('/used/'+car[1])
   }
   assert.equal([...queue].filter(x=>/^\/car\/[^/?]+$/.test(x)).length,39)
   assert.equal([...queue].filter(x=>/^\/used\/[^/?]+$/.test(x)).length,39)
   assert.equal([...queue].filter(x=>x.startsWith('/catalog?brand=')).length,37)
   assert.deepEqual(issues,[])
   console.log(base+' '+width+' px: '+queue.size+' navigated route states; no hash links, JS errors, HTTP misses or horizontal overflow')
  }finally{await page.close()}
 }
 const indexed=[...metas.entries()].filter(([,m])=>m.robots==='index,follow')
 for(const name of ['title','description']){const seen=new Map();for(const [key,m] of indexed){assert(!seen.has(m[name]),name+' duplicated: '+key+' and '+seen.get(m[name]));seen.set(m[name],key)}}
 if(process.env.SEO_META_MANIFEST)await writeFile(process.env.SEO_META_MANIFEST,JSON.stringify(Object.fromEntries(metas),null,2))
 console.log(JSON.stringify({canonicalMetadata:metas.size,indexable:indexed.length,noindex:metas.size-indexed.length,uniqueTitles:true,uniqueDescriptions:true}))
}finally{await b.close()}
