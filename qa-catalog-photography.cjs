const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const assert=require('node:assert/strict'),fs=require('node:fs')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
async function loadAll(p){while(await p.locator('.catalog-more').isVisible())await p.locator('.catalog-more').click()}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 p.setDefaultTimeout(5000)
 const problems=[]
 p.on('pageerror',e=>problems.push(e.message))
 p.on('requestfailed',r=>problems.push(r.url()))
 p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push(r.url())})
 await p.goto(url+'#/catalog')
 await p.locator('.car-card').last().waitFor();await loadAll(p)
 const cards=await p.locator('.car-card').evaluateAll(async cards=>await Promise.all(cards.map(async c=>{
  const im=c.querySelector('.car-photo img');im.loading='eager';await im.decode()
  return {href:c.querySelector('h3 a').href,label:c.querySelector('.catalog-media-tag')?.textContent,
    src:im.src, width:im.naturalWidth,height:im.naturalHeight, fit:getComputedStyle(im).objectFit}
 })))
 assert.equal(cards.length,39)
 assert.equal(new Set(cards.map(c=>c.src)).size,39)
 assert(cards.every(c=>c.fit==='contain'&&c.src.startsWith('file:')&&c.width>0&&c.height>0))
 const revised=cards.filter(c=>c.src.includes('/catalog-photos/'))
 assert.equal(revised.length,33)
 assert.equal(revised.filter(c=>c.label==='Фото модели').length,32)
 assert.equal(revised.filter(c=>c.label==='ИИ-визуализация').length,1)
 const credits=fs.readFileSync('dist/assets/catalog-photos/CREDITS.txt','utf8')
 for(const card of revised){
  assert(card.width>=900,card.src)
  await p.goto(card.href)
  const gallery=p.locator('.detail-gallery'), image=gallery.locator('.detail-art img')
  await image.waitFor()
  assert.equal(await image.evaluate(async el=>{await el.decode();return el.src}),card.src)
  assert.equal(await gallery.locator('.car-badge').innerText(),card.label)
  const filename=card.src.split('/').pop()
  assert(credits.includes(filename),filename)
  if(card.label==='Фото модели'){
   assert.match(await gallery.getByRole('link',{name:/^Фото: /}).getAttribute('href'),/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
   assert.match(await gallery.getByRole('link',{name:/^CC/}).getAttribute('href'),/^https:\/\/creativecommons\.org\//)
  }else{
   assert(card.href.includes('/dw-hower-h3'))
   await gallery.getByText(/Не фотография реального автомобиля/).waitFor()
  }
 }
 for(const width of [320,390,768,1920]){
  await p.setViewportSize({width,height:900})
  for(const ref of ['#/catalog','#/car/dw-hower-h3','#/car/volkswagen-polo','#/car/cheryexeed-txl']){
   await p.goto(url+ref)
   const im=p.locator('main img').first()
   await im.evaluate(async el=>{el.loading='eager';await el.decode()})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,`${ref}: ${width}`)
  }
 }
 assert.deepEqual(problems,[])
 console.log('PASS: 39 distinct offline images, 32 credited photos, 1 explicit AI visualization, 33 detail pages, 16 responsive checks, zero HTTP requests/errors.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
