const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const expectNear=(actual,expected,message,tolerance=1)=>assert(Math.abs(actual-expected)<=tolerance,message+': '+actual+' ≠ '+expected)
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
  const page=await browser.newPage({viewport:{width:320,height:850},offline:true,hasTouch:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(Math.max(14000, Number(process.env.QA_TIMEOUT_MS)||30000))
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('requestfailed',r=>errors.push(r.url()))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  const dimensions=async()=>{
   await page.evaluate(()=>document.fonts.ready)
   return page.evaluate(()=>{
    const rect=selector=>{const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect();return {x,y,width,height}}
    const dir=document.querySelector('.brand-directory')
    return {
     sw:document.documentElement.scrollWidth,
     header:rect('.source-header'),hero:rect('.fig-hero-deck'),nav:rect('.quick-brands'),form:rect('.quick-form'),
     card:rect('.showcase-card'),collection:rect('.front-collection'),offer:rect('.fig-special-card'),map:rect('.lower-map-viewport'),
     company:rect('.company-poster'),review:rect('.review-poster'),
     columns:getComputedStyle(dir).gridTemplateColumns.trim().split(/ +/).length,
     brands:dir.querySelectorAll('a').length,brandImages:dir.querySelectorAll('img').length,
     controls:[...document.querySelectorAll('.quick-form select,.quick-form button')].map(e=>e.getBoundingClientRect().y),
    }
   })
  }
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.locator('.abc-home').waitFor()
  for(const w of [320,360,375,390,430,600,601,660,661,720,768,900,1050,1051,1440,1920]){
   await page.setViewportSize({width:w,height:850})
   await page.waitForFunction(expect=>document.querySelectorAll('.brand-directory img').length===expect,w<=660?0:37)
   const d=await dimensions()
   assert.equal(d.sw,w,'Horizontal page overflow at '+w)
   assert.equal(d.brands,37);assert.equal(d.columns,w<=660?3:5)
   assert(d.nav.y<d.form.y || d.nav.x<d.form.x,'Brand directory must precede the filter visually at '+w)
   if(w<=660)assert(d.controls[0]<d.controls[1]&&d.controls[1]<d.controls[2])
   if(w===320){
    for(const [value,expected,name] of [[d.header.height,68,'header'],[d.hero.x,15,'hero margin'],[d.hero.y,79,'hero position'],[d.hero.width,290,'hero width'],[d.hero.height,360,'hero height'],[d.nav.y,499,'brand directory start'],[d.nav.height,403,'brand directory height'],[d.form.y,927,'filter start'],[d.card.width,290,'stock card'],[d.collection.width,290,'collection card'],[d.collection.height,200,'collection height'],[d.offer.width,290,'offers card'],[d.offer.height,130,'offer height'],[d.company.height,185,'company image'],[d.review.height,185,'guide art'],[d.map.height,386,'map']])expectNear(value,expected,name)
   }
   if(w===768){
    for(const [value,expected,name] of [[d.header.height,61,'header'],[d.hero.y,61,'hero top'],[d.hero.width,708,'hero width'],[d.hero.height,360,'hero height'],[d.nav.y,449,'brands top'],[d.form.x,30,'filter margin'],[d.form.width,708,'filter width'],[d.card.width,347,'stock card'],[d.collection.width,347,'collection card'],[d.offer.width,347,'offers card'],[d.company.height,452,'company picture'],[d.map.height,360,'map']])expectNear(value,expected,name)
    expectNear(d.controls[0],d.controls[1],'two filter fields aligned')
    expectNear(d.controls[0],d.controls[2],'filter CTA aligned')
   }
   if(w===1920){expectNear(d.header.height,197,'desktop header');expectNear(d.hero.width,1870,'desktop hero');expectNear(d.form.y,d.nav.y,'desktop columns')}
   console.log(w,'px:',d.columns,'brand columns; document has no overflow')
  }
  await page.setViewportSize({width:320,height:850})
  const burger=page.getByRole('button',{name:'Открыть меню'})
  await burger.tap();await page.getByRole('navigation',{name:'Основное меню'}).waitFor()
  await page.keyboard.press('Escape');await burger.waitFor()
  await page.getByRole('navigation',{name:'Марки автомобилей'}).getByRole('link',{name:'Škoda',exact:true}).tap()
  await page.waitForURL(/catalog/)
  assert.equal(await page.getByRole('combobox',{name:'Марка',exact:true}).inputValue(),'Škoda')
  assert.equal(await page.locator('.car-card').count(),2)
  await page.locator('.source-logo').tap()
  await page.locator('#quick select').first().selectOption('Кроссовер')
  await page.locator('#quick button[type=submit]').tap()
  await page.waitForURL(/catalog/)
  assert.equal(await page.getByRole('combobox',{name:'Кузов',exact:true}).inputValue(),'Кроссовер')
  await page.locator('.source-logo').tap()
  await page.getByRole('link',{name:'К расчёту: Škoda Octavia',exact:true}).tap()
  await page.waitForURL(/car=skoda-octavia/)
  await page.waitForFunction(() => [...document.querySelectorAll('#autocredit select')].at(-1)?.value === 'skoda-octavia')
  assert.equal(await page.locator('#autocredit select').last().inputValue(),'skoda-octavia')
  assert.deepEqual(errors,[])
  console.log('PASS: phone and tablet geometry, menu, brand/filter routes, credit CTA, offline.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
