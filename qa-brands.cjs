const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.env.QA_DIST||'dist','index.html')).href
const columns=[
 ['Kia','Brilliance','Citroen','Ford','Haima','Lifan','Peugeot','UAZ'],
 ['Hyundai','Changan','Datsun','Foton','Haval','Mazda','Ravon','Zotye'],
 ['Škoda','Chery','Dongfeng','GAC','Honda','Mitsubishi','Renault'],
 ['Volkswagen','CheryExeed','DW Hower','Geely','JAC','Nissan','SsangYong'],
 ['Toyota','Chevrolet','FAW','Great Wall','Lada','Opel','Suzuki'],
]
const phoneColumns=[
 [...columns[0],'Škoda','Chery','Dongfeng','GAC','Honda'],
 ['Mitsubishi','Renault','Toyota','Chevrolet','FAW','Great Wall','Hyundai','Changan','Datsun','Foton','Haval','Mazda','Ravon'],
 ['Zotye',...columns[3],'Lada','Opel','Suzuki'],
]
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox']} : {})
 try{
 const p=await b.newPage({viewport:{width:1920,height:940},reducedMotion:'reduce',offline:true})
 p.setDefaultTimeout(7000);const err=[]
 p.on('pageerror',e=>err.push(e.message));p.on('requestfailed',r=>err.push(r.url()))
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 const directory=p.getByRole('navigation',{name:'Марки автомобилей'})
 assert.deepEqual(await directory.getByRole('link').allTextContents(),columns.flat())
 for(let i=0;i<5;i++)assert.deepEqual(await directory.locator('.brand-column').nth(i).locator('a').allTextContents(),columns[i])
 for(const w of [320,375,390,420,421,520,660,661,768,1024,1025,1280,1440,1920]){
  await p.setViewportSize({width:w,height:940})
  const expectedColumns=w<=660?phoneColumns:columns
  await p.waitForFunction(n=>document.querySelectorAll('.quick .brand-column').length===n,expectedColumns.length)
  assert.deepEqual(await directory.locator('.brand-column').evaluateAll(cols=>cols.map(col=>[...col.querySelectorAll('a')].map(link=>link.textContent))),expectedColumns)
  const result=await p.evaluate(async()=>{
   const panel=document.querySelector('.quick'),grid=panel.querySelector('.brand-directory');await Promise.all([...grid.querySelectorAll('img')].map(i=>i.decode()))
   const rect=e=>e.getBoundingClientRect(), h=rect(panel)
   return {width:document.documentElement.scrollWidth,grid:getComputedStyle(grid).gridTemplateColumns.split(' ').length,overflow:[...panel.querySelectorAll('a,select,button')].some(e=>rect(e).left<h.left-.2||rect(e).right>h.right+.2||e.scrollWidth>e.clientWidth+3)}
  })
  assert.equal(result.width,w);assert(!result.overflow,w+' panel clipped')
  assert.equal(result.grid,expectedColumns.length)
  if([390,1920].includes(w))if(process.env.QA_SCREEN_DIR)await p.locator('.quick').screenshot({path:require('node:path').join(process.env.QA_SCREEN_DIR,'abc-brands-current-'+w+'.png')})
  console.log(w,result.grid,'columns')
 }
 for(const [brand,count] of [['Toyota',2],['Škoda',2],['Mazda',1],['Kia',1],['Great Wall',1],['Brilliance',1],['SsangYong',1]]){
  await directory.getByRole('link',{name:brand,exact:true}).click()
  await p.getByRole('heading',{name:/^(Каталог автомобилей|Автомобили )/,level:1}).waitFor()
  assert.equal(await p.getByLabel('Марка',{exact:true}).inputValue(),brand)
  assert.equal(await p.locator('.car-card').count(),count)
  assert.equal(await p.getByLabel('Марка',{exact:true}).locator('option').count(),38)
  await p.locator('.source-logo').click()
  await p.waitForURL(u=>u.hash==='#/');await directory.waitFor()
 }
 assert.deepEqual(err,[]);console.log('PASS: 37 marks, five source columns; 14 widths; click-through brand filters all with models.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
