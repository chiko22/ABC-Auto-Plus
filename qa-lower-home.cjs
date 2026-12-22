const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
 const page=await b.newPage({viewport:{width:1920,height:930},reducedMotion:'reduce'})
 const errors=[],network=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()))
 page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await page.goto(url+"#/")
 for(const width of [320,360,390,428,600,601,768,850,1024,1100,1101,1280,1440,1920,2560]){
  await page.setViewportSize({width,height:930})
  await page.waitForFunction(desktop=>(document.querySelector('#contacts').getBoundingClientRect().top>document.querySelector('#dealer').getBoundingClientRect().top)===desktop,width>1100)
  const d=await page.evaluate(async()=>{
   await document.fonts.ready
   await Promise.all([...document.querySelectorAll('img[src*="low-"]')].filter(im=>im.getClientRects().length).map(async im=>{im.loading='eager';await im.decode()}))
   const size=s=>{const x=document.querySelector(s);return [x.offsetWidth,x.offsetHeight]}
   const y=s=>document.querySelector(s).getBoundingClientRect().top
   const footerLinks=[...document.querySelectorAll('#footer-brandlinks a')]
   return {w:document.documentElement.scrollWidth,partner:size('.partner-tile'),poster:size('.company-poster'),review:size('.review-card'),
    images:size('.lower-blog-image'),map:size('.lower-map-viewport'),footer:size('.lower-footer'),
    order:y('#contacts')>y('#dealer')?'dealer-first':'map-first',brands:footerLinks.length,
    overflow:[...document.querySelectorAll('.lower-footer-top a,.lower-footer-top button,.trust-mini,.lower-contact-card,.dealer-intro [role=tab]')].some(e=>e.scrollWidth>e.clientWidth+3)}
  })
  assert.equal(d.w,width);assert.equal(d.brands,37);assert(!d.overflow,'content overflow at '+width)
  assert.equal(d.order,width>1100?'dealer-first':'map-first')
  if(width===1920){assert.deepEqual(d.poster,[924,573]);assert.deepEqual(d.review,[447,585]);assert.deepEqual(d.map,[1870,570]);assert.equal(d.footer[0],1870)}
  if(width===768){assert.deepEqual(d.poster,[708,452]);assert.deepEqual(d.review,[347,478]);assert.deepEqual(d.map,[708,360])}
  if(width===320){assert.deepEqual(d.poster,[290,185]);assert.deepEqual(d.review,[290,458]);assert.deepEqual(d.map,[290,386]);assert.equal(d.footer[0],290)}
  if([320,768,1920].includes(width))for(const [section,selector] of [['partners','.lower-partners'],['trust','.lower-trust'],['reviews','#reviews'],['company','#about'],['blog','#journal'],['dealer','#dealer'],['map','#contacts'],['footer','.lower-footer']]){
   if(process.env.QA_SCREEN_DIR)await page.locator(selector).screenshot({path:require('node:path').join(process.env.QA_SCREEN_DIR,'abc-lower-actual-'+section+'-'+width+'.png')})
  }
  console.log(width,d.poster.join('×'),d.review.join('×'),d.map.join('×'))
 }
 await page.setViewportSize({width:1440,height:900})
 const top=page.locator('.source-header')
 await top.getByRole('link',{name:'Отзывы',exact:true}).click();await page.getByRole('heading',{name:'Отзывы',level:1,exact:true}).waitFor()
 await page.goto(url+'#/?section=reviews');await page.waitForFunction(()=>document.activeElement.id==='reviews')
 const review=page.locator('.review-card').first()
 await review.getByText('Подробнее',{exact:true}).click();assert.equal(await review.locator('details').getAttribute('open'),'')
 await review.getByText('Свернуть',{exact:true}).click();assert.equal(await review.locator('details').getAttribute('open'),null)
  assert.equal(await review.locator('.review-poster button').count(),0)
 await page.getByRole('button',{name:'Страхование авто: вперед'}).click();assert.equal(await page.locator('.partner-tile strong').first().innerText(),'КАСКО')
 await page.getByRole('button',{name:'О проекте'}).click();await page.getByRole('dialog',{name:'О проекте'}).waitFor();await page.keyboard.press('Escape')
 await page.getByRole('link',{name:'Все статьи',exact:true}).click();await page.getByRole('heading',{name:'Блог',level:1}).waitFor()
 assert.equal(await page.locator('.editorial-tile').count(),12)
 await page.getByRole('link',{name:/Škoda Karoq Scout/}).click();await page.getByRole('heading',{level:1,name:/Škoda Karoq Scout/}).waitFor()
 await page.getByRole('link',{name:'К статьям'}).click();await page.getByRole('heading',{name:'Блог',level:1}).waitFor()
 await page.goto(url+'#/?section=dealer');await page.getByRole('heading',{name:'Об автосалоне ABC'}).waitFor()
 const carTab=page.getByRole('tab',{name:'Автосалон',exact:true})
 await carTab.focus();await page.keyboard.press('ArrowRight')
 assert.equal(await page.getByRole('tab',{name:'Трейд-ин'}).getAttribute('aria-selected'),'true')
 await page.keyboard.press('End');await page.getByRole('heading',{name:'Покупка автомобиля'}).waitFor()
 const map=page.locator('#contacts')
 const mapTransform=()=>map.locator('.lower-map-sheet').evaluate(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return [m.a,m.e,m.f]})
 await map.getByRole('button',{name:'Приблизить карту'}).click();assert.deepEqual(await mapTransform(),[1.2,0,0])
 await map.getByRole('button',{name:'Вернуть исходный масштаб'}).click();assert.deepEqual(await mapTransform(),[1,0,0])
 await map.getByRole('button',{name:'Посмотреть схему'}).click();await page.getByRole('dialog',{name:'Посмотреть схему'}).waitFor();await page.keyboard.press('Escape')
 const footer=page.locator('.lower-footer')
 await footer.getByRole('button',{name:'Модели',exact:true}).click();await page.waitForFunction(()=>document.activeElement.matches('#footer-modeldirectory summary'));assert(await footer.locator('#footer-modeldirectory').evaluate(e=>e.open))
 await footer.getByRole('button',{name:'Карта сайта',exact:true}).click();const sitemap=page.getByRole('dialog',{name:'Карта сайта'});await sitemap.waitFor();await sitemap.getByRole('link',{name:'Контакты',exact:true}).click();await sitemap.waitFor({state:'hidden'})
 await footer.locator('#footer-brandlinks').getByRole('link',{name:'Kia',exact:true}).click()
 await page.getByRole('heading',{name:'Автомобили Kia',level:1}).waitFor();assert.equal(await page.getByLabel('Марка',{exact:true}).inputValue(),'Kia')
 assert.equal(await page.locator('.brand-lineup .catalog-fig-card').count(),1)
 assert.deepEqual(errors,[]);assert.deepEqual(network,[])
 console.log('PASS: Figma dimensions/order, original local assets, sections, controls, blog, map, footer catalog links.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
