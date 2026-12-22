const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { resolve } = require('node:path')
const { fileURLToPath, pathToFileURL } = require('node:url')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const url = pathToFileURL(resolve(process.env.QA_DIST || 'dist', 'index.html')).href

// Start with every top-level page and important state not available from a static link.
const seed = [
 '#/', '#/catalog', '#/used', '#/collections', '#/blog', '#/blog?count=16',
 '#/compare', '#/compare?tab=used', '#/compare?tab=taxi', '#/favorites', '#/favorites?tab=used', '#/favorites?tab=taxi',
 '#/selection/new', '#/selection/used', '#/taxi', '#/insurance', '#/credit', '#/credit?calculator=1',
 '#/contacts', '#/about', '#/techcenter', '#/reviews', '#/offers/recycling', '#/404',
]
function canonical(hash) {
 if (!hash?.startsWith('#/')) return null
 const [route, query] = hash.split('?',2)
 const params = new URLSearchParams(query)
 params.sort()
 if (route === '#/' && params.get('section')) return '#/?section='+params.get('section')
 // Bucket catalog combinations by brand; behavioral QA checks specific filter combinations independently.
 if (route === '#/catalog' && params.get('brand')) return route+'?'+new URLSearchParams({brand:params.get('brand')})
 if (['#/favorites','#/compare','#/blog','#/credit'].includes(route) && params.size) return route+'?'+params
 return route
}

async function traverse(page, width) {
 const queue = new Set(seed), media = new Set(), findings = [], manifest = {}
 await page.goto(url+'#/',{waitUntil:'domcontentloaded'})
 await page.locator('main h1').waitFor({state:'attached'})
 for (const route of queue) {
  assert(queue.size <= 500, 'Route discovery grew beyond expected bounds; inspect normalization')
  await page.evaluate(async hash => {
   if (location.hash !== hash) {
    const changed = new Promise(done => addEventListener('hashchange',done,{once:true}))
    location.hash = hash
    await changed
   }
   // The app renders on hashchange; allow the paint and its effects before capturing the result.
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  },route)
  await page.locator('main h1').waitFor({state:'attached'})
  const result = await page.evaluate(() => ({
   location:location.hash,
   title:document.title,
   headings:[...document.querySelectorAll('main h1')].map(h=>h.textContent.trim()),
   scroll:document.documentElement.scrollWidth,
   links:[...document.querySelectorAll('a[href^="#/"]')].map(a=>a.getAttribute('href')),
   selectHints:[...document.querySelectorAll('#root select:where(:not([multiple],[size]:not([size="1"])))')].filter(el=>el.getClientRects().length>0).map(el=>{const s=getComputedStyle(el);return {label:el.getAttribute('aria-label')||el.title||el.labels?.[0]?.textContent?.trim()||el.nodeName,appearance:s.appearance,left:s.paddingLeft,right:s.paddingRight,x:s.backgroundPositionX,y:s.backgroundPositionY,image:s.backgroundImage.includes('image/svg+xml')};}),
   images:[...document.querySelectorAll('main img')].map(i=>[i.currentSrc||i.src,i.complete&&i.getClientRects().length>0&&!i.naturalWidth]),
   bannerCopy:[...document.querySelectorAll('main .match-banner .match-copy :is(h2,p)')].map(el=>[el.textContent.trim(),getComputedStyle(el).color]),
  }))
  for (const d of result.selectHints) if(d.appearance!=='none'||d.left!=='15px'||d.right!=='35px'||!d.x.includes('15px')||d.y!=='50%'||!d.image) findings.push({route,width,dropdown:d});
  if (result.location!==route || result.scroll!==width || result.headings.length!==1 || !result.headings[0] ||
      /^404\b/.test(result.title)!==(route==='#/404') || !/ · ABC Auto\+$/.test(result.title)) {
   findings.push({route,location:result.location,title:result.title,headings:result.headings,scroll:result.scroll,width})
  }
  if (['#/','#/credit','#/credit/express'].includes(route) && result.bannerCopy.length!==2) {
   findings.push({route,width,missing:'banner headline or copy'})
  }
  for (const [copy,color] of result.bannerCopy) {
   if (!copy || color!=='rgb(255, 255, 255)') findings.push({route,width,copy,color})
  }
  for (const [src, broken] of result.images) {
   if (broken) findings.push({route,broken:src,width})
   if (src) media.add(src)
  }
  manifest[route]={title:result.title,headings:result.headings,links:[...new Set(result.links.map(canonical).filter(Boolean))]}
  for (const link of result.links) {
   const normalized = canonical(link)
   if (normalized) queue.add(normalized)
  }
  const car = route.match(/^#\/car\/([^/?]+)$/)
  if (car) queue.add('#/used/'+car[1])
 }
 for (const src of media) if (src.startsWith('file:')&&!existsSync(fileURLToPath(src))) findings.push({missing:src,width})
 assert.equal([...queue].filter(route=>/^#\/car\/[^/?]+$/.test(route)).length,39,'new model routes')
 assert.equal([...queue].filter(route=>/^#\/used\/[^/?]+$/.test(route)).length,39,'used model routes')
 assert.equal([...queue].filter(route=>route.startsWith('#/catalog?brand=')).length,37,'brand catalog routes')
 return { states: queue.size, media: media.size, findings,manifest }
}

;(async()=>{
 const browser = await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
 try {
  const issues=[],manifest={}
  for (const width of [320,1920]) {
   const page = await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width,height:850}})
   page.setDefaultNavigationTimeout(15000)
   page.setDefaultTimeout(15000)
   page.on('pageerror',e=>issues.push([page.url(),e.message]))
   page.on('request',r=>{if(/^https?:/i.test(r.url()))issues.push([page.url(),'external request',r.url()])})
   page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')issues.push([page.url(),r.failure()?.errorText,r.url()])})
   try {
    const result=await traverse(page,width)
    console.log(width+' px: '+result.states+' route states, '+result.media+' unique image sources')
    assert.deepEqual(result.findings,[])
    manifest[width]=result.manifest
   } finally {await page.close()}
  }
  assert.deepEqual(issues,[])
  if(process.env.QA_ROUTE_MANIFEST)require('node:fs').writeFileSync(process.env.QA_ROUTE_MANIFEST,JSON.stringify(manifest,null,2))
  console.log('PASS: route discovery, deep links, responsive width, local media and intentional 404.')
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
