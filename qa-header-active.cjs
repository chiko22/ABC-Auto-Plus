const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const groups=[
 ['#/',''],['#/about','О компании'],['#/techcenter','Техцентр'],['#/reviews','Отзывы'],['#/contacts','Контакты'],
 ['#/selection/new','Подбор авто'],['#/selection/used','Подбор авто'],['#/catalog?brand=Toyota','Каталог авто'],
 ['#/car/toyota-camry','Каталог авто'],['#/trim/toyota-camry/std-2020','Каталог авто'],['#/car/toyota-camry/credit','Каталог авто'],
 ['#/used','Авто с пробегом'],['#/used/toyota-camry','Авто с пробегом'],
 ['#/credit','Кредит и рассрочка'],['#/credit/express','Кредит и рассрочка'],['#/credit/family','Кредит и рассрочка'],
 ['#/credit/first','Кредит и рассрочка'],['#/credit/trade-in','Кредит и рассрочка'],['#/credit/medical','Кредит и рассрочка'],
 ['#/credit/installment','Кредит и рассрочка'],['#/offers/recycling','Спецпредложения'],['#/taxi','Такси в кредит'],
 ['#/insurance','Страхование'],['#/favorites?tab=used','Избранное'],['#/compare?tab=taxi','Сравнение'],
 ['#/blog','Блог'],['#/article/karoq','Блог'],['#/?section=journal','Блог'],['#/?section=autocredit','Кредит и рассрочка'],
 ['#/?section=offers','Спецпредложения'],['#/?section=quick','Подбор авто']
]
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 try{
  const p=await browser.newPage({viewport:{width:1920,height:900},offline:true,reducedMotion:'reduce',hasTouch:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  const red='rgb(202, 1, 0)'
  const labels=async sel=>p.locator(sel).evaluateAll(els=>els.map(el=>({label:el.getAttribute('aria-label')?.split(':')[0]||el.textContent.trim(),color:getComputedStyle(el).color})))
  const mainLabel=label=>label.startsWith('Закрыть каталог')?'Авто с пробегом':label
  const check=async(sel,expected)=>{
   const items=await labels(sel)
   assert.deepEqual(items.map(i=>mainLabel(i.label)),expected?[expected]:[])
   for(const item of items)assert.equal(item.color,red,item.label)
  }
  const desktop='.source-small [aria-current=page],.source-categories [aria-current=page],.utility-grid [aria-current=page],.source-icons [aria-current=page]'
  const mobile='.menu-mobile-primary [aria-current=page],.menu-mobile-secondary [aria-current=page]'
  for(const width of [1920,768,320]){
   await p.setViewportSize({width,height:900})
   for(const [hash,expected] of groups){
    await p.goto(url+hash)
    await p.locator('.source-header').waitFor()
    await p.locator('main h1').waitFor({state:'attached'})
    await check(desktop,expected==='Страхование'?'':expected)
    if(width<=1050){
     await p.locator('.source-burger').click()
     await p.locator('#source-dropdown:not([hidden])').waitFor()
     await check(mobile,['Блог','Избранное'].includes(expected)?'':expected)
    }
   }
   console.log(width+' px: '+groups.length+' active-route states passed')
  }
  await p.setViewportSize({width:1920,height:900})
  await p.goto(url+'#/selection/new')
  await p.locator('.source-small a[href="#/about"]').click()
  await p.waitForURL(/#\/about$/)
  await p.waitForFunction(()=>document.querySelector('.source-small a[href="#/about"]').getAttribute('aria-current')==='page')
  await check(desktop,'О компании')
  await p.mouse.move(0,0)
  assert.notEqual(await p.locator('.source-small a[href="#/selection/new"]').evaluate(e=>getComputedStyle(e).color),red)
  await p.goBack();await p.waitForURL(/#\/selection\/new$/)
  await p.waitForFunction(()=>document.querySelector('.source-small a[href="#/selection/new"]').getAttribute('aria-current')==='page')
  await check(desktop,'Подбор авто')
  await p.goForward();await p.waitForURL(/#\/about$/)
  await p.reload();await p.locator('.source-header').waitFor()
  await check(desktop,'О компании')
  assert.deepEqual(errors,[])
  console.log('PASS: active route color, old highlight removed, click, history and reload')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
