const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 try{
  const p=await b.newPage({viewport:{width:1920,height:900},offline:true,reducedMotion:'reduce'})
  const cats=p.locator('.source-categories'),menu=p.locator('#source-dropdown')
  const arrows=['Каталог авто','Кредит и рассрочка','Спецпредложения']
  const button=name=>cats.getByRole('button',{name,exact:true})
  const used=cats.locator('[data-used-catalog]')
  const red=async(expected)=>{
   await p.mouse.move(0,0)
   const labels=await cats.locator(':scope > *').evaluateAll(els=>els.filter(el=>getComputedStyle(el).color==='rgb(202, 1, 0)').map(el=>el.textContent.trim()))
   assert.deepEqual(labels,expected?[expected]:[])
  }
  for(const [route,active] of [['#/used?brand=Toyota','Авто с пробегом'],['#/catalog?brand=Toyota','Каталог авто'],['#/taxi','Такси в кредит'],['#/credit/family','Кредит и рассрочка'],['#/offers/recycling','Спецпредложения'],['#/about','']]){
   await p.goto(url+route);await p.reload();await cats.waitFor()
   await red(active)
   for(const name of arrows){
    await button(name).click()
    assert.equal(await button(name).getAttribute('aria-expanded'),'true')
    assert.equal(await cats.locator('[aria-expanded=true]').count(),1)
    await red(name)
    assert.equal(await used.getAttribute('data-used-open'),'false')
    assert.equal(await used.locator('svg').evaluate(e=>getComputedStyle(e).transform),'none')
    assert(await menu.isVisible())
   }
   await p.keyboard.press('Escape');await menu.waitFor({state:'hidden'})
   await red(active)
   assert.equal(await used.getAttribute('data-used-open'),String(route.startsWith('#/used')))
   console.log(route+': switched all three menus, restored current section')
  }
  await p.goto(url+'#/selection/new');await p.reload();await cats.waitFor()
  await used.click();await p.waitForURL(/#\/used$/)
  await p.evaluate(()=>location.hash='#/used?brand=Toyota')
  await p.waitForURL(/#\/used\?brand=Toyota$/)
  await p.waitForFunction(()=>document.querySelector('.source-categories [data-used-catalog]').dataset.usedOpen==='true')
  await button('Кредит и рассрочка').click()
  await used.click();await menu.waitFor({state:'hidden'})
  assert.equal(new URL(p.url()).hash,'#/used?brand=Toyota')
  await red('Авто с пробегом')
  await used.click();await p.waitForURL(/#\/selection\/new$/)
  await red('')
  console.log('PASS: one red category, one expanded arrow, used filter and original route preserved')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
