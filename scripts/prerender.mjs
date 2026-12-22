import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const root=path.resolve('dist-web'),shell=await readFile(path.join(root,'index.html'),'utf8')
const base=shell.match(/<base\s+href="([^"]+)"/)?.[1]
assert(base?.startsWith('/')&&base.endsWith('/'),'Missing web base')
assert(!shell.includes('data-prerendered='),'Run npm run build:web before prerendering')
const origin='http://abc-preview.test'
let siteBase=''
if(process.env.ABC_SITE_URL){
 const u=new URL(process.env.ABC_SITE_URL)
 assert(u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname===base,'ABC_SITE_URL must be the confirmed HTTPS site address including matching ABC_WEB_BASE')
 siteBase=u.href
}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain'}
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
const errors=[],snapshots=new Map()
async function newPage(){
 const p=await browser.newPage({viewport:{width:1920,height:1000},reducedMotion:'reduce'})
 p.setDefaultTimeout(20000)
 await p.addInitScript(siteBase=>{window.__ABC_BUILD_SNAPSHOT__=true;window.__ABC_BUILD_SITE_URL__=siteBase},siteBase)
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url())
  if(u.origin!==origin||!u.pathname.startsWith(base)){errors.push('Unexpected request '+u);return r.abort()}
  if(r.request().resourceType()==='document')return r.fulfill({status:200,contentType:mime['.html'],body:shell})
  const target=path.resolve(root,decodeURIComponent(u.pathname.slice(base.length)))
  if(!target.startsWith(root+path.sep)){errors.push('Unsafe path '+target);return r.abort()}
  try{await r.fulfill({status:200,contentType:mime[path.extname(target)]||'application/octet-stream',body:await readFile(target)})}
  catch{errors.push('Missing '+target);await r.fulfill({status:404,body:'Missing'})}
 })
 return p
}
let routes
try{
 const start=await newPage()
 await start.goto(origin+base)
 await start.waitForFunction(()=>Array.isArray(window.__ABC_STATIC_ROUTES__)&&document.querySelector('main h1'))
 routes=await start.evaluate(()=>window.__ABC_STATIC_ROUTES__)
 await start.close()
 assert.equal(routes.length,new Set(routes.map(r=>r.url)).size,'Duplicate static path')
 assert.equal(routes.filter(r=>r.robots==='index,follow').length,250,'Expected current public page inventory')
 let next=0,done=0
 const workers=Array.from({length:Math.min(4,routes.length)},async()=>{
  const page=await newPage()
  try{
   while(next<routes.length){
    const route=routes[next++]
    assert(route.url.startsWith(base)&&!route.url.includes('?')&&route.url.endsWith('/'),route.url)
    await page.goto(origin+route.url,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(({key,title})=>document.head.dataset.seoKey===key&&document.head.dataset.schemaKey===key&&document.title===title&&document.querySelectorAll('main h1').length===1&&document.querySelector('main h1').textContent.trim(),route)
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    const data=await page.evaluate(({siteBase,relative,robots})=>{
     const clone=document.documentElement.cloneNode(true)
     const head=clone.querySelector('head'),root=clone.querySelector('#root')
     const h1=root.querySelector('main h1')?.textContent.trim()
     const title=head.querySelector('title').textContent
     const description=head.querySelector('meta[name=description]')?.content
     if(!h1||!root.querySelector('main')?.textContent.trim())throw Error('No rendered content')
     // Static HTML is available to all visitors. Without JavaScript forms cannot send personal data.
     root.querySelectorAll('form').forEach(form=>{
      form.setAttribute('inert','')
      form.querySelectorAll('input,select,textarea,button').forEach(control=>control.setAttribute('disabled',''))
     })
     // Native picture media selection prevents mobile downloads even without JS,
     // when browser lazy loading otherwise falls back to eager image loading.
     root.querySelectorAll('.brand-column img').forEach(img=>{
      const picture=document.createElement('picture'),source=document.createElement('source')
      source.media='(min-width: 661px)';source.srcset=img.getAttribute('src')
      img.setAttribute('src','data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7')
      img.replaceWith(picture);picture.append(source,img)
     })
     root.setAttribute('data-prerendered','true')
     const nojs=document.createElement('noscript')
     nojs.textContent='Для интерактивных фильтров, расчётов и форм включите JavaScript.'
     clone.querySelector('body').append(nojs)
     if(siteBase){
      const config=document.createElement('meta');config.name='abc-site-url';config.content=siteBase;head.append(config)
      if(robots==='index,follow'){
       const canonical=new URL(relative,siteBase).href
       const link=document.createElement('link');link.rel='canonical';link.href=canonical;head.append(link)
       const og=document.createElement('meta');og.setAttribute('property','og:url');og.content=canonical;head.append(og)
      }
     }
     return {h1,title,description,html:'<!doctype html>\n'+clone.outerHTML}
    },{siteBase,relative:route.url.slice(base.length),robots:route.robots})
    assert.equal(data.title,route.title,route.url);assert.equal(data.description,route.description,route.url)
    const output=data.html.replaceAll(origin,'')
    assert(!output.includes(origin),'Internal preview origin leaked')
    assert(!/<a\s[^>]*href="#\//.test(output),'Hash navigation leaked '+route.url)
    assert(output.includes('data-prerendered="true"'))
    snapshots.set(route.url,{...route,h1:data.h1,html:output})
    if(++done%25===0||done===routes.length)console.log('Prerendered '+done+'/'+routes.length)
   }
  }finally{await page.close()}
 })
 await Promise.all(workers)
 assert.deepEqual(errors,[])
 assert.equal(snapshots.size,routes.length)
 // Do not overwrite the build until every snapshot has been successfully produced.
 for(const [url,data] of snapshots){
  const relative=url.slice(base.length)
  const target=path.resolve(root,relative,'index.html')
  assert(target.startsWith(root+path.sep))
  await mkdir(path.dirname(target),{recursive:true})
  await writeFile(target,data.html)
  if(relative==='404/')await writeFile(path.join(root,'404.html'),data.html)
 }
 const records=routes.map(r=>{const {html,...record}=snapshots.get(r.url);return record})
 await writeFile(path.join(root,'seo-pages.json'),JSON.stringify({base,siteBase,records},null,2))
 const publicRoutes=records.filter(r=>r.robots==='index,follow')
 const xmlEscape=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
 let robots='User-agent: *\nAllow: /\n'
 if(siteBase){
  const urls=publicRoutes.map(r=>'  <url><loc>'+xmlEscape(new URL(r.url.slice(base.length),siteBase).href)+'</loc></url>').join('\n')
  await writeFile(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls+'\n</urlset>\n')
  robots+='Sitemap: '+new URL('sitemap.xml',siteBase).href+'\n'
 }
 await writeFile(path.join(root,'robots.txt'),robots)
 console.log(JSON.stringify({documents:records.length,indexable:publicRoutes.length,service:records.length-publicRoutes.length,real404:true,domainConfigured:!!siteBase,sitemap:!!siteBase}))
}finally{await browser.close()}
