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
const close=btn('close','<span aria-hidden="true">×</span><span class="srBuy">Stäng</span>','xBuy')
const money=()=>row(packCount()+' paket · '+count()+' st',total()+' kr')+row('Brev inom Sverige','Fri frakt')+'<div class="sumBuy">'+row('Totalt inkl. moms',total()+fee()+' kr')+'</div>'+row('Varav moms (25 %)',Tuwie.sek(Tuwie.vatOre(total()+fee())))
const product=(s,i,change)=>'<div class="itemBuy"><div class="sampleBuy">'+label(s)+'</div><div>'+row('<b>'+options.sizes[s.sizes]+' · '+packs(s)*135+' st</b>','<b>'+rowPrice(s,i)+'</b>')+'<small>'+measures[s.sizes]+' · '+(s.photo?'Egen bild':s.icons===6?'Utan motiv':options.icons[s.icons])+'</small>'+(change?'<div class="controlsBuy">'+btn('edit'+i,'Ändra')+btn('del'+i,'Ta bort')+'</div>':'')+'</div></div>'
// Only the editable basket uses the name as its heading.
function basketItem(s,i){
 const title=document.createElement('b')
 title.className='basketName'
 title.textContent=s.photo&&s.full?'Egen bild':[s.name,s.second].map(part=>part?.trim()).filter(Boolean).join(' ')
 const motif=s.photo?'Egen bild':s.icons===6?'Utan motiv':options.icons[s.icons]
 return '<div class="itemBuy"><div class="sampleBuy">'+label(s)+'</div><div>'+
  row(title.outerHTML,'<b>'+rowPrice(s,i)+'</b>')+
  '<small>'+packs(s)+' paket · '+135*packs(s)+' namnlappar · '+measures[s.sizes]+' · '+motif+'</small>'+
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
 render('drawerBuy','<div class="topBuy">'+close+'<h2 id="purchaseTitle">Din <em>varukorg</em></h2></div><div class="scrollBuy">'+(msg?'<div class="feedbackBuy" role="status">'+msg+(removed?btn('undo','Ångra'):'')+'</div>':'')+(cart.length?list(true)+'<p>Två paket för 349 kr gäller även med olika namn.</p>'+btn('new','＋ &nbsp; Skapa en till','moreBuy'):'<div class="emptyBuy">'+icon(17)+'<h2>Här var det tomt</h2><p>Välj ett motiv och skriv ett namn för att skapa din första lapp.</p>'+btn('new','Skapa namnlappar →','cta')+'</div>')+'</div>'+(cart.length?'<div class="baseBuy">'+row('<b>Delsumma · '+count()+' lappar</b>','<b>'+total()+' kr</b>')+'<small>25 % moms och brevfrakt i Sverige ingår.</small>'+btn('pay',selling?'Till kassan →':'Till testkassan →','cta')+btn('close','Fortsätt designa')+'</div>':''))
}
window.openBasket=msg=>{removed=null;basket(msg)}
const inputs=[['mail','Mejladress','alma@example.com'],['person','Förnamn och efternamn','Alma Lind'],['street','Gatuadress','Exempelvägen 12'],['zip','Postnummer','123 45'],['city','Ort','Stockholm']]
const field=([id,text,value])=>'<label class="f'+id+'">'+text+'<input autocomplete="off" required maxlength="90" id="buy'+id+'" placeholder="'+value+'" '+(id==='mail'?'type="email" pattern=".+@.+[.].+"':id==='zip'?'pattern="[0-9]{3} ?[0-9]{2}" inputmode="numeric" maxlength="6"':'pattern=".*[^ ].*"')+'></label>'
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
 render('fullBuy',(stripeTrial?banner:'')+'<div class="mastBuy">'+btn('close','← Butiken','backBuy')+'<span class="word">Tuwie</span>'+close+'</div><div class="receiptBuy"><h2 id="purchaseTitle">Din beställning</h2><div class="summaryBuy">'+list(false)+money()+'</div><p id="checkoutSeller"></p><p>'+Tuwie.delivery+' Du fyller i adressen och betalar hos Stripe.</p>'+approvals+'<p role="alert" id="errPay"></p><button id="realPay" class="cta">Betala · '+total()+' kr →</button></div>')
 $('checkoutSeller').textContent=stripeTrial?'Testköp hos Tuwie':shopSeller
 lock('realPay')
 $('realPay').onclick=async e=>{
 if(!accepted()){$('errPay').textContent='Godkänn villkoren och designen först.';return}
 const b=e.currentTarget;b.disabled=true;panel.inert=true;panel.oncancel=e=>e.preventDefault()
 try{await startPayment({proof:true,terms:true,version:Tuwie.version})}catch(err){
 panel.inert=false;panel.oncancel=null;b.disabled=false
 $('errPay').textContent=err.message==='expired'?'Din tidigare betalningslänk har gått ut. Klicka på Betala igen för att skapa en ny.':err.message==='low'?'Välj en bild med högre upplösning.':err.message==='limit'?'Dela upp köpet i mindre beställningar.':'Betalningen kunde inte öppnas. Kontrollera din order innan du försöker igen.'
 }
 }
 return
 }
 render('fullBuy',banner+'<div class="mastBuy">'+btn('cart','← Varukorg','backBuy')+'<span class="word">Tuwie</span>'+close+'</div><div class="layoutBuy"><form id="formBuy" autocomplete="off"><h2 id="purchaseTitle">Kassa</h2><div class="headingBuy"><h3>Leveransadress</h3>'+btn('fill','Fyll i testuppgifter')+'</div><div class="fieldsBuy">'+inputs.map(field).join('')+'</div><small>Använd påhittade uppgifter. Adressen stannar i webbläsaren.</small><div id="mailOpt"></div><h3>Frakt inom Sverige</h3>'+choice('ship','normal',!express,'Brev','Ej spårbart. Produktion 3 till 5 arbetsdagar, därefter postgång.','0 kr')+'<h3>Betalning</h3>'+choice('card','ok',card==='ok','Testkort •••• 4242','Simulerar ett godkänt köp','✓')+choice('card','fail',card==='fail','Testkort •••• 0002','Simulerar en nekad betalning','')+'<div id="declineBuy" role="alert"></div><div style="background:#f1ece2;padding:14px;border-radius:12px;margin-top:18px"><label><input id="saveDemo" type="checkbox"> Jag samtycker till att Tuwie sparar testordern i 30 dygn</label><small>Valfritt. Text och bild sparas i orderpanelen. Använd bara påhittade namn och testbilder. Du kan ångra dig genom att mejla kontakt@tuwie.se med testorderns nummer.</small></div>'+approvals+'<button class="cta" id="finishBuy"></button><small>Testköpet tömmer varukorgen. Du kan återställa den direkt efteråt.</small></form><aside class="summaryBuy"><div class="headingBuy"><h3>Din beställning</h3>'+btn('cart','Ändra')+'</div>'+list(false)+'<div aria-live="polite" id="moneyBuy"></div><small>Exempelpris. Ingen betalning görs.</small></aside></div>')
 inputs.forEach(([id])=>$('buy'+id).value=fields[id]||'')
 update()
 lock('finishBuy')
 $('formBuy').onsubmit=async e=>{
 e.preventDefault()
 if(!accepted())return
 if(card==='fail'){$('declineBuy').textContent='Testbetalningen nekades. Välj kortet som slutar på 4242 och försök igen.';return}
 if(!cart.length)return basket()
 if(panel.inert)return
 panel.inert=true
 panel.oncancel=e=>e.preventDefault()
 $('finishBuy').textContent='Sparar testorder …'
 let confirmation
 const upload=$('saveDemo').checked
 try{confirmation=await sendTest(express,upload,{proof:true,terms:true,version:Tuwie.version})}
 catch(err){update();$('declineBuy').textContent=err.message==='limit'?'För många lappar eller stora bilder. Dela upp köpet.':'Vi kunde inte bekräfta testordern. Försök igen med samma varukorg.';return}
 finally{panel.inert=false;panel.oncancel=null}
 const {number}=confirmation
 const note=(upload?'Testordern har sparats i adminpanelen. ':'Testordern stannade på din enhet. ')+'Du kan förhandsvisa ordermejlet här. Inget mejl skickas.'
 const items=list(false)+money()+receiptHtml(packCount())
 receipt=cart;cart=[];edit=-1;save();draw()
 fields={};express=false;card='ok'
 render('fullBuy',banner+'<div class="mastBuy"><span class="word">Tuwie</span>'+close+'</div><div class="receiptBuy">'+icon(17)+'<h2 id="purchaseTitle">Testköpet är <em>klart!</em></h2><p>Ingen betalning eller leverans sker. '+note+'</p>'+btn('preview','Visa ordermejlet →','cta')+'<div class="summaryBuy"><b>Testorder '+number+'</b>'+items+'</div>'+btn('restore','Återställ varukorgen','cta')+btn('home','Till startsidan')+'</div>')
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
 if(a==='new'||a.startsWith('edit')){panel.close();if(a==='new')design(starter(17,0,''));else design(cart[i],i)}
 if(a.startsWith('del')){
 removed={i,item:cart.splice(i,1)[0],edit}
 if(edit===i)edit=-1;else if(edit>i)edit--
 save();draw();basket('Paketet togs bort')
 }
 if(a==='undo'){cart.splice(removed.i,0,removed.item);edit=removed.edit;removed=null;save();draw();basket()}
 if(a==='pay'){removed=null;shopData.then(()=>{if(panel.open&&cart.length)checkout()})}
 if(a==='cart'){if($('formBuy'))inputs.forEach(([id])=>fields[id]=$('buy'+id).value);basket()}
 if(a==='fill')inputs.forEach(([id,,v])=>$('buy'+id).value=v)
 if(a==='restore'){cart=receipt;receipt=null;save();basket('Varukorgen är återställd')}
 if(a==='home'){panel.close();location.hash='';scrollTo(0,0)}
}
panel.onclose=()=>{fields={};express=false;card='ok';removed=receipt=null;panel.innerHTML=''}
})()
