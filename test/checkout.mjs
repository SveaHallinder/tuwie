import {route,paid} from '../netlify/functions/shop.mjs'
import {proof,manifest} from '../lib/press.mjs'
import {PNG} from 'pngjs'
import {PDFDocument} from 'pdf-lib'
import {lookup} from '../lib/press.mjs'
import Stripe from 'stripe'
import assert from 'node:assert/strict'
const png=PNG.sync.write({width:709,height:307,data:Buffer.alloc(709*307*4,255)},{colorType:2})

const data={total:199,approval:{proof:true,terms:true,version:'1'},uid:'a'.repeat(32),items:[{image:'data:image/png;base64,'+png.toString('base64'),size:3,qty:3}]}
const env={SHOP_ORIGIN:'https://demo.invalid',SHOP_OPEN:'yes',SHOP_APPROVED:'yes',SHOP_VAT:'included',SHOP_REG:'0000000000',SHOP_VAT_STATUS:'pending',SHOP_STRIPE:'sk_live_fake',SHOP_WEBHOOK:'whsec_fake',PREPRI_LIVE:'yes',PREPRI_APPROVED:'yes',PREPRI_HOST_SHA256:'a'.repeat(64)}
env.PREPRI_PASSWORD='fake'
for(const k of ['FROM','EMAIL','PHONE','ADDRESS','SELLER','RETENTION','TRANSFERS','RESEND'])env['SHOP_'+k]='demo'
env.SHOP_SELLER='Svea Hallinder'
const db={records:new Map(),async get(k){return this.records.get(k)?.data},async getMetadata(k){return this.records.get(k)},async setJSON(k,data,{onlyIfNew,metadata}={}){if(onlyIfNew&&this.records.has(k))return {modified:false};this.records.set(k,{data,metadata});return {modified:true}}}
const request=(q='',body)=>new Request(env.SHOP_ORIGIN+'/'+q,{headers:{origin:env.SHOP_ORIGIN},method:body?'POST':'GET',body})
assert.equal((await route(request('',JSON.stringify(data)),{})).status,403)
assert.equal((await route(request('?admin'),env)).status,401)
assert.equal((await route(request('?hook','{}'),env)).status,400)
env.SHOP_STRIPE_VAT_RATE='txr_example'
const taxRates={retrieve:async id=>({id,active:true,livemode:true,inclusive:true,percentage:25,country:'SE'})}
const stripe=()=>({taxRates,checkout:{sessions:{create:async opts=>{assert.equal(opts.line_items[0].price_data.unit_amount,19900);return {id:'123',amount_total:19900,total_details:{amount_tax:3980},livemode:true,url:'https://checkout.stripe.com/demo'}}}}})
assert.equal((await route(request('',JSON.stringify({...data,total:0})),env,()=>db,stripe)).status,409)
const wrong=()=>({taxRates:{retrieve:async id=>({...await taxRates.retrieve(id),inclusive:false})}})
assert.equal((await route(request('',JSON.stringify(data)),env,()=>db,wrong)).status,503)
const {id}=await (await route(request('',JSON.stringify(data)),env,()=>db,stripe)).json()
const s={metadata:{tuwie:id},id:'123',livemode:true,currency:'sek',amount_total:19900,payment_status:'paid',collected_information:{shipping_details:{name:'A&B',address:{line1:'Test',postal_code:'123 45',city:'Test',country:'SE'}}},customer_details:{email:'test@example.com'}}
const retry=state=>route(request('',JSON.stringify(data)),env,()=>db,()=>({checkout:{sessions:{retrieve:async key=>{
 assert.equal(key,s.id)
 return {...s,url:'https://checkout.stripe.com/demo',payment_status:'unpaid',...state}
}}}}))
assert.equal((await retry({status:'open'})).status,200)
assert.equal((await retry({status:'expired'})).status,410)
assert.equal((await retry({status:'complete',payment_status:'paid'})).status,409)
let sends=0,prints=0
const run=session=>paid(db,session,env,async()=>sends++,async o=>{assert.ok(manifest(o,env).includes('A&amp;B'));const [page]=(await PDFDocument.load(await proof(o.images[0]))).getPages()
assert.deepEqual([page.getWidth(),page.getHeight(),page.getTrimBox().width,page.getTrimBox().height].map(n=>Math.round(n*25.4/72)),[32,15,30,13]);prints++})
await assert.rejects(run({...s,amount_total:1}))
await assert.rejects(run({...s,payment_status:'unpaid'}))
await run(s);await run(s)
assert.equal(sends,1);assert.equal(prints,1)
console.log('PASS')
const realFetch=globalThis.fetch
const authHeaders={'X-Tuwie':'admin',cookie:'__Host-tuwie=test.mock.jwt'}
globalThis.fetch=async url=>{
 assert.equal(url,'https://tuwie.se/.netlify/identity/user')
 return Response.json({id:'4e52a018-8e3f-40c3-bc24-2e5be8d0db70',confirmed_at:'today',email:'svea@tuwie.se'})
}
const checks=await route(new Request(env.SHOP_ORIGIN+'/?admin&readiness',{headers:authHeaders}),env)
assert.equal((await checks.json()).checks.every(v=>v[1]),true)
assert.equal((await (await route(request(),{...env,PREPRI_LIVE:''})).json()).live,false)
db.records.delete('mail/'+id)
const identityFetch=global.fetch
global.fetch=async (url,req)=>{
 assert.equal(url,'https://api.resend.com/emails')
 const content=JSON.parse(req.body)
 assert.equal(content.attachments.length,2)
 assert.match(content.attachments[0].content_type,/png/)
 assert.ok(content.html.includes('Köpvillkor')&&content.html.includes('199 kr')&&!content.html.includes('TESTORDER'))
 assert.ok(content.text.includes('199 kr'))
 return Response.json({id:'simulated'})
}
await paid(db,s,env)
assert.ok(await db.get('mail/'+id))
console.log('PASS mail and readiness')
const ref='TW'+id.slice(0,14).toUpperCase()
assert.equal((await lookup(ref,env)).state,'unconfigured')
const opts={...env,PREPRI_API_KEY:'demo'}
for(const [status,state] of [[-1,'cancelled'],[0,'received'],[1,'printing'],[2,'packed'],[99,'mismatch']]){
 const result=await lookup(ref,opts,async (url,options)=>{
 assert.ok(url.endsWith('/orderbyreference/'+ref))
 assert.equal(options.headers.CustomerId,'63')
 return Response.json({status,reference:ref,statusChanged:'2026-01-01T10:00:00Z'})})
 assert.equal(result.state,state)
}
assert.equal((await lookup(ref,opts,async()=>Response.json({status:2,reference:'different'}))).state,'mismatch')
assert.equal((await lookup(ref,opts,async()=>new Response(null,{status:404}))).state,'missing')
const stripeSDK=new Stripe(env.SHOP_STRIPE)
const payload=JSON.stringify({type:'checkout.session.completed',livemode:true,data:{object:s}})
const signature=stripeSDK.webhooks.generateTestHeaderString({payload,secret:env.SHOP_WEBHOOK})
const webhook=body=>route(new Request(env.SHOP_ORIGIN+'/?hook',{method:'POST',body,headers:{'stripe-signature':signature}}),env,()=>db)
assert.equal((await webhook(payload+' ')).status,400)
assert.equal((await webhook(payload)).status,200)
assert.equal((await route(request('?admin&press&id='+id),env)).status,401)
assert.equal((await route(request('?check='+id),env,()=>db)).status,200)
assert.equal((await route(request('',JSON.stringify(data)),env,()=>db,stripe)).status,409)
console.log('PASS status, retries and signed checkout events')
const {sandbox}=await import('../lib/sandbox.mjs')
const se={...env,SHOP_TEST_STRIPE:'sk_test_example',SHOP_TEST_WEBHOOK:'whsec_sample',SHOP_TEST_ORIGIN:env.SHOP_ORIGIN}
const session='cs_test_0123456789abcdef'
const mock=()=>({checkout:{sessions:{create:async opts=>{
 assert.equal(opts.metadata.purpose,'tuwie_preview')
 return {livemode:false,id:session,url:'https://checkout.stripe.com/demo'}
}}}})
const start=request('?admin&sandbox',JSON.stringify({packs:2,approval:data.approval}))
assert.equal((await route(start,se,()=>db)).status,401)
assert.equal((await sandbox(start.clone(),se,db,mock)).url,'https://checkout.stripe.com/demo')
assert.equal((await sandbox(start,{...se,SHOP_TEST_STRIPE:env.SHOP_STRIPE},db,mock)).status,403)
const trial=async live=>{
 const body=JSON.stringify({type:'checkout.session.completed',livemode:live,data:{object:{...s,amount_total:34900,id:session,livemode:live,metadata:{purpose:'tuwie_preview',packs:'2',accepted_at:new Date().toISOString()}}}})
 const sig=stripeSDK.webhooks.generateTestHeaderString({payload:body,secret:se.SHOP_TEST_WEBHOOK})
 return route(new Request(env.SHOP_ORIGIN+'/?sandbox&hook',{method:'POST',body,headers:{'stripe-signature':sig}}),se,()=>db)
}
assert.equal((await trial(true)).status,400)
const before=db.records.size
assert.equal((await trial(false)).status,200)
assert.equal((await trial(false)).status,200)
assert.equal(db.records.size,before+1)
assert.deepEqual(Object.keys(await db.get('test/'+session)).sort(),['acceptedAt','address','packs','time'])
global.fetch=identityFetch
assert.deepEqual(await (await route(new Request(env.SHOP_ORIGIN+'/?admin&sandbox&session='+session,{headers:authHeaders}),se,()=>db)).json(),{confirmed:true,sweden:true,packs:2,total:349})
console.log('PASS isolated Stripe sandbox')

globalThis.fetch=realFetch
for(const approval of [undefined,{proof:false,terms:true,version:'1'},{proof:true,terms:false,version:'1'}]){
 assert.equal((await route(request('',JSON.stringify({...data,approval})),env,()=>db,stripe)).status,400)
}
for(const [n,amount] of [[2,34900],[3,54800],[4,69800]]){
 const cart={...data,uid:String(n).repeat(32),items:Array(n).fill(data.items[0]),total:amount/100}
 let called=false
 const payment=()=>({taxRates,checkout:{sessions:{create:async opts=>{
  called=true
  assert.deepEqual(opts.line_items[0].tax_rates,[env.SHOP_STRIPE_VAT_RATE])
  assert.equal(opts.line_items[0].price_data.unit_amount,amount)
  assert.equal(opts.line_items[0].quantity,1)
  assert.equal(opts.metadata.proof,'yes')
  assert.equal(opts.metadata.custom_terms,'yes')
  assert(Number.isFinite(Date.parse(opts.metadata.accepted_at)))
  return {id:'mock'+n,amount_total:amount,total_details:{amount_tax:amount/5},url:'https://checkout.stripe.com/demo',livemode:true}
 }}}})
 const res=await route(request('',JSON.stringify(cart)),env,()=>db,payment)
 assert.equal(res.status,200);assert(called)
 const {id}=await res.json()
 const order={...s,id:'mock'+n,metadata:{tuwie:id},amount_total:amount}
 await paid(db,order,env,async o=>{
  const {letter}=await import('../public/letter.mjs')
  const mail=letter({number:o.number,time:o.time,test:false,items:o.lines,terms:o.terms})
  for(const body of [mail.html,mail.text]){
   for(const expected of [amount/100+' kr','https://tuwie.se/kopvillkor','moms','ångerrätt','Svea Hallinder','beskriv felet'])assert(body.includes(expected),expected)
  }
  assert.equal(mail.attachments.length,1)
  assert.equal(o.total,amount/100)
  assert(o.approval.acceptedAt)
 },async o=>assert.equal(o.images.length,n))
}
console.log('PASS package totals, confirmation, approvals')
assert.equal(TuwieHistory.line({qty:3}),179)
assert.equal(TuwieHistory.line({qty:3,price:150}),150)
const previous=db.records.get('cart/'+id).data
const legacy={...previous}
delete legacy.prices
delete legacy.approval
assert.deepEqual(TuwieHistory.prices(legacy),[179])
assert.equal(previous.prices[0],199)
assert.equal(TuwiePricing.total(10),1745)
assert.equal((await route(request('',JSON.stringify({...data,items:Array(11).fill(data.items[0])})),env,()=>db,stripe)).status,400)
console.log('PASS historical prices and order limits')

const {policies,sellerReady}=await import('../lib/policies.mjs')
const registered={...env,SHOP_VAT_STATUS:'registered',SHOP_VAT_ID:'SE000000000001'}
assert(sellerReady(env))
assert(!sellerReady({...env,SHOP_REG:''}))
assert(!sellerReady({...registered,SHOP_VAT_ID:'SE111111111101'}))
assert(!sellerReady({...registered,SHOP_VAT_ID:''}))
assert(sellerReady(registered))
assert.match(policies(registered,true).seller,/Momsnummer SE000000000001/)
assert.doesNotMatch(JSON.stringify(policies(registered,false)),/0000000000|Momsnummer|Organisationsnummer/)
assert.doesNotMatch(JSON.stringify(policies(env,true)),/Momsnummer|undefined/)
assert.match(JSON.stringify(policies(env,false).privacy),/återkalla/)
assert.deepEqual([1,2,3,4].map(n=>Tuwie.vatOre(Tuwie.cost(n))),[3980,6980,10960,13960])
assert.match(Tuwie.breakdown(199),/39,80 kr.*159,20 kr/)
assert.match(Tuwie.breakdown(349),/69,80 kr.*279,20 kr/)
console.log('PASS company, VAT and privacy')
