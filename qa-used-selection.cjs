const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.env.QA_DIST||'dist','index.html')).href
const q=(p,k)=>new URLSearchParams(new URL(p.url()).hash.split('?')[1]).get(k)
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
  const p=await b.newPage({viewport:{width:1920,height:960},offline:true,reducedMotion:'reduce',hasTouch:true})
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  await p.goto(url+'#/selection/new?brand=Toyota&model=toyota-camry&year=2022&engine='+encodeURIComponent('Бензин'))
  await p.getByRole('link',{name:'С пробегом',exact:true}).click()
  const page=p.locator('.abc-used-selection'),filter=page.getByRole('form',{name:'Фильтры подбора'})
  const cards=page.locator('.selection-card')
  await page.getByRole('heading',{name:'Подбор авто - С пробегом',exact:true,level:1}).waitFor()
  assert.equal(q(p,'brand'),'Toyota');assert.equal(q(p,'model'),'toyota-camry');assert.equal(q(p,'year'),'2022');assert.equal(q(p,'engine'),null)
  assert.equal(await cards.count(),1)
  assert.match(await cards.first().innerText(),/Пробег не подтверждён/)
  assert.equal(await page.getByRole('link',{name:'С пробегом',exact:true}).getAttribute('aria-current'),'page')
  await filter.getByRole('combobox',{name:'Пробег',exact:true}).selectOption('100000')
  await filter.getByRole('button',{name:'Показать авто',exact:true}).click()
  await page.getByText(/нет подтверждённых показаний одометра/).waitFor()
  assert.equal(await cards.count(),0)
  await filter.getByRole('combobox',{name:'Пробег',exact:true}).selectOption('unknown')
  await filter.getByRole('button',{name:'Показать авто',exact:true}).click()
  await cards.first().waitFor()
  await cards.first().getByRole('button',{name:'В избранном: Toyota Camry'}).click()
  await cards.first().getByRole('button',{name:'В сравнении: Toyota Camry'}).click()
  const back=new URL(p.url()).hash
  await cards.first().getByRole('link',{name:'Подробнее: Toyota Camry'}).click()
  await p.waitForURL(/#\/used\/toyota-camry\?/)
  await p.getByRole('link',{name:'Подбор авто с пробегом',exact:true}).click()
  await p.waitForURL(u=>u.hash===back)
  assert.equal(await cards.first().getByRole('button',{name:'В сравнении: Toyota Camry'}).getAttribute('aria-pressed'),'true')
  await page.getByRole('link',{name:'Новые',exact:true}).click();await p.waitForURL(/#\/selection\/new\?/)
  assert.equal(q(p,'mileage'),null)
  await p.locator('.abc-new-selection:not(.abc-used-selection) .selection-card').first().waitFor();assert.equal(await p.locator('.selection-card').first().getByRole('button',{name:'В избранном: Toyota Camry'}).getAttribute('aria-pressed'),'false')
  await p.goto(url+'#/favorites?tab=used')
  await p.getByRole('heading',{name:/Toyota Camry/}).first().waitFor()
  await p.goto(url+'#/selection/used')
  await p.reload()
  for(const w of [1920,320,390,600,660,661,768,850,1024,1440,2560]){
   await p.setViewportSize({width:w,height:960})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   await p.locator('.selection-fields select').first().waitFor({state:'attached'})
   assert(await p.locator('.selection-fields select').evaluateAll(list=>list.length>0&&list.every(el=>{const s=getComputedStyle(el);return s.appearance==='none'&&s.paddingLeft==='15px'&&s.paddingRight==='35px'&&s.backgroundPositionX.includes('15px')&&s.backgroundPositionY==='50%'&&s.backgroundImage.includes('image/svg+xml')})),w+' px: select chevrons must use matching 15px insets');
   assert.equal(await filter.getByRole('combobox').count(),7)
   await p.waitForFunction(count=>document.querySelectorAll(".selection-card").length===count,w<=660?3:6)
   assert.equal(await cards.count(),w<=660?3:6)
   const rect=await filter.boundingBox(),banner=await page.locator('.selection-help').boundingBox()
   if(w===1920)assert.deepEqual([rect.width,rect.height,banner.height],[1400,203,290])
   if(w===320){
    assert.deepEqual([rect.width,rect.height,banner.height],[290,738,514]);
    const first=cards.first();
    assert.equal(await first.evaluate(el=>getComputedStyle(el).minHeight),'516px');
    assert((await first.boundingBox()).height>=516,'card can grow with its content');
   }
   assert(await cards.locator('img').evaluateAll(async a=>(await Promise.all(a.map(async i=>{i.loading='eager';await i.decode();return i.naturalWidth>0&&i.src.startsWith('file:')}))).every(Boolean)))
   if(process.env.SELECTION_SCREENS&&[320,1920].includes(w))await p.screenshot({path:require('node:path').resolve(process.env.SELECTION_SCREENS,'used-selection-'+w+'.png'),fullPage:true})
   console.log(w+'px '+rect.width+'×'+rect.height)
  }
  await p.setViewportSize({width:320,height:900})
  await page.getByRole('button',{name:'Показать ещё',exact:true}).click();assert.equal(await cards.count(),6)
  await page.getByRole('link',{name:'Кроссоверы',exact:true}).click()
  await p.waitForURL(u=>new URLSearchParams(u.hash.split('?')[1]).get('body')==='Кроссовер')
  await p.waitForFunction(()=>{const rows=[...document.querySelectorAll('.abc-used-selection .selection-card .selection-meta>span:first-child')];return rows.length>0&&rows.every(x=>x.textContent==='Кроссовер')});assert((await cards.locator('.selection-meta>span:first-child').allTextContents()).every(x=>x==='Кроссовер'))
  await cards.first().getByRole('link',{name:'К расчёту',exact:true}).click()
  await p.waitForURL(/#\/credit\?car=/)
  await p.goto(url+'#/used')
  await p.getByRole('heading',{name:'Авто с пробегом',level:1,exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('PASS used selection: responsive layout, two tabs, shared filters, odometer states, photos, favorites isolation, detail back, offline')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
