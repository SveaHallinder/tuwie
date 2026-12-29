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
const packs=s=>s.packs===2?2:1
const packCount=()=>cart.reduce((n,s)=>n+packs(s),0)
const prices=[TuwiePricing.single]
const addedPrice=(n,base)=>Tuwie.cost(base+n)-Tuwie.cost(base)
const price=s=>addedPrice(packs(s),packCount()-(edit<0?0:packs(cart[edit])))+' kr'
const options={colors:['Vanilj','Persika','Himmel','Salvia','Syren','Smörgul','Vit'],icons:['Körsbär','Tax','Segelbåt','Dinosaurie','Blomma','Björn','Utan','Sol','Valp','Mössa','Stjärna','Jordgubbe','Fisk','Regnmoln'],fonts:['Klassisk','Modern','Mono','Cormorant Garamond','Tomatoku','Oblata Display'],sizes:['Standard'],qty:['135']}
palette.push('#fcbbc8','#bfe6dc','#f8c892','#eeeb99','#c9d1ff','#ddd9d2','#e27d5f','#abd8f1','#16243d','#2f5d50','#762943','#543485','#225695','#322c2b')
options.colors.push('Rosa','Mint','Aprikos','Citron','Isblå','Sand','Korall','Blå','Marin','Skog','Vinröd','Plommon','Hav','Svart')
options.side=['Vänster','Höger']
// Behåll gamla motivnummer i sparade designer. Kollektionen använder bildfilernas nummer.
const catalogStart=art.length
const motifId=file=>catalogStart+file
for(const [id,[name]] of catalog.entries()){
 art.push('<image href="bilder/'+id+'.webp" width="64" height="64"/>')
 options.icons.push(name)
}
const originalPages=[
 [428,444,400,384,367,417,393,362,451,388,433,375,454,414,403,453,440,381,449,436],
 [429,430,431,386,419,432,434,418,415,437,438,439,412,413,416,387,448,450,455,445],
 [446,447,452,458,441,442,443,456,457,360,389,460,461,427,374,424,425,383,408,390],
 [371,361,363,368,369,370,391,409,410,411,422,376,377,378,379,380,382,420,421,423],
 [401,402,404,405,406,407,426,385,365,364,366,372,459,398,392,394,395,396,397,399]
]
const order=originalPages.flat().map(motifId)
const featured=originalPages[0].map(motifId)
const defaultMotif=featured[0]
const motifGroups={
 Djur:[384,385,386,412,413,414,415,416,417,418,419,428,429,430,431,432,433,434,436,437,438,439,452,453,455,459],
 Sagor:[387,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458],
 Dinosaurier:[392,393,394,395,396,397,398,399],
 Fordon:[375,400,401,402,403,404,405,406,407,426],
 Hav:[364,365,366,367,372,375,459],
 Fjärilar:[376,377,378,379,380,381,382,420,421,422,423],
 'Blommor och bär':[361,363,368,369,370,371,374,383,388,390,391,408,409,410,411,424,425],
 Detaljer:[360,362,389,426,427,460,461]
}
const groupNames=Object.keys(motifGroups)
const fitsGroup=(i,group)=>motifGroups[group]?.includes(i-catalogStart)
const fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const motifSearch=new Map(order.map(i=>{
 const [name,style,extra,terms]=catalog[i-catalogStart]
 const tags=groupNames.filter(group=>fitsGroup(i,group))
 if(tags.includes('Blommor och bär'))tags.push('natur')
 if(tags.includes('Sagor'))tags.push('fantasi')
 if(i===motifId(375))tags.push('segelbåt båt')
 return [i,fold([name,style,extra,terms,...tags].join(' '))]
}))
art[67]='<path fill="#e1a446" d="M5 42L7 32L14 35L19 25L27 32L36 24L39 37Z"/><path fill="#549179" d="M2 41Q14 44 19 36Q26 28 37 34L39 15Q40 3 52 4Q64 5 62 16Q61 22 51 20L50 42Q49 50 44 51V59H35L34 53H26L25 59H16L17 51Q7 49 2 41"/><circle cx="51" cy="11" r="1.8" fill="#16243d"/><circle cx="50" cy="15" r="2" fill="#e27d5f"/><path d="M55 15q2 3 5 0" fill="none" stroke="#16243d" stroke-width="1.3"/><path d="M36 25L54 27L53 32L36 30Z M40 29L32 44L28 39L37 28Z" fill="#d45138"/><circle cx="21" cy="42" r="3" fill="#efb84a"/><circle cx="29" cy="39" r="2" fill="#efb84a"/>'
art[157]='<path fill="#2f6858" d="M8 33L6 10L18 17L21 5L30 17Q48 11 55 25Q65 43 48 53Q22 65 7 47L2 39Z"/><path fill="#edb24d" d="M18 22L8 4L24 15M38 16L45 3L47 20M15 36Q15 23 37 31L26 42Z"/><path d="M8 41Q21 39 28 52Q13 55 8 41" fill="#94c29f"/><circle cx="42" cy="27" r="2.5"/><circle cx="40" cy="33" r="3" fill="#ef9376"/><path d="M49 32Q53 37 58 31" fill="none" stroke="#16243d" stroke-width="2"/><path d="M58 31Q56 24 61 19Q66 29 58 31" fill="#df6445"/>'
const font=['Solway,serif','Inter,sans-serif','monospace','Cormorant,serif','Tomatoku,sans-serif','Oblata,serif'],icon=i=>'<svg viewBox="0 0 64 64">'+art[i]+'</svg>'
let state={name:'Alma Lind',colors:0,icons:defaultMotif,fonts:0,sizes:0,qty:0},cart=[],edit=-1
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
const base=packCount()-(edit<0?0:packs(cart[edit]))
document.querySelectorAll('.bundle b').forEach((el,i)=>el.textContent=addedPrice(i+1,base)+' kr')
$('sheetCount').textContent=(3*packs(state))+' ark i A5 · 25 % moms ingår'
refreshText()
for(let key in options)if(!['icons','sizes','qty'].includes(key))Array.from($(key).children).forEach((b,i)=>b.setAttribute('aria-pressed',(state[key]||0)===i))
syncUI();$('add').textContent=(edit<0?'Lägg i varukorgen':'Spara ändringar')+' · '+price(state)
}
for(let key in options)if(!['icons','sizes','qty'].includes(key))options[key].forEach((v,i)=>{
let b=document.createElement('button');b.title=v;b.setAttribute('aria-label',v);b.textContent=v
if(key==='colors'){b.style.setProperty('--swatch',palette[i]);b.textContent=''}
b.onclick=()=>{change({[key]:i})};$(key).append(b)
})
function nameError(message){
 $('nameHint').textContent=message
 $('name').setAttribute('aria-invalid',String(!!message))
 if(message)$('name').focus()
}
$('name').oninput=e=>{state.name=e.target.value;nameError('');refreshText()}
function design(s,index=-1){selectedRow=0;historyList=[];state={...s};resetUI();edit=index;$('name').value=s.name;nameError('');$('modal').close();location.hash='#design';draw();scrollTo(0,0)}

function save(){
$('bag').setAttribute('aria-label',cart.length?'Varukorg, '+packCount()+' paket':'Varukorg')
$('count').textContent=packCount()||'';try{
if(cart.length)sessionStorage.tuwie135=JSON.stringify(cart);else sessionStorage.removeItem('tuwie135')
localStorage.removeItem('tuwie135');localStorage.removeItem('lillaCart');return true}catch{return false}}
$('add').onclick=()=>{if(!(state.photo&&state.full)&&!state.name.trim()){nameError('Skriv ett namn först.');return}
state.packs=packs(state);let old=cart.slice();if(edit<0)cart.push({...state});else cart[edit]={...state};if(!save()){cart=old;save();tab(3);$('notice').textContent='Varukorgen är full eller lokal lagring är avstängd. Frigör plats och försök igen.';return}const message=edit<0?'Tillagd i varukorgen':'Din ändring är sparad';edit=-1;draw()
$('bag').classList.add('added')
$('bag').onanimationend=()=>$('bag').classList.remove('added')
show('cart',message)}
function removeItem(i){cart.splice(i,1);if(edit===i)edit=-1;else if(edit>i)edit--;save();draw();show('cart')}
function show(page,message){
 if(page==='cart')window.openBasket(message)
}
function route(){let d=location.hash==='#design';$('studio').hidden=!d;$('home').hidden=d;scrollTo(0,0);if(['#guide','#questions','#motiv','#inspiration','#egen'].includes(location.hash))document.querySelector(location.hash).scrollIntoView()}
onhashchange=route;route();save()
function object(i,fromGallery=false){
 const scene=$('scene'),photo=scene.parentElement
 const captions=[
  'Fäst lappen på en slät etikett i ryggsäcken.',
  'Fäst lappen på en ren och torr del av flaskan.',
  'Fäst lappen på den insydda tvättrådsetiketten.',
  'Förstorad vy · '+measures[0]
 ]
 const previous=Number(photo.dataset.view)
 photo.dataset.view=i
 document.querySelector('.surfaceNote').textContent=captions[i]
 // The mobile gallery uses native scrolling; the desktop keeps its original scene.
 if(compact.matches&&window.selectMobileScene){
  window.selectMobileScene(i,fromGallery)
 }else{
  const before=scene.querySelector('img:not(.leaving)')
  if(previous!==i||(!before&&i!==3)||(before&&(i===3||Number(before.dataset.scene)!==i))){
   if(before){
    before.className='leaving'
    before.addEventListener('transitionend',()=>before.remove(),{once:true})
    setTimeout(()=>before.remove(),250)
   }
   if(i!==3){
    const pic=new Image()
    pic.alt=''
    pic.dataset.scene=i
    pic.src=['1.webp','2.webp','original/jacka.webp'][i]
    if(i<2){
     pic.sizes='(max-width:820px) 100vw, 46vw'
     pic.srcset='storlekar/'+(i+1)+'_720.webp 720w, '+pic.src+' '+(i===0?1122:1254)+'w'
    }
    scene.prepend(pic)
   }
  }
 }
 if(previous!==i||!compact.matches)window.refreshLabel?.()
 Array.from($('objects').children).forEach(b=>{const value=String(Number(b.dataset.scene)===i);if(b.getAttribute('aria-pressed')!==value)b.setAttribute('aria-pressed',value)})
}
Array.from($('objects').children).forEach(b=>b.onclick=()=>{pickedView=true;object(Number(b.dataset.scene))})
let pickedView=false
const compact=matchMedia('(max-width:820px)')
function initialView(){if(!pickedView)object(3)}
compact.addEventListener('change',()=>{object(pickedView?Number(document.querySelector('.photo').dataset.view):3);window.refreshLabel?.()})
initialView()
Promise.allSettled([document.fonts.ready,...font.map(face=>document.fonts.load("600 52px "+face))]).then(()=>{draw();document.querySelectorAll('article .label').forEach((el,i)=>{if(cart[i])el.outerHTML=label(cart[i])})})
let page=0,historyList=[],favorites=[],onlyFav=false,active=0
const archivedFavorites=[]
try{
 for(const i of new Set(JSON.parse(localStorage.lillaFav||'[]'))){
  if(order.includes(i))favorites.push(i)
  else if(Number.isInteger(i)&&art[i]&&i!==6)archivedFavorites.push(i)
 }
}catch{}
function toggleFavorite(i){
 if(!order.includes(i))return
 favorites=favorites.includes(i)?favorites.filter(n=>n!==i):[...favorites,i]
 try{localStorage.lillaFav=JSON.stringify([...archivedFavorites,...favorites])}catch{}
 gallery()
}
let category='Alla motiv'
const strip=$('chips')
const mobileCategory=$('mobileCategory')
for(const n of ['Alla motiv','Utvalda',...groupNames]){
 const b=document.createElement('button')
 b.textContent=n==='Alla motiv'?'Alla':n
 b.dataset.group=n
 b.onclick=()=>{category=n;page=0;onlyFav=false;$('search').value='';gallery()}
 if(n==='Alla motiv')strip.prepend(b)
 else strip.append(b)
}
for(const n of ['Alla motiv','Utvalda',...groupNames,'Favoriter']){
 const opt=document.createElement('option');opt.value=n;opt.textContent=n;mobileCategory.append(opt)
}
mobileCategory.onchange=()=>{
 onlyFav=mobileCategory.value==='Favoriter';category=onlyFav?'Alla motiv':mobileCategory.value;page=0;$('search').value='';gallery()
}
$('mobileNone').onclick=()=>$('none').click()
$('openArt').onclick=()=>{location.hash='design';tab(3);requestAnimationFrame(()=>window.revealPanel?.())}
// Keep the full vector artwork used for labels and printing intact.
function tileIcon(i){
 const path=art[i].match(/^<image href="(bilder\/\d+\.webp)"/)
 return path?`<img alt="" loading="lazy" decoding="async" src="${path[1]}" width="64" height="64">`:icon(i)
}
// Keep visible tiles mounted while the name or selection changes. Rebuild only when
// the filtered page really changes, so taps, focus and decoded images are retained.
let renderedMotifs=''
const setPressed=(element,value)=>{
 const next=String(!!value)
 if(element.getAttribute('aria-pressed')!==next)element.setAttribute('aria-pressed',next)
}
function gallery(){
 const key=fold($('search').value.trim()),cat=category
 for(const b of strip.children)if(b.dataset.group)setPressed(b,!onlyFav&&cat===b.dataset.group&&state.icons!==6)
 const source=cat==='Utvalda'?featured:order
 const list=source.filter(i=>(!onlyFav||favorites.includes(i))&&
  (cat==='Alla motiv'||cat==='Utvalda'||fitsGroup(i,cat))&&motifSearch.get(i).includes(key))
 const pages=Math.max(1,Math.ceil(list.length/20));page=Math.max(0,Math.min(pages-1,page))
 const visible=list.slice(page*20,page*20+20)
 const signature=visible.length?visible.join(','):onlyFav?'empty-favorites':'empty-search'
 const grid=$('icons')
 if(signature!==renderedMotifs){
  renderedMotifs=signature
  const fragment=document.createDocumentFragment()
  for(const i of visible){
   const b=document.createElement('button');b.type='button';b.dataset.motif=i;b.innerHTML=tileIcon(i)
   b.title=options.icons[i];b.setAttribute('aria-label',b.title)
   const caption=document.createElement('span')
   caption.textContent=typeof softHyphen==='function'?softHyphen(b.title):b.title
   b.append(caption);b.onclick=()=>change({icons:i});fragment.append(b)
  }
  if(!visible.length){
   const empty=document.createElement('div');empty.className='emptyMotifs'
   empty.innerHTML=onlyFav?'<p>Tryck på hjärtat vid ett motiv så hittar du det här.</p>':'<p>Inga motiv matchar din sökning.</p><button type="button" class="link clearSearch">Rensa sökningen</button>'
   const clr=empty.querySelector('.clearSearch');if(clr)clr.onclick=()=>{$('search').value='';category='Alla motiv';onlyFav=false;page=0;gallery();$('search').focus()}
   fragment.append(empty)
  }
  grid.replaceChildren(fragment)
 }
 for(const b of grid.querySelectorAll('button[data-motif]'))setPressed(b,!state.photo&&state.icons===Number(b.dataset.motif))
 $('position').parentNode.hidden=list.length<=20
 const position=list.length?(page*20+1)+'–'+Math.min(list.length,page*20+20)+' av '+list.length:''
 if($('position').textContent!==position)$('position').textContent=position
 $('prev').disabled=!page;$('next').disabled=page===pages-1
 window.updatePin?.()
 const favText=favorites.length?'Favoriter ('+favorites.length+')':'Favoriter'
 if($('faves').textContent!==favText)$('faves').textContent=favText
 const favOption=mobileCategory.options[mobileCategory.options.length-1]
 if(favOption.textContent!==favText)favOption.textContent=favText
 const mobileValue=onlyFav?'Favoriter':cat
 if(mobileCategory.value!==mobileValue)mobileCategory.value=mobileValue
 setPressed($('faves'),onlyFav)
 const noMotif=!state.photo&&state.icons===6
 setPressed($('none'),noMotif);setPressed($('mobileNone'),noMotif)
}
// Arkiverade mönster behåller sina nummer i tidigare sparade varukorgar.
const activePatterns=patterns.map((_,i)=>i).filter(i=>![7,12,21,25].includes(i))
function textures(){
$('textures').replaceChildren()
activePatterns.forEach(i=>{
if(i===26&&!state.photo&&state.icons===6)return
const v=patterns[i]
let b=document.createElement('button');b.title=v;b.setAttribute('aria-label',v);b.setAttribute('aria-pressed',(state.pattern||0)===i);b.innerHTML='<svg viewBox="0 0 56 40">'+bg({...state,pattern:i},56,40,0,true)+'</svg>';b.onclick=()=>change({pattern:i});$('textures').append(b)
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
function change(o){if("icons" in o)Object.assign(o,{photo:null,full:false});historyList.push({...state});if(historyList.length>60)historyList.shift();Object.assign(state,o)
if(state.pattern===26&&!state.photo&&state.icons===6)state.pattern=0
draw()}
function tab(i){$('panels').scrollTop=0;active=i;['motifpanel','backpanel','typepanel','customPanel'].forEach((id,j)=>{$(id).hidden=i!==j;$('tabs').children[j].setAttribute('aria-pressed',i===j)});syncUI()}
function resetUI(){
$('line2').value=state.second||'';onlyFav=false;$('search').value='';category='Alla motiv';window.showGroup?.(strip.firstElementChild);page=Math.max(0,Math.floor(order.indexOf(state.icons)/20));tab(state.photo?3:0)
}
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{tab(i);window.revealPanel?.()})
function updateSecond(){refreshText();$('plus').hidden=!state.second||!!state.full}
$('plus').onclick=()=>{$('line2').value='';state.second='';updateSecond();$('line2').focus()}
$('line2').oninput=e=>{state.second=e.target.value;updateSecond()}
function turn(delta){
 page+=delta
 gallery()
 $('panels').scrollTop=0
 window.revealPanel?.(true)
}
$('prev').onclick=()=>turn(-1)
$('next').onclick=()=>turn(1)
$('search').oninput=()=>{page=0;gallery()}
$('faves').onclick=()=>{onlyFav=!onlyFav;page=0;category='Alla motiv';window.showGroup?.($('faves'));$('search').value='';gallery()}
$('none').onclick=()=>change({icons:6})
$('tile').oninput=e=>{state.tile=+e.target.value;window.refreshLabel?.()}
const pick=a=>Math.floor(Math.random()*a)
$('shuffle').onclick=()=>{change({icons:order[pick(order.length)],colors:pick(palette.length),pattern:activePatterns[1+pick(activePatterns.length-1)],fonts:pick(font.length)});let a=active;resetUI();tab(a)}
$('undo').onclick=()=>{let a=active;state={...historyList.pop(),name:state.name,second:state.second};resetUI();tab(a);draw()}
resetUI();draw()
connectUpload()

