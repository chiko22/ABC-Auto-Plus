const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
  const p=await b.newPage({viewport:{width:1920,height:1000},offline:true,reducedMotion:'reduce',hasTouch:true})
  p.setDefaultTimeout(15000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  await p.goto(url)
  await p.locator('.source-header').getByRole('link',{name:'Отзывы',exact:true}).click()
  const page=p.locator('.customer-reviews-page'),h=page.getByRole('heading',{name:'Отзывы',level:1,exact:true}),cards=page.locator('.customer-review-card')
  await h.waitFor();assert.equal(new URL(p.url()).hash,'#/reviews')
  assert.match(await page.innerText(),/Отзывы клиентов пока не опубликованы/)
  const visible=()=>cards.evaluateAll(a=>a.filter(el=>el.getClientRects().length).length)
  for(const [w,n] of [[1920,6],[768,6],[320,3],[390,3],[600,3],[660,3],[661,6],[1024,6],[1440,6],[2560,6]]){
   await p.setViewportSize({width:w,height:900})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   assert.equal(await visible(),n)
   const card=await cards.first().boundingBox(), thumb=await cards.first().locator('.customer-review-poster').boundingBox()
   if(w===1920){assert.equal(Math.round(thumb.width),447);assert.equal(Math.round(card.height),585)}
   if(w===320){assert.equal(thumb.width,290);assert.equal(card.height,458)}
   assert.equal(await page.locator('video, iframe').count(),0)
   if(process.env.REVIEW_SCREENS&&[320,1920].includes(w))await p.screenshot({path:resolve(process.env.REVIEW_SCREENS,'reviews-'+w+'.png'),fullPage:true,timeout:25000})
   console.log(w+'px '+n+' cards')
  }
  await p.setViewportSize({width:1920,height:900})
  const second=cards.nth(1),summary=second.locator('summary')
  const before=(await second.boundingBox()).height
  await summary.press('Enter')
  assert(await second.locator('details').evaluate(e=>e.open))
  assert((await second.boundingBox()).height>before)
  assert(await second.locator('.customer-review-expanded').isVisible())
  assert(await second.locator('.customer-review-photo').evaluate(async i=>{i.loading='eager';await i.decode();return i.naturalWidth>0&&i.src.startsWith('file:')}))
  assert(await summary.evaluate(e=>e===document.activeElement))
  if(process.env.REVIEW_SCREENS)await p.screenshot({path:resolve(process.env.REVIEW_SCREENS,'reviews-open-1920.png'),fullPage:true,timeout:25000})
  const equalHeights=async note=>{
   const heights=await cards.evaluateAll(list=>list.filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect().height));
   assert(heights.length>=3,note);assert(Math.max(...heights)-Math.min(...heights)<0.6,note+': '+heights.join(', '));
  }
  await equalHeights('one open on desktop');
  for(const i of [0,2])await cards.nth(i).locator('summary').press('Enter');
  await page.getByRole('button',{name:'Показать ещё',exact:true}).click();
  assert.equal(await visible(),9);assert.equal(await cards.locator('details[open]').count(),3);
  for(const w of [1920,1440,1101,768,661,660,390,320]){
   await p.setViewportSize({width:w,height:900});
   await equalHeights('three open; '+w+' px, including other rows');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
   const fitting=await cards.locator('details[open] .customer-review-expanded').evaluateAll(nodes=>nodes.every(n=>{const a=n.getBoundingClientRect(),b=n.closest('article').getBoundingClientRect();return a.bottom<=b.bottom+0.1&&n.lastElementChild.getBoundingClientRect().bottom<=a.bottom+0.1}));
   assert(fitting,'expanded text clipped at '+w+' px');
  }
  await p.setViewportSize({width:1920,height:900});
  await page.getByRole('button',{name:'Показать меньше',exact:true}).click();
  for(const i of [0,2])await cards.nth(i).locator('summary').press('Enter');
  await summary.press('Enter');assert.equal(await second.locator('details').getAttribute('open'),null)
  assert.equal((await second.boundingBox()).height,before);
  await page.getByRole('button',{name:'Показать ещё',exact:true}).click();assert.equal(await visible(),9)
  await page.getByRole('button',{name:'Показать меньше',exact:true}).click();assert.equal(await visible(),6)
  await p.setViewportSize({width:320,height:850})
  await cards.first().locator('summary').tap()
  assert(await cards.first().locator('details').evaluate(e=>e.open))
  if(process.env.REVIEW_SCREENS)await p.screenshot({path:resolve(process.env.REVIEW_SCREENS,'reviews-open-320.png'),fullPage:true,timeout:25000})
  await cards.first().locator('summary').tap()
  assert.equal(await cards.first().locator('details').getAttribute('open'),null)
  await p.goto(url)
  await p.getByRole('button',{name:'Открыть меню',exact:true}).tap()
  await p.locator('.menu-mobile-secondary').getByRole('link',{name:'Отзывы',exact:true}).tap()
  await h.waitFor();assert.equal(await visible(),3)
  assert.deepEqual(errors,[])
  console.log('PASS: review page, 10 widths, desktop/mobile navigation, inline expansion and collapse, pagination, no fake video or HTTP.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
