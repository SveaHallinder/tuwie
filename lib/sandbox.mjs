import '../public/pricing.js'
import '../public/commerce.js'
import Stripe from 'stripe'
export const hasSandbox=e=>!!(e.SHOP_TEST_STRIPE?.startsWith('sk_test_')&&e.SHOP_TEST_WEBHOOK?.startsWith('whsec_')&&e.SHOP_TEST_ORIGIN)
export async function sandbox(req,e,db,client=()=>new Stripe(e.SHOP_TEST_STRIPE)){
 const u=new URL(req.url)
 if(!hasSandbox(e)||u.origin!==e.SHOP_TEST_ORIGIN)return {status:403}
 const api=client()
 if(req.method==='POST'&&u.searchParams.has('hook')){
 let event
 try{event=api.webhooks.constructEvent(await req.text(),req.headers.get('stripe-signature'),e.SHOP_TEST_WEBHOOK)}catch{return {status:400}}
 if(event.livemode!==false)return {status:400}
 if(event.type!=='checkout.session.completed')return {ok:true}
 const s=event.data.object
 if(s.metadata?.purpose!=='tuwie_preview')return {ok:true}
 const packs=Number(s.metadata.packs)
 if(!Number.isInteger(packs)||packs<1||packs>10||!s.metadata.accepted_at)return {status:400}
 if(!s.id?.startsWith('cs_test_')||s.livemode!==false||s.amount_total!==Tuwie.cost(packs)*100||s.currency!=='sek'||s.payment_status!=='paid')return {status:400}
 await db.setJSON('test/'+s.id,{time:Date.now(),packs,acceptedAt:s.metadata.accepted_at,address:s.collected_information?.shipping_details?.address?.country==='SE'},{onlyIfNew:true})
 return {ok:true}
 }
 if(!u.searchParams.has('admin'))return {status:401}
 if(req.method==='GET'){
 const id=u.searchParams.get('session')
 if(!/^cs_test_[a-zA-Z0-9]{10,180}$/.test(id))return {status:400}
 const receipt=await db.get('test/'+id,{type:'json'})
 return {confirmed:!!receipt,sweden:!!receipt?.address,packs:receipt?.packs,total:receipt?Tuwie.cost(receipt.packs):null}
 }
 if(req.method!=='POST'||req.headers.get('origin')!==u.origin)return {status:403}
 const {packs,approval}=await req.json().catch(()=>({}))||{}
 if(!Number.isInteger(packs)||packs<1||packs>10||approval?.proof!==true||approval?.terms!==true||approval?.version!==Tuwie.version)return {status:400}
 const s=await api.checkout.sessions.create({mode:'payment',metadata:{purpose:'tuwie_preview',packs:String(packs),proof:'yes',custom_terms:'yes',terms_version:Tuwie.version,accepted_at:new Date().toISOString()},allowed_payment_method_types:['card','klarna','swish'],shipping_address_collection:{allowed_countries:['SE']},locale:'sv',
 line_items:[{price_data:{currency:'sek',unit_amount:Tuwie.cost(packs)*100,tax_behavior:'inclusive',product_data:{name:'Tuwie · TEST · '+packs*135+' namnlappar'}},quantity:1}],
 success_url:u.origin+'/admin?prov={CHECKOUT_SESSION_ID}',cancel_url:u.origin+'/admin?prov=avbrutet'})
 if(s.livemode!==false||!s.id.startsWith('cs_test_')||new URL(s.url).origin!=='https://checkout.stripe.com')throw Error()
 return {url:s.url}
}
