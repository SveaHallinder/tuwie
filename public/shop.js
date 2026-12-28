const shopUrl='/.netlify/functions/shop'
let selling=false
const shopData=fetch(shopUrl,{cache:'no-store',signal:AbortSignal.timeout(12000)}).then(r=>r.ok?r.json():null).catch(()=>null)
const policyLinks='<button type="button" class="quiet" onclick="readPolicy(\'terms\')">Köpvillkor ↗</button> · <button type="button" class="quiet" onclick="readPolicy(\'privacy\')">Integritet ↗</button>'
async function readPolicy(key){
 const data=await shopData,box=document.createElement('dialog')
 box.className='policyBox'
 box.innerHTML='<form method="dialog"><button aria-label="Stäng">×</button></form><h2>'+(key==='terms'?'Köpvillkor':'Integritet')+'</h2>'
 for(const [title,copy] of data?.[key]||[['Informationen kunde inte hämtas','Ladda om och försök igen.']]){
 const h=document.createElement('h3'),p=document.createElement('p')
 h.textContent=title;p.textContent=copy;box.append(h,p)
 }
 box.onclose=()=>box.remove();document.body.append(box);box.showModal()
}
shopData.then(data=>{
 if(!data?.live)return
 selling=true
 document.querySelector('#questions details:last-child').innerHTML='<summary>Hur betalar jag?</summary><p>Du betalar med kort hos Stripe. Vi skickar din orderbekräftelse via mejl.</p>'
 document.querySelector('footer small').textContent='© Tuwie · '+data.terms[0][1]
 document.querySelector('#studio p.pre').textContent='Kontrollera stavning och bild före köp.'
 for(const el of document.querySelectorAll('#studio small'))if(el.textContent.includes('Vid testköp'))el.textContent='Bilden sparas i varukorgen på enheten. Vid köp skickar vi den färdiga designen till tryckeriet.'
})
async function startPayment(){
 const items=[]
 for(const s of cart)items.push(await renderPrint(s))
 if(items.some(i=>i.low))throw Error('low')
 if(JSON.stringify(items).length>3799000||items.length>10)throw Error('limit')
 const key='tuwiePending',signature=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(cart))))).join('.')
 let pending=JSON.parse(sessionStorage.getItem(key)||'{}')
 if(pending.signature!==signature)pending={signature,uid:crypto.randomUUID().replaceAll('-','')}
 sessionStorage.setItem(key,JSON.stringify(pending))
 if(pending.id){
 const check=await fetch(shopUrl+'?check='+pending.id,{signal:AbortSignal.timeout(9000)})
 if(!check.ok)throw Error()
 if((await check.json()).number){location.assign('/?tack='+pending.id);return}
 }
 const r=await fetch(shopUrl,{signal:AbortSignal.timeout(25000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items,uid:pending.uid,total:TuwiePricing.total(items.length)})})
 if(r.status===413)throw Error('limit')
 if(r.status===410){sessionStorage.removeItem(key);throw Error('expired')}
 if(r.status===409){
 const {paid}=await r.json()
 if(/^[a-f0-9]{32}$/.test(paid)){location.assign('/?tack='+paid);return}
 }
 if(!r.ok)throw Error()
 const {url,id}=await r.json()
 if(new URL(url).origin!=='https://checkout.stripe.com')throw Error()
 sessionStorage.setItem(key,JSON.stringify({...pending,id}))
 location.assign(url)
}
async function receiptStatus(){
 const id=new URLSearchParams(location.search).get('tack')
 if(!/^[a-f0-9]{32}$/.test(id))return
 const dialog=document.createElement('dialog')
 dialog.className='policyBox'
 dialog.innerHTML='<form method="dialog"><button aria-label="Stäng">×</button></form><h2>Din beställning</h2><p>Vi kontrollerar betalningen. Betala inte igen.</p>'
 document.body.append(dialog);dialog.showModal()
 for(let n=0;n<12;n++){
 const data=await fetch(shopUrl+'?check='+id,{signal:AbortSignal.timeout(4500)}).then(r=>r.ok?r.json():null).catch(()=>null)
 if(data?.number){
 dialog.querySelector('p').textContent='Tack! Betalningen för '+data.number+' är bekräftad. Vi skickar en orderbekräftelse via mejl.'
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
 document.getElementById('realPay').disabled=false
 }
})
if(new URLSearchParams(location.search).get('avbruten')==='1'){
 history.replaceState(null,'','/#design')
 shopData.then(()=>window.openBasket('Du är tillbaka i varukorgen. Kontrollera dina val innan du fortsätter.'))
}
