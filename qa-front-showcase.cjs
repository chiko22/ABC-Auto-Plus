const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
 const page=await browser.newPage({viewport:{width:1920,height:960},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await page.goto(url)
 const stock=page.locator('.front-stock'), collection=page.locator('.front-collections'), card=stock.locator('article'), rail=collection.locator('#collections-rail')
 assert.equal(await card.count(),6)
 const expected=['Семейныеавтомобили','Автомобилидля путешествий','Городскиеавтомобили']
 assert.deepEqual(await rail.locator('h3').allTextContents(),expected)
 for(const w of [320,360,390,428,600,768,850,1024,1100,1101,1280,1440,1920,2560]){
  await page.setViewportSize({width:w,height:960})
  const sizes=await stock.evaluate(async s=>{
    await document.fonts.ready
    await Promise.all([...document.querySelectorAll('.showcase-card img,.front-collection img')].map(async im=>{im.loading='eager';await im.decode()}))
    const rect=q=>{const e=document.querySelector(q);return [e.offsetWidth,e.offsetHeight]}
    const actions=[...s.querySelectorAll('.showcase-actions')].every(d=>[...d.children].every(e=>e.scrollWidth<=e.clientWidth+2))
    return {page:document.documentElement.scrollWidth,card:rect('.showcase-card'),pick:rect('.front-collection'),actions}
  })
  assert.equal(sizes.page,w);assert(sizes.actions,w+' clipped actions')
  if(w===1920){assert.deepEqual(sizes.card,[447,449]);assert.deepEqual(sizes.pick,[447,317])}
  if(w===768){assert.deepEqual(sizes.card,[347,416]);assert.deepEqual(sizes.pick,[347,200])}
  if(w===320){assert.deepEqual(sizes.card,[290,416]);assert.deepEqual(sizes.pick,[290,200])}
  if([320,768,1920].includes(w)){
   if(process.env.QA_SCREEN_DIR)await stock.screenshot({path:require('node:path').join(process.env.QA_SCREEN_DIR,'abc-actual-stock-'+w+'.png')})
   if(process.env.QA_SCREEN_DIR)await collection.screenshot({path:require('node:path').join(process.env.QA_SCREEN_DIR,'abc-actual-picks-'+w+'.png')})
  }
  console.log(w,sizes.card.join('×'),sizes.pick.join('×'))
 }
 await page.setViewportSize({width:1440,height:900})
 await card.first().getByRole('link',{name:'Все модели Škoda',exact:true}).click()
 await page.waitForURL(/brand=/)
 await page.waitForFunction(()=>document.querySelector('.catalog-results-bar select')?.value==='Škoda')
 assert.equal(await page.getByLabel('Марка',{exact:true}).inputValue(),'Škoda')
 await page.goto(url+'#/')
 await card.first().getByRole('link',{name:'К расчёту: Škoda Octavia',exact:true}).click()
 await page.waitForURL(/section=autocredit/)
 await stock.getByRole('button',{name:'Сравнить: Škoda Octavia',exact:true}).click()
 await page.getByRole('button',{name:'Сравнение: 1',exact:true}).click()
 assert.equal(await page.getByRole('checkbox',{name:'Škoda Octavia',exact:true}).isChecked(),true)
 await page.keyboard.press('Escape')
 await stock.getByRole('button',{name:'В избранное: Škoda Octavia',exact:true}).click()
 await page.getByRole('link',{name:'Избранное: 1',exact:true}).waitFor()
 await stock.getByRole('button',{name:/Показать еще/}).click();assert.equal(await card.count(),12)
 await collection.getByRole('button',{name:'Следующая подборка'}).click()
 assert.equal(await rail.locator('h3').first().textContent(),expected[1])
 await collection.getByRole('button',{name:'Предыдущая подборка'}).click()
 assert.equal(await rail.locator('h3').first().textContent(),expected[0])
 await collection.getByRole('link',{name:'Все подборки'}).click()
 await page.getByRole('heading',{name:'Наши подборки',level:1}).waitFor()
 await page.getByRole('link',{name:'Посмотреть: Автомобили для путешествий'}).click()
 await page.getByRole('heading',{name:'Автомобили для путешествий',level:1,exact:true}).waitFor()
 assert.equal(new URL(page.url()).hash,'#/collections/travel')
 const collectionFilter=page.getByRole('form',{name:'Фильтры подборки'})
 const body=collectionFilter.getByLabel('Тип кузова')
 assert((await body.locator('option').allTextContents()).includes('Внедорожник'))
 await body.selectOption('Внедорожник');await collectionFilter.getByRole('button',{name:/Показать:/}).click()
 await page.waitForURL(/body=/);await page.locator('.collection-detail .catalog-fig-card').first().waitFor()
 assert.equal(await body.inputValue(),'Внедорожник')
 assert(await page.locator('.collection-detail .catalog-fig-card').count()>0)
 const phone=await browser.newPage({viewport:{width:320,height:800},isMobile:true,hasTouch:true})
 await phone.goto(url)
 const railOnPhone=phone.locator('.front-stock-grid')
 assert((await railOnPhone.evaluate(el=>el.scrollWidth))>320)
 await railOnPhone.evaluate(el=>el.scrollTo({left:300,behavior:'instant'}))
 await phone.waitForFunction(()=>document.querySelector('.front-stock-grid').scrollLeft>=290)
 await railOnPhone.locator('article').nth(1).getByRole('link',{name:'Подробнее: Kia Rio'}).tap()
 await phone.getByRole('heading',{name:'Kia Rio',level:1}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: Figma dimensions; real actions, shared comparison, favorites, pagination, collections and swipeable mobile rails.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
