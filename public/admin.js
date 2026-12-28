const $=id=>document.getElementById(id)
const dims=[[21,7],[32,9],[43,11],[30,13]],qty=[30,60,120,135],steps=['Ny','Pågår','Klar','Skickad']
const ref=o=>o.paid?o.number:'TEST'+o.id.slice(0,10).toUpperCase()
const count=o=>o.lines.reduce((a,l)=>a+qty[l.qty],0)
const sum=o=>o.total??o.lines.reduce((a,l)=>a+TuwieHistory.line(l),o.fast?39:0)
const date=o=>new Date(o.time).toLocaleString('sv-SE',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Stockholm'})
let paidMode=false,orders=[],active='',filter='',timer,revision=0
function notify(msg){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=msg;timer=setTimeout(()=>$('toast').hidden=true,4500)}
async function api(id='',method='GET',status){
 const r=await fetch((paidMode?'/.netlify/functions/shop?admin&refresh=':'/.netlify/functions/orders?refresh=')+crypto.randomUUID()+(id?'&id='+id:''),{method,headers,cache:'no-store',body:status?JSON.stringify({status,confirmed:status==='Skickad'}):undefined})
 if(r.status===401&&!$('dashboard').hidden)location.replace('/admin')
 if(!r.ok)throw Error(r.status===401?'Logga in igen.':'Kunde inte nå orderlistan. Försök igen.')
 return r.json()
}
const params=new URLSearchParams(location.hash.slice(1))
let action=params.has('email_change_token')?'email_change':params.has('invite_token')?'invite':params.has('recovery_token')?'recovery':'login'
let link=params.get(action+'_token')
if(link)history.replaceState(null,'','/admin')
const headers={'X-Tuwie':'admin'}
function mode(next){
 action=next
 $('manual').hidden=next!=='login'
 $('invitation').value=''
 const setup=['invite','recovery'].includes(next),forgot=next==='forgot'
 $('address').hidden=$('email').disabled=setup
 $('password').hidden=$('key').disabled=forgot
 $('repeat').hidden=$('again').disabled=!setup
 $('key').autocomplete=setup?'new-password':'current-password'
 $('key').value=$('again').value=''
 $('heading').textContent=setup?'Välj lösenord':forgot?'Glömt lösenord?':'Din ateljé'
 $('submit').textContent=setup?'Spara och logga in →':forgot?'Skicka länk →':'Logga in →'
 $('forgot').textContent=next==='login'?'Glömt lösenord?':'Till inloggningen'
 if(next==='email_change'){
  $('heading').textContent='Bekräfta mejladress'
  $('submit').textContent='Bekräfta och logga in →'
 }
 $('warning').textContent=next==='email_change'?'Ange din nya jobbmejl och ditt nuvarande lösenord.':''
}
async function account(data){
 const r=await fetch('/.netlify/functions/session',{method:data?'POST':'GET',headers:{...headers,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(data)})
 if(r.status===429)throw Error('För många försök. Vänta en minut.')
 return r.ok
}
async function enter(){
 paidMode=$('source').value==='paid'
 document.querySelector('.mode').textContent=paidMode?'Betalda beställningar':'Testläge'
 await refresh()
 $('login').reset()
 $('gate').hidden=true
 $('dashboard').hidden=false
}
$('forgot').onclick=()=>mode(action==='login'?'forgot':'login')
$('login').onsubmit=async e=>{
 e.preventDefault()
 const password=$('key').value,email=$('email').value.trim().toLowerCase()
 if(!$('again').disabled&&password!==$('again').value){$('warning').textContent='Lösenorden skiljer sig åt.';return}
 if(new TextEncoder().encode(password).length>72){$('warning').textContent='Välj ett kortare lösenord.';return}
 $('submit').disabled=$('forgot').disabled=true
 $('warning').textContent='Ett ögonblick …'
 try{
 const ok=await account({action,email,password,token:action==='login'||action==='forgot'?undefined:link})
 if(action==='forgot'){
  if(!ok)throw Error('Kunde inte skicka länken. Försök igen senare.')
  mode('login');$('warning').textContent='Om adressen har tillgång får du en länk via mejl.';return
 }
 if(!ok&&action==='email_change')throw Error('Kontrollera jobbmejl och lösenord. Om adressen redan är ändrad, gå till inloggningen.')
 if(!ok)throw Error(action==='login'?'Kontrollera mejladress och lösenord.':'Länken kunde inte användas. Prova Glömt lösenord.')
 await enter()
 }catch(err){$('warning').textContent=err.message}finally{$('submit').disabled=$('forgot').disabled=false}
}
$('logout').onclick=async()=>{
 try{if(await account({action:'logout'}))location.replace('/admin');else throw Error()}catch{notify('Utloggningen misslyckades. Försök igen.')}
}
$('switchList').onclick=()=>location.replace('/admin?lista='+(paidMode?'test':'paid'))
mode(action)
if(new URLSearchParams(location.search).get('lista')==='paid')$('source').value='paid'
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
async function refresh(){
 orders=await api();paint()
 if(!paidMode)return
 const res=await fetch('/.netlify/functions/shop?admin&readiness',{headers,cache:'no-store'}).catch(()=>null)
 if(!res?.ok)return
 const {checks,statusApi,sandboxReady}=await res.json()
 if(!Array.isArray(checks))return
 $('trial').hidden=!sandboxReady
 if(sandboxReady)verifyTrial()
 checks.push(['Separat Stripeprov',sandboxReady])
 checks.push(['Valfri statuskontroll hos Markbladet',statusApi])
 $('launch').hidden=false
 $('checks').replaceChildren(...checks.map(([name,ok])=>{
 const line=document.createElement('div'),status=document.createElement('strong')
 line.textContent=name;status.textContent=ok?'Klart':'Återstår';status.className=ok?'ready':'waiting';line.append(status);return line
 }))
}
$('refresh').onclick=()=>refresh().then(()=>notify('Orderlistan är uppdaterad')).catch(e=>notify(e.message))
$('searchBuy').oninput=paint
$('onlyIssues').onchange=paint
function paint(){
 $('stats').innerHTML=['',...(paidMode?steps:steps.slice(0,3))].map((s,i)=>'<button aria-pressed="'+(s===filter)+'" data-filter="'+s+'">'+['Alla','Nya','Pågår','Klara','Skickade'][i]+'<b>'+orders.filter(o=>!s||o.status===s).length+'</b></button>').join('')
 const issue=o=>paidMode&&(!o.mail||!o.print||(o.shippedAt&&!o.deliveryMail))
 const countIssues=orders.filter(issue).length
 $('attention').parentElement.hidden=!paidMode
 $('attention').textContent='Ej bekräftat mejl eller filöverföring · '+countIssues
 const selected=orders.filter(o=>(!$('onlyIssues').checked||!paidMode||issue(o))&&(!filter||filter===o.status)&&ref(o).includes($('searchBuy').value.toUpperCase().trim()))
 if(!selected.some(o=>o.id===active))active=selected[0]?.id
 $('list').innerHTML=selected.map(o=>'<button aria-current="'+(active===o.id)+'" data-id="'+o.id+'"><div class="row"><strong>'+ref(o)+'</strong><span class="pill" data-s="'+o.status+'">'+o.status+'</span></div>'+(issue(o)?'<small class="waiting">Kontrollera ordern</small>':'')+'<small>'+date(o)+'</small><div class="row end"><span>'+count(o)+' lappar</span><strong>'+sum(o)+' kr</strong></div></button>').join('')||'Inga träffar'
 detail(selected.find(o=>o.id===active))
}
$('stats').onclick=e=>{let b=e.target.closest('button');if(b){filter=b.dataset.filter;paint()}}
$('list').onclick=e=>{let b=e.target.closest('button');if(b){active=b.dataset.id;paint();if(innerWidth<=850)$('detail').scrollIntoView({behavior:'smooth'})}}
async function detail(o){
 const v=++revision,d=$('detail')
 if(!o){d.innerHTML='<h2>Inga beställningar</h2><small>Här visas beställningar som matchar ditt urval.</small>';return}
 d.innerHTML='<div class="row"><h2>'+ref(o)+'</h2><select aria-label="Orderstatus" id="stage">'+(paidMode?steps:steps.slice(0,3)).map(s=>'<option '+(o.status===s?'selected':'')+'>'+s+'</option>').join('')+'</select></div><small>'+date(o)+' · '+(o.fast?'Spårbart brev':'Brev')+' · '+sum(o)+' kr</small><div id="lines">Hämtar lappar …</div><button id="erase">Radera testorder</button>'
 $('stage').disabled=!!o.shippedAt
 $('stage').onchange=async e=>{
 const value=e.target.value;e.target.disabled=true
 if(value==='Skickad'&&!confirm('Har brevet lämnats till posten? När du bekräftar låses statusen och leveransmejlet skickas till kunden.')){e.target.value=o.status;e.target.disabled=false;return}
 try{
 const result=await api(o.id,'PATCH',value);o.status=value
 if(value==='Skickad'){o.shippedAt=Date.now();o.deliveryMail=result.deliveryMail}
 paint();notify(value!=='Skickad'?'Status sparad':o.deliveryMail?'Leveransmejlet är lämnat för utskick':'Status sparad. Kontrollera leveransmejlet.')
 }catch(err){e.target.value=o.status;e.target.disabled=false;notify(err.message)}
 }
 $('erase').hidden=paidMode
 $('erase').onclick=async()=>{if(confirm('Radera '+ref(o)+' och alla dess lappar permanent?'))try{await api(o.id,'DELETE');await refresh()}catch(e){notify(e.message)}}
 try{
 const data=await api(o.id),images=paidMode?data.images:data
 if(v!==revision)return
 const removed=paidMode&&data.removed
 if(!removed&&(!images||images.length!==o.lines.length))throw Error()
 $('lines').innerHTML=o.lines.map(({size,qty:q,low},i)=>'<div class="line"><div class="preview"><img alt="Lapp '+(i+1)+'"></div><div><h3>'+['Mini','Standard','Stor','Standard'][size]+' · '+qty[q]+' st</h3><small>'+dims[size].join(' × ')+' mm · '+TuwieHistory.line(o.lines[i])+' kr</small>'+(low?'<strong>Låg bildupplösning. Kontrollera före tryck.</strong>':'')+'<div class="tools"><button data-sheet="'+i+'">↓ A4</button><button data-original="'+i+'">↓ Original</button></div></div></div>').join('')+'<div class="end"><div class="row"><strong>'+o.lines.length+' paket</strong><strong>'+count(o)+' lappar</strong></div><button class="cta" id="all">Ladda ner hela ordern som PDF ↓</button><button class="mailView" id="viewMail">Visa ordermejlet →</button><small>A4 med skärmärken och 2 mm utfall. Skriv ut i 100 % storlek. Original ger en lapp med skärformat och utfall.</small><small>RGB · cirka 600 ppi vid export. Kontrollera färgprofil, hörn och stans med tryckeriet.</small></div>'
 d.querySelectorAll('img').forEach((el,i)=>el.src=images[i])
 if(o.lines.every(l=>l.size===3)){
 d.querySelectorAll('[data-sheet]').forEach(b=>b.remove())
 d.querySelectorAll('[data-original]').forEach(b=>b.textContent='↓ Tryckfil för Markbladet')
 $('all').hidden=true
 $('viewMail').nextElementSibling.textContent='En PDF per paket · 32 × 15 mm med 1 mm utfall. Tryckeriet gör arkupplägget.'
 }
 if(paidMode){
 $('viewMail').textContent='Visa orderbekräftelsen →'
 const area=document.createElement('section'),a=data.ship.address
 area.className='orderFlow'
 const pair=(label,value,attention=false)=>{
 const row=document.createElement('div'),detail=document.createElement('span')
 row.textContent=label;detail.textContent=value
 if(attention)detail.className='waiting'
 row.append(detail);area.append(row);return detail
 }
 if(data.shippedAt){
 pair('Leveransmejl',data.deliveryMail?'Lämnat för utskick':'Ej bekräftat. Kontrollera i Resend.',!data.deliveryMail)
 if(!data.deliveryMail&&Date.now()-data.shippedAt<23*3600000){
 const retry=document.createElement('button');retry.className='mailView';retry.textContent='Försök skicka leveransmejlet igen'
 retry.onclick=async ev=>{ev.stopPropagation();retry.disabled=true
 try{const r=await fetch('/.netlify/functions/shop?admin&retryShipment&id='+o.id,{method:'POST',headers})
 if(!r.ok||!(await r.json()).deliveryMail)throw Error()
 await refresh();notify('Leveransmejlet är lämnat för utskick')
 }catch{retry.disabled=false;notify('Kontrollera utskicket i Resend.')}}
 area.append(retry)
 }}
 pair('Betalning','Betald · '+sum(o)+' kr')
 pair('Ordermejl',data.mail?'Lämnat för utskick':'Utskick ej bekräftat',!data.mail)
 pair('Tryckfiler',data.print?'Överförda':'Överföring ej bekräftad',!data.print)
 const status=pair('Markbladet','Ej kontrollerat')
 const check=document.createElement('button')
 check.type='button';check.className='mailView';check.textContent='Hämta status från Markbladet'
 check.onclick=async event=>{
 event.stopPropagation();check.disabled=true;status.textContent='Hämtar …'
 const labels={unconfigured:'API nyckel saknas',missing:'Ordern hittades inte ännu',unavailable:'Kunde inte hämta status',mismatch:'Kontrollera orderreferensen',received:'Mottagen av tryckeriet',printing:'Bekräftad för produktion',packed:'Packad och frakt bokad',cancelled:'Avbruten av tryckeriet'}
 try{
 const r=await fetch('/.netlify/functions/shop?admin&press&id='+o.id,{headers,cache:'no-store'})
 if(!r.ok)throw Error()
 const result=await r.json()
 status.textContent=(labels[result.state]||labels.unavailable)+(result.changed?' · '+date({time:result.changed}):'')
 status.className=['received','printing','packed'].includes(result.state)?'ready':'waiting'
 }catch{status.textContent=labels.unavailable}
 finally{check.disabled=false}
 }
 area.append(check)
 pair('Kontakt',data.email)
 pair('Leverans',[data.ship.name,a.line1,a.line2,a.postal_code,a.city].filter(Boolean).join(', '))
 $('lines').prepend(area)
 }
 if(removed){
 const note=document.createElement('p')
 note.textContent='Tryckbilderna är raderade. Betalning och orderhistorik finns kvar.'
 $('lines').replaceChildren($('lines').querySelector('.orderFlow'),note)
 return
 }
 const shippingPreview=document.createElement('button')
 shippingPreview.className='mailView';shippingPreview.textContent='Visa exempel på leveransmejl →'
 shippingPreview.onclick=async ev=>{ev.stopPropagation();try{(await import('./letter.mjs?v=2026122802')).preview({shipment:true,test:true,number:ref(o),time:data.shippedAt||Date.now(),items:o.lines.map((l,i)=>({...l,price:TuwieHistory.line(l),image:images[i]}))})}catch{notify('Mejlet kunde inte öppnas.')}}
 $('viewMail').parentNode.insertBefore(shippingPreview,$('viewMail'))
 $('viewMail').onclick=async()=>{try{(await import('./letter.mjs?v=2026122802')).preview({test:!paidMode,terms:data.terms||[],number:ref(o),time:o.time,fast:o.fast,items:o.lines.map((l,i)=>({...l,price:TuwieHistory.line(l),image:images[i]}))})}catch{notify('Mejlet kunde inte öppnas.')}}
 $('lines').onclick=async e=>{
 if(e.target.id==='viewMail')return
 const b=e.target.closest('button');if(!b)return
 const i=Number(b.dataset.sheet??b.dataset.original)
 b.disabled=true
 try{await exportPDF(o,images,i,b.hasAttribute('data-original'))}catch(err){notify('PDF kunde inte skapas. Kontrollera bilden och försök igen.')}finally{b.disabled=false}
 }
 }catch{if(v===revision)$('lines').textContent='Kunde inte visa lapparna. Uppdatera orderlistan.'}
}
async function exportPDF(o,images,index,single){
 const pdf=await PDFLib.PDFDocument.create(),mm=72/25.4
 pdf.setTitle(ref(o))
 for(const [i,l] of o.lines.entries()){
 if(Number.isFinite(index)&&i!==index)continue
 const [w,h]=dims[l.size],img=new Image()
 img.src=images[i];await img.decode()
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 const x=img.width,y=img.height,k=l.size===3?24:47
 c.width=x+2*k;c.height=y+2*k
 for(const a of [-1,0,1])for(const b of [-1,0,1]){
 ctx.setTransform(a?-1:1,0,0,b?-1:1,k+(a>0?2*x:0),k+(b>0?2*y:0));ctx.drawImage(img,0,0)
 }
 if(l.size===3){
 ctx.setTransform(1,0,0,1,0,0)
 ctx.clearRect(0,0,c.width,c.height)
 for(const [sx,sw,dx,dw] of [[0,1,0,k],[0,x,k,x],[x-1,1,k+x,k]])
 for(const [sy,sh,dy,dh] of [[0,1,0,k],[0,y,k,y],[y-1,1,k+y,k]]){
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(img,sx,sy,sw,sh,dx,dy,dw,dh)
 }
 }
 const asset=await pdf.embedPng(c.toDataURL())
 if(l.size===3){
 const p=pdf.addPage([32*mm,15*mm]);p.setTrimBox(mm,mm,30*mm,13*mm);p.setBleedBox(0,0,32*mm,15*mm)
 p.drawImage(asset,{x:0,y:0,width:32*mm,height:15*mm});continue
 }
 const draw=(p,u,v)=>p.drawImage(asset,{x:(u-2)*mm,y:(v-2)*mm,width:(w+4)*mm,height:(h+4)*mm})
 if(single){
 const p=pdf.addPage([(w+4)*mm,(h+4)*mm]);p.setTrimBox(2*mm,2*mm,w*mm,h*mm);p.setBleedBox(0,0,(w+4)*mm,(h+4)*mm);draw(p,2,2);continue
 }
 const nx=Math.floor(198/(w+8)),ny=Math.floor(277/(h+8)),per=nx*ny
 for(let first=0;first<qty[l.qty];first+=per){
 const p=pdf.addPage([210*mm,297*mm])
 p.drawText(ref(o)+'    /    '+(i+1)+'    /    '+w+' x '+h+' mm    /    '+Math.min(per,qty[l.qty]-first)+' st    /    '+(1+first/per)+' av '+Math.ceil(qty[l.qty]/per),{size:8,x:10*mm,y:7*mm})
 for(let n=0;n<Math.min(per,qty[l.qty]-first);n++){
 const u=(210-nx*(w+8))/2+4+n%nx*(w+8),v=295-h-Math.floor(n/nx)*(h+8)
 draw(p,u,v)
 for(const a of [-1,1])for(const b of [-1,1]){
 const X=u+(a>0?w:0),Y=v+(b>0?h:0)
 for(const [dx,dy] of [[a,0],[0,b]])p.drawLine({start:{x:(X+2.25*dx)*mm,y:(Y+2.25*dy)*mm},end:{x:(X+3.75*dx)*mm,y:(Y+3.75*dy)*mm},thickness:.25})
 }
 }
 }
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([await pdf.save()],{type:'application/pdf'}));link.download=ref(o)+(Number.isFinite(index)?'_'+(index+1):'')+(single?'_original':'_A4')+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

const trialId=new URLSearchParams(location.search).get('prov')
if(trialId){
 $('source').value='paid'
 $('warning').textContent=trialId==='avbrutet'?'Testet avbröts.':'Logga in för att kontrollera Stripes testbesked.'
 history.replaceState(null,'','/admin')
}
let trialRetries=0
const trialApi='/.netlify/functions/shop?admin&sandbox'
async function verifyTrial(){
 if(!trialId||trialId==='avbrutet')return
 $('launch').open=true
 const output=$('trialResult')
 try{
 const res=await fetch(trialApi+'&session='+encodeURIComponent(trialId),{headers,cache:'no-store'})
 if(!res.ok)throw Error()
 const r=await res.json()
 output.textContent=r.confirmed?(r.sweden?'Stripe har bekräftat testköpet av '+r.packs+' paket för '+r.total+' kr inklusive moms och frakt i Sverige. Inga pengar dras. Inga lappar eller mejl skickas.':'Testbesked mottaget. Kontrollera leveransadressen.'):'Inget signerat testbesked ännu. Klicka på Uppdatera om en stund.'
 if(!r.confirmed&&trialRetries++<8)setTimeout(verifyTrial,2000)
 }catch{output.textContent='Testbeskedet kunde inte kontrolleras.'}
}
$('startTrial').onclick=()=>location.assign('/stripeprov#design')
if(action==='login')account().then(ok=>ok&&enter()).catch(()=>{$('warning').textContent='Kunde inte öppna panelen. Försök igen.'})

$('continueLink').onclick=()=>{
 try{
  const url=new URL($('invitation').value.trim())
  if(!['https://tuwie.se','https://www.tuwie.se','https://tuwie.netlify.app'].includes(url.origin))throw Error()
  const data=new URLSearchParams(url.hash.slice(1))
  const next=data.has('invite_token')?'invite':'recovery'
  const value=data.get(next+'_token')
  if(!value)throw Error()
  link=value
  mode(next)
  $('key').focus()
 }catch{$('warning').textContent='Kopiera hela länken från mejlet från Netlify.'}
}
