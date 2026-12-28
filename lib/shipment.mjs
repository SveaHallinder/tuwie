import {letter} from '../public/letter.mjs'
import {mailPanel} from './mail-panel.mjs'

// A packed job is not proof of dispatch. Only the authenticated operator marks it sent.
export async function notifyShipment(db,id,e,request=fetch,now=Date.now()){
 const order=await db.get('paid/'+id,{type:'json'})
 if(!order?.paid||order.id!==id||order.number!=='TW'+id.slice(0,14).toUpperCase()||order.status!=='Skickad'||!order.shippedAt)return false
 const key='shipping/'+id
 if(await db.get(key))return true
 if(!e.SHOP_RESEND||e.SHOP_EMAIL!=='kontakt@tuwie.se'||!['order@order.tuwie.se','Tuwie <order@order.tuwie.se>'].includes(e.SHOP_FROM))return false
 // Retry identical content under the same key only inside Resend's deduplication window.
 if(now-order.shippedAt>23*3600000||order.shippedAt>now)return false
 const draft=await db.get('cart/'+id,{type:'json'})
 if(!order.email||!draft?.images?.length||draft.images.length!==order.lines.length)return false
 const msg=letter({number:order.number,time:order.shippedAt,items:draft.images.map(mailPanel),test:false,shipment:true})
 const r=await request('https://api.resend.com/emails',{
 method:'POST',headers:{Authorization:'Bearer '+e.SHOP_RESEND,'Content-Type':'application/json','Idempotency-Key':'shipping/'+order.number},
 body:JSON.stringify({from:e.SHOP_FROM,to:[order.email],reply_to:e.SHOP_EMAIL,...msg}),signal:AbortSignal.timeout(8500),redirect:'error'})
 if(!r.ok||!(await r.json()).id)return false
 await db.setJSON(key,{time:now},{onlyIfNew:true})
 return true
}
