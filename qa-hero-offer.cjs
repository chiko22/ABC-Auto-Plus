const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const file=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const cases=[
 ['#/taxi','.taxi-credit-hero'],['#/taxi/taxi-granta','.taxi-detail-hero'],
 ['#/catalog?brand=Toyota','.brand-hero'],['#/car/toyota-camry','.model-hero'],
 ['#/trim/toyota-camry/std-2020','.trim-hero'],['#/insurance','.insurance-hero'],
 ...['express','family','first','trade-in','medical','installment'].map(x=>['#/credit/'+x,'.express-hero']),
 ['#/offers/recycling','.express-hero'],
]
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 try{
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1920,height:1050}})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
  const form=p.getByRole('form',{name:'Проверка формы предложения'})
  const name=form.getByRole('textbox',{name:'Ваше имя (для проверки)'})
  const phone=form.getByRole('textbox',{name:'Ваш телефон (для проверки)'})
  const submit=form.getByRole('button',{name:'Проверить форму',exact:true})
  const status=form.getByRole('status')
  for(const [hash,hero] of cases){
   for(const [w,panelWidth,minHeight,overlap] of [[1920,1400,160,82],[768,708,168,36],[320,290,386,11]]){
    await p.setViewportSize({width:w,height:1050});await p.goto(file+hash)
    const panel=p.locator('.hero-offer');await panel.waitFor()
    assert.equal(await panel.count(),1,hash)
    const [box,back,first,second,cta]=await Promise.all([panel.boundingBox(),p.locator(hero).boundingBox(),name.boundingBox(),phone.boundingBox(),submit.boundingBox()])
    assert.equal(box.width,panelWidth,hash)
    assert(box.height>=minHeight,hash)
    assert.equal(Math.round(back.y+back.height-box.y),overlap,hash)
    for(const el of [first,second,cta]){assert.equal(el.height,65,hash);assert(el.x>=box.x&&el.x+el.width<=box.x+box.width+0.1,hash);}
    if(w===320){assert(first.y<second.y&&second.y<cta.y,hash);assert.equal(first.x,second.x,hash);assert.equal(second.x,cta.x,hash)}
    else{assert.equal(first.y,second.y,hash);assert.equal(second.y,cta.y,hash);assert(first.x<second.x&&second.x<cta.x,hash);}
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w,hash)
    assert.equal(await panel.locator('h2').evaluate(el=>getComputedStyle(el).color),'rgb(38, 38, 38)')
    assert.equal(await submit.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(202, 1, 0)')
    const centered=await panel.locator('.hero-offer-badge').evaluate(b=>{const r=b.getBoundingClientRect(),text=b.firstElementChild.getBoundingClientRect();return [Math.abs(r.x+r.width/2-text.x-text.width/2),Math.abs(r.y+r.height/2-text.y-text.height/2)]});
    assert(centered.every(v=>v<0.5),hash+' '+w+' badge center '+centered);
    await name.fill('А7л—и!я 2');assert.equal(await name.inputValue(),'Алия');
    await phone.fill('+996 (555) 123-456 x');assert.equal(await phone.inputValue(),'996555123456');
    if(process.env.HERO_OFFER_SCREENS&&hash==='#/taxi'){
     await panel.evaluate(n=>window.scrollTo(0,Math.max(0,n.offsetTop-260)));
     await p.screenshot({path:resolve(process.env.HERO_OFFER_SCREENS,'taxi-placement-'+w+'.png')});
    }
   }
   console.log(hash+' passed desktop / tablet / phone');
  }
  await p.goto(file+'#/taxi');
  const current=()=>p.evaluate(()=>[location.href,{...localStorage},{...sessionStorage}]);
  const before=await current();
  await submit.click();assert.equal(await name.getAttribute('aria-invalid'),'true');assert(await name.evaluate(el=>document.activeElement===el))
  await name.fill('123!');assert.equal(await name.inputValue(),'');
  await name.focus();await p.keyboard.insertText('И9м-я');assert.equal(await name.inputValue(),'Имя');
  await phone.fill('0123abc');assert.equal(await phone.inputValue(),'0123');await submit.click();
  assert.equal(await phone.getAttribute('aria-invalid'),'true');
  await phone.evaluate(el=>{el.value='(000) 00-00-000 a';el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertFromPaste'}));});
  assert.equal(await phone.inputValue(),'0000000000');await submit.click();
  assert.equal(await status.innerText(),'Форма проверена. Данные не отправлены.');
  assert.equal(await name.inputValue(),'');assert.equal(await phone.inputValue(),'');
  assert.deepEqual(await current(),before);
  assert.equal(await form.locator('input[name]').count(),0);
  await p.getByRole('button',{name:'Посмотреть автомобили',exact:true}).click();
  assert(await p.locator('.taxi-credit-catalog').evaluate(el=>document.activeElement===el));
  for(const hash of ['#/','#/credit','#/car/toyota-camry/credit','#/used/toyota-camry']){await p.goto(file+hash);await p.locator('main h1').waitFor();assert.equal(await p.locator('.hero-offer').count(),0,hash);}
  assert.deepEqual(errors,[]);
  console.log('PASS: 13 Figma template panels at 320/768/1920, local-only validation and navigation.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

