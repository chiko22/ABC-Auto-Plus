const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const featured={
 'skoda-octavia':'Škoda Octavia','kia-rio':'Kia Rio','toyota-camry':'Toyota Camry',
 'toyota-rav4':'Toyota RAV4','mazda-3':'Mazda 3','skoda-karoq':'Škoda Karoq',
}
async function loadAll(p){while(await p.locator('.catalog-more').isVisible())await p.locator('.catalog-more').click()}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},offline:true})
  const page=await context.newPage(), issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  page.on('requestfailed',r=>issues.push(r.url()))
  page.setDefaultTimeout(Math.max(5000, Number(process.env.QA_TIMEOUT_MS)||30000))
  const openCatalog=query=>page.goto(url+'#/catalog'+(query?'?'+new URLSearchParams(query):''))
  const heading=name=>page.getByRole('heading',{name,level:1,exact:true})
  const headerCompare=n=>page.getByRole('button',{name:'Сравнение: '+n,exact:true})
  const chip=key=>page.locator('.active-filters').getByRole('button',{name:key,exact:true})
  const params=()=>page.evaluate(()=>Object.fromEntries(new URLSearchParams(location.hash.split('?')[1])))
  await openCatalog({brand:'Kia',body:'Седан',gear:'Автомат',max:'2000000',sort:'low'})
  await heading('Автомобили Kia').waitFor()
  assert.equal(await page.locator('.active-filters button').count(),4)
  for(const [name,key] of [['Сбросить ограничение по бюджету','max'],['Убрать тип коробки: Автомат','gear'],['Убрать тип кузова: Седан','body'],['Убрать марку: Kia','brand']]){
   await chip(name).click()
   await chip(name).waitFor({state:'detached'})
   assert(!Object.hasOwn(await params(),key))
   assert.equal((await params()).sort,'low')
   await page.waitForFunction(()=>document.querySelector('.results-bar strong')===document.activeElement)
  }
  await loadAll(page);assert.equal(await page.locator('.car-card').count(),39)
  await openCatalog({brand:'Kia',body:'Седан',gear:'Автомат',max:'1000000',sort:'high'})
  await page.getByRole('heading',{name:'Ничего не найдено'}).waitFor()
  await page.getByRole('link',{name:'Расширить бюджет'}).click()
  await page.locator('.car-card h3').getByText('Kia Rio').waitFor()
  assert.deepEqual(await params(),{brand:'Kia',body:'Седан',gear:'Автомат',sort:'high'})
  await openCatalog({brand:'Kia',body:'Пикап',max:'1000000',sort:'low'})
  await page.getByRole('link',{name:'Показать все авто'}).click()
  await page.waitForURL(/catalog\?sort=low$/);await page.locator('.car-card').first().waitFor()
  await loadAll(page);await page.locator('.car-card').nth(38).waitFor()
  assert.deepEqual(await params(),{sort:'low'})
  await page.getByRole('button',{name:'Сравнить: Kia Rio',exact:true}).click()
  await page.getByRole('link',{name:'Подробнее: Toyota Camry',exact:true}).click()
  await heading('Toyota Camry').waitFor()
  await page.locator('.detail-copy').getByRole('button',{name:'Сравнить: Toyota Camry',exact:true}).click()
  await headerCompare(2).click()
  const dialog=page.getByRole('dialog',{name:'Сравнение автомобилей'})
  const table=dialog.getByRole('table')
  const differences=dialog.getByRole('checkbox',{name:'Только различия'})
  await table.getByRole('rowheader',{name:'Коробка передач'}).waitFor()
  assert.deepEqual(await table.locator('thead th').allTextContents(),['Параметр','Kia Rio','Toyota Camry'])
  await differences.check()
  assert.equal(await table.getByRole('rowheader',{name:'Коробка передач'}).count(),0)
  assert.equal(await table.getByRole('rowheader',{name:'Цена'}).count(),1)
  assert.equal(await table.getByRole('rowheader',{name:'Комплектация'}).count(),1)
  const choose=dialog.getByRole('searchbox',{name:'Изменить список'})
  await choose.fill('ocTavia')
  await dialog.getByRole('checkbox',{name:'Škoda Octavia',exact:true}).check()
  await table.getByRole('rowheader',{name:'Коробка передач'}).waitFor()
  await choose.fill('RAV4')
  assert(await dialog.getByRole('checkbox',{name:'Toyota RAV4',exact:true}).isDisabled())
  for(const width of [320,360,390,428,768,1440]){
   await page.setViewportSize({width,height:720})
   const metrics=await table.evaluate(t=>{
    const area=t.parentElement,head=t.querySelector('thead th'),other=t.querySelector('thead th:last-child')
    area.scrollTop=200;area.scrollLeft=280
    return {w:document.documentElement.scrollWidth,dlg:t.closest('dialog').getBoundingClientRect().width,x:area.scrollLeft,y:area.scrollTop,top:head.getBoundingClientRect().top,left:head.getBoundingClientRect().left,areaTop:area.getBoundingClientRect().top,areaLeft:area.getBoundingClientRect().left,otherTop:other.getBoundingClientRect().top}
   })
   assert.equal(metrics.w,width);assert(metrics.dlg<width)
   if(width<=390)assert(metrics.x>0&&metrics.y>0,JSON.stringify(metrics))
   assert(Math.abs(metrics.top-metrics.areaTop)<=2&&Math.abs(metrics.otherTop-metrics.areaTop)<=2&&Math.abs(metrics.left-metrics.areaLeft)<=2,JSON.stringify(metrics))
  }
  await choose.fill('Kia Rio')
  await dialog.getByRole('checkbox',{name:'Kia Rio',exact:true}).uncheck()
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  assert(await headerCompare(2).evaluate(el=>el===document.activeElement))
  let photos=0
  for(const width of [320,768,1440]){
   await page.setViewportSize({width,height:900})
   for(const [id,name] of Object.entries(featured)){
    await page.goto(url+'#/car/'+id)
    await heading(name).waitFor()
    const thumbs=page.getByRole('group',{name:'Фото автомобиля'}).getByRole('button')
    const count=await thumbs.count()
    assert(count>=2&&count<=(id==='toyota-camry'?4:3),id+' '+count)
    assert.equal(await thumbs.first().getAttribute('aria-pressed'),'true')
    const seen=new Set()
    for(let i=0;i<count;i++){
     await thumbs.nth(i).click()
     assert.equal(await thumbs.nth(i).getAttribute('aria-pressed'),'true')
     const shot=await page.locator('.detail-art img').evaluate(async el=>{await el.decode();return {url:el.src,w:el.naturalWidth,contain:getComputedStyle(el).objectFit}})
     assert(shot.url.startsWith('file:')&&!seen.has(shot.url)&&shot.contain==='contain')
     seen.add(shot.url)
     if(i>0){assert(shot.w>=900);if(!shot.url.includes('model-camry-side'))assert.match(await page.locator('.detail-photo-caption a').first().getAttribute('href'),/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)}
     photos++
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   }
  }
  await page.goto(url+'#/car/foton-tunland')
  await heading('Foton Tunland').waitFor()
  assert.equal(await page.getByRole('group',{name:'Фото автомобиля'}).count(),0)
  assert.match(await page.locator('.detail-art img').getAttribute('alt'),/^Foton Tunland · фото модели$/)
  await page.locator('.detail-gallery').getByRole('link',{name:/^Фото:/}).waitFor()
  assert.deepEqual(issues,[])
  console.log('PASS: 4 removable chips, empty state recovery, preserved sorting, 3-way compare with sticky headings across 6 widths and differences mode, '+photos+' gallery image checks across 3 widths, zero HTTP requests or browser errors.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
