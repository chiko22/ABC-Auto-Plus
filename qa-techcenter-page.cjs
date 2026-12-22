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
  await p.locator('.source-header').getByRole('link',{name:'Техцентр',exact:true}).click()
  const page=p.locator('.techcenter-page'),h=page.getByRole('heading',{level:1,name:'Техцентр',exact:true}),services=page.locator('.techcenter-service')
  await h.waitFor();assert.equal(new URL(p.url()).hash,'#/techcenter')
  assert.equal(await p.title(),'Техцентр · ABC Auto+')
  assert.deepEqual(await services.locator('h2').allTextContents(),['Кузовной ремонт','Слесарный ремонт','Шиномонтаж','Диагностика','Замена масла','Техническое обслуживание','Сход-развал','Подбор запчастей','Продление страховых полисов'])
  for(const [w,c] of [[1920,3],[768,2],[320,1],[390,1],[600,1],[660,1],[661,2],[1024,2],[1440,3],[2560,3]]){
   await p.setViewportSize({width:w,height:900})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   assert.equal(await page.locator('.techcenter-grid').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),c)
   const head=await h.boundingBox()
   if(w===1920){assert.equal(head.width,1400);assert.equal(head.x,260)}
   if(w===320){assert.equal(head.width,290);assert.equal(head.y,102)}
   assert.equal(await page.locator('form,input').count(),0)
   if(process.env.TECH_SCREENS&&[320,1920].includes(w))await p.screenshot({path:resolve(process.env.TECH_SCREENS,'tech-'+w+'.png'),fullPage:true,timeout:25000})
   console.log(w+'px '+c+' columns')
  }
  assert.match(await page.innerText(),/адрес и запись на обслуживание не опубликованы/i)
  await page.getByRole('link',{name:'ОСАГО и КАСКО',exact:true}).click()
  await p.waitForURL(/#\/insurance$/)
  await p.goBack();await h.waitFor()
  await p.setViewportSize({width:320,height:850})
  await p.getByRole('button',{name:'Открыть меню',exact:true}).tap()
  await p.locator('.menu-mobile-secondary').getByRole('link',{name:'Техцентр',exact:true}).tap()
  await h.waitFor();assert.equal(new URL(p.url()).hash,'#/techcenter')
  await page.getByRole('link',{name:'ОСАГО и КАСКО',exact:true}).tap();await p.waitForURL(/#\/insurance$/)
  assert.deepEqual(errors,[])
  console.log('PASS: nine services, desktop and mobile menus, 10 widths, insurance link, no external requests.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
