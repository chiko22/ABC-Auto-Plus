import test from 'node:test'
import assert from 'node:assert/strict'
import {brands} from './src/brands.ts'
import {webPathForHash,hashFromWebPath,brandPaths} from './src/web-paths.ts'
test('37 distinct canonical brand paths and reversible filters',()=>{
 assert.equal(new Set(Object.values(brandPaths)).size,37)
 for(const brand of brands){
  const params=new URLSearchParams({brand,body:'Седан',sort:'low'})
  const key='#/catalog?'+params
  const url=new URL(webPathForHash(key),'https://example.test')
  assert.equal(url.pathname,'/catalog/brand/'+brandPaths[brand]+'/')
  assert.equal(hashFromWebPath(url.pathname,url.search),key)
 }
})
test('canonical aliases, unknown brands, no prototype-property mapping',()=>{
 assert.equal(webPathForHash('#/trim/toyota-camry'),'/trim/toyota-camry/std-2020/')
 assert.equal(webPathForHash('#/trim/kia-rio'),'/trim/kia-rio/current/')
 assert.equal(webPathForHash('#/catalog?brand=__proto__'),'/catalog/?brand=__proto__')
 assert.equal(webPathForHash('#/catalog?brand=toString'),'/catalog/?brand=toString')
 assert.equal(hashFromWebPath('/catalog/brand/__proto__/',''),'#/404')
 assert.equal(hashFromWebPath('/catalog/brand/toyota/','?brand=Kia&sort=low'),'#/catalog?brand=Toyota&sort=low')
 assert.equal(hashFromWebPath('/car/toyota-camry/',''),'#/car/toyota-camry')
})
