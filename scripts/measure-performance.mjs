import {mkdir,writeFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import path from 'node:path'
import {startStaticServer} from './static-http.mjs'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const out=path.resolve(process.env.ABC_PERF_DIR||'.fig-audit-local/performance')
await mkdir(out,{recursive:true})
const label=process.env.ABC_PERF_LABEL||'current'
const server=await startStaticServer({compress:process.env.ABC_PERF_IDENTITY!=='1'})
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
const records=[]
const model=server.manifest.records.find(r=>/\/car\/[^/]+\/$/.test(r.url))?.url
const routes=[...Array(Math.max(1,Number(process.env.ABC_PERF_HOME_TRIALS)||3)).fill(server.manifest.base),server.manifest.base+'catalog/',...(model?[model]:[])]
try{
 for(const [i,route] of routes.entries()){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const p=await context.newPage(),cdp=await context.newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'})
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
  await p.addInitScript(()=>{
   const m=window.__perf={lcp:0,lcpElement:'',cls:0,longTasks:0,fcp:0}
   for(const type of ['largest-contentful-paint','layout-shift','longtask','paint'])try{
    new PerformanceObserver(list=>{for(const e of list.getEntries()){
     if(type==='largest-contentful-paint'){m.lcp=e.startTime;m.lcpElement=e.element?.className||e.url||e.element?.tagName||''}
     else if(type==='layout-shift'&&!e.hadRecentInput)m.cls+=e.value
     else if(type==='longtask')m.longTasks+=Math.max(0,e.duration-50)
     else if(type==='paint'&&e.name==='first-contentful-paint')m.fcp=e.startTime
    }}).observe({type,buffered:true})
   }catch{}
  })
  await p.goto(server.origin+route,{waitUntil:'load',timeout:60000})
  await p.waitForFunction(()=>document.querySelector('main h1')&&!document.querySelector('#root[data-prerendered]'),{},{timeout:60000})
  await p.waitForTimeout(1400)
  const metrics=await p.evaluate(()=>{
   const resources=performance.getEntriesByType('resource')
   const n=performance.getEntriesByType('navigation')[0]
   return {...window.__perf,load:n.loadEventEnd,bytes:n.transferSize+resources.reduce((sum,r)=>sum+r.transferSize,0),requests:resources.length+1,largest:resources.sort((a,b)=>b.transferSize-a.transferSize).slice(0,12).map(r=>({name:new URL(r.name).pathname,bytes:r.transferSize,duration:Math.round(r.duration)}))}
  })
  if(i===0)await p.screenshot({path:path.join(out,label+'-mobile.png')})
  records.push({route,...metrics});console.log(JSON.stringify({route,...metrics}))
  await context.close()
 }
 const desktop=await browser.newPage({viewport:{width:1920,height:1000},reducedMotion:'reduce'})
 await desktop.goto(server.origin+server.manifest.base)
 await desktop.waitForFunction(()=>document.querySelector('main h1')&&!document.querySelector('#root[data-prerendered]'))
 await desktop.evaluate(()=>document.fonts.ready)
 await desktop.locator('.fig-hero').screenshot({path:path.join(out,label+'-desktop-hero.png')})
 await writeFile(path.join(out,label+'.json'),JSON.stringify(records,null,2))
}finally{await browser.close();await server.close()}
