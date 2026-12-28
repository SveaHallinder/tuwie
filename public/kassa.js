;(()=>{
const panel=document.createElement('dialog')
panel.id='purchase'
panel.setAttribute('aria-labelledby','purchaseTitle')
document.body.append(panel)
let express=false,removed,receipt,fields={},card='ok'
const total=()=>Tuwie.cost(packCount())
const count=()=>135*packCount()
const rowPrice=(s,i)=>addedPrice(packs(s),cart.slice(0,i).reduce((n,v)=>n+packs(v),0))+' kr'
const fee=()=>0
const row=(a,b)=>'<div class="pair"><span>'+a+'</span><span>'+b+'</span></div>'
const btn=(a,t,c='quiet')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>'
const close=btn('close','<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="srBuy">Stäng</span>','xBuy')
const money=()=>row(packCount()+' paket · '+count()+' st',total()+' kr')+row('Brev inom Sverige','Fri frakt')+'<div class="sumBuy">'+row('Totalt inkl. moms',total()+fee()+' kr')+'</div>'+row('Varav moms (25 %)',Tuwie.sek(Tuwie.vatOre(total()+fee())))
const product=(s,i,change)=>'<div class="itemBuy"><div class="sampleBuy">'+label(s)+'</div><div>'+row('<b>'+options.sizes[s.sizes]+' · '+packs(s)*135+' st</b>','<b>'+rowPrice(s,i)+'</b>')+'<small>'+measures[s.sizes]+' · '+(s.photo?'Egen bild':s.icons===6?'Utan motiv':options.icons[s.icons])+'</small>'+(change?'<div class="controlsBuy">'+btn('edit'+i,'Ändra')+btn('del'+i,'Ta bort')+'</div>':'')+'</div></div>'
// Only the editable basket uses the name as its heading.
function basketItem(s,i){
 const title=document.createElement('b')
 title.className='basketName'
 title.textContent=s.photo&&s.full?'Egen bild':[s.name,s.second].map(part=>part?.trim()).filter(Boolean).join(' ')
 const motif=s.photo?'Egen bild':s.icons===6?'Utan motiv':options.icons[s.icons]
 return '<div class="itemBuy"><div class="sampleBuy">'+label(s)+'</div><div>'+
  row(title.outerHTML,'<b>'+rowPrice(s,i)+'</b>')+
  '<small class="basketSpec"><span>'+packs(s)+' paket · '+135*packs(s)+' namnlappar</span><span>'+measures[s.sizes]+' · '+motif+'</span></small>'+
  '<div class="controlsBuy">'+btn('edit'+i,'Ändra')+btn('del'+i,'Ta bort')+'</div></div></div>'
}
const list=change=>cart.map((s,i)=>change?basketItem(s,i):product(s,i,false)).join('')
const banner='<div class="testBuy">Testläge · Ingen betalning eller leverans</div>'
function render(page,body){
 panel.className=page
 panel.innerHTML=body
 if(!panel.open)panel.showModal()
 $('purchaseTitle').tabIndex=-1
 $('purchaseTitle').focus({preventScroll:true})
 panel.scrollTop=0
}
function basket(msg=''){
 render('drawerBuy','<div class="topBuy">'+close+'<h2 id="purchaseTitle">Din <em>varukorg</em></h2></div><div class="scrollBuy">'+(msg?'<div class="feedbackBuy" role="status"><svg class="ico ico-check" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>'+msg+'</span>'+(removed?btn('undo','Ångra'):'')+'</div>':'')+(cart.length?list(true)+'<p>Två paket för 349&nbsp;kr gäller även med olika namn.</p>'+btn('new','<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Skapa en till','moreBuy'):'<div class="emptyBuy">'+icon(defaultMotif)+'<h2>Här var det tomt</h2><p>Välj ett motiv och skriv ett namn.</p>'+btn('new','Skapa namnlappar <svg class="ico ico-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>','cta')+'</div>')+'</div>'+(cart.length?'<div class="baseBuy">'+row('<b>Delsumma · '+count()+' lappar</b>','<b>'+total()+' kr</b>')+'<small>25 % moms och brevfrakt i Sverige ingår.</small>'+btn('pay',selling?'Till kassan <svg class="ico ico-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>':'Till testkassan <svg class="ico ico-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>','cta')+btn('close','Fortsätt designa')+'</div>':''))
}
window.openBasket=msg=>{removed=null;basket(msg)}
const inputs=[['mail','Mejladress','alma@example.com'],['person','Förnamn och efternamn','Alma Lind'],['street','Gatuadress','Exempelvägen 12'],['zip','Postnummer','123 45'],['city','Ort','Stockholm']]
const addressFields={
 mail:['email','email','Skriv en giltig mejladress.'],
 person:['name','text','Skriv förnamn och efternamn.'],
 street:['street-address','text','Skriv gatuadress och nummer.'],
 zip:['postal-code','numeric','Skriv fem siffror, exempelvis 123 45.'],
 city:['address-level2','text','Skriv ort.']
}
function field([id,text,value]){
 const [autocomplete,mode]=addressFields[id]
 const constraints=id==='mail'?'type="email" pattern=".+@.+[.].+"':id==='zip'?'pattern="[0-9]{3} ?[0-9]{2}"':'pattern=".*[^ ].*"'
 return `<div class="f${id}"><label for="buy${id}">${text}</label>
 <input id="buy${id}" autocomplete="${autocomplete}" inputmode="${mode}" required maxlength="${id==='zip'?6:90}" placeholder="${value}" ${constraints} aria-describedby="hint${id}">
 <small id="hint${id}" class="fieldHint" role="alert"></small></div>`
}
function validateField(id){
 const input=$('buy'+id)
 const invalid=!input.validity.valid||!input.value.trim()
 input.setAttribute('aria-invalid',String(invalid))
 $('hint'+id).textContent=invalid?addressFields[id][2]:''
 return !invalid
}
function bindAddress(){
 for(const [id] of inputs){
  const input=$('buy'+id)
  input.value=fields[id]||''
  input.onblur=()=>validateField(id)
  input.oninput=()=>{if(input.getAttribute('aria-invalid')==='true')validateField(id)}
 }
}
const choice=(name,value,selected,title,caption,right)=>'<label class="pickBuy"><input type="radio" name="'+name+'" value="'+value+'" '+(selected?'checked':'')+'><span>'+title+'<small>'+caption+'</small></span><b>'+right+'</b></label>'
const approvals='<label class="approval"><input required type="checkbox" id="proofOk"><span>'+Tuwie.approval+'</span></label><label class="approval"><input required type="checkbox" id="termsOk"><span>'+Tuwie.notice+'</span></label>'+policyLinks
const accepted=()=>$('proofOk').checked&&$('termsOk').checked
function lock(id){
 const update=()=>$(id).disabled=!accepted()
 $('proofOk').onchange=$('termsOk').onchange=update
 update()
}
function checkout(){
 if(selling){
 render('fullBuy',(stripeTrial?banner:'')+'<div class="mastBuy">'+btn('close','<svg class="ico ico-arrow-back" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg> Butiken','backBuy')+'<span class="word">Tuwie</span>'+close+'</div><div class="receiptBuy"><h2 id="purchaseTitle">Din beställning</h2><div class="summaryBuy">'+list(false)+money()+'</div><p id="checkoutSeller"></p><p>'+Tuwie.delivery+' Du fyller i adressen och betalar hos Stripe.</p>'+approvals+'<p role="alert" id="errPay"></p><button id="realPay" class="cta">Betala · '+total()+'&nbsp;kr <svg class="ico ico-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div>')
 $('checkoutSeller').textContent=stripeTrial?'Testköp hos Tuwie':shopSeller
 lock('realPay')
 $('realPay').onclick=async e=>{
 if(!accepted()){$('errPay').textContent='Godkänn villkoren och designen först.';return}
 const b=e.currentTarget;b.disabled=true;panel.setAttribute('aria-busy','true');panel.inert=true;panel.oncancel=e=>e.preventDefault()
 try{await startPayment({proof:true,terms:true,version:Tuwie.version})}catch(err){
 panel.removeAttribute('aria-busy');panel.inert=false;panel.oncancel=null;b.disabled=false
 $('errPay').textContent=err.message==='expired'?'Din tidigare betalningslänk har gått ut. Klicka på Betala igen för att skapa en ny.':err.message==='low'?'Välj en bild med högre upplösning.':err.message==='limit'?'Dela upp köpet i mindre beställningar.':'Betalningen kunde inte öppnas. Kontrollera din order innan du försöker igen.'
 }
 }
 return
 }
 render('fullBuy',banner+'<div class="mastBuy">'+btn('cart','<svg class="ico ico-arrow-back" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg> Varukorg','backBuy')+'<span class="word">Tuwie</span>'+close+'</div><div class="layoutBuy"><form id="formBuy" novalidate><h2 id="purchaseTitle">Kassa</h2><div class="headingBuy"><h3>Leveransadress</h3>'+btn('fill','Fyll i testuppgifter')+'</div><div class="fieldsBuy">'+inputs.map(field).join('')+'</div><small>Använd påhittade uppgifter. Adressen stannar i webbläsaren.</small><div id="mailOpt"></div><h3>Frakt inom Sverige</h3>'+choice('ship','normal',!express,'Brev','Ej spårbart. Produktion 3–5 arbetsdagar, därefter postgång.','0 kr')+'<h3>Betalning</h3>'+choice('card','ok',card==='ok','Testkort •••• 4242','Simulerar ett godkänt köp','<svg class="ico ico-check" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>')+choice('card','fail',card==='fail','Testkort •••• 0002','Simulerar en nekad betalning','')+'<div id="declineBuy" role="alert"></div><div class="demoSave"><label><input id="saveDemo" type="checkbox"> Jag samtycker till att Tuwie sparar testordern i 30 dygn</label><small>Valfritt. Text och bild sparas i orderpanelen. Använd bara påhittade namn och testbilder. Du kan ångra dig genom att mejla kontakt@tuwie.se med testorderns nummer.</small></div>'+approvals+'<button class="cta" id="finishBuy"></button><small>Testköpet tömmer varukorgen. Du kan återställa den direkt efteråt.</small></form><aside class="summaryBuy"><div class="headingBuy"><h3>Din beställning</h3>'+btn('cart','Ändra')+'</div>'+list(false)+'<div aria-live="polite" id="moneyBuy"></div><small>Exempelpris. Ingen betalning görs.</small></aside></div>')
 bindAddress()
 update()
 lock('finishBuy')
 $('formBuy').onsubmit=async e=>{
 e.preventDefault()
 if(!accepted())return
 const errors=inputs.filter(([id])=>!validateField(id))
 if(errors.length){$('buy'+errors[0][0]).focus();return}
 if(card==='fail'){$('declineBuy').textContent='Testbetalningen nekades. Välj kortet som slutar på 4242 och försök igen.';return}
 if(!cart.length)return basket()
 if(panel.inert)return
 panel.setAttribute('aria-busy','true');panel.inert=true
 panel.oncancel=e=>e.preventDefault()
 $('finishBuy').textContent='Sparar testorder …'
 let confirmation
 const upload=$('saveDemo').checked
 try{confirmation=await sendTest(express,upload,{proof:true,terms:true,version:Tuwie.version})}
 catch(err){update();$('declineBuy').textContent=err.message==='limit'?'För många lappar eller stora bilder. Dela upp köpet.':'Vi kunde inte bekräfta testordern. Försök igen med samma varukorg.';return}
 finally{panel.removeAttribute('aria-busy');panel.inert=false;panel.oncancel=null}
 const {number}=confirmation
 const note=(upload?'Testordern har sparats i adminpanelen. ':'Testordern stannade på din enhet. ')+'Du kan förhandsvisa ordermejlet här. Inget mejl skickas.'
 const items=list(false)+money()+receiptHtml(packCount())
 receipt=cart;cart=[];edit=-1;save();draw()
 fields={};express=false;card='ok'
 render('fullBuy',banner+'<div class="mastBuy"><span class="word">Tuwie</span>'+close+'</div><div class="receiptBuy">'+icon(defaultMotif)+'<h2 id="purchaseTitle">Testköpet är <em>klart</em></h2><p>Ingen betalning eller leverans sker. '+note+'</p>'+btn('preview','Visa ordermejlet <svg class="ico ico-arrow" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>','cta')+'<div class="summaryBuy"><b>Testorder '+number+'</b>'+items+'</div>'+btn('restore','Återställ varukorgen','cta')+btn('home','Till startsidan')+'</div>')
 panel.querySelector('[data-act=preview]').onclick=async()=>{try{(await import('./letter.mjs?v=2026122802')).preview(confirmation)}catch{notifyMail()}}
 function notifyMail(){panel.querySelector('[data-act=preview]').textContent='Mejlet kunde inte öppnas. Försök igen'}
 }
}
function update(){
 $('moneyBuy').innerHTML=money()
 $('finishBuy').textContent='Slutför testköp · '+(total()+fee())+' kr'
 $('declineBuy').textContent=''
}
panel.onchange=e=>{
 const el=e.target
 if(el.name==='card'){card=el.value;update()}
}
panel.onclick=e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(!a)return
 const i=Number(a.replace(/\D/g,''))
 if(a==='close')panel.close()
 if(a==='new'||a.startsWith('edit')){panel.close();if(a==='new')design(starter(defaultMotif,0,''));else design(cart[i],i)}
 if(a.startsWith('del')){
 removed={i,item:cart.splice(i,1)[0],edit}
 if(edit===i)edit=-1;else if(edit>i)edit--
 save();draw();basket('Paketet togs bort')
 }
 if(a==='undo'){cart.splice(removed.i,0,removed.item);edit=removed.edit;removed=null;save();draw();basket()}
 if(a==='pay'){removed=null;shopData.then(()=>{if(panel.open&&cart.length)checkout()})}
 if(a==='cart'){if($('formBuy'))inputs.forEach(([id])=>fields[id]=$('buy'+id).value);basket()}
 if(a==='fill')inputs.forEach(([id,,v])=>{$('buy'+id).value=v;validateField(id)})
 if(a==='restore'){cart=receipt;receipt=null;save();basket('Varukorgen är återställd')}
 if(a==='home'){panel.close();location.hash='';scrollTo(0,0)}
}
panel.onclose=()=>{fields={};express=false;card='ok';removed=receipt=null;panel.innerHTML=''}
})()
