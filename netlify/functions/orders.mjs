import '../../public/pricing.js'
import '../../public/commerce.js'
import {authorized} from '../../lib/admin.mjs'
import {createHash} from 'node:crypto'
import {getStore} from '@netlify/blobs'

const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
const store=()=>getStore({name:'tuwie-test-135',consistency:'strong'})
function valid(item){
 if(item?.size!==3||item.qty!==3||typeof item.image!=='string'||!item.image.startsWith('data:image/png;base64,'))return false
 const png=Buffer.from(item.image.slice(22),'base64')
 return png.length>50 && png.subarray(0,8).toString('hex')==='89504e470d0a1a0a' && png.readUInt32BE(16)===709 && png.readUInt32BE(20)===307
}
export default async function orders(req){
 const url=new URL(req.url),id=url.searchParams.get('id'),method=req.method
 if(method==='GET'&&url.searchParams.has('mailReady'))return reply({ready:false})
 if(method==='POST'){
  if(process.env.SHOP_OPEN==='yes')return reply({},409)
  if(req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return reply({},403)
  const raw=await req.text()
  if(raw.length>3800000)return reply({},413)
  let data
  try{data=JSON.parse(raw)}catch{return reply({},400)}
  if(data?.saveDemo!==true||data?.format!=='T135')return reply({error:'Reload the shop'},409)
  if(!/^[a-f0-9]{32}$/.test(data.uid)||!Array.isArray(data.items)||!data.items.length||data.items.length>25||!data.items.every(valid)||data.fast!==false)return reply({},400)
  if(data.approval?.proof!==true||data.approval?.terms!==true||data.approval?.version!==Tuwie.version)return reply({},400)
  const uid=createHash('sha256').update(data.uid).digest('hex').slice(0,32)+'_135'
  const metadata={id:uid,total:Tuwie.cost(data.items.length),approval:{version:Tuwie.version,proof:true,terms:true,acceptedAt:new Date().toISOString()},time:Date.now(),fast:false,status:'Ny',lines:data.items.map((i,n)=>({size:3,qty:3,price:TuwiePricing.line(n),low:!!i.low}))}
  const db=store()
  await db.setJSON(uid,data.items.map(i=>i.image),{metadata,onlyIfNew:true})
  const saved=await db.getMetadata(uid)
  if(!saved)return reply({},503)
  return reply({number:'TEST'+uid.slice(0,10).toUpperCase(),mailed:false,time:saved.metadata.time})
 }
 if(!await authorized(req))return reply({},401)
 if(id&&!id.endsWith('_135'))return reply({},404)
 if(!id&&method!=='GET')return reply({},405)
 const db=store()
 if(!id){
  const {blobs}=await db.list()
  const records=[]
  for(let n=0;n<blobs.length;n+=10){
   const results=await Promise.all(blobs.slice(n,n+10).map(i=>db.getMetadata(i.key)))
   for(const r of results)if(r?.metadata)records.push(r.metadata)
  }
  return reply(records.sort((a,b)=>b.time-a.time))
 }
 if(!/^[0-9a-f]{32}_135$/.test(id))return reply({},400)
 const entry=await db.getWithMetadata(id,{type:'json'})
 if(!entry)return reply({},404)
 if(method==='GET')return reply(entry.data)
 if(method==='DELETE'){await db.delete(id);return reply({ok:true})}
 if(method==='PATCH'){
  const status=(await req.json().catch(()=>null))?.status
  if(!['Ny','Pågår','Klar'].includes(status))return reply({},400)
  const result=await db.setJSON(id,entry.data,{metadata:{...entry.metadata,status},onlyIfMatch:entry.etag})
  return reply({ok:result.modified},result.modified?200:409)
 }
 return reply({},405)
}
export const config={rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip']}}
