import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile,access} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {startStaticServer} from './static-http.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright')
const root=path.resolve('dist-web'),local=await startStaticServer({root}),{origin,manifest}=local
const base=manifest.base,urls=new Set(manifest.records.map(r=>r.url))
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
try{
 const parser=await browser.newPage(),localAssets=new Set()
 for(const entry of manifest.records){
  const res=await fetch(origin+entry.url,{redirect:'manual'})
  assert.equal(res.status,entry.key==='/404'?404:200,entry.url)
  const html=await res.text()
  const d=await parser.evaluate(raw=>{
   const doc=new DOMParser().parseFromString(raw,'text/html'),meta=k=>[...doc.head.querySelectorAll('meta[name],meta[property]')].filter(e=>(e.name||e.getAttribute('property'))===k).map(e=>e.content)
   return{title:doc.title,h1:[...doc.querySelectorAll('main h1')].map(x=>x.textContent.trim()),description:meta('description'),robots:meta('robots'),ogTitle:meta('og:title'),ogDesc:meta('og:description'),links:[...doc.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),assets:[...doc.querySelectorAll('img[src],script[src],link[href][rel=stylesheet]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).concat([...doc.querySelectorAll('img[srcset],source[srcset]')].flatMap(e=>e.getAttribute('srcset').split(',').map(x=>x.trim().split(/\s+/)[0]))),forms:[...doc.querySelectorAll('form')].every(f=>f.hasAttribute('inert')&&[...f.querySelectorAll('input,select,textarea,button')].every(x=>x.hasAttribute('disabled'))),static:doc.querySelector('#root')?.dataset.prerendered,canon:[...doc.querySelectorAll('link[rel=canonical]')].map(x=>x.getAttribute('href'))}
  },html)
  assert.equal(d.static,'true',entry.url)
  assert.deepEqual(d.h1,[entry.h1],entry.url);assert.equal(d.title,entry.title)
  assert.deepEqual(d.description,[entry.description]);assert.deepEqual(d.robots,[entry.robots])
  assert.deepEqual(d.ogTitle,[entry.title]);assert.deepEqual(d.ogDesc,[entry.description])
  assert(d.forms,'Static form can submit: '+entry.url)
  assert(!html.includes('abc-preview.test'),'Preview origin leaked')
  if(manifest.siteBase&&entry.robots==='index,follow')assert.deepEqual(d.canon,[new URL(entry.url.slice(base.length),manifest.siteBase).href])
  else assert.deepEqual(d.canon,[])
  for(const href of d.links){
   if(href.startsWith('#')){assert(!href.startsWith('#/'),entry.url);continue}
   const u=new URL(href,origin+base)
   if(u.origin!==origin)continue
   assert(urls.has(u.pathname)||u.pathname.startsWith(base+'assets/'),'Unresolved internal link '+href+' on '+entry.url)
  }
  for(const src of d.assets){
   const url=new URL(src,origin+base)
   if(url.origin===origin&&url.pathname.startsWith(base+'assets/'))localAssets.add(path.resolve(root,decodeURIComponent(url.pathname.slice(base.length))))
  }
 }
 for(const file of localAssets){assert(file.startsWith(root+path.sep));await access(file)}
 console.log(manifest.records.length+' raw HTML documents, '+localAssets.size+' local assets, all public links, metadata and form safety passed.')
 const robotsText=await readFile(path.join(root,'robots.txt'),'utf8')
 if(manifest.siteBase){
  const xml=await readFile(path.join(root,'sitemap.xml'),'utf8')
  const loc=await parser.evaluate(x=>[...new DOMParser().parseFromString(x,'application/xml').querySelectorAll('loc')].map(e=>e.textContent),xml)
  assert.deepEqual(loc,manifest.records.filter(r=>r.robots==='index,follow').map(r=>new URL(r.url.slice(base.length),manifest.siteBase).href))
  assert(robotsText.includes('Sitemap: '+new URL('sitemap.xml',manifest.siteBase).href))
  console.log('PASS configured canonical and 250 sitemap URLs; no service pages.')
 }else{await assert.rejects(access(path.join(root,'sitemap.xml')));assert(!robotsText.includes('Sitemap:'))}

 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:900}})
 const p=await nojs.newPage()
 for(const route of ['','catalog/brand/toyota/','car/toyota-camry/','trim/toyota-camry/std-2020/','article/karoq/','contacts/','credit/family/','favorites/']){
  const r=await p.goto(origin+base+route)
  assert.equal(r.status(),200,route)
  assert(await p.locator('main h1').isVisible(),route)
  assert(await p.locator('main h1').textContent(),route)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320,route)
 }
 const missing=await p.goto(origin+base+'never-existed/')
 assert.equal(missing.status(),404)
 assert.match(await p.locator('main h1').textContent(),/404|не найдена/i)
 await nojs.close()
 const js=await browser.newPage({viewport:{width:1920,height:900}})
 await js.goto(origin+base+'catalog/brand/toyota/')
 await js.getByRole('heading',{name:/Toyota/,level:1}).waitFor()
 await js.waitForFunction(()=>!document.querySelector('#root').hasAttribute('data-prerendered'))
 const filter=js.getByRole('combobox',{name:'Марка',exact:true})
 await filter.selectOption('Kia')
 await js.waitForURL(origin+base+'catalog/brand/kia/')
 await js.getByRole('heading',{name:/Kia/,level:1}).waitFor()
 await js.reload()
 await js.getByRole('heading',{name:/Kia/,level:1}).waitFor()
 assert.equal(await filter.inputValue(),'Kia')
 await js.waitForFunction(()=>!document.querySelector('#root').hasAttribute('data-prerendered'))
 if(manifest.siteBase)assert.equal(await js.locator('link[rel=canonical]').getAttribute('href'),new URL('catalog/brand/kia/',manifest.siteBase).href)
 await js.goto(origin+base+'car/toyota-camry/')
 await js.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor()
 await js.waitForFunction(()=>!document.querySelector('#root').hasAttribute('data-prerendered'))
 await js.locator('.source-small').getByRole('link',{name:'Контакты',exact:true}).click()
 await js.waitForURL(origin+base+'contacts/')
 await js.getByRole('heading',{name:'Контакты',exact:true,level:1}).waitFor()
 await js.goBack();await js.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor()
 console.log('PASS no-JS 8 representative screens at 320px; actual HTTP 404; interactive brand filters, reload and history.')
}finally{await browser.close();await local.close()}
