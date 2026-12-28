const shopUrl='/.netlify/functions/shop'
const trialParams=new URLSearchParams(location.search)
const stripeTrial=trialParams.get('stripeprov')==='1'
const trialOrder=trialParams.get('testorder')
const trialHeaders={'X-Tuwie':'admin','Content-Type':'application/json'}
const trialUrl=shopUrl+'?admin&sandbox'
let selling=false,shopSeller=''
const shopData=fetch(shopUrl,{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>r.ok?r.json():null).catch(()=>null)
const policyLinks='<a href="/kopvillkor" target="_blank" rel="noopener">Köpvillkor <svg class="ico ico-arrow-ne" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a> · <a href="/integritetspolicy" target="_blank" rel="noopener">Integritetspolicy <svg class="ico ico-arrow-ne" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></a>'
function receiptHtml(n,seller,email,total){
 const body=Tuwie.receipt(n,seller||'Tuwie (testläge)',email||'kontakt@tuwie.se',total)
 return body.map(text=>{const p=document.createElement('p');p.textContent=text;return p.outerHTML}).join('')+policyLinks
}
shopData.then(data=>{
 if(stripeTrial){
  selling=true
  document.querySelector('#studio p.pre').textContent='Stripe i testläge. Använd bara testuppgifter.'
  return
 }
 if(!data?.live)return
 shopSeller=data.seller||''
 selling=true
 const info=document.querySelector('.footPay span')
 if(info)info.lastChild.textContent=' Trygg betalning via Stripe'
 document.querySelector('#questions details:last-child').innerHTML='<summary>Hur betalar jag?</summary><p>Du betalar med kort hos Stripe. Vi skickar din orderbekräftelse via mejl.</p>'
 document.querySelector('#studio p.pre').textContent='Kontrollera stavning och bild före köp.'
 for(const el of document.querySelectorAll('#studio small'))if(el.textContent.includes('Vid testköp'))el.textContent='Använd bara bilder du får dela. Undvik känsliga uppgifter. När du går till betalning sparas designen hos Tuwie. Efter betalning skickas den till tryckeriet och visas i dina ordermejl.'
})
async function startPayment(approval){
 const items=[]
 for(const s of cart){const item=await renderPrint(s);for(let n=0;n<packs(s);n++)items.push(item)}
 if(items.some(i=>i.low))throw Error('low')
 if(JSON.stringify(items).length>3799000||items.length>10)throw Error('limit')
 if(stripeTrial){
  const res=await fetch(trialUrl,{method:'POST',headers:trialHeaders,body:JSON.stringify({packs:items.length,approval})})
  if(!res.ok)throw Error()
  const {url}=await res.json()
  if(new URL(url).origin!=='https://checkout.stripe.com')throw Error()
  location.assign(url)
  return
 }
 const key='tuwiePending',signature=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(cart))))).join('.')
 let pending=JSON.parse(sessionStorage.getItem(key)||'{}')
 if(pending.signature!==signature)pending={signature,uid:crypto.randomUUID().replaceAll('-','')}
 sessionStorage.setItem(key,JSON.stringify(pending))
 if(pending.id){
 const check=await fetch(shopUrl+'?check='+pending.id,{signal:AbortSignal.timeout(9000)})
 if(!check.ok)throw Error()
 if((await check.json()).number){location.assign('/?tack='+pending.id);return}
 }
 const r=await fetch(shopUrl,{signal:AbortSignal.timeout(25000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items,approval,uid:pending.uid,total:Tuwie.cost(items.length)})})
 if(r.status===413)throw Error('limit')
 if(r.status===410){sessionStorage.removeItem(key);throw Error('expired')}
 if(r.status===409){
 const {paid}=await r.json()
 if(/^[a-f0-9]{32}$/.test(paid)){sessionStorage.setItem(key,JSON.stringify({...pending,id:paid}));location.assign('/?tack='+paid);return}
 }
 if(!r.ok)throw Error()
 const {url,id}=await r.json()
 if(new URL(url).origin!=='https://checkout.stripe.com')throw Error()
 sessionStorage.setItem(key,JSON.stringify({...pending,id}))
 location.assign(url)
}
async function receiptStatus(){
 const id=trialOrder||trialParams.get('tack')
 if(trialOrder?!/^cs_test_[a-zA-Z0-9]{10,180}$/.test(id):!/^[a-f0-9]{32}$/.test(id))return
 const dialog=document.createElement('dialog')
 dialog.className='policyBox'
 dialog.innerHTML='<form method="dialog"><button aria-label="Stäng"><svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form><h2>Din beställning</h2><p>Vi kontrollerar betalningen. Betala inte igen.</p>'
 document.body.append(dialog);dialog.showModal()
 for(let n=0;n<12;n++){
 const data=await fetch(trialOrder?trialUrl+'&session='+id:shopUrl+'?check='+id,{headers:trialOrder?trialHeaders:{},signal:AbortSignal.timeout(4500)}).then(r=>r.ok?r.json():null).catch(()=>null)
 if(trialOrder&&data?.confirmed){
 dialog.querySelector('p').textContent='Stripe har bekräftat testköpet. Inga pengar dras. Inga mejl eller lappar skickas.'
 dialog.insertAdjacentHTML('beforeend',receiptHtml(data.packs))
 history.replaceState(null,'','/');return
 }
 if(!trialOrder&&data?.number){
 dialog.querySelector('p').textContent='Tack! Betalningen för '+data.number+' är bekräftad. Vi skickar en orderbekräftelse via mejl.'
 dialog.insertAdjacentHTML('beforeend',receiptHtml(data.packs,data.seller,data.email,data.total))
 const pending=JSON.parse(sessionStorage.getItem('tuwiePending')||'{}')
 if(pending.id===id){
 if(pending.signature===Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(cart))))).join('.')){cart=[];edit=-1;save();draw()}
 sessionStorage.removeItem('tuwiePending')
 }
 history.replaceState(null,'','/');return
 }
 await new Promise(resolve=>setTimeout(resolve,1500))
 }
 dialog.querySelector('p').textContent='Vi väntar på besked från Stripe. Ladda om sidan för att kontrollera status. Gör ingen ny betalning. Kontakta oss om du saknar bekräftelse.'
}
receiptStatus()
window.addEventListener('pageshow',event=>{
 if(event.persisted&&document.getElementById('realPay')){
 const panel=document.getElementById('purchase')
 panel.inert=false;panel.oncancel=null
 document.getElementById('realPay').disabled=!$('proofOk').checked||!$('termsOk').checked
 }
})
if(new URLSearchParams(location.search).get('avbruten')==='1'){
 history.replaceState(null,'',stripeTrial?'/?stripeprov=1#design':'/#design')
 shopData.then(()=>window.openBasket('Du är tillbaka i varukorgen. Kontrollera dina val innan du fortsätter.'))
}
