const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
  const p=await b.newPage({viewport:{width:1920,height:1000},offline:true,reducedMotion:'reduce',hasTouch:true})
  p.setDefaultTimeout(Math.max(12000, Number(process.env.QA_TIMEOUT_MS)||30000))
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push(r.url())})
  const page=p.locator('.abc-not-found')
  for(const route of ['/404','/new-missing-url','/collections/missing','/car/missing','/trim/toyota-camry/missing','/article/missing','/used/missing','/taxi/missing']){
   await p.goto(url+'#'+route)
   await page.getByRole('heading',{name:/404.*Страница не найдена/,level:1}).waitFor()
   assert.equal(await p.title(),'404 · Страница не найдена · ABC Auto+')
   assert.equal(await p.locator('.source-header,footer').count(),0)
   assert.equal(await p.locator('main').count(),1)
  }
  for(const [w,h] of [[1920,1000],[2560,1440],[1440,900],[1024,768],[768,600],[661,600],[660,600],[390,844],[320,480],[320,330],[280,500]]){
   await p.setViewportSize({width:w,height:h})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   const box=await page.boundingBox(), numerals=await page.locator('.not-found-numerals').boundingBox(),cta=await page.getByRole('link',{name:'На главную',exact:true}).boundingBox()
   assert(box.height>=h);assert(numerals.width<=w);assert(cta.x>=0&&cta.x+cta.width<=w)
   assert(await page.locator('img').evaluateAll(async a=>(await Promise.all(a.map(async i=>{await i.decode();return i.naturalWidth>0&&i.currentSrc.startsWith('file:')}))).every(Boolean)))
   if(w===1920){assert(Math.abs(numerals.y-251)<2);assert(Math.abs(numerals.width-653)<1)}
   if(w===320&&h===480){assert.deepEqual([numerals.y,numerals.width,numerals.height,cta.width],[92,255,112,290]);assert(cta.y>=397&&cta.y<=403)}
   if(process.env.NOT_FOUND_SCREENS&&((w===320&&h===480)||w===1920))await p.screenshot({path:require('node:path').resolve(process.env.NOT_FOUND_SCREENS,'not-found-'+w+'.png'),fullPage:true})
   console.log(w+'×'+h+': '+Math.round(numerals.width)+'px, CTA y='+Math.round(cta.y))
  }
  await p.setViewportSize({width:320,height:480})
  const links=[['Каталог авто','#/catalog'],['Trade-in','#/credit/trade-in'],['Экспресс-кредит','#/credit/express'],['Контакты','#/contacts'],['На главную','#/']]
  const details=[/Каталог/,/Программа Trade-in/,/Экспресс-кредит/,/Контакты/,/Найдите свой/]
  for(const [[label,hash],heading] of links.map((x,i)=>[x,details[i]])){
   await p.goto(url+'#/broken')
   const l=page.getByRole('link',{name:label,exact:true})
   await l.focus();await l.press('Enter')
   await p.waitForURL(u=>u.hash===hash)
   await p.getByRole('heading',{level:1,name:heading}).first().waitFor()
   assert.equal(await page.count(),0);assert.equal(await p.locator('.source-header').count(),1)
  }
  assert.deepEqual(errors,[])
  console.log('PASS 404: invalid routes, 11 screen sizes, local assets, keyboard navigation and return to normal layout')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
