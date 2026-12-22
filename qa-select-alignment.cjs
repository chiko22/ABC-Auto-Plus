const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const routes=['#/','#/catalog','#/used','#/selection/new','#/selection/used','#/collections/family','#/insurance','#/taxi','#/credit/express','#/credit/family','#/credit/first','#/credit/trade-in','#/credit/medical','#/credit/installment','#/offers/recycling','#/car/toyota-camry/credit?brand=Toyota']
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}: {})
 try{
 const page=await browser.newPage({offline:true,reducedMotion:'no-preference',viewport:{width:1920,height:1000}})
 const cdp=await page.context().newCDPSession(page);await cdp.send('DOM.enable')
 let checks=0,maxDelta=0
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 async function measure(){
  const {root}=await cdp.send('DOM.getDocument',{depth:1,pierce:true})
  const {nodeIds}=await cdp.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector:'#root select'})
  let count=0
  for(const nodeId of nodeIds){
   const {node}=await cdp.send('DOM.describeNode',{nodeId,depth:2,pierce:true})
   const inner=node.shadowRoots?.[0]?.children?.find(el=>el.attributes?.includes('-internal-select-inner-element'))
   if(!inner)continue
   const {object}=await cdp.send('DOM.resolveNode',{backendNodeId:inner.backendNodeId})
   try{
    const {result}=await cdp.send('Runtime.callFunctionOn',{objectId:object.objectId,functionDeclaration:'function(){const field=this.getRootNode().host,r=field.getBoundingClientRect();if(!r.width||!r.height)return null;const range=document.createRange();range.selectNodeContents(this);const t=range.getBoundingClientRect(),s=getComputedStyle(field);return {text:this.textContent,dx:t.left-r.left,dy:(t.top+t.bottom-r.top-r.bottom)/2,width:r.width,height:r.height,hasText:t.height>0,appearance:s.appearance,left:s.paddingLeft,right:s.paddingRight,align:s.alignItems}}',returnByValue:true})
    const v=result.value;if(!v||v.appearance!=='base-select')continue
    if(!v.text?.trim()||!v.hasText)continue
    assert.equal(v.align,'center',JSON.stringify(v));assert(Math.abs(v.dy)<=1.5,JSON.stringify(v))
    assert(Math.abs(v.dx-15)<=2,JSON.stringify(v));assert.equal(v.left,'15px');assert.equal(v.right,'35px')
    maxDelta=Math.max(maxDelta,Math.abs(v.dy));count++
   }finally{await cdp.send('Runtime.releaseObject',{objectId:object.objectId})}
  }return count
 }
 await page.goto(url);const supported=await page.evaluate(()=>CSS.supports('appearance:base-select')&&CSS.supports('selector(select::picker(select))'))
 if(!supported){console.log('Native select fallback: customizable picker unavailable');return}
 for(const width of [320,768,1280,1920]){
  await page.setViewportSize({width,height:1000});let n=0
  for(const route of routes){
   await page.goto(url+route);await page.locator('main h1').waitFor({state:'attached'});await page.evaluate(()=>document.fonts.ready)
   // Check intentionally revealed finance fields as well.
   const extra=page.locator('[aria-controls="express-trade-fields"][aria-expanded="false"],[aria-controls="express-credit-fields"][aria-expanded="false"]')
   for(const button of await extra.all())if(await button.isVisible())await button.click()
   await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect?.target?.matches?.('#express-trade-fields,#express-credit-fields')).map(a=>a.finished.catch(()=>{}))))
   const count=await measure();assert(count>0,route+' at '+width+' has no measured visible selects')
   n+=count
  }
  checks+=n;console.log(width+'px: '+n+' selected labels centered')
 }
 assert.deepEqual(errors,[]);console.log('PASS: '+checks+' measured labels, max vertical offset '+maxDelta+'px; 16 page types, 4 widths.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
