const assert=require('node:assert/strict')
const {createReadStream}=require('node:fs')
const {createServer}=require('node:http')
const {once}=require('node:events')
const {extname,resolve,sep}=require('node:path')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')

const dist=resolve(process.env.QA_DIST||'dist')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'}
// Two same-origin documents are required for the standard storage event.
const server=createServer((request,response)=>{
 let path
 try{
  const pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname)
  path=resolve(dist,'.'+(pathname==='/'?'/index.html':pathname))
 }catch{
  response.writeHead(400).end()
  return
 }
 if(!path.startsWith(dist+sep)){response.writeHead(404).end();return}
 const stream=createReadStream(path)
 stream.on('open',()=>{response.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');stream.pipe(response)})
 stream.on('error',()=>response.writeHead(404).end())
})
const names={
 add:'В избранное: Toyota Camry',
 remove:'Убрать из избранного: Toyota Camry',
 empty:'В избранном пока ничего нет',
 compare:'Сравнить: Toyota Camry',
}
const keys={saved:'abc-auto-favorites-v1',compare:'abc-auto-comparison-v1'}

;(async()=>{
 const listening=once(server,'listening')
 server.listen(0,'127.0.0.1')
 let browser
 try{
  await listening
  const base='http://127.0.0.1:'+server.address().port+'/'
  browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'})
  await context.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
  const a=await context.newPage(),b=await context.newPage()
  const errors=[]
  for(const page of [a,b]){
   page.setDefaultTimeout(20_000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
    window.persistWrites=[]
    const setItem=Storage.prototype.setItem
    Storage.prototype.setItem=function(key,value){window.persistWrites.push([key,value]);return setItem.call(this,key,value)}
   })
  }
  await a.goto(base+'#/catalog')
  await a.getByRole('button',{name:names.add,exact:true}).waitFor()
  await b.goto(base+'#/favorites')
  await b.getByRole('heading',{name:names.empty}).waitFor()
  assert.deepEqual(await a.evaluate(()=>Object.keys(localStorage)),[])
  await a.getByRole('button',{name:names.add,exact:true}).click()
  await b.getByRole('heading',{name:'Toyota Camry',exact:true}).waitFor()
  assert.deepEqual(await a.evaluate(()=>window.persistWrites),[[keys.saved,'["toyota-camry"]']])
  assert.deepEqual(await b.evaluate(()=>window.persistWrites),[])
  await b.getByRole('button',{name:names.remove,exact:true}).click()
  await a.getByRole('button',{name:names.add,exact:true}).waitFor()
  await b.waitForFunction(()=>document.activeElement?.textContent?.includes('Открыть каталог'))
  await b.evaluate(()=>location.hash='#/compare')
  await b.getByRole('heading',{name:'Нет автомобилей для сравнения'}).waitFor()
  await a.getByRole('button',{name:names.compare,exact:true}).click()
  await b.getByRole('status').filter({hasText:'Выбрано 1 из 3'}).waitFor()
  assert.deepEqual(await b.evaluate(key=>JSON.parse(localStorage.getItem(key)),keys.compare),{new:['toyota-camry'],used:[],taxi:[]})
  await a.evaluate(()=>localStorage.clear())
  await b.getByRole('status').filter({hasText:'Выбрано 0 из 3'}).waitFor()
  assert.deepEqual(await a.evaluate(()=>Object.keys(localStorage)),[])
  assert.deepEqual(await b.evaluate(()=>window.persistWrites),[[keys.saved,'[]']])
  await b.evaluate(()=>location.hash='#/no-such-page')
  await b.waitForFunction(()=>document.title.startsWith('404')&&document.activeElement?.id==='main')
  assert.deepEqual(errors,[])
  console.log('Two-tab favorites and comparison, legacy keys, no echo, clear event, favorites and 404 focus: OK')
 }finally{
  if(browser)await browser.close()
  server.close()
 }
})().catch(error=>{console.error(error);process.exitCode=1})
