const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
async function loadAll(p){while(await p.locator('.catalog-more').isVisible())await p.locator('.catalog-more').click()}
;(async()=>{
 const {photoBounds}=await import(pathToFileURL(resolve('src/photo-framing.ts')).href)
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
  const page=await browser.newPage({offline:true})
  const problems=[]
  page.on('pageerror',e=>problems.push(e.message))
  page.on('requestfailed',r=>problems.push(r.url()))
  page.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:850})
   await page.goto(url+'#/catalog')
   await page.locator('.car-card').last().waitFor();await loadAll(page)
   const calc=await page.locator('.car-photo').evaluateAll(async (photos,bounds)=>Promise.all(photos.map(async el=>{
    const id=el.hash.split('/').pop().split('?')[0]
    const [rw,rh,l,t,r,b]=bounds[id]
    const img=el.querySelector('img')
    img.loading='eager';await img.decode()
    const box=el.getBoundingClientRect(), photo=img.getBoundingClientRect()
    return {id,expectedWidth:rw,expectedHeight:rh,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,
     x1:(photo.x-box.x+photo.width*l/100)/box.width,x2:(photo.x-box.x+photo.width*r/100)/box.width,
     y1:(photo.y-box.y+photo.height*t/100)/box.height,y2:(photo.y-box.y+photo.height*b/100)/box.height,
     proportions:photo.width/photo.height/(rw/rh),fit:getComputedStyle(img).objectFit}
   })),photoBounds)
   assert.equal(calc.length,39)
   for(const f of calc){
    assert.equal(f.naturalWidth,f.expectedWidth,f.id);assert.equal(f.naturalHeight,f.expectedHeight,f.id)
    assert(Math.abs(f.proportions-1)<.008,f.id+' distorted')
    assert.equal(f.fit,'contain')
    assert(f.x1>.055&&f.x2<.945&&f.y1>.19&&f.y2<.93,JSON.stringify(f))
    assert(Math.abs((f.x1+f.x2)/2-.50)<.008,f.id+' not centered')
    assert(Math.max((f.x2-f.x1)/.86,(f.y2-f.y1)/.72)>.98,f.id+' too small')
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  await page.goto(url)
  await page.locator('.showcase-art-link img').first().evaluate(i=>i.decode())
  assert.equal(await page.locator('.front-stock-grid .showcase-card').count(),6)
  assert.equal(await page.locator('.front-stock-grid .is-framed').count(),0)
  assert.deepEqual(problems,[])
  console.log('PASS: 39 exact source dimensions; preview subject fully visible and centered at four widths; homepage artwork unframed; no network/errors.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
