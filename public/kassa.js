;(()=>{
const panel=document.createElement('dialog')
panel.id='purchase'
panel.setAttribute('aria-labelledby','purchaseTitle')
document.body.append(panel)
let removed,receipt,fields={},card='ok'
const total=()=>Tuwie.cost(packCount())
const count=()=>135*packCount()
const rowPrice=(s,i)=>addedPrice(packs(s),cart.slice(0,i).reduce((n,v)=>n+packs(v),0))+' kr'
const row=(a,b)=>'<div class="pair"><span>'+a+'</span><span>'+b+'</span></div>'
const btn=(a,t,c='quiet')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>'
const close=btn('close','<svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="srBuy">Stäng</span>','xBuy')
function product(s,i,change){
 const title=document.createElement('b')
 title.className='basketName'
 title.textContent=s.photo&&s.full?'Egen bild':[s.name,s.second].map(part=>part?.trim()).filter(Boolean).join(' ')
 const motif=s.photo?'Egen bild':s.icons===6?'Utan motiv':options.icons[s.icons]
 return '<div class="itemBuy"><div class="sampleBuy">'+label(s)+'</div><div>'+
  row(title.outerHTML,change&&cart.length>1?'<b>'+rowPrice(s,i)+'</b>':'')+
  '<small class="basketSpec"><span>'+135*packs(s)+' namnlappar</span><span>'+measures[s.sizes]+' · '+motif+'</span></small>'+
  (change?'<div class="controlsBuy">'+btn('edit'+i,'Ändra')+btn('del'+i,'Ta bort')+'</div>':'')+'</div></div>'
}
const list=change=>cart.map((s,i)=>product(s,i,change)).join('')
const vat=()=>Tuwie.sek(Tuwie.vatOre(total())).replace(' kr',' kr')
function summary(){
 return `<details class="summaryBuy" ${compact.matches?'':'open'}>
  <summary>Din beställning <b>${total()} kr</b></summary>
  ${list(false)}
  <div class="totals">${row('Brev inom Sverige','Fri frakt')}${row('Varav moms (25 %)',vat())}
   ${selling?'':'<p class="shipping">Ej spårbart. Produktion 3–5 arbetsdagar, därefter postgång.</p>'}
  </div>
  ${btn('cart','Ändra varukorgen')}
 </details>`
}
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
 const heading='<div class="topBuy">'+close+'<h2 id="purchaseTitle">Din varukorg</h2></div>'
 const alert=msg?'<div class="feedbackBuy" role="status">'+msg+(removed?btn('undo','Ångra'):'')+'</div>':''
 const empty='<div class="emptyBuy">'+icon(defaultMotif)+'<h3>Här var det tomt</h3><p>Välj ett motiv och skriv ett namn.</p>'+btn('new','Skapa namnlappar','cta')+'</div>'
 const products=cart.length?list(true)+(packCount()===1?'<p>Två paket för 349&nbsp;kr gäller även med olika namn.</p>':'')+btn('new','Skapa en till','moreBuy'):empty
 const base=cart.length?'<div class="baseBuy">'+row('<b>Totalt · '+count()+' lappar</b>','<b>'+total()+' kr</b>')+
  '<small>25 % moms och brevfrakt i Sverige ingår.</small>'+btn('pay',selling?'Till kassan':'Till testkassan','cta')+btn('close','Fortsätt designa')+'</div>':''
 render('drawerBuy',heading+'<div class="scrollBuy">'+alert+products+'</div>'+base)
}
window.openBasket=msg=>{removed=null;basket(msg)}
const inputs=[['mail','Mejladress','alma@example.com'],['person','Förnamn och efternamn','Alma Lind'],['street','Gatuadress','Exempelvägen 12'],['zip','Postnummer','123 45'],['city','Ort','Stockholm']]
const addressFields={
 mail:['email','email','Skriv en giltig mejladress.'],
 person:['name','text','Skriv förnamn och efternamn.'],
 street:['street-address','text','Skriv gatuadress och nummer.'],
 zip:['postal-code','numeric','Skriv fem siffror, exempelvis 123 45.'],
 city:['address-level2','text','Skriv ort.']
}
function field([id,text,value]){
 const [autocomplete,mode]=addressFields[id]
 const constraints=id==='mail'?'type="email" pattern=".+@.+[.].+"':id==='zip'?'type="text" pattern="[0-9]{3}[  ]?[0-9]{2}"':'type="text" pattern=".*[^ ].*"'
 return `<div class="f${id}"><label for="buy${id}">${text}</label>
 <input id="buy${id}" autocomplete="${autocomplete}" inputmode="${mode}" required maxlength="${id==='zip'?6:90}" placeholder="${value}" ${constraints} aria-describedby="hint${id}">
 <small id="hint${id}" class="fieldHint" role="alert"></small></div>`
}
function validateField(id){
 const input=$('buy'+id)
 const value=input.value.trim()
 const invalid=!input.validity.valid||!value||(id==='person'&&!/\S\s+\S/.test(value))
 input.setAttribute('aria-invalid',String(invalid))
 $('hint'+id).textContent=invalid?addressFields[id][2]:''
 return !invalid
}
function bindAddress(){
 for(const [id] of inputs){
  const input=$('buy'+id)
  input.value=fields[id]||''
  // Fel vid blur kan flytta köpknappen mellan nedtryck och klick.
  input.oninput=()=>{if(input.getAttribute('aria-invalid')==='true')validateField(id)}
 }
}
const choice=(name,value,selected,title,caption)=>'<label class="pickBuy"><input type="radio" name="'+name+'" value="'+value+'" '+(selected?'checked':'')+'><span>'+title+'<small>'+caption+'</small></span></label>'
const approvals=[
 ['proofOk',Tuwie.approval,'Kontrollera och godkänn stavning och design.'],
 ['termsOk',Tuwie.notice,'Godkänn köpvillkoren för att fortsätta.']
]
function consentRows(){
 return approvals.map(([id,text])=>`<div class="approvalRow">
  <label class="approval"><input required type="checkbox" id="${id}" aria-describedby="${id}Hint"><span>${text}</span></label>
  <small class="fieldHint" id="${id}Hint" role="alert"></small>
 </div>`).join('')+'<div class="policyLinks">'+policyLinks+'</div>'
}
function showError(el){
 el.focus({preventScroll:true})
 el.scrollIntoView({block:'center',behavior:'instant'})
}
function validOrder(withAddress){
 const errors=withAddress?inputs.filter(([id])=>!validateField(id)).map(([id])=>$('buy'+id)):[]
 for(const [id,,message] of approvals){
  const input=$(id)
  const check=()=>{
   input.setAttribute('aria-invalid',String(!input.checked))
   $(id+'Hint').textContent=input.checked?'':message
  }
  input.onchange=check
  check()
  if(!input.checked)errors.push(input)
 }
 if(errors.length)showError(errors[0])
 return !errors.length&&cart.length>0
}
const mast=()=>'<div class="mastBuy">'+btn('cart','Varukorg','backBuy')+'<span class="word" aria-label="Tuwie"></span>'+close+'</div>'
function paymentNote(){
 const icons=document.querySelector('.footIcons').cloneNode(true)
 for(const image of icons.children)image.loading='eager'
 return '<div class="paymentNote">'+icons.outerHTML+'<small>Säker betalning via Stripe</small></div>'
}
function checkout(){
 const title='<h2 id="purchaseTitle">Kassa</h2>'
 if(selling){
  render('fullBuy',(stripeTrial?banner:'')+mast()+`<div class="layoutBuy">${summary()}
   <div class="paymentBuy">${title}<p id="checkoutSeller"></p>
   <p>${Tuwie.delivery} Du fyller i adressen och betalar hos Stripe.</p>
   ${consentRows()}<p role="alert" id="errPay" tabindex="-1"></p>
   <button id="realPay" class="cta">Betala</button>${paymentNote()}</div></div>`)
  $('checkoutSeller').textContent=stripeTrial?'Testköp hos Tuwie':shopSeller
  $('realPay').onclick=async e=>{
  if(!validOrder(false)||panel.inert)return
 const b=e.currentTarget;b.disabled=true;panel.setAttribute('aria-busy','true');panel.inert=true;panel.oncancel=e=>e.preventDefault()
 try{await startPayment({proof:true,terms:true,version:Tuwie.version})}catch(err){
 panel.removeAttribute('aria-busy');panel.inert=false;panel.oncancel=null;b.disabled=false
 $('errPay').textContent=err.message==='expired'?'Din tidigare betalningslänk har gått ut. Klicka på Betala igen för att skapa en ny.':err.message==='low'?'Välj en bild med högre upplösning.':err.message==='limit'?'Dela upp köpet i mindre beställningar.':'Betalningen kunde inte öppnas. Kontrollera din order innan du försöker igen.'
 showError($('errPay'))
 }
 }
 return
 }
 render('fullBuy',banner+mast()+`<div class="layoutBuy">
  ${summary()}
  <form id="formBuy" novalidate>
   ${title}
   <div class="headingBuy"><h3>Leveransadress</h3>${btn('fill','Fyll i testuppgifter')}</div>
   <div class="fieldsBuy">${inputs.map(field).join('')}</div>
   <small>Använd påhittade uppgifter. Adressen stannar i webbläsaren.</small>
   <fieldset class="cards"><legend>Betalning</legend>
   ${choice('card','ok',card==='ok','Testkort •••• 4242','Simulerar ett godkänt köp')}
   ${choice('card','fail',card==='fail','Testkort •••• 0002','Simulerar en nekad betalning')}</fieldset>
   <div id="declineBuy" role="alert" tabindex="-1"></div>
   <div class="demoSave"><label><input id="saveDemo" type="checkbox"> Jag samtycker till att Tuwie sparar testordern i 30 dygn</label><small>Valfritt. Text och bild sparas i orderpanelen. Använd bara påhittade namn och testbilder. Du kan ångra dig genom att mejla kontakt@tuwie.se med testorderns nummer.</small></div>
   ${consentRows()}
   <button class="cta" id="finishBuy">Slutför testköp</button>
   <small>Testköpet tömmer varukorgen. Du kan återställa den direkt efteråt.</small>
   ${paymentNote()}
  </form>
 </div>`)
 bindAddress()
 $('formBuy').onsubmit=async e=>{
 e.preventDefault()
 if(!cart.length)return basket()
 if(!validOrder(true))return
 if(card==='fail'){
  $('declineBuy').textContent='Testbetalningen nekades. Välj kortet som slutar på 4242 och försök igen.'
  showError($('declineBuy'));return
 }
 if(panel.inert)return
 panel.setAttribute('aria-busy','true');panel.inert=true
 panel.oncancel=e=>e.preventDefault()
 $('finishBuy').textContent='Sparar testorder …'
 let confirmation
 const upload=$('saveDemo').checked
 try{confirmation=await sendTest(false,upload,{proof:true,terms:true,version:Tuwie.version})}
 catch(err){$('finishBuy').textContent='Slutför testköp';$('declineBuy').textContent=err.message==='limit'?'För många lappar eller stora bilder. Dela upp köpet.':'Vi kunde inte bekräfta testordern. Försök igen med samma varukorg.';requestAnimationFrame(()=>showError($('declineBuy')));return}
 finally{panel.removeAttribute('aria-busy');panel.inert=false;panel.oncancel=null}
 const {number}=confirmation
 const note=(upload?'Testordern har sparats i adminpanelen. ':'Testordern stannade på din enhet. ')+'Du kan förhandsvisa ordermejlet här. Inget mejl skickas.'
 const items=list(false)+receiptHtml(packCount())
 receipt=cart;cart=[];edit=-1;save();draw()
 fields={};card='ok'
 render('fullBuy',banner+`<div class="mastBuy"><span></span><span class="word" aria-label="Tuwie"></span>${close}</div>
  <div class="receiptBuy">
   <h2 id="purchaseTitle">Testköpet är klart</h2><p>Ingen betalning eller leverans sker. ${note}</p>
   ${btn('preview','Visa ordermejlet','cta')}
   <div class="summaryBuy"><b>Testorder ${number}</b>${items}</div>
   <div class="controlsBuy">${btn('restore','Återställ varukorgen')}${btn('home','Till startsidan')}</div>
  </div>`)
 panel.querySelector('[data-act=preview]').onclick=async()=>{try{(await import('./letter.mjs?v=2026122802')).preview(confirmation)}catch{notifyMail()}}
 function notifyMail(){panel.querySelector('[data-act=preview]').textContent='Mejlet kunde inte öppnas. Försök igen'}
 }
}
panel.onchange=e=>{
 if(e.target.name==='card'){card=e.target.value;$('declineBuy').textContent=''}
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
 if(a==='pay'){
  const index=cart.findIndex(s=>!(s.photo&&s.full)&&(!s.name.trim()||(!s.nameConfirmed&&oldSamples.has(s.name.trim()))))
  if(index!==-1){
   panel.close()
   const checkName=()=>{
    nameError('Kontrollera namnet och spara för att gå vidare.')
    $('name').select()
   }
   const inDesigner=location.hash==='#design'
   if(!inDesigner)window.addEventListener('hashchange',checkName,{once:true})
   design(cart[index],index)
   if(inDesigner)checkName()
   return
  }
  removed=null
  shopData.then(data=>{
   if(!panel.open||!cart.length)return
   if(!stripeTrial&&typeof data?.live!=='boolean'){
    basket('Kassan kunde inte öppnas. Ladda om sidan och försök igen.')
    return
   }
   checkout()
  })
 }
 if(a==='cart'){if($('formBuy'))inputs.forEach(([id])=>fields[id]=$('buy'+id).value);basket()}
 if(a==='fill')inputs.forEach(([id,,v])=>{$('buy'+id).value=v;validateField(id)})
 if(a==='restore'){cart=receipt;receipt=null;save();basket('Varukorgen är återställd')}
 if(a==='home'){panel.close();location.hash='';scrollTo(0,0)}
}
panel.onclose=()=>{
 fields={};card='ok';removed=receipt=null
 setTimeout(()=>{if(!panel.open)panel.replaceChildren()},200)
}
if(location.hash==='#varukorg')window.openBasket()
})()
