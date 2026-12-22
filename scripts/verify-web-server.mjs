import assert from 'node:assert/strict'
import {preview} from 'vite'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright')
const server=await preview({mode:'web',preview:{host:'127.0.0.1',port:0,strictPort:false}})
let browser
try{
 const address=server.httpServer.address()
 assert(address&&typeof address==='object')
 const origin='http://127.0.0.1:'+address.port,base=server.config.base
 const url=new URL(base,origin).href
 browser=await chromium.launch(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{})
 const page=await browser.newPage({viewport:{width:1920,height:900},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/'))errors.push('External '+r.url())})
 const response=await page.goto(url+'car/toyota-camry/')
 assert.equal(response.status(),200)
 await page.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor()
 await page.locator('main img').first().evaluate(e=>e.decode())
 await page.reload()
 await page.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor()
 let docs=0
 page.on('request',r=>{if(r.isNavigationRequest()&&r.resourceType()==='document')docs++})
 await page.locator('.source-small').getByRole('link',{name:'О компании',exact:true}).click()
 await page.getByRole('heading',{name:'О компании',exact:true,level:1}).waitFor()
 assert.equal(page.url(),url+'about/')
 await page.goBack();await page.getByRole('heading',{name:/Toyota Camry/,level:1}).waitFor()
 assert.equal(page.url(),url+'car/toyota-camry/')
 assert.equal(docs,0)
 assert.deepEqual(errors,[])
 console.log('PASS actual loopback HTTP preview: direct route, reload, local photo, click and back without document reload.')
}finally{if(browser)await browser.close();await server.close()}
