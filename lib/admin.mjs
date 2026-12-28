const admins=new Map([
 ['svea@tuwie.se','4e52a018-8e3f-40c3-bc24-2e5be8d0db70'],
 ['cicci@tuwie.se','612f6722-6996-4932-80c7-74a512403725']
])
// Only used to authenticate the existing account when confirming a pending change.
const previous=new Map([
 ['svea@tuwie.se','svea.hallinder@gmail.com'],
 ['cicci@tuwie.se','cicci.wahl@gmail.com']
])
export async function confirmAddress(email,password,token){
 if(!allowed(email)||!token||typeof token!=='string')throw Error('Identity')
 const address=email.toLowerCase(),username=previous.get(address)
 if(!username)throw Error('Identity')
 const result=await identity('/token',new URLSearchParams({grant_type:'password',username,password}))
 const key=result.access_token
 if(!key)throw Error('Identity')
 const user=await identity('/user',undefined,key,'GET')
 if(!user.confirmed_at||user.id!==admins.get(address)||user.email?.toLowerCase()!==username)throw Error('Identity')
 const updated=await identity('/user',{email_change_token:token},key,'PUT')
 if(updated.id!==user.id||updated.email?.toLowerCase()!==address)throw Error('Identity')
 return result
}
const base='https://tuwie.se/.netlify/identity'
const name='__Host-tuwie'
export const cookie=(token='',age=0)=>name+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age
export function credential(req){
 return (req.headers.get('cookie')||'').split(/;\s*/).find(c=>c.startsWith(name+'='))?.slice(name.length+1)
}
export async function identity(path,data,token,method='POST'){
 const headers={}
 if(token)headers.Authorization='Bearer '+token
 const form=data instanceof URLSearchParams
 if(data)headers['Content-Type']=form?'application/x-www-form-urlencoded':'application/json'
 const r=await fetch(base+path,{method,headers,body:form?data.toString():JSON.stringify(data),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('Identity')
 return await r.json().catch(()=>({}))
}
export const allowed=email=>typeof email==='string'&&admins.has(email.toLowerCase())
export async function verified(token){
 if(!token||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))return false
 try{
  const user=await identity('/user',undefined,token,'GET')
  return !!user.id&&!!user.confirmed_at&&allowed(user.email)&&admins.get(user.email.toLowerCase())===user.id
 }catch{return false}
}
export async function authorized(req){
 if(req.headers.get('x-tuwie')!=='admin')return false
 if(req.method!=='GET'&&req.headers.get('origin')!==new URL(req.url).origin)return false
 return verified(credential(req))
}
