const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
  const p=await b.newPage({viewport:{width:1920,height:960},offline:true,reducedMotion:'reduce',hasTouch:true})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  await p.goto(url)
  await p.getByRole('link',{name:'Все подборки',exact:true}).click()
  const page=p.locator('.abc-collections-page'),tiles=page.locator('article'),more=page.getByRole('button',{name:'Показать ещё',exact:true})
  await page.getByRole('heading',{name:'Наши подборки',exact:true,level:1}).waitFor()
  assert.equal(new URL(p.url()).hash,'#/collections')
  const titles=['Семейные автомобили','Автомобили для путешествий','Городские автомобили','Пикапы','Минивэны','Кроссоверы','Фургоны','Хэтчбеки','Внедорожники']
  assert.deepEqual(await tiles.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('aria-label'))),titles.map(s=>'Посмотреть: '+s))
  for(const w of [1920,1440,1024,960,768,661,660,600,390,320,2560]){
   await p.setViewportSize({width:w,height:950})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   assert.equal(await tiles.count(),9)
   assert(await tiles.locator('img').evaluateAll(async a=>(await Promise.all(a.map(async i=>{i.loading='eager';await i.decode();return i.naturalWidth>0&&i.src.startsWith('file:')}))).every(Boolean)))
   const first=await tiles.nth(0).boundingBox(),second=await tiles.nth(1).boundingBox(),third=await tiles.nth(2).boundingBox()
   if(w===1920){assert(Math.abs(first.width-447)<1);assert(Math.abs(first.height-317)<1);assert(Math.abs(first.y-428)<2);assert(first.y===second.y&&first.y===third.y)}
   if(w===768)assert(first.y===second.y&&third.y>first.y)
   if(w===320){assert.deepEqual([first.x,first.y,first.width,first.height,second.y-first.y],[15,175,290,200,220])}
   if(process.env.COLLECTION_SCREENS&&[320,1920].includes(w))await p.screenshot({path:require('node:path').resolve(process.env.COLLECTION_SCREENS,'collections-'+w+'.png'),fullPage:true})
   console.log(w+'px '+Math.round(first.width)+'×'+Math.round(first.height))
  }
  await p.setViewportSize({width:320,height:900})
  await more.click()
  assert.equal(await tiles.count(),12)
  await p.waitForFunction(()=>document.activeElement===document.querySelectorAll('#collections-grid article a')[9]);assert(await tiles.nth(9).locator('a').evaluate(e=>document.activeElement===e))
  const routes=await tiles.locator('a').evaluateAll(a=>a.map(e=>e.getAttribute('href')))
  await page.getByRole('button',{name:'Свернуть',exact:true}).click()
  assert.equal(await tiles.count(),9)
  await tiles.nth(6).getByRole('link').click()
  await p.getByRole('heading',{name:'Фургоны',level:1,exact:true}).waitFor()
  await p.getByText(/нет грузовых фургонов/).waitFor()
  await p.getByRole('link',{name:'Посмотреть минивэны',exact:true}).click()
  await p.locator('.collection-detail .catalog-fig-card').first().waitFor()
  assert.match(await p.locator('.collection-detail .catalog-fig-card').first().innerText(),/Zafira/)
  for(const [i,href] of routes.entries()){
   if(i===6)continue
   await p.goto(url+href)
   await p.locator('.collection-detail .catalog-fig-card').first().waitFor()
   if(i===9)assert.match(await p.locator('.collection-detail output').first().innerText(),/1\s500\s000/)
   if(i===10)assert((await p.locator('.collection-detail .catalog-card-specs li:nth-child(3)').allTextContents()).every(s=>s==='АКПП'))
  }
  assert.deepEqual(errors,[])
  console.log('PASS collections: 9 reference cards, reveal 3, filtered results, vans empty state and offline images')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
