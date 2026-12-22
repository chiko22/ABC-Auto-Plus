
const assert=require('node:assert/strict'),{resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href;
;(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:['--disable-background-networking','--no-proxy-server']});
 try{
  const p=await browser.newPage({viewport:{width:1920,height:1000},offline:true,reducedMotion:'reduce'});
  const issues=[];p.on('pageerror',e=>issues.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url());});
  for(const width of [320,768,1920]){
   await p.setViewportSize({width,height:Math.max(800,width===1920?1000:800)});
   await p.goto(url+'#/catalog?brand=Toyota');
   const archive=p.getByRole('region',{name:'Архивные модели',exact:true});
   await archive.waitFor();assert.equal(await archive.getByRole('heading',{name:'Toyota Prius',exact:true}).count(),1);
   assert.equal(await archive.getByRole('img').evaluate(async i=>{await i.decode();return i.naturalWidth;}),316);
   await archive.locator('summary').click();assert(await archive.locator('details[open]').count()===1);
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   await p.goto(url+'#/catalog?brand=Kia');
   assert.equal(await p.locator('.brand-archive').count(),0);
   await p.goto(url+'#/insurance');
   const insurance=p.getByRole('button',{name:'ОСАГО для такси',exact:true});await insurance.click();
   const insured=p.locator('.insurance-dialog[open]');
   await insured.waitFor();assert.match(await insured.innerText(),/Такси.*перевозок/s);
   assert.equal(await insured.locator('input').count(),0);
   await p.keyboard.press('Escape');await insured.waitFor({state:'hidden'});
   assert(await insurance.evaluate(e=>e===document.activeElement));
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   const variants=[['#/credit/installment',p.getByRole('button',{name:'Открыть окно рассрочки',exact:true})],['#/car/toyota-camry',p.locator('.model-services article').filter({has:p.getByRole('heading',{name:'Рассрочка',exact:true})}).getByRole('button')],['#/used/toyota-camry',p.getByRole('button',{name:'Рассрочка',exact:true})]];
   for(const [route,trigger] of variants){
    await p.goto(url+route);await trigger.click();
    const popup=p.locator('.fig-popup[open][data-kind="installment"]');
    await popup.waitFor();
    assert.equal(await popup.getByRole('heading',{name:'Рассрочка',exact:true}).count(),1);
    assert.match(await popup.innerText(),/Условия рассрочки не подтверждены/);
    assert.equal(await popup.getByRole('link',{name:'Открыть калькулятор рассрочки',exact:true}).getAttribute('href'),'#/credit/installment');
    assert(await popup.locator('.fig-popup-art img').evaluate(async i=>{await i.decode();return i.naturalWidth>0;}));
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    if(route==='#/credit/installment'){
     await popup.getByRole('textbox',{name:'Ваше имя'}).fill('Тест');
     await popup.getByRole('textbox',{name:'Ваш телефон'}).fill('0000000000');
     await popup.getByRole('button',{name:'Проверить форму'}).click();
     const done=p.locator('.fig-popup[open][data-kind=thanks]');await done.waitFor();assert.match(await done.innerText(),/Данные не отправлены/);
    }
    await p.keyboard.press('Escape');await p.locator('.fig-popup[open]').waitFor({state:'hidden'});assert(await trigger.evaluate(e=>e===document.activeElement));
   }
   console.log(width+' px: archive, taxi insurance, installment 3 entry points + local form passed');
  }
  assert.deepEqual(issues,[]); console.log('PASS additions by Figma 1565:23997, 26169, 19067, 35503.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

