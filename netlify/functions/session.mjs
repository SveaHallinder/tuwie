import {confirmAddress,identity,allowed,verified,authorized,cookie,credential} from '../../lib/admin.mjs'
function reply(status,set){
 const headers={'Cache-Control':'private, no-store'}
 if(set)headers['Set-Cookie']=set
 return Response.json({ok:status===200},{status,headers})
}
export default async function session(req){
 if(req.method==='GET')return reply(await authorized(req)?200:401)
 if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('x-tuwie')!=='admin')return reply(403)
 try{
  const raw=await req.text()
  if(raw.length>4096)return reply(400)
  const {action,email,password,token}=JSON.parse(raw)
  if(action==='logout'){
   if(credential(req))await identity('/logout',undefined,credential(req)).catch(()=>{})
   return reply(200,cookie())
  }
  if(action==='forgot'){
   if(allowed(email))await identity('/recover',{email})
   return reply(200)
  }
  if(typeof password!=='string'||password.length<12||Buffer.byteLength(password)>72)return reply(400)
  let result
  if(action==='email_change'){
   result=await confirmAddress(email,password,token)
  }else if(action==='login'&&allowed(email)){
   result=await identity('/token',new URLSearchParams({grant_type:'password',username:email,password}))
  }else if(token&&typeof token==='string'&&['invite','recovery'].includes(action)){
   result=await identity('/verify',action==='invite'?{type:'signup',token,password}:{type:'recovery',token})
  }else return reply(401)
  const key=result.access_token
  if(!await verified(key))return reply(401)
  if(action==='recovery')await identity('/user',{password},key,'PUT')
  return reply(200,cookie(key,Math.min(3600,Number(result.expires_in)||3600)))
 }catch{return reply(401)}
}
export const config={rateLimit:{windowLimit:15,windowSize:60,aggregateBy:['ip']}}
