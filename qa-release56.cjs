const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}: {})
 try {
  const p=await b.newPage({viewport:{width:1920,height:1000},offline:true,reducedMotion:'no-preference',hasTouch:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  for(const [width,banner,stock,credit] of [[320,[290,585],[290,416],[290,1268]],[768,[708,380],[347,416],[708,705]],[1920,[1400,328],[447,449],[1870,785]]]){
   await p.setViewportSize({width,height:1000});await p.goto(url);await p.locator('.match-banner').waitFor();await p.evaluate(()=>document.fonts.ready)
   for(const [selector,expected] of [['.match-banner',banner],['.showcase-card',stock],['.fig-credit',credit]]){
    const rect=await p.locator(selector).first().boundingBox();assert.deepEqual([Math.round(rect.width),Math.round(rect.height)],expected,selector+' '+width)
   }
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  const footer=p.locator('.foot-brand-toggle'),directory=p.locator('#footer-modeldirectory')
  await footer.click();await p.waitForFunction(()=>document.querySelector('#footer-modeldirectory').open)
  assert.equal(await footer.getAttribute('aria-expanded'),'true')
  await footer.click();await p.waitForFunction(()=>!document.querySelector('#footer-modeldirectory').open)
  assert.equal(await footer.getAttribute('aria-expanded'),'false')
  await footer.press('Enter');await p.waitForFunction(()=>document.querySelector('#footer-modeldirectory').open)
  await directory.locator('summary').press('Enter');await p.waitForFunction(()=>!document.querySelector('#footer-modeldirectory').open)
  for(const width of [320,768]){
   await p.setViewportSize({width,height:850});await p.goto(url);await p.locator('.source-burger').click()
   const menu=p.locator('.menu-mobile-links');await menu.waitFor()
   const sizes=await menu.locator('.menu-mobile-primary :is(a,button),.menu-mobile-secondary :is(a,button)').evaluateAll(e=>e.map(x=>Math.round(x.getBoundingClientRect().height)))
   assert(sizes.length>0&&sizes.every(h=>h>=44),JSON.stringify(sizes))
   await p.keyboard.press('Escape');await p.locator('#source-dropdown').waitFor({state:'hidden'})
  }
  await p.goto(url);await p.evaluate(()=>{localStorage.setItem('abc-auto-favorites-used-v1',JSON.stringify(['ford-focus']));localStorage.setItem('abc-auto-favorites-taxi-v1',JSON.stringify(['taxi-volkswagen-polo']))})
  // Reload separate routes so stores see the seeded independent test state.
  await p.goto(url+'#/favorites?tab=used');await p.reload();const used=p.locator('.favorite-used-grid')
  await used.locator('article').first().waitFor();assert.equal(await used.locator('article').count(),1);assert.match(await used.innerText(),/Ford Focus/)
  await p.getByRole('button',{name:'Показать подборку',exact:true}).click();await used.locator('.favorites-group-title').waitFor()
  assert.equal(await used.locator('article').count(),4);assert.match(await used.locator('article').first().innerText(),/Ford Focus/)
  await p.getByRole('button',{name:'Только сохранённые',exact:true}).click();assert.equal(await used.locator('article').count(),1)
  await p.goto(url+'#/favorites?tab=taxi');const taxi=p.locator('.favorite-taxi-grid')
  await taxi.locator('article').first().waitFor();assert.equal(await taxi.locator('article').count(),1);assert.match(await taxi.innerText(),/Volkswagen Polo/)
  await p.getByRole('button',{name:'Показать подборку',exact:true}).click();await taxi.locator('.favorites-group-title').waitFor()
  assert.equal(await taxi.locator('article').count(),3);assert.deepEqual(await taxi.locator('.favorite-taxi-tag').allTextContents(),['Сохранено','Рекомендация','Рекомендация'])
  assert.equal(await taxi.locator('article').first().getByRole('heading').innerText(),'Volkswagen Polo')
  await p.getByRole('button',{name:'Только сохранённые',exact:true}).click();assert.equal(await taxi.locator('article').count(),1)
  await p.goto(url+'#/car/toyota-camry');await p.getByRole('heading',{name:'Архивные комплектации Toyota Camry',exact:true}).waitFor()
  assert.equal(await p.locator('.model-historic-trim').count(),2);assert.equal(await p.getByRole('heading',{name:'Программы покупки',exact:true}).count(),1)
  await p.locator('.model-historic-trim').first().click();await p.getByRole('heading',{level:1,name:'Toyota Camry 2.0 AT Стандарт 2020',exact:true}).waitFor()
  for(const name of ['Рулевое управление','Подвеска','Динамика']){
   const section=p.locator('.trim-spec-groups details').filter({has:p.locator('summary').filter({hasText:name})});await section.locator('summary').click();assert(await section.evaluate(e=>e.open));await section.locator('dl').waitFor({state:'visible'});assert(await section.locator('dl').isVisible());await section.locator('summary').click()
  }
  assert.deepEqual(errors,[]);console.log('PASS v0.1.56: Figma geometry, reversible footer, mobile targets, separate saved/recommended, archive trims, local offline behavior.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
