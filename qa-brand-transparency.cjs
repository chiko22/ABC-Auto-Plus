const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const dist=path.resolve(process.env.QA_DIST||'dist')
const dir=path.join(dist,'assets','brands')
;(async()=>{
 const names=fs.readdirSync(dir).filter(n=>/^brand-\d-\d\.svg$/.test(n))
 assert.equal(names.length,37)
 assert.equal(fs.readdirSync(dir).filter(n=>/^brand-\d-\d\.png$/.test(n)).length,0)
 const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']}:{})
 try{
  const p=await browser.newPage({viewport:{width:1920,height:950},offline:true,reducedMotion:'reduce'})
  const images=names.map(n=>({name:n,url:'data:image/svg+xml;base64,'+fs.readFileSync(path.join(dir,n)).toString('base64')}))
  const results=await p.evaluate(async items=>{
   return await Promise.all(items.map(async ({name,url})=>{
    const i=new Image();i.src=url;await i.decode()
    const c=document.createElement('canvas');c.width=c.height=256
    const ctx=c.getContext('2d');ctx.drawImage(i,0,0,256,256)
    const d=ctx.getImageData(0,0,256,256).data
    let clear=0,visible=0,minX=256,minY=256,maxX=0,maxY=0
    for(let k=0;k<d.length;k+=4){
     if(d[k+3]===0)clear++
     if(d[k+3]>80&&Math.min(d[k],d[k+1],d[k+2])<235){visible++;const x=(k/4)%256,y=Math.floor(k/4/256);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}
    }
    return {name,clear,visible,w:i.naturalWidth,h:i.naturalHeight,minX,minY,maxX,maxY}
   }))
  },images)
  for(const r of results){assert(r.clear>1000&&r.visible>100&&r.w===256&&r.h===256&&r.minX>=8&&r.minY>=8&&r.maxX<=247&&r.maxY<=247,JSON.stringify(r))}
  await p.goto(pathToFileURL(path.join(dist,'index.html')).href)
  for(const w of [320,768,1920]){
   await p.setViewportSize({width:w,height:950})
   await p.waitForFunction(n=>document.querySelectorAll('.quick .brand-column a img').length===n,w<=660?0:37); await p.locator('.quick .brand-column a').first().waitFor({state:'attached'})
   const actual=await p.locator('.quick .brand-column a img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()}));return imgs.map(i=>[i.getAttribute('src'),i.naturalWidth,i.naturalHeight])})
   assert.equal(actual.length,w<=660?0:37);assert.equal(await p.locator('.quick .brand-column a').count(),37)
   for(const [s,x,y] of actual)assert(s.endsWith('.svg')&&x===256&&y===256,s)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   console.log(w+'px: '+actual.length+' marks, 37 links and no horizontal overflow')
  }
  await p.locator('.source-categories button').filter({hasText:/\u041a\u0430\u0442\u0430\u043b\u043e\u0433 \u0430\u0432\u0442\u043e/}).click()
  const menu=p.locator('.menu-brand-directory img')
  assert.equal(await menu.count(),37)
  for(const item of await menu.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.map(i=>[i.getAttribute('src'),getComputedStyle(i).mixBlendMode,i.naturalWidth])}))assert(item[0].endsWith('.svg')&&item[1]==='normal'&&item[2]===256,JSON.stringify(item))
  if(process.env.QA_SCREEN_DIR)await p.locator('.menu-brand-directory').screenshot({path:path.join(process.env.QA_SCREEN_DIR,'installed-menu.png')})
  console.log('PASS: 37 transparent, nonempty, padded marks; desktop menu and responsive home.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
