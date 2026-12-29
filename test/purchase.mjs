// Feed the designer's actual checkout payload through the store. Only the
// external services are simulated. No secrets, disk storage or network needed.
import assert from 'node:assert/strict'
import {text} from 'node:stream/consumers'
import {mock} from 'node:test'
import {PDFDocument} from 'pdf-lib'
import Stripe from 'stripe'
import Sftp from 'ssh2-sftp-client'
import {route} from '../netlify/functions/shop.mjs'

const body=await text(process.stdin)
const {items,total}=JSON.parse(body)
const n=items.length
assert.equal(total,n===1?199:349)
if(n===2)assert.equal(items[0].image!==items[1].image,process.argv[2]==='split')

const origin='https://store.invalid'
const env={
 SHOP_ORIGIN:origin,SHOP_OPEN:'yes',SHOP_APPROVED:'yes',SHOP_VAT:'included',
 SHOP_STRIPE:'sk_live_fake',SHOP_WEBHOOK:'whsec_fake',SHOP_STRIPE_VAT_RATE:'txr_fake',
 SHOP_REG:'0000000000',SHOP_VAT_STATUS:'pending',SHOP_SELLER:'Svea Hallinder',
 SHOP_ADDRESS:'Testgatan 1',SHOP_PHONE:'000',SHOP_EMAIL:'shop@example.invalid',
 SHOP_RETENTION:'test',SHOP_TRANSFERS:'test',SHOP_FROM:'order@example.invalid',SHOP_RESEND:'fake',
 PREPRI_LIVE:'yes',PREPRI_APPROVED:'yes',PREPRI_PASSWORD:'fake',PREPRI_HOST_SHA256:'a'.repeat(64)
}
const records=new Map()
const db={
 async get(key){return records.get(key)?.data},
 async getMetadata(key){return records.get(key)},
 async setJSON(key,data,{onlyIfNew,metadata}={}){
  if(onlyIfNew&&records.has(key))return {modified:false}
  records.set(key,{data,metadata})
  return {modified:true}
 }
}
const mail=[],files=new Map()
mock.method(globalThis,'fetch',async (url,options)=>{
 assert.equal(url,'https://api.resend.com/emails')
 mail.push(JSON.parse(options.body))
 return Response.json({id:'simulated'})
})
mock.method(Sftp.prototype,'connect',async()=>{})
mock.method(Sftp.prototype,'put',async (data,file)=>{
 assert(!files.has(file))
 files.set(file,data)
})
mock.method(Sftp.prototype,'stat',async file=>({size:files.get(file).length}))
mock.method(Sftp.prototype,'rename',async (part,file)=>{
 assert.equal(part,file+'.part')
 files.set(file,files.get(part))
 files.delete(part)
})
mock.method(Sftp.prototype,'end',async()=>{})

const stripe=new Stripe(env.SHOP_STRIPE)
mock.method(stripe.taxRates,'retrieve',async id=>({id,active:true,livemode:true,inclusive:true,percentage:25,country:'SE'}))
let session
mock.method(stripe.checkout.sessions,'create',async options=>{
 assert.deepEqual(options.payment_method_types,['card'])
 const [line]=options.line_items
 assert.equal(line.price_data.unit_amount,total*100)
 assert.deepEqual(line.tax_rates,[env.SHOP_STRIPE_VAT_RATE])
 session={
  id:'cs_simulated',url:'https://checkout.stripe.com/demo',livemode:true,
  currency:'sek',amount_total:total*100,total_details:{amount_tax:total*20},
  metadata:options.metadata,payment_status:'paid',customer_details:{email:'demo@example.invalid'},
  collected_information:{shipping_details:{name:'Demo Test',address:{
   line1:'Testgatan 1',postal_code:'123 45',city:'Teststad',country:'SE'
  }}}
 }
 return session
})
const request=(query,init)=>route(new Request(origin+'/'+query,init),env,()=>db,()=>stripe)
const start=await request('',{method:'POST',headers:{origin},body})
assert.equal(start.status,200)
const checkout=await start.json()
const check=async()=> (await request('?check='+checkout.id)).json()
assert.equal((await check()).number,null)
const notify=async payment_status=>{
 const payload=JSON.stringify({type:'checkout.session.completed',livemode:true,data:{object:{...session,payment_status}}})
 const signature=stripe.webhooks.generateTestHeaderString({payload,secret:env.SHOP_WEBHOOK})
 const result=await request('?hook',{method:'POST',headers:{'stripe-signature':signature},body:payload})
 assert.equal(result.status,200)
}
await notify('unpaid')
assert.equal(mail.length+files.size,0)
assert.equal((await check()).number,null)
await notify('paid')
await notify('paid')
const receipt=await check()
assert.equal(receipt.total,total)
assert.equal(receipt.packs,n)
assert.match(receipt.number,/^TW[A-F0-9]{14}$/)
assert.equal(mail.length,1)
assert.ok(mail[0].subject.includes(receipt.number))
assert.ok(mail[0].text.includes(total+' kr'))
assert.deepEqual(mail[0].to,[session.customer_details.email])
assert.equal(mail[0].attachments.filter(f=>f.filename.startsWith('Namnlapp')).length,n)
const order=receipt.number+'.xml'
const pdfs=items.map((_,i)=>receipt.number+'_'+(i+1)+'.pdf')
assert.deepEqual([...files.keys()],[...pdfs,order])
const manifest=files.get(order).toString()
assert.match(manifest,/<PostalCode>12345<\/PostalCode>/)
assert.equal(manifest.split('<OrderLine>').length-1,n)
for(const file of pdfs){
 assert.ok(manifest.includes('<Printfile>'+file+'</Printfile>'))
 const pdf=await PDFDocument.load(files.get(file))
 assert.equal(pdf.getPageCount(),1)
 const {width,height}=pdf.getPage(0).getTrimBox()
 assert.deepEqual([width,height].map(v=>Math.round(v*25.4/72)),[30,13])
}
process.stdout.write(JSON.stringify({checkout,receipt}))
