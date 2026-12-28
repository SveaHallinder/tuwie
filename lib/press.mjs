import {PDFDocument} from 'pdf-lib'
import {PNG} from 'pngjs'
import Sftp from 'ssh2-sftp-client'
export function normalize(image){
 if(typeof image!=='string'||!image.startsWith('data:image/png;base64,'))throw Error()
 const b=Buffer.from(image.slice(22),'base64')
 if(b.length<60||b.readUInt32BE(16)!==709||b.readUInt32BE(20)!==307||b[24]!==8||![2,6].includes(b[25])||b[28])throw Error()
 const png=PNG.sync.read(b)
 return PNG.sync.write(png).toString('base64')
}
export async function proof(image){
 const {data,width:w,height:h}=PNG.sync.read(Buffer.from(image,'base64'))
 const k=24,W=w+k*2,H=h+k*2,raw=Buffer.alloc(W*H*4)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const a=(Math.max(0,Math.min(h-1,y-k))*w+Math.max(0,Math.min(w-1,x-k)))*4
 raw.writeUInt32BE(data.readUInt32BE(a),(y*W+x)*4)
 }
 const doc=await PDFDocument.create(),u=72/25.4,page=doc.addPage([32*u,15*u])
 page.setTrimBox(u,u,30*u,13*u);page.setBleedBox(0,0,32*u,15*u)
 page.drawImage(await doc.embedPng(PNG.sync.write({width:W,height:H,data:raw})),{x:0,y:0,width:32*u,height:15*u})
 return Buffer.from(await doc.save())
}
const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function manifest(o,e){
 const a=o.ship.address
 if(!o.paid||a.country!=='SE'||!a.line1||!a.postal_code||!a.city||!o.ship.name)throw Error()
 const lines=o.images.map((_,i)=>'<OrderLine><ProductId>'+e.PREPRI_PRODUCT+'</ProductId><ArticleNumber/><DocumentName>'+o.number+'_'+(i+1)+'</DocumentName><Pages>1</Pages><QuantityOrdered>1</QuantityOrdered><Printfile>'+o.number+'_'+(i+1)+'.pdf</Printfile><Printfile2/></OrderLine>').join('')
 return '<?xml version="1.0" encoding="utf-8"?><Order><CustomerId>'+e.PREPRI_CUSTOMER+'</CustomerId><UserId>'+e.PREPRI_USER+'</UserId><CustomerNo/><EmailAddress>'+esc(e.SHOP_EMAIL)+'</EmailAddress><OrderReference>'+o.number+'</OrderReference><OrderComment/><DeliveryOptionId>'+e.PREPRI_DELIVERY+'</DeliveryOptionId><DeliveryAddress><RecipientLine1>'+esc(o.ship.name)+'</RecipientLine1><AddressLine1>'+esc(a.line1)+'</AddressLine1><AddressLine2>'+esc(a.line2)+'</AddressLine2><PostalCode>'+esc(a.postal_code.replaceAll(' ',''))+'</PostalCode><City>'+esc(a.city)+'</City><Country>SE</Country></DeliveryAddress><DeliverySmsNotification/><OrderLines>'+lines+'</OrderLines></Order>'
}
export const pressReady=e=>e.PREPRI_APPROVED==='yes'&&['CUSTOMER','USER','PRODUCT','DELIVERY'].every(k=>/^[1-9]\d*$/.test(e['PREPRI_'+k]))&&e.PREPRI_LOGIN&&e.PREPRI_PASSWORD&&/^[a-f0-9]{64}$/.test(e.PREPRI_HOST_SHA256)
export async function dispatch(o,e){
 if(!pressReady(e))throw Error()
 const xml=manifest(o,e),s=new Sftp()
 try{
 await s.connect({host:'drop.markbladet.se',port:2222,hostHash:'sha256',hostVerifier:hash=>hash===e.PREPRI_HOST_SHA256,username:e.PREPRI_LOGIN,password:e.PREPRI_PASSWORD,readyTimeout:7000,retries:0})
 for(const [i,image] of o.images.entries())await s.put(await proof(image),o.number+'_'+(i+1)+'.pdf')
 await s.put(Buffer.from(xml),o.number+'.xml')
 }finally{await s.end().catch(()=>{})}
}

// Customer guide pp. 23–24. Never infer dispatch or delivery from a file upload.
export async function lookup(number,e,request=fetch){
 if(!e.PREPRI_API_KEY||!e.PREPRI_CUSTOMER)return {state:'unconfigured'}
 if(!/^TW[A-F0-9]{14}$/.test(number))return {state:'mismatch'}
 try{
 const result=await request('https://markbladetdigitaltryck.powerinit.com/api/prepri/orderbyreference/'+number,{
 headers:{Authorization:'APIKEY '+e.PREPRI_API_KEY,CustomerId:e.PREPRI_CUSTOMER,Accept:'application/json'},
 redirect:'error',signal:AbortSignal.timeout(6000)})
 if(result.status===404)return {state:'missing'}
 if(!result.ok)return {state:'unavailable'}
 const record=await result.json()
 if(record.reference!==number||![-1,0,1,2].includes(record.status))return {state:'mismatch'}
 const date=Date.parse(record.statusChanged)
 return {state:['cancelled','received','printing','packed'][record.status+1],changed:Number.isFinite(date)?date:null}
 }catch{return {state:'unavailable'}}
}
