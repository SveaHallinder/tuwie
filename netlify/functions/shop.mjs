import {notifyShipment} from '../../lib/shipment.mjs'
import {mailPanel} from '../../lib/mail-panel.mjs'
import {authorized} from '../../lib/admin.mjs'
import {sandbox,hasSandbox} from '../../lib/sandbox.mjs'
import {letter} from '../../public/letter.mjs'
import {getStore} from '@netlify/blobs'
import Stripe from 'stripe'
import {createHash} from 'node:crypto'
import {normalize,dispatch,pressReady,lookup} from '../../lib/press.mjs'
import {policies,sellerReady} from '../../lib/policies.mjs'
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const hash=s=>createHash('sha256').update(s).digest()
function readiness(e,origin){
 return [
 ['Butikens adress',origin===e.SHOP_ORIGIN],

 ['Stripe och betalningsbesked',!!(e.SHOP_STRIPE?.startsWith('sk_live_')&&e.SHOP_WEBHOOK?.startsWith('whsec_'))],
 ['Svensk momssats i Stripe',/^txr_[a-zA-Z0-9]+$/.test(e.SHOP_STRIPE_VAT_RATE||'')],
 ['Ordermejl',!!(e.SHOP_RESEND&&e.SHOP_FROM&&e.SHOP_EMAIL)],
 ['Säljare och kontaktuppgifter',!!(e.SHOP_SELLER&&e.SHOP_ADDRESS&&e.SHOP_PHONE&&e.SHOP_EMAIL)],
 ['Moms 25 % ingår i priserna',e.SHOP_VAT==='included'],
 [e.SHOP_VAT_STATUS==='pending'?'Inväntar momsbeslut · organisationsnummer för säljstart':'Organisationsnummer och momsnummer',sellerReady(e)],
 ['Integritet och lagring',!!(e.SHOP_RETENTION&&e.SHOP_TRANSFERS)],
 ['Markbladets uppgifter och godkänt prov',!!pressReady(e)],
 ['Markbladet har bekräftat skarp produktion',e.PREPRI_LIVE==='yes'],
 ['Slutkontroll godkänd',e.SHOP_APPROVED==='yes'],
 ['Försäljning aktiverad',e.SHOP_OPEN==='yes']]
}
async function mail(o,e){
 const message=letter({number:o.number,time:o.time,test:false,terms:o.terms,items:o.images.map((image,i)=>({...mailPanel(image),price:o.lines[i].price})),firstName:o.firstName})
 message.html=message.html.replaceAll('https://tuwie.netlify.app/',e.SHOP_ORIGIN+'/')
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+e.SHOP_RESEND,'Content-Type':'application/json','Idempotency-Key':'receipt/'+o.number},body:JSON.stringify({from:e.SHOP_FROM,reply_to:e.SHOP_EMAIL,to:[o.email],...message}),signal:AbortSignal.timeout(9000)})
 if(!r.ok||!(await r.json()).id)throw Error()
}
const draftTotal=draft=>TuwieHistory.prices(draft).reduce((a,b)=>a+b,0)
export async function paid(db,s,e,send=mail,print=dispatch){
 const id=s.metadata?.tuwie
 if(!/^[a-f0-9]{32}$/.test(id))return
 const draft=await db.get('cart/'+id,{type:'json'})
 if(!draft||draft.session!==s.id||!s.livemode||s.currency!=='sek'||s.amount_total!==draftTotal(draft)*100||s.payment_status!=='paid')throw Error()
 const ship=s.collected_information?.shipping_details,email=s.customer_details?.email
 if(ship?.address?.country!=='SE'||!email)throw Error()
 const number='TW'+id.slice(0,14).toUpperCase(),key='paid/'+id
 const info={id,number,vatOre:draft.vatOre,total:s.amount_total/100,approval:draft.approval,time:Date.now(),status:'Ny',lines:TuwieHistory.prices(draft).map(price=>({size:3,qty:3,price})),paid:true}
 await db.setJSON(key,{...info,terms:draft.terms,ship:{name:ship.name,address:ship.address},email},{onlyIfNew:true,metadata:info})
 const o={...draft,...await db.get(key,{type:'json'})}
 const jobs=await Promise.allSettled(['mail','print'].map(async task=>{
 const name=task+'/'+id
 if(await db.get(name))return
 if(task==='mail'){
 if(Date.now()-o.time>23*3600000)throw Error()
 await send({...o,firstName:s.customer_details?.name},e)
 }else{
 if(!pressReady(e)||e.PREPRI_LIVE!=='yes')throw Error()
 const claim=await db.setJSON('attempt/'+id,{time:Date.now()},{onlyIfNew:true})
 if(!claim.modified)throw Error()
 await print(o,e)
 }
 await db.setJSON(name,{time:Date.now()})
 }))
 if(jobs.some(j=>j.status==='rejected'))throw Error()
}
export async function route(req,e,store=()=>getStore({name:'tuwie-purchases',consistency:'strong'}),stripe=()=>new Stripe(e.SHOP_STRIPE)){
 const u=new URL(req.url),q=u.searchParams,live=readiness(e,u.origin).every(([,ready])=>ready)
 if(q.has('sandbox')&&!q.has('admin')){
 if(!q.has('hook')||req.method!=='POST')return reply({},401)
 const result=await sandbox(req,e,store())
 return reply(result,result.status||200)
 }
 if(q.has('admin')){
 if(!await authorized(req))return reply({},401)
 if(q.has('sandbox')){
 if(q.has('hook'))return reply({},400)
 const result=await sandbox(req,e,store())
 return reply(result,result.status||200)
 }
 if(q.has('readiness')&&req.method==='GET')return reply({checks:readiness(e,u.origin),statusApi:!!e.PREPRI_API_KEY,sandboxReady:hasSandbox(e)&&u.origin===e.SHOP_TEST_ORIGIN})
 const db=store(),id=q.get('id')
 if(!id&&req.method==='GET'){
 const [orders,mail,print,shipping]=await Promise.all(['paid','mail','print','shipping'].map(async name=>(await db.list({prefix:name+'/'})).blobs))
 const notices=new Set(shipping.map(b=>b.key.slice(9)))
 const sent=new Set(mail.map(b=>b.key.slice(5))),uploaded=new Set(print.map(b=>b.key.slice(6)))
 const list=[]
 for(let i=0;i<orders.length;i+=12){
 const batch=await Promise.all(orders.slice(i,i+12).map(b=>db.getMetadata(b.key)))
 for(const row of batch)if(row?.metadata){
 const item=row.metadata
 list.push({...item,deliveryMail:notices.has(item.id),mail:sent.has(item.id),print:uploaded.has(item.id)})
 }
 }
 return reply(list.sort((a,b)=>b.time-a.time))
 }
 if(!/^[a-f0-9]{32}$/.test(id))return reply({},400)
 const row=await db.getWithMetadata('paid/'+id,{type:'json'})
 if(!row)return reply({},404)
 if(q.has('press')&&req.method==='GET')return reply(await lookup(row.data.number,e))
 const notice=async()=>reply({deliveryMail:await notifyShipment(db,id,e).catch(()=>false)})
 if(req.method==='POST'&&q.has('retryShipment')){
 if(req.headers.get('origin')!==u.origin||!row.data.shippedAt)return reply({},403)
 return notice()
 }
 if(req.method==='PATCH'){
 const {status,confirmed}=await req.json()
 if(!['Ny','Pågår','Klar','Skickad'].includes(status))return reply({},400)
 if(row.data.shippedAt)return reply({},409)
 const shippedAt=status==='Skickad'?Date.now():null
 if(shippedAt&&(!row.data.paid||confirmed!==true||req.headers.get('origin')!==u.origin))return reply({},403)
 const result=await db.setJSON('paid/'+id,{...row.data,status,shippedAt},{metadata:{...row.metadata,status,shippedAt},onlyIfMatch:row.etag})
 if(!result.modified)return reply({},409)
 return shippedAt?notice():reply({})
 }
 if(req.method!=='GET')return reply({},405)
 const draft=await db.get('cart/'+id,{type:'json'})
 return reply({...row.data,deliveryMail:!!await db.get('shipping/'+id),terms:row.data.terms||draft?.terms,removed:!draft,images:(draft?.images||[]).map(b=>'data:image/png;base64,'+b),mail:!!await db.get('mail/'+id),print:!!await db.get('print/'+id)})
 }
 if(req.method==='GET'){
 if(q.has('check')){
 const id=q.get('check')
 if(!/^[a-f0-9]{32}$/.test(id))return reply({},400)
 const r=await store().getMetadata('paid/'+id)
 if(!r?.metadata)return reply({number:null})
 const {seller,email}=policies(e,live)
 return reply({number:r.metadata.number,packs:r.metadata.lines.length,total:r.metadata.total,seller,email})
 }
 return reply(policies(e,live))
 }
 if(req.method!=='POST')return reply({},405)
 if(q.has('hook')){
 if(u.origin!==e.SHOP_ORIGIN||!e.SHOP_WEBHOOK||!e.SHOP_STRIPE)return reply({},503)
 let event
 try{event=stripe().webhooks.constructEvent(await req.text(),req.headers.get('stripe-signature'),e.SHOP_WEBHOOK)}catch{return reply({},400)}
 if(!event.livemode)return reply({})
 const s=event.data.object
 if(event.type==='checkout.session.completed'&&s.payment_status==='paid')await paid(store(),s,e)
 if(event.type==='checkout.session.expired'&&/^[a-f0-9]{32}$/.test(s.metadata?.tuwie)){
 const db=store(),id=s.metadata.tuwie
 if((await db.get('cart/'+id,{type:'json'}))?.session===s.id&&!await db.getMetadata('paid/'+id)){await db.setJSON('expired/'+id,{time:Date.now()});await db.delete('cart/'+id);await db.delete('approval/'+id)}
 }
 return reply({})
 }
 if(!live||req.headers.get('origin')!==u.origin)return reply({},403)
 const raw=await req.text()
 if(raw.length>3800000)return reply({},413)
 let payload
 try{payload=JSON.parse(raw)}catch{return reply({},400)}
 const {uid,items,approval}=payload||{}
 if(approval?.proof!==true||approval?.terms!==true||approval?.version!==Tuwie.version)return reply({},400)
 if(!/^[a-f0-9]{32}$/.test(uid)||!Array.isArray(items)||!items.length||items.length>10||items.some(i=>!i||i.low||i.size!==3||i.qty!==3))return reply({},400)
 if(payload.total!==Tuwie.cost(items.length))return reply({priceChanged:true},409)
 let images
 try{images=items.map(i=>normalize(i.image))}catch{return reply({invalidImage:true},400)}
 if(images.join('').length>3799000)return reply({},413)
 const db=store()
 const id=hash(uid+JSON.stringify(images)).toString('hex').slice(0,32)
 const key='cart/'+id
 if(await db.getMetadata('paid/'+id))return reply({paid:id},409)
 if(await db.getMetadata('expired/'+id))return reply({expired:true},410)
 const prior=await db.get(key,{type:'json'})
 if(prior){
 const session=await stripe().checkout.sessions.retrieve(prior.session)
 if(!session.livemode||session.metadata?.tuwie!==id||session.amount_total!==draftTotal(prior)*100||session.currency!=='sek')throw Error()
 if(session.payment_status==='paid'||session.status==='complete')return reply({paid:id},409)
 if(session.status==='expired'||draftTotal(prior)!==payload.total||!prior.approval)return reply({expired:true},410)
 if(session.status!=='open'||!session.url)throw Error()
 return reply({url:session.url,id})
 }
 const client=stripe()
 const rate=await client.taxRates.retrieve(e.SHOP_STRIPE_VAT_RATE)
 if(!rate.active||!rate.livemode||!rate.inclusive||rate.percentage!==25||rate.country!=='SE'||rate.id!==e.SHOP_STRIPE_VAT_RATE)
  return reply({error:'Kontrollera svensk moms i Stripe.'},503)
 const acceptance={proof:true,terms:true,version:Tuwie.version,termsDigest:hash(JSON.stringify(policies(e,true).terms)).toString('hex'),acceptedAt:new Date().toISOString()}
 await db.setJSON('approval/'+id,acceptance,{onlyIfNew:true})
 const accepted=await db.get('approval/'+id,{type:'json'})
 const session=await client.checkout.sessions.create({mode:'payment',payment_method_types:['card'],shipping_address_collection:{allowed_countries:['SE']},locale:'sv',metadata:{tuwie:id,vat_sek_ore:String(Tuwie.vatOre(payload.total)),vat_percent:'25',proof:'yes',custom_terms:'yes',terms_version:accepted.version,terms_digest:accepted.termsDigest,accepted_at:accepted.acceptedAt},line_items:[{tax_rates:[rate.id],price_data:{currency:'sek',unit_amount:Tuwie.cost(images.length)*100,tax_behavior:'inclusive',product_data:{name:'Tuwie · '+images.length+' paket · '+images.length*135+' namnlappar',description:'30 × 13 mm · Tre ark i A5 per paket · 25 % moms och brevfrakt i Sverige ingår'}},quantity:1}],success_url:u.origin+'/?tack='+id,cancel_url:u.origin+'/?avbruten=1#design'},{idempotencyKey:'checkout/'+id})
 if(!session.url||!session.livemode||session.amount_total!==payload.total*100||
    session.total_details?.amount_tax!==Tuwie.vatOre(payload.total))throw Error()
 await db.setJSON(key,{session:session.id,images,vatOre:Tuwie.vatOre(payload.total),prices:images.map((_,i)=>TuwiePricing.line(i)),approval:accepted,terms:policies(e,true).terms},{onlyIfNew:true})
 if((await db.get(key,{type:'json'}))?.session!==session.id)throw Error()
 return reply({url:session.url,id})
}
export default async req=>{try{return await route(req,process.env)}catch{return reply({error:'Kunde inte slutföra åtgärden'},503)}}
