import {getStore} from '@netlify/blobs'
const retention=30*24*60*60*1000
export async function cleanup(db,demos,now=Date.now()){
 const due=time=>Number.isSafeInteger(time)&&time>0&&time<=now-retention
 for(const [store,opts] of [[db,{prefix:'paid/'}],[demos,{}]]){
  const {blobs}=await store.list(opts)
  for(let i=0;i<blobs.length;i+=8){
   await Promise.all(blobs.slice(i,i+8).map(async({key})=>{
    const row=await store.getMetadata(key)
    if(!row)return
    if(store===demos){
     if(/^[a-f0-9]{32}_135$/.test(key)&&due(row.metadata.time))await store.delete(key)
     return
    }
    if(!/^paid\/[a-f0-9]{32}$/.test(key)||!due(row.metadata.shippedAt)||row.metadata.purgedAt)return
    const id=key.slice(5)
    const current=await db.getWithMetadata(key,{type:'json'})
    if(!current||!due(current.data.shippedAt))return
    await db.delete('cart/'+id)
    await db.delete('approval/'+id)
    await db.setJSON(key,{...current.data,purgedAt:now},{metadata:{...current.metadata,purgedAt:now},onlyIfMatch:current.etag})
   }))
  }
 }
}
export default async function(){
 const store=name=>getStore({name,consistency:'strong'})
 await cleanup(store('tuwie-purchases'),store('tuwie-test-135'))
}
export const config={schedule:'15 * * * *'}
