import assert from 'node:assert/strict'
import {cleanup} from '../netlify/functions/cleanup.mjs'
function store(){
 const data=new Map()
 return {data,list:async({prefix=''})=>({blobs:[...data.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}),
 getMetadata:async k=>data.get(k),getWithMetadata:async k=>data.get(k),
 setJSON:async(k,d,{metadata})=>data.set(k,{data:d,metadata}),delete:async k=>data.delete(k)}
}
const db=store(),demo=store(),now=Date.now(),limit=now-30*86400000
for(const [ch,shippedAt] of [['a',limit],['b',limit+1],['c',null]]){
 const id=ch.repeat(32),metadata={shippedAt,time:limit-1}
 await db.setJSON('paid/'+id,{...metadata,number:'TEST'},{metadata})
 db.data.set('cart/'+id,{images:['example']})
 db.data.set('test/cs_test_'+id,{data:{time:shippedAt}})
 demo.data.set(id+'_135',{metadata:{time:shippedAt}})
}
for(let i=0;i<2;i++)await cleanup(db,demo,now)
assert(!db.data.has('cart/'+'a'.repeat(32)))
assert(!db.data.has('test/cs_test_'+'a'.repeat(32)))
assert(!demo.data.has('a'.repeat(32)+'_135'))
for(const ch of ['b','c']){
 assert(db.data.has('cart/'+ch.repeat(32)))
 assert(db.data.has('test/cs_test_'+ch.repeat(32)))
 assert(demo.data.has(ch.repeat(32)+'_135'))
}
assert.equal(db.data.get('paid/'+'a'.repeat(32)).data.number,'TEST')
console.log('PASS retention')
