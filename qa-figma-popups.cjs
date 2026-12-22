const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try{
 const p=await browser.newPage({viewport:{width:1920,height:1000},offline:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(Math.max(45000, Number(process.env.QA_TIMEOUT_MS)||30000))
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url()))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const dlg=p.locator('.fig-popup[open]')
 const credit=p.getByRole('button',{name:'Кредит и рассрочка',exact:true})
 const offers=p.getByRole('button',{name:'Спецпредложения',exact:true})
 const nav=p.locator('#source-dropdown')
 const burger=p.getByRole('button',{name:'Открыть меню',exact:true})
 const callback=()=>p.locator('.source-header').getByRole('button',{name:'Обратный звонок',exact:true}).first()
 const open=async(trigger,kind)=>{
  console.log(p.viewportSize().width, kind);await trigger.click()
  await dlg.waitFor()
  assert.equal(await dlg.getAttribute('data-kind'),kind)
  const contactName=dlg.getByRole('textbox',{name:'Ваше имя',exact:true}),contactPhone=dlg.getByRole('textbox',{name:'Ваш телефон',exact:true});
  await contactName.fill('Т3ес!т');assert.equal(await contactName.inputValue(),'Тест');
  await contactPhone.fill('+7 (000) 123-4567 z');assert.equal(await contactPhone.inputValue(),'70001234567');
  await contactName.fill('');await contactPhone.fill('');
  await dlg.evaluate(async x=>{await document.fonts.ready;await Promise.all([...x.querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode()}))})
  const vp=p.viewportSize(), b=await dlg.boundingBox()
  assert(b.x>=0&&b.x+b.width<=vp.width+1&&b.height<=vp.height)
  const boxes=await dlg.evaluate(e=>[e.clientWidth,e.scrollWidth])
  assert.equal(boxes[0],boxes[1])
  if(process.env.POPUP_SCREEN_DIR){
   fs.mkdirSync(process.env.POPUP_SCREEN_DIR,{recursive:true})
   await p.screenshot({path:resolve(process.env.POPUP_SCREEN_DIR,kind+'-'+vp.width+'.png')})
  }
 }
 const esc=async trigger=>{
  await p.keyboard.press('Escape')
  await dlg.waitFor({state:'hidden'})
  if(trigger)await trigger.evaluate(x=>{if(document.activeElement!==x)throw Error('Focus not restored')})
 }
 const name=dlg.getByRole('textbox',{name:'Ваше имя',exact:true})
 const phone=dlg.getByRole('textbox',{name:'Ваш телефон',exact:true})
 const check=dlg.getByRole('button',{name:/^Проверить/})
 const review=async()=>{
  await name.fill('Тест')
  await phone.fill('123')
  await check.click()
  await dlg.getByRole('alert').waitFor()
  await phone.fill('+1 202 555 0100');assert.equal(await phone.inputValue(),'12025550100')
  const state=await p.evaluate(()=>JSON.stringify({...localStorage}))
  await check.click()
  await p.getByRole('heading',{name:'Спасибо за обращение!'}).waitFor()
  assert.match(await dlg.innerText(),/Данные не отправлены/)
  assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),state)
 }
 await p.goto(url)
 for(const w of [1920,768,390,320]){
  await p.setViewportSize({width:w,height:w===320?602:900})
  await open(callback(),'callback')
  if(w===1920||w===320){
   const b=await dlg.boundingBox()
   assert.equal(Math.round(b.width),w===1920?924:290)
   const field=await name.boundingBox()
   assert.equal(Math.round(field.width),w===1920?356:250)
   await review()
   if(process.env.POPUP_SCREEN_DIR){
    await p.screenshot({path:resolve(process.env.POPUP_SCREEN_DIR,'thanks-'+w+'.png')})
   }
   await dlg.getByRole('button',{name:'ОК',exact:true}).click();await dlg.waitFor({state:'hidden'})
   await open(callback(),'callback');assert.equal(await name.inputValue(),'')
  }
  await esc(callback())
 }
 for(const w of [1920,320]){
  await p.setViewportSize({width:w,height:w===320?650:1000})
  const reserve=p.getByRole('button',{name:'Забронировать авто: Škoda Octavia',exact:true})
  await open(reserve,'reserve')
  assert.match(await dlg.innerText(),/Octavia/)
  await esc(reserve)
  const offer=p.getByRole('button',{name:'Получить предложение: Škoda Octavia',exact:true})
  await open(offer,'offer')
  assert.match(await dlg.innerText(),/Octavia/)
  await open(dlg.getByRole('button',{name:'Условия скидки'}),'discount')
  assert.match(await dlg.innerText(),/не опубликованы/)
  await esc(offer)
  await open(p.getByRole('button',{name:'Экспресс-кредит',exact:true}),'express');await esc()
  const scheme=p.getByRole('button',{name:'Посмотреть схему',exact:true})
  await open(scheme,'directions')
  assert.match(await dlg.innerText(),/не прокладывает маршрут/)
  await dlg.getByRole('textbox',{name:'Текст сообщения'}).fill('Проверка')
  await review();await esc(scheme)
  await p.evaluate(()=>window.scrollTo(0,0))
  if(w===320)await burger.click()
  await credit.click()
  const calculator=nav.getByRole('button',{name:'Расчёт автокредита · К расчёту',exact:true})
  await open(calculator,'credit');await esc(calculator)
  // These two entries now open independent screens rather than the old popups.
  const installment=nav.getByRole('link',{name:'Рассрочка · Узнать больше',exact:true})
  assert.equal(await installment.getAttribute('href'),'#/credit/installment')
  assert.equal(await nav.getByRole('link',{name:'Трейд-ин · Подробнее',exact:true}).getAttribute('href'),'#/credit/trade-in')
  await installment.click();await p.waitForURL(/#\/credit\/installment$/)
  await p.getByRole('heading',{name:'Рассрочка',level:1,exact:true}).waitFor()
  await p.goto(url+'#/',{waitUntil:'domcontentloaded'})
  if(w===320)await burger.click()
  await offers.click()
  const trade=nav.getByRole('button',{name:'Трейд-ин · Подробнее',exact:true})
  await open(trade,'trade');await esc(trade)
  await p.keyboard.press('Escape')
  if(w===320)await p.keyboard.press('Escape')
 }
 await open(callback(),'callback');await p.mouse.click(0,0);await dlg.waitFor({state:'hidden'})
 await open(callback(),'callback')
 await p.evaluate(()=>location.hash='#/catalog')
 await dlg.waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('PASS: desktop/mobile popup states and credit menu route links, sizing at 320/390/768/1920, keyboard and backdrop, route and local-only forms.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
