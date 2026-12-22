
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href;
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 try{
 const p=await b.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1920,height:900}});
 const failures=[];
 p.on('pageerror',e=>failures.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
 for(const hash of ['#/','#/used','#/catalog?brand=Toyota','#/car/toyota-camry']){
  await p.goto(url+hash);await p.locator('.lower-blog-copy').first().waitFor();
  for(const w of [320,768,1920]){
   await p.setViewportSize({width:w,height:900});
   await p.evaluate(()=>document.fonts.ready);
   const results=await p.locator('.lower-blog-card').evaluateAll(list=>list.map(el=>{
    const b=el.getBoundingClientRect(),image=el.querySelector('.lower-blog-image').getBoundingClientRect();
    const copy=el.querySelector('.lower-blog-copy'),k=copy.querySelector('time').getBoundingClientRect(),h=copy.querySelector('h3').getBoundingClientRect(),s=getComputedStyle(copy);
    return {side:k.left-b.left,top:k.top-image.bottom,bottom:b.bottom-h.bottom,right:b.right-h.right,padding:s.paddingLeft,dateGap:h.top-k.bottom,image:b.width-image.width};
   }));
   assert.equal(results.length,4);
   const side=w<=1100?14:18;
   for(const r of results){assert.equal(r.side,side);assert(r.right>=side-.1);assert(r.top>=14&&r.bottom>=16&&r.dateGap>=8);assert(Math.abs(r.image)<.1);}
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w,hash);
  }
  console.log(hash+' · date and title padding, 320/768/1920 px');
 }
 const blog=p.locator('.lower-blog');
 await blog.getByRole('link',{name:'Все статьи',exact:true}).click();await p.getByRole('heading',{name:'Блог',level:1}).waitFor();
 await p.goto(url+'#/');
 await p.locator('.lower-blog-copy h3 a').first().click();await p.waitForURL(/#\/article\/karoq$/);
 assert.deepEqual(failures,[]);
 console.log('PASS: compact blog cards on four page types, photo sizing and working article links.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

