import assert from 'node:assert/strict'
import path from 'node:path'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {startStaticServer} from './static-http.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await startStaticServer()
const base=server.manifest.base,origin=server.origin
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
try{
 const html=await readFile(path.resolve('dist-web/index.html'),'utf8')
 const js=html.match(/<script [^>]*src="([^"]+)"/)[1]
 for(const url of [base,js]){
  for(const encoding of ['br','gzip','identity']){
   const res=await fetch(origin+url,{headers:{'Accept-Encoding':encoding}})
   assert.equal(res.status,200)
   assert.equal(res.headers.get('content-encoding'),encoding==='identity'?null:encoding)
   assert.equal(res.headers.get('vary'),'Accept-Encoding')
   const expected=url===base?html:await readFile(path.resolve('dist-web',url.slice(base.length)),'utf8')
   assert.equal(await res.text(),expected)
   assert.equal(res.headers.get('cache-control'),url===base?'no-cache':'public, max-age=31536000, immutable')
  }
 }
 for(const width of [390,1920]){
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width,height:900},deviceScaleFactor:2,reducedMotion:'reduce'})
  const page=await ctx.newPage(),requests=[]
  page.on('request',r=>requests.push(r.url()))
  await page.goto(origin+base,{waitUntil:'load'})
  await page.locator('.fig-hero-city').evaluate(e=>e.decode())
  const photo=await page.locator('.fig-hero-city').evaluate(e=>e.currentSrc)
  assert(photo.endsWith(width===390?'skyline-mobile.webp':'skyline.webp'),photo)
  if(width===390)assert.equal(requests.filter(url=>url.includes('/assets/brands/')).length,0,'text-only phone fetched logo assets')
  assert(await page.locator('main h1').isVisible())
  console.log(width+'px: '+photo.split('/').pop()+', '+requests.filter(url=>url.includes('/assets/brands/')).length+' logo requests')
  await ctx.close()
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Delay the route module to check that the static page stays visible instead of a loading fallback.
 let release;const gate=new Promise(r=>release=r)
 let entered=false
 await page.route('**/assets/model-page-*.js',async r=>{entered=true;await gate;await r.continue()})
 const nav=page.goto(origin+base+'car/toyota-camry/',{waitUntil:'domcontentloaded'})
 try{
  await page.waitForFunction(()=>document.querySelector('main h1')?.textContent.includes('Toyota Camry'))
  for(let i=0;i<30&&!entered;i++)await page.waitForTimeout(100)
  assert(entered,'route module was not requested')
  await page.waitForTimeout(350)
  assert(await page.locator('main h1').isVisible())
  assert.equal(await page.locator('.route-loading').count(),0)
 }finally{release()}
 await nav
 await page.waitForFunction(()=>!document.querySelector('#root').hasAttribute('data-prerendered'))
 assert(await page.locator('main h1').isVisible())
 assert.deepEqual(errors,[])
 console.log('PASS HTTP compression, cache policy, responsive images and stable initial lazy route.')
}finally{await browser.close();await server.close()}
