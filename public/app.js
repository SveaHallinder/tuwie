const $=id=>document.getElementById(id)
const palette=['#fff5df','#ebd3c9','#c7deef','#c9debc','#dfcdee','#efb84a','#ffffff']
const art=[
'<path d="M17 43Q34 25 32 8L47 39" stroke="#65622b" stroke-width="3" fill="none"/><path d="M31 9Q47 -2 58 11Q46 21 31 9" fill="#639044"/><g fill="#cc3125"><circle cx="16" cy="45" r="13"/><circle cx="46" cy="43" r="14"/></g><path d="M8 45q0-5 5-6m25 3q0-5 5-6" fill="none" stroke="#fff9" stroke-width="3"/>',
'<g fill="#b46b33"><rect x="7" y="27" width="43" height="19" rx="9"/><circle cx="47" cy="22" r="11"/><rect x="46" y="20" width="16" height="8" rx="4"/></g><path d="M13 40v12m29-12v12M11 33Q2 31 4 22" stroke="#b46b33" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="39" cy="24" rx="6" ry="12" fill="#603320"/><circle cx="51" cy="19" r="2"/><circle cx="60" cy="21" r="3"/>',
'<path d="M3 44H61L49 56H14Z" fill="#234260"/><path d="M32 5V45" stroke="#583828" stroke-width="3"/><path d="M28 11V40H4Z" fill="#fffdf7" stroke="#402719"/><path d="M36 8L60 40H36Z" fill="#d94730"/><path d="M36 23H47L51 29H36Z" fill="white"/>',
'<path d="M9 34L9 22L17 26L21 16L29 24L37 15L41 29Z" fill="#df9429"/><path d="M2 32Q12 38 20 29Q27 23 37 29L39 13Q46 3 58 12Q67 27 48 24Q49 42 39 45V55H31V46H21V55H14V44Q3 41 2 32" fill="#548a56"/><circle cx="49" cy="14" r="2"/>',
'<path d="M32 31V61Q11 56 13 43L32 54Q40 39 54 42Q48 56 32 59" fill="#799550" stroke="#799550" stroke-width="2"/>'+Array.from({length:7},(_,i)=>'<ellipse cx="32" cy="13" rx="8" ry="13" fill="#fffef9" stroke="#cda875" transform="rotate('+i*360/7+' 32 26)"/>').join('')+'<circle cx="32" cy="26" r="9" fill="#ffb42c"/>',
'<g fill="#a96c42"><circle cx="12" cy="16" r="11"/><circle cx="52" cy="16" r="11"/><ellipse cx="32" cy="33" rx="28" ry="25"/></g><ellipse cx="32" cy="40" rx="13" ry="11" fill="#eac296"/><circle cx="20" cy="29" r="3"/><circle cx="44" cy="29" r="3"/><ellipse cx="32" cy="37" rx="5" ry="4"/><path d="M27 43Q32 48 37 43" fill="none" stroke="#402719" stroke-width="2"/>','']
motifs.forEach((m,i)=>{if(m)art[i]='<g stroke-linecap="round" stroke-linejoin="round">'+m+'</g>'})
const measures=['30\u00A0×\u00A013\u00A0mm']
const packs=s=>s.packs===1?1:2
const packCount=()=>cart.reduce((n,s)=>n+packs(s),0)
const prices=[TuwiePricing.single]
const addedPrice=(n,base)=>Tuwie.cost(base+n)-Tuwie.cost(base)
const price=s=>addedPrice(packs(s),packCount()-(edit<0?0:packs(cart[edit])))+' kr'
const options={colors:['Vanilj','Persika','Himmel','Salvia','Syren','Smörgul','Vit'],icons:['Körsbär','Tax','Segelbåt','Dinosaurie','Blomma','Björn','Utan','Sol','Valp','Mössa','Stjärna','Jordgubbe','Fisk','Regnmoln'],fonts:['Klassisk','Modern','Mono','Cormorant Garamond','Tomatoku','Oblata Display'],sizes:['Standard'],qty:['135']}
palette.push('#fcbbc8','#bfe6dc','#f8c892','#eeeb99','#c9d1ff','#ddd9d2','#e27d5f','#abd8f1','#16243d','#2f5d50','#762943','#543485','#225695','#322c2b')
options.colors.push('Rosa','Mint','Aprikos','Citron','Isblå','Sand','Korall','Blå','Marin','Skog','Vinröd','Plommon','Hav','Svart')
options.side=['Vänster','Höger']
const groups=['Mat','Djur','Fordon','Djur','Natur','Djur','','Natur','Djur','Hobby','Fantasi','Mat','Hav','Natur']
const extraCategories=[],searchTerms=[]
for(const [id,[name,category,extra,terms]] of catalog.entries()){extraCategories[art.length]=extra;searchTerms[art.length]=terms;art.push('<image href="bilder/'+id+'.webp" width="64" height="64"/>');options.icons.push(name);groups.push(category)}
art[67]='<path fill="#e1a446" d="M5 42L7 32L14 35L19 25L27 32L36 24L39 37Z"/><path fill="#549179" d="M2 41Q14 44 19 36Q26 28 37 34L39 15Q40 3 52 4Q64 5 62 16Q61 22 51 20L50 42Q49 50 44 51V59H35L34 53H26L25 59H16L17 51Q7 49 2 41"/><circle cx="51" cy="11" r="1.8" fill="#16243d"/><circle cx="50" cy="15" r="2" fill="#e27d5f"/><path d="M55 15q2 3 5 0" fill="none" stroke="#16243d" stroke-width="1.3"/><path d="M36 25L54 27L53 32L36 30Z M40 29L32 44L28 39L37 28Z" fill="#d45138"/><circle cx="21" cy="42" r="3" fill="#efb84a"/><circle cx="29" cy="39" r="2" fill="#efb84a"/>'
art[157]='<path fill="#2f6858" d="M8 33L6 10L18 17L21 5L30 17Q48 11 55 25Q65 43 48 53Q22 65 7 47L2 39Z"/><path fill="#edb24d" d="M18 22L8 4L24 15M38 16L45 3L47 20M15 36Q15 23 37 31L26 42Z"/><path d="M8 41Q21 39 28 52Q13 55 8 41" fill="#94c29f"/><circle cx="42" cy="27" r="2.5"/><circle cx="40" cy="33" r="3" fill="#ef9376"/><path d="M49 32Q53 37 58 31" fill="none" stroke="#16243d" stroke-width="2"/><path d="M58 31Q56 24 61 19Q66 29 58 31" fill="#df6445"/>'
const font=['Solway,serif','Inter,sans-serif','monospace','Cormorant,serif','Tomatoku,sans-serif','Oblata,serif'],icon=i=>'<svg viewBox="0 0 64 64">'+art[i]+'</svg>'
let state={name:'Alma Lind',colors:0,icons:17,fonts:0,sizes:0,qty:0},cart=[],edit=-1
try{cart=JSON.parse(sessionStorage.tuwie135||localStorage.tuwie135||localStorage.lillaCart||'[]').map(s=>({...s,packs:s.packs===2?2:1,sizes:0,qty:0}))}catch{}
const ctx=document.createElement('canvas').getContext('2d')
let selectedRow=0
function rowStyle(s,i){
 if(!i)return s
 return {...s,textColor:s.textColor2===undefined?s.textColor:s.textColor2,textScale:s.textScale2??s.textScale}
}
function rowPatch(key,value){
 const other=key+'2'
 if(selectedRow===2)return {[other]:value}
 if(selectedRow===1)return {[key]:value,[other]:rowStyle(state,1)[key]??(key==='textColor'?null:100)}
 return {[key]:value,[other]:undefined}
}
for(const button of $('rowChoice').children){
 button.onclick=()=>{selectedRow=Number(button.dataset.row);refreshText()}
}
const validInk=value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)
const textInk=s=>validInk(s.textColor)?s.textColor:s.colors>=15?'#ffffff':'#16243d'
const scaleOf=s=>Number.isFinite(s.textScale)?Math.min(120,Math.max(60,s.textScale)):100
function luminance(hex){
 const channels=hex.slice(1).match(/../g).map(pair=>{
  const c=parseInt(pair,16)/255
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
 })
 return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722
}
const inkChoices={'Marinblå':'#16243d','Svart':'#151515','Skogsgrön':'#225549','Blå':'#255da0','Plommon':'#613974','Hallon':'#a52654','Rost':'#a44427','Vit':'#ffffff'}
for(const [name,color] of Object.entries(inkChoices)){
 const b=document.createElement('button')
 b.type='button'
 b.title=name
 b.setAttribute('aria-label',name)
 b.dataset.ink=color
 b.style.backgroundColor=color
 b.onclick=()=>change(rowPatch('textColor',color))
 $('inks').append(b)
}
$('inks').insertAdjacentHTML('beforeend','<label title="Egen färg"><svg class="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg><input type="color" id="customInk" aria-label="Egen textfärg"></label>')
$('autoInk').onclick=()=>change(rowPatch('textColor',null))
$('resetScale').onclick=()=>change(rowPatch('textScale',100))
function bindAdjustment(id,key,read){
 const input=$(id)
 let adjusting=false
 input.oninput=()=>{
  const patch=rowPatch(key,read(input.value))
  if(!adjusting){adjusting=true;change(patch)}
  else{Object.assign(state,patch);refreshText()}
 }
 input.onchange=input.onblur=()=>{adjusting=false}
}
bindAdjustment('customInk','textColor',String)
bindAdjustment('textScale','textScale',Number)
function refreshText(){
 const two=!!state.second?.trim()
 if(!two)selectedRow=0
 $('rowTools').hidden=!two
 for(const button of $('rowChoice').children)button.setAttribute('aria-pressed',Number(button.dataset.row)===selectedRow)
 const second=rowStyle(state,1),current=selectedRow===2?second:state
 const both=two&&selectedRow===0
 const mixedInk=both&&(state.textColor??null)!==(second.textColor??null)
 const mixedSize=both&&scaleOf(state)!==scaleOf(second)
 const ink=textInk(current),scale=scaleOf(current)
 $('inkTitle').textContent=mixedInk?'Textfärg · olika':'Textfärg'
 $('autoInk').setAttribute('aria-pressed',!mixedInk&&!validInk(current.textColor))
 for(const b of $('inks').querySelectorAll('button'))b.setAttribute('aria-pressed',!mixedInk&&b.dataset.ink===current.textColor)
 $('customInk').value=ink
 $('customInk').parentElement.classList.toggle('picked',!mixedInk&&validInk(current.textColor)&&!Object.values(inkChoices).includes(ink))
 const bgLight=luminance(palette[state.colors]||'#ffffff')
 $('inkHint').hidden=(both?[state,second]:[current]).every(style=>{
  const light=luminance(textInk(style))
  return (Math.max(light,bgLight)+.05)/(Math.min(light,bgLight)+.05)>=3
 })
 $('textScale').value=scale
 $('scaleHint').textContent='Varje rad anpassas så att hela texten får plats.'
 $('scaleValue').value=mixedSize?'Olika':scale+' %'
 $('preview').innerHTML=label(state)
 window.refreshLabel?.()
}
function label(s){
let name=s.name.trim()||'Ditt namn',f=font[s.fonts],w=108*30/13,withIcon=!!s.photo||s.icons!==6
if(s.photo&&s.full)return fullLabel(s,w)
ctx.font='600 52px '+f
let rows=[name];if(s.second?.trim())rows.push(s.second.trim())
let x=w/2+(withIcon?(s.side?-40:40):0)
let txt=rows.map((line,i)=>{
const limit=52*(w-(withIcon?122:40))/Math.max(ctx.measureText(line).width,1)
const normal=Math.min(rows.length>1?38:52,limit)
const style=rowStyle(s,i),ink=textInk(style)
const desired=normal*scaleOf(style)/100
const size=Math.min(desired,limit,rows.length>1?40:63)
if(s===state&&(!selectedRow||selectedRow===i+1)&&size<desired) $('scaleHint').textContent='Texten har nått maxstorleken på minst en rad.'
return '<text x="'+x+'" y="'+(rows.length===1?55:i?77:33)+'" dominant-baseline="central" text-anchor="middle" fill="'+ink+'" font-weight="600" font-size="'+size+'" font-family="'+f+'">'+line.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</text>'}).join('')
return '<svg class="label" role="img" aria-label="Namnlapp" viewBox="0 0 '+w+' 108">'+bg(s,w,108)+(withIcon?'<g transform="translate('+(s.side?w-89:15)+' 17) scale(1.15)">'+illustration(s)+'</g>':'')+txt+'</svg>'
}
for(const el of document.querySelectorAll('input[name=packs]'))el.onchange=()=>{state.packs=Number(el.value);draw()}
function draw(){
for(const el of document.querySelectorAll('input[name=packs]'))el.checked=Number(el.value)===packs(state)
$('directPrice').textContent=price(state)
document.querySelector('.bundle b').textContent=addedPrice(1,packCount()-(edit<0?0:packs(cart[edit])))+' kr'
$('directCount').textContent=packs(state)*135+' namnlappar'

refreshText()
for(let key in options)if(!['icons','sizes','qty'].includes(key))Array.from($(key).children).forEach((b,i)=>b.setAttribute('aria-pressed',(state[key]||0)===i))
syncUI();$('add').textContent=(edit<0?'Lägg i varukorgen':'Spara ändringar')+' · '+price(state)
}
for(let key in options)if(!['icons','sizes','qty'].includes(key))options[key].forEach((v,i)=>{
let b=document.createElement('button');b.title=v;b.setAttribute('aria-label',v);b.textContent=v
if(key==='sizes'){b.innerHTML=v+'<small>'+measures[i]+'</small>';b.setAttribute('aria-label',v+' '+measures[i])}
if(key==='qty'){b.innerHTML=v+' st<small>'+prices[i]+' kr</small>';b.setAttribute('aria-label',v+' st för '+prices[i]+' kr')}
if(key==='colors'){b.style.setProperty('--swatch',palette[i]);b.textContent=''}
if(key==='icons')b.innerHTML=i!==6?icon(i):'∅'
if(key==='fonts')b.style.fontFamily=font[i]
b.onclick=()=>{change({[key]:i})};$(key).append(b)
})
function nameError(message){
 $('nameHint').textContent=message
 $('name').setAttribute('aria-invalid',String(!!message))
 if(message)$('name').focus()
}
$('name').oninput=e=>{state.name=e.target.value;nameError('');draw()}
function design(s,index=-1){selectedRow=0;window.stepTo?.(false,false);historyList=[];state={...s};resetUI();edit=index;$('name').value=s.name;nameError('');$('modal').close();location.hash='#design';draw();scrollTo(0,0)}

function save(){
$('bag').setAttribute('aria-label',cart.length?'Varukorg, '+packCount()+' paket':'Varukorg')
$('count').textContent=packCount()||'';try{
if(cart.length)sessionStorage.tuwie135=JSON.stringify(cart);else sessionStorage.removeItem('tuwie135')
localStorage.removeItem('tuwie135');localStorage.removeItem('lillaCart');return true}catch{return false}}
$('add').onclick=()=>{if(!(state.photo&&state.full)&&!state.name.trim()){nameError('Skriv ett namn först.');return}
state.packs=packs(state);let old=cart.slice();if(edit<0)cart.push({...state});else cart[edit]={...state};if(!save()){cart=old;save();tab(3);$('notice').textContent='Varukorgen är full eller lokal lagring är avstängd. Frigör plats och försök igen.';return}const message=edit<0?'Tillagd i varukorgen':'Din ändring är sparad';edit=-1;draw();show('cart',message)}
function removeItem(i){cart.splice(i,1);if(edit===i)edit=-1;else if(edit>i)edit--;save();draw();show('cart')}
function show(page,message){
if(page==='cart')return window.openBasket(message)
const pages={menu:'<h2>Meny</h2><p><a href="#motiv" onclick="this.closest(\'dialog\').close()">Motiv</a></p><p><a href="#inspiration" onclick="this.closest(\'dialog\').close()">Inspiration</a></p><p><a href="#egen" onclick="this.closest(\'dialog\').close()">Egen bild</a></p><p><a href="#design" onclick="$(\'modal\').close()">Namnlappar</a></p><p><button onclick="show(\'how\')">Så funkar det</button></p><button onclick="show(\'faq\')">Vanliga frågor</button>',
how:'<h2>Så funkar det</h2><p>Skriv namnet du vill ha på lappen. Välj färg, motiv och typsnitt. På ryggsäcken ser du direkt hur din design ser ut.</p><p>Varje paket innehåller 135 lappar för 199 kr. Två paket kostar 349 kr. Lägg flera förslag i varukorgen för att jämföra dem.</p>',
faq:'<h2>Vanliga frågor</h2><details open><summary>Kan jag beställa?</summary><p>'+(selling?'Du betalar med kort hos Stripe.':'Prova gärna testkassan. Inga pengar dras och inga lappar skickas.')+'</p></details><details><summary>Hur stora är lapparna?</summary><p>Varje lapp är 30 × 13 mm. Ett paket med 135 lappar kostar 199 kr och två kostar 349 kr inklusive brevfrakt i Sverige.</p></details><details><summary>Var sparas namnen?</summary><p>Varukorgen sparas lokalt. Läs mer under Integritet i sidfoten.</p></details>',
}
$('content').innerHTML=pages[page]
if(message){let note=document.createElement('p');note.className='saved';note.setAttribute('role','status');note.textContent=message;$('content').querySelector('h2').after(note)}
if(page==='cart'||page==='how'){let b=document.createElement('button');b.className='cta';b.textContent=cart.length&&page==='cart'?'Skapa en till':'Skapa namnlappar';b.onclick=()=>design({...state,name:page==='cart'&&cart.length?'':state.name});$('content').append(b)}
$('modal').showModal();$('modal').scrollTop=0
}
function route(){window.stepTo?.(false,false);let d=location.hash==='#design';$('studio').hidden=!d;$('home').hidden=d;scrollTo(0,0);if(['#guide','#questions','#motiv','#inspiration','#egen'].includes(location.hash))document.querySelector(location.hash).scrollIntoView()}
onhashchange=route;route();save()
const productPhotos={
 1:{src:'motiv2.webp?v=2',srcset:'storlekar/motiv2_384.webp?v=2 384w, motiv2.webp?v=2 800w',sizes:'(max-width:820px) 240vw, 100vw'},
 3:{src:'lapp.webp',srcset:'storlekar/lapp_720.webp 720w, lapp.webp 1200w',sizes:'(max-width:820px) min(112vw,410px), 50vw'}
}
function object(i){
 const scene=document.querySelector('.photo')
 scene.dataset.view=i
 scene.querySelector('picture')?.remove()
 if(productPhotos[i]){
  const {src,srcset,sizes}=productPhotos[i]
  scene.insertAdjacentHTML('afterbegin',`<picture><img alt="" loading="lazy" decoding="async" src="${src}" srcset="${srcset}" sizes="${sizes}"></picture>`)
 }else{
  const n=i+1
  const medium='storlekar/'+n+'_720.webp 720w'
  const mobile=(n===1?'storlekar/1_480.webp 480w, ':'')+medium
  scene.insertAdjacentHTML('afterbegin',`<picture>
   <source media="(max-width: 820px)" srcset="${mobile}" sizes="110vw">
   <img alt="" loading="lazy" decoding="async" src="${n}.webp" srcset="${medium}, ${n}.webp ${n===1?1122:1254}w" sizes="46vw">
  </picture>`)
 }
Array.from($('objects').children).forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.scene)===i))
}
Array.from($('objects').children).forEach(b=>b.onclick=()=>{pickedView=true;object(Number(b.dataset.scene))})
let pickedView=false
const compact=matchMedia('(max-width:820px)')
function initialView(){if(!pickedView)object(3)}
compact.addEventListener('change',initialView)
initialView()
$('mobile').onclick=()=>{
 $('content').innerHTML='<h2>Meny</h2><nav><a href="#design">Namnlappar</a><a href="#motiv">Motiv</a><a href="#inspiration">Inspiration</a><a href="#egen">Egen bild</a><a href="#guide">Så funkar det</a><a href="#questions">Vanliga frågor</a></nav>'
 $('content').querySelector('nav').onclick=()=>$('modal').close()
 $('modal').showModal();$('modal').scrollTop=0
}

$('rain').innerHTML=icon(13)
Promise.allSettled([document.fonts.ready,...font.slice(3).map(face=>document.fonts.load("600 52px "+face))]).then(()=>{draw();document.querySelectorAll('article .label').forEach((el,i)=>{if(cart[i])el.outerHTML=label(cart[i])})})
let page=0,historyList=[],favorites=[],onlyFav=false,active=0
try{favorites=JSON.parse(localStorage.lillaFav||'[]')}catch{}
let category='Alla motiv'
const strip=$('chips')
function edge(){strip.classList.toggle('more',strip.scrollLeft+strip.clientWidth+1<strip.scrollWidth)}
strip.addEventListener('scroll',edge,{passive:true})
new ResizeObserver(edge).observe(strip)
for(let n of ['Alla motiv','Lilla','Akvarell','Djurungar','Sagor','Fjärilar','Dinosaurier','Fordon','Blommor','Djur','Natur','Fantasi','Sport','Mat','Hav','Hobby','Vingar','Symboler']){
let b=document.createElement('button');b.textContent=n==='Alla motiv'?'Alla':n==='Lilla'?'Utvalda':n;b.dataset.group=n;b.onclick=()=>{category=n;page=0;onlyFav=false;$('search').value='';gallery();strip.scrollLeft+=b.getBoundingClientRect().left-strip.getBoundingClientRect().left+(b.offsetWidth-strip.clientWidth)/2};$('chips').append(b)}
$('openArt').onclick=()=>{location.hash='design';tab(3)}
const all=art.map((_,i)=>i).filter(i=>i!==6)
const isDino=i=>extraCategories[i]==='Dinosaurier'||['Dinosaurie','Tyrannosaurus','Långhals'].includes(options.icons[i])
const flowerNames=['Blomma','Blå anemon','Körsbärsblom','Gul hibiskus','Rosenskära','Rosa azalea','Blå hortensia','Förgätmigej','Rosa pion']
const isFlower=i=>extraCategories[i]==='Blommor'||flowerNames.includes(options.icons[i])
const fitsGroup=(i,group)=>groups[i]===group||((group==='Sagor'||group==='Fantasi')&&(extraCategories[i]==='Sagor'||/enhörning/i.test(options.icons[i])))||(group==='Djur'&&extraCategories[i]==='Djurungar')||((group==='Blommor'||group==='Natur')&&isFlower(i))||extraCategories[i]===group||((group==='Dinosaurier'||group==='Djur')&&isDino(i))||(group==='Fjärilar'||group==='Vingar')&&extraCategories[i]!=='Djurungar'&&/fjäril/i.test(options.icons[i])
const featured=[442,458,446,462,454,451,406,466,390,468,414,426,457,465,440,17,429,374,435,398,378,427,407,439,391,416,423,428,14,405,421,375,399,417,16,396,377,403,370,19,26,371,372,31,20,368,15,373,18,0,7,11,23,21,22,369]
const order=[...new Set([...featured,...all])]
const fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
// Keep the full vector artwork used for labels and printing intact.
function tileIcon(i){
 const path=art[i].match(/^<image href="(bilder\/\d+\.webp)"/)
 return path?`<img alt="" loading="lazy" decoding="async" src="${path[1]}" width="64" height="64">`:icon(i)
}
function gallery(){
let key=fold($('search').value.trim()),cat=category
for(let b of $('chips').children)b.setAttribute('aria-pressed',!onlyFav&&cat===b.dataset.group)
let list=order.filter(i=>{
let n=options.icons[i],tags=(isDino(i)?'dinosaurier dino ':'')+(extraCategories[i]||'')+' '+(searchTerms[i]||'')+' '+(['Häst','Galopphäst','Ridning','Ponny med bläs','Dalahäst'].includes(n)?'ponny häst ridning ':'')+(['Valp','Tax','Pudel','Vovve'].includes(n)?'hund ':'')+(n==='Kisse'?'katt ':'')
return (!onlyFav||favorites.includes(i))&&(cat==='Alla motiv'||cat==='Lilla'&&featured.includes(i)||fitsGroup(i,cat))&&fold(n+' '+tags+' '+groups[i]+(/fjäril/i.test(n)?' fjärilar':'')+(isFlower(i)?' blomma blommor':'')).includes(key)
})
let pages=Math.max(1,Math.ceil(list.length/20));page=Math.max(0,Math.min(pages-1,page))
$('icons').replaceChildren()
list.slice(page*20,page*20+20).forEach(i=>{
let b=document.createElement('button');b.innerHTML=tileIcon(i);b.title=options.icons[i];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!state.photo&&state.icons===i);const caption=document.createElement('span')
caption.textContent=typeof softHyphen==='function'?softHyphen(b.title):b.title
b.append(caption)
b.onclick=()=>change({icons:i});$('icons').append(b)
})
if(!list.length){
 const empty=document.createElement('div');empty.className='emptyMotifs'
 empty.innerHTML=onlyFav?'<p>Tryck på hjärtat vid ett motiv så hittar du det här.</p>':'<p>Inga motiv matchar din sökning.</p><button type="button" class="link clearSearch">Rensa sökningen</button>'
 const clr=empty.querySelector('.clearSearch');if(clr)clr.onclick=()=>{$('search').value='';category='Alla motiv';onlyFav=false;page=0;gallery();$('search').focus()}
 $('icons').append(empty)
}
$('position').parentNode.hidden=list.length<=20
$('position').textContent=list.length?(page*20+1)+'–'+Math.min(list.length,page*20+20)+' av '+list.length:''
$('prev').disabled=!page;$('next').disabled=page===pages-1
if(state.photo||state.icons===6){$('star').textContent=state.photo?'Egen bild':'Inget motiv'}else{$('star').innerHTML='<svg class="ico ico-heart" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5 4.3 13a5.2 5.2 0 0 1 7.4-7.4l.3.3.3-.3a5.2 5.2 0 0 1 7.4 7.4Z"/></svg><span></span>';$('star').lastChild.textContent=options.icons[state.icons]}
window.updatePin?.();$('star').title='Spara eller ta bort valt motiv som favorit';$('star').disabled=!!state.photo||state.icons===6
$('faves').textContent=favorites.length?'Favoriter ('+favorites.length+')':'Favoriter';$('faves').setAttribute('aria-pressed',onlyFav)
$('none').setAttribute('aria-pressed',!state.photo&&state.icons===6)
}
function textures(){
$('textures').replaceChildren()
patterns.forEach((v,i)=>{
let b=document.createElement('button');b.title=v;b.setAttribute('aria-label',v);b.setAttribute('aria-pressed',(state.pattern||0)===i);b.innerHTML='<svg viewBox="0 0 56 40">'+bg({...state,pattern:i},56,40,6,true)+'</svg>';b.onclick=()=>change({pattern:i});$('textures').append(b)
})
$('colorname').textContent='Färg · '+options.colors[state.colors];$('patternname').textContent='Bakgrund · '+patterns[state.pattern||0]
$('scale').hidden=!state.pattern||state.pattern>=27;$('tile').value=state.tile||32
}
function syncUI(){
photoUI()
$('undo').disabled=!historyList.length;gallery();if(active===1)textures()
$('plus').hidden=!state.second||!!state.full
$('creative').querySelector('.names').hidden=!!state.full

}
function change(o){if("icons" in o)Object.assign(o,{photo:null,full:false});historyList.push({...state});if(historyList.length>60)historyList.shift();Object.assign(state,o);draw()}
function tab(i){window.stepTo?.(false,false);active=i;['motifpanel','backpanel','typepanel','customPanel'].forEach((id,j)=>{$(id).hidden=i!==j;$('tabs').children[j].setAttribute('aria-pressed',i===j)});syncUI()}
function resetUI(){
$('line2').value=state.second||'';onlyFav=false;$('search').value='';category='Alla motiv';strip.scrollLeft=0;page=Math.max(0,Math.floor(order.indexOf(state.icons)/20));tab(state.photo?3:0)
}
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>tab(i))
$('plus').onclick=()=>{$('line2').value='';state.second='';draw();$('line2').focus()}
$('line2').oninput=e=>{state.second=e.target.value;draw()}
$('prev').onclick=()=>{page--;gallery()};$('next').onclick=()=>{page++;gallery()}
$('search').oninput=()=>{page=0;gallery()}
$('star').onclick=()=>{let i=state.icons;favorites=favorites.includes(i)?favorites.filter(n=>n!==i):[...favorites,i];try{localStorage.lillaFav=JSON.stringify(favorites)}catch{}gallery()}
$('faves').onclick=()=>{onlyFav=!onlyFav;page=0;category='Alla motiv';strip.scrollLeft=0;$('search').value='';gallery()}
$('none').onclick=()=>change({icons:6})
$('tile').oninput=e=>{state.tile=+e.target.value;$('preview').innerHTML=label(state);window.refreshLabel?.()}
const pick=a=>Math.floor(Math.random()*a)
$('shuffle').onclick=()=>{change({icons:order[pick(order.length)],colors:pick(palette.length),pattern:1+pick(patterns.length-1),fonts:pick(font.length)});let a=active;resetUI();tab(a)}
$('undo').onclick=()=>{let a=active;state={...historyList.pop(),name:state.name,second:state.second};resetUI();tab(a);draw()}
resetUI();draw()
connectUpload()
