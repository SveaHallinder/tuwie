import {credential,verified} from '../../lib/admin.mjs'
import page from '../../lib/trial-page.mjs'
import {hasSandbox} from '../../lib/sandbox.mjs'
export default async function trial(req){
 const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY','Content-Type':'text/html; charset=utf-8'}
 if(req.method!=='GET'||!await verified(credential(req)))return new Response(null,{status:303,headers:{...headers,Location:'/admin?lista=paid'}})
 if(!hasSandbox(process.env)||new URL(req.url).origin!==process.env.SHOP_TEST_ORIGIN)return new Response('Testkassan är inte tillgänglig.',{status:503,headers})
 return new Response(page,{headers})
}
export const config={path:'/stripeprov'}
