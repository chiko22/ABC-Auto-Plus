import {webPathForHash} from '../src/web-paths.ts'
import assert from 'node:assert/strict'
import path from 'node:path'
import {readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {createRequire} from 'node:module'

const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const build=path.resolve('dist-web')
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.txt':'text/plain'}
const browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN,args:['--no-sandbox','--disable-dev-shm-usage']}:{})
const origin='http://abc-preview.test'
const html=await readFile(path.join(build,'index.html'),'utf8')
const prefix=html.match(/<base\s+href="([^"]+)"/)?.[1]
assert(prefix?.startsWith('/')&&prefix.endsWith('/'),'Web base not found')
const webUrl=hash=>origin+prefix+webPathForHash(hash).slice(1)
try {
 const page=await browser.newPage({viewport:{width:320,height:820},reducedMotion:'reduce'})
 page.setDefaultTimeout(12000)
 const requests=new Set(), errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async route=>{
  const {origin:host,pathname}=new URL(route.request().url())
  if(host!==origin||!pathname.startsWith(prefix)){errors.push('Unexpected request '+route.request().url());return route.abort()}
  const relative=decodeURIComponent(pathname.slice(prefix.length))||'index.html'
  const target=path.resolve(build,relative)
  if(!target.startsWith(build+path.sep)){errors.push('Unexpected resource outside bundle');return route.abort()}
  try{
   const body=await readFile(target)
   requests.add(relative)
   await route.fulfill({status:200,contentType:mime[path.extname(target)]??'application/octet-stream',body})
  }catch{
   if(route.request().isNavigationRequest()&&route.request().resourceType()==='document'&&!relative.includes('.')){await route.fulfill({status:200,contentType:mime['.html'],body:html})}
   else{errors.push('Missing '+relative);await route.fulfill({status:404,body:'Not found'})}
  }
 })
 await page.goto(origin+prefix+'#/',{waitUntil:'networkidle'})
 assert.equal(page.url(),origin+prefix,'Legacy hash must normalize to the real URL')
 await page.locator('h1').first().waitFor()
 const homeEntries=[...requests].filter(x=>/\.(html|js|css)$/.test(x))
 const sizes=await Promise.all(homeEntries.map(async x=>{const b=await readFile(path.join(build,x));return [x,b.length,gzipSync(b).length]}))
 const homeJsBytes=sizes.filter(([p])=>p.endsWith('.js')).reduce((sum,[,size])=>sum+size,0)
 assert(homeJsBytes<500000,'Home entry loads too much script')
 assert(!homeEntries.some(x=>/model-credit-page|editorial-pages|compare-page/.test(x)),'Lazy routes loaded on home')
 for(const [hash,title] of [['#/catalog','Каталог'],['#/car/toyota-camry','Toyota Camry'],['#/car/toyota-camry/credit','Toyota Camry в кредит'],['#/compare','Сравнение'],['#/blog','Блог'],['#/article/karoq','Škoda Karoq Scout'],['#/selection/used','Подбор авто - С пробегом'],['#/contacts','Контакты'],['#/nonexistent-route','Страница не найдена']]){
  await page.goto(webUrl(hash))
  await page.getByRole('heading',{name:new RegExp(title,'iu'),level:1}).first().waitFor()
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320,hash)
  assert.equal(await page.evaluate(()=>document.querySelectorAll('a[href^="#/"]').length),0,hash+' contains old links')
  assert.equal(new URL(page.url()).hash,'')
 }
 await page.goto(webUrl('#/catalog?brand=Toyota'),{waitUntil:'domcontentloaded'})
 const prius=page.getByRole('img',{name:'Toyota Prius, вид сбоку'})
 await prius.waitFor()
 await prius.scrollIntoViewIfNeeded()
 const archiveImage=await prius.evaluate(async im=>{await im.decode();return im.naturalWidth})
 assert.equal(archiveImage,316,'Missing Figma archive asset in web build')
 await page.goto(webUrl('#/insurance'),{waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:'ОСАГО для такси',exact:true}).click()
 await page.locator('.insurance-dialog[open]').waitFor()
 await page.keyboard.press('Escape')
 await page.goto(webUrl('#/credit/installment'),{waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:'Открыть окно рассрочки',exact:true}).click()
 await page.locator('.fig-popup[open][data-kind=installment]').waitFor()
 await page.keyboard.press('Escape')
 assert([...requests].some(x=>/model-credit-page.*\.js$/.test(x)),'No lazy fetch for model credit')
 await page.goto(webUrl('#/car/toyota-camry/credit'),{waitUntil:'domcontentloaded'})
 await page.getByRole('heading',{name:/Toyota Camry в кредит/i,level:1}).waitFor()
 await page.goto(webUrl('#/catalog?brand=Toyota'))
 await page.getByRole('heading',{name:/Toyota/,level:1}).waitFor()
 let docRequests=0
 page.on('request',r=>{if(r.isNavigationRequest()&&r.resourceType()==='document')docRequests++})
 const body=page.getByRole('combobox',{name:'Марка',exact:true})
 await body.selectOption('Kia');await page.waitForURL(webUrl('#/catalog?brand=Kia'))
 await page.getByRole('heading',{name:/Kia/,level:1}).waitFor()
 await page.goBack();await page.waitForURL(webUrl('#/catalog?brand=Toyota'));await page.getByRole('heading',{name:/Toyota/,level:1}).waitFor()
 await page.goForward();await page.getByRole('heading',{name:/Kia/,level:1}).waitFor()
 assert.equal(await body.inputValue(),'Kia')
 assert.equal(docRequests,0,'Client-side filter/history triggered document requests')
 await page.goto(webUrl('#/about'))
 await page.getByRole('heading',{name:'О компании',exact:true,level:1}).waitFor()
 await page.setViewportSize({width:1920,height:900})
 const contacts=page.locator('.source-small').getByRole('link',{name:'Контакты',exact:true})
 assert.equal(await contacts.getAttribute('href'),prefix+'contacts/')
 await contacts.click();await page.waitForURL(webUrl('#/contacts'));await page.getByRole('heading',{name:'Контакты',exact:true,level:1}).waitFor()
 await page.reload();await page.getByRole('heading',{name:'Контакты',exact:true,level:1}).waitFor()
 await page.goto(webUrl('#/catalog?brand=Toyota')+'#/car/toyota-camry')
 await page.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor();assert.equal(page.url(),webUrl('#/car/toyota-camry'))
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({homeEntries:sizes,homeJsBytes,initialDocumentScriptStyleGzip:sizes.reduce((sum,[,,gzip])=>sum+gzip,0),routes:12,directDeepLink:true,base:prefix,historyFilters:true,legacyHashMigration:true,realAnchors:true},null,2))
} finally {await browser.close()}
