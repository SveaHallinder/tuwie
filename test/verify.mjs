import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import '../public/pricing.js'
import '../public/commerce.js'
import {policies} from '../lib/policies.mjs'
const read=f=>readFileSync('public/'+f,'utf8')
const doc=read('index.html')
const product=Array.from(doc.matchAll(/application\/ld\+json">(.+?)<\/script>/g),m=>JSON.parse(m[1])).find(v=>v['@type']==='Product')
assert.deepEqual(product.offers.map(o=>o.price),[199,349])
assert.ok(product.offers.every(offer=>!('availability' in offer)))
for(const page of ['index','cookies','kopvillkor','integritetspolicy']){
 assert.doesNotMatch(read(page+'.html'),/klarna/i)
}
assert.match(doc,/name="packs" value="1" checked/)
assert.match(doc,/name="packs" value="2">/)
assert.deepEqual([1,2,3,4].map(Tuwie.cost),[199,349,548,698])
for(const text of [doc,read('app.js'),read('kassa.js'),read('admin.js'),read('letter.mjs'),JSON.stringify(policies({},false))])assert.doesNotMatch(text,/\b179(?:00)?\b/)
for(const m of doc.matchAll(/(?:src|href)="\/?([\w./-]+\.(?:js|css|woff2|webp|svg|png))/g))assert.ok(existsSync('public/'+m[1]),m[1])
console.log('PASS storefront')
