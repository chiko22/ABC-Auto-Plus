const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const num=s=>Number(s.replace(/\D/g,''))
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
 const page=await browser.newPage({viewport:{width:1920,height:900},reducedMotion:'reduce'})
 const errors=[],web=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()))
 page.on('request',r=>{if(/^https?:/.test(r.url()))web.push(r.url())})
 await page.goto(url+"#/")
 const banner=page.locator('.match-banner'),offers=page.locator('#offers'),credit=page.locator('#autocredit')
 const dimensions=async w=>{
  await page.setViewportSize({width:w,height:900})
  return page.evaluate(async ()=>{
   await document.fonts.ready
   await Promise.all([...document.querySelectorAll('.match-glove,.fig-special img,.fig-credit img')].map(async im=>{im.loading='eager';await im.decode()}))
   const q=(s)=>[document.querySelector(s).offsetWidth,document.querySelector(s).offsetHeight]
   const selectors=['.match-action input','.match-action button','.fig-special-copy h3','.fig-credit-selection select','.fig-credit-down input','.fig-credit-submit button']
   const ok=[...document.querySelectorAll(selectors.join(','))].every(x=>x.scrollWidth<=x.clientWidth+1)
   return {full:document.documentElement.scrollWidth,banner:q('.match-banner'),tile:q('.fig-special-card'),credit:q('.fig-credit'),ok}
  })
 }
 for(const w of [320,360,390,428,600,601,768,850,1024,1100,1101,1280,1440,1920,2560]){
  const d=await dimensions(w);assert.equal(d.full,w);assert(d.ok,w+' clipped controls')
  console.log(w,d.banner.join('×'),d.tile.join('×'),d.credit.join('×'))
  if(w===1920){assert.deepEqual(d.banner,[1400,328]);assert.deepEqual(d.tile,[447,196]);assert.deepEqual(d.credit,[1870,785])}
  if(w===768){assert.deepEqual(d.banner,[708,380]);assert.deepEqual(d.tile,[347,130]);assert.equal(d.credit[0],708);assert(d.credit[1]>=705&&d.credit[1]<=755)}
  if(w===320){assert.equal(d.banner[0],290);assert(d.banner[1]>=585&&d.banner[1]<=625);assert.deepEqual(d.tile,[290,130]);assert.equal(d.credit[0],290);assert(d.credit[1]>=1268&&d.credit[1]<=1320)}
  if([320,768,1920].includes(w))for(const [v,l] of [['banner',banner],['offers',offers],['credit',credit]])if(process.env.QA_SCREEN_DIR)await l.screenshot({path:require('node:path').join(process.env.QA_SCREEN_DIR,'abc-fin-actual-'+v+'-'+w+'.png')})
 }
 await page.setViewportSize({width:1440,height:960})
 await banner.getByRole('link',{name:'Подобрать автомобиль'}).click();await page.waitForURL(/section=quick/)
 assert.equal(await credit.locator('input[type=tel]').count(),0)
 await offers.getByRole('button',{name:'Следующий вариант подбора'}).click()
 assert.equal(await offers.locator('h3').first().innerText(),'Семейный автомобиль')
 await offers.getByRole('button',{name:'Предыдущий вариант подбора'}).click()
 assert.equal(await offers.locator('h3').first().innerText(),'Первый автомобиль')
 await offers.getByRole('link',{name:'Узнать больше: Первый автомобиль'}).click()
 await page.getByRole('heading',{name:'Каталог автомобилей',level:1}).waitFor()
 assert((await page.locator('.car-card').count())>0)
 await page.goto(url+'#/?section=offers')
 await offers.getByRole('link',{name:'Узнать больше: Семейный автомобиль'}).click()
 await page.getByRole('heading',{name:'Каталог автомобилей',level:1}).waitFor()
 await page.waitForFunction(()=>document.querySelector('.catalog-fig-choices select[aria-label=Кузов]')?.value==='Кроссовер')
 assert.equal(await page.getByLabel('Кузов',{exact:true}).inputValue(),'Кроссовер')
 await page.goto(url+'#/?section=offers')
 await offers.getByRole('link',{name:'Узнать больше: Расчёт автокредита'}).click()
 await page.waitForURL(/section=autocredit/)
 await page.waitForFunction(()=>document.activeElement?.id==='autocredit'); assert.equal(await credit.evaluate(el=>document.activeElement===el),true)
 const run=credit.getByRole('button',{name:'Посмотреть расчёт'})
 const brand=credit.getByLabel('Марка автомобиля для автокредита')
 const mod=credit.getByLabel('Модель автомобиля для автокредита')
 const trim=credit.getByLabel('Комплектация для автокредита')
 assert(await credit.locator('#credit-amount').isDisabled());assert(await credit.locator('#credit-term').isDisabled())
 await run.click();assert(await brand.evaluate(e=>e===document.activeElement))
 await brand.selectOption('Škoda');await mod.selectOption('Octavia');await trim.selectOption('skoda-octavia')
 assert.equal(await credit.locator('img').getAttribute('alt'),'Škoda Octavia')
 const amount=credit.locator('#credit-amount'),term=credit.locator('#credit-term')
 const down=credit.getByRole('textbox',{name:/Первоначальный.*взнос/})
 assert.equal(await amount.inputValue(),'1615000')
 await down.fill('400000');await down.press('Enter');assert.equal(await amount.inputValue(),'1215000')
 await term.press('ArrowRight');assert.equal(await term.inputValue(),'12')
 await amount.press('Home');assert.equal(num(await down.inputValue()),1615000)
 await amount.press('End');assert.equal(num(await down.inputValue()),0)
 await run.click();const preview=page.getByRole('dialog',{name:'Параметры расчёта'})
 await preview.waitFor();assert((await preview.innerText()).includes('Škoda Octavia'));assert((await preview.innerText()).includes('12 мес.'));await page.keyboard.press('Escape')
 // A price higher than the maximum demo credit requires a minimum first payment.
 await brand.selectOption('GAC');await mod.selectOption('GS8');await trim.selectOption('gac-gs8')
 assert.equal(await amount.inputValue(),'3000000');assert.equal(num(await down.inputValue()),450000)
 await down.fill('1');await down.press('Enter');assert.equal(num(await down.inputValue()),450000)
 await brand.selectOption('Kia');assert.equal(await mod.inputValue(),'');assert.equal(await trim.inputValue(),'');assert.equal(await amount.inputValue(),'0')
 assert.deepEqual(errors,[]);assert.deepEqual(web,[])
 console.log('PASS: offline assets, 15 viewport widths, two offer filters, exact credit deep link, keyboard and payment bounds, no network or contact submission.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
