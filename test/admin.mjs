import assert from 'node:assert/strict'
import session from '../netlify/functions/session.mjs'
import {authorized} from '../lib/admin.mjs'
import orders from '../netlify/functions/orders.mjs'
const origin='https://tuwie.netlify.app'
let user={email:'svea@tuwie.se',id:'4e52a018-8e3f-40c3-bc24-2e5be8d0db70',confirmed_at:'today'}
global.fetch=async (url,options)=>{
 if(url.endsWith('/user'))return Response.json(user)
 return Response.json({access_token:'test.mock.jwt',expires_in:3600})
}
const post=(action,email=user.email)=>session(new Request(origin,{method:'POST',headers:{origin,'X-Tuwie':'admin'},body:JSON.stringify({action,email,token:'fake',password:'fake-password-123'})}))
for(const email of ['svea@tuwie.se','cicci@tuwie.se']){
 user.email=email
 if(email==='cicci@tuwie.se')user.id="612f6722-6996-4932-80c7-74a512403725"
 for(const action of ['login','invite','recovery','forgot','logout']){
 const r=await post(action)
 assert.equal(r.status,200)
 if(action!=='forgot')assert.match(r.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Strict/)
 }
}
const headers={'X-Tuwie':'admin',cookie:'__Host-tuwie=test.mock.jwt'}
const request=new Request(origin,{headers})
assert(await authorized(request))
assert(!await authorized(new Request(origin,{headers:{...headers,origin:'https://example.com'},method:'PATCH'})))
user.confirmed_at=null
assert(!await authorized(request))
user.confirmed_at='today'
user.email='unauthorized@example.com'
assert(!await authorized(request))
assert.equal((await orders(request)).status,401)
assert.equal((await post('login')).status,401)
assert.equal((await post('invite')).status,401)
// A password, an email change link and the matching existing account are required.
const accounts=[['svea@tuwie.se', 'svea.hallinder@gmail.com', '4e52a018-8e3f-40c3-bc24-2e5be8d0db70'], ['cicci@tuwie.se', 'cicci.wahl@gmail.com', '612f6722-6996-4932-80c7-74a512403725']]
for(const [address,previous,id] of accounts){
 let current=previous,identityId=id,updates=0
 global.fetch=async (url,options)=>{
  if(url.endsWith('/token')){
   assert.equal(new URLSearchParams(options.body).get('username'),previous)
   return Response.json({access_token:'test.mock.jwt',expires_in:3600})
  }
  assert(url.endsWith('/user'))
  if(options.method==='PUT'){
   updates++
   assert.deepEqual(JSON.parse(options.body),{email_change_token:'fake'})
   current=address
  }
  return Response.json({email:current,id:identityId,confirmed_at:'today'})
 }
 assert.equal((await post('login',previous)).status,401)
 assert.equal((await post('email_change','unknown@example.org')).status,401)
 identityId='unrelated'
 assert.equal((await post('email_change',address)).status,401)
 assert.equal(updates,0)
 identityId=id
 assert.equal((await post('email_change',address)).status,200)
 assert.equal(updates,1)
 assert.equal((await post('email_change',address)).status,401)
 assert.equal(updates,1)
}
console.log('PASS admin')
