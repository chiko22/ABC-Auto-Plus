
const assert=require('node:assert/strict')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 try {
 const p=await b.newPage({viewport:{width:1920,height:900},offline:true,reducedMotion:'reduce',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())})
 const desktop=p.locator('.source-categories [data-used-catalog]')
 const usedTitle=p.getByRole('heading',{level:1,name:'Авто с пробегом',exact:true})
 const at=hash=>p.waitForURL(u=>u.hash===hash)
 await p.goto(url+'#/')
 assert.equal(await desktop.getAttribute('href'),'#/used')
 await desktop.click();await usedTitle.waitFor();await at('#/used')
 assert.equal(await desktop.getAttribute('aria-label'),'Закрыть каталог «Авто с пробегом»')
 await desktop.click();await at('#/');await p.locator('.abc-home').waitFor()
 // The original page and query remain intact even when browsing used filters.
 await p.goto(url+'#/catalog?brand=Toyota');await p.getByRole('heading',{level:1,name:/Toyota/}).waitFor()
 await desktop.focus();await desktop.press('Enter');await usedTitle.waitFor()
 await p.evaluate(()=>{location.hash='#/used?brand=Toyota'});await at('#/used?brand=Toyota')
 assert.equal(await desktop.getAttribute('href'),'#/catalog?brand=Toyota')
 await desktop.press('Enter');await at('#/catalog?brand=Toyota')
 // Reopening a direct link should not call history.back or leave the website.
 await p.goto(url+'#/used');await p.reload();await usedTitle.waitFor()
 assert.equal(await desktop.getAttribute('href'),'#/')
 await desktop.click();await at('#/')
 await p.setViewportSize({width:320,height:850})
 await p.goto(url+'#/selection/new');await p.locator('.abc-new-selection').waitFor()
 const burger=p.getByRole('button',{name:'Открыть меню',exact:true})
 const mobile=p.locator('.menu-mobile-primary [data-used-catalog]')
 await burger.tap();await mobile.tap();await usedTitle.waitFor();await at('#/used')
 await p.locator('#source-dropdown').waitFor({state:'hidden'})
 await burger.tap();await mobile.tap();await at('#/selection/new')
 await p.locator('#source-dropdown').waitFor({state:'hidden'})
 assert.deepEqual(errors,[])
 console.log('PASS: used catalog header open/close, return with query, direct-link fallback, keyboard and mobile.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

