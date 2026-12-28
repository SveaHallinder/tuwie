function softHyphen(s){return s.replace(/Regnbågsenhörning/g,'Regnbågs\u00ADenhörning').replace(/Blomsterälva/g,'Blomster\u00ADälva').replace(/Tyrannosaurus/g,'Tyranno\u00ADsaurus').replace(/tyrannosaurus/g,'tyranno\u00ADsaurus').replace(/Leopardunge/g,'Leopard\u00ADunge').replace(/Rosettnalle/g,'Rosett\u00ADnalle').replace(/Goldenvalp/g,'Golden\u00ADvalp').replace(/Fjärilsflicka/g,'Fjärils\u00ADflicka').replace(/Brandbil/g,'Brand\u00ADbil').replace(/Grävmaskin/g,'Gräv\u00ADmaskin')}
const starter=(icons,colors=0,name='Alma Lind')=>({name,icons,colors,fonts:0,sizes:0,qty:0,pattern:0})
$('fox').innerHTML=label(starter(17))
$('fox').onclick=()=>design(starter(17))
const pickSet=[442,458,446,462,457,450,426,390,406,440,414,429,17,398,374,378,407,405,416,391,421,439,427,435,16,125,188,28,119,14,72,148,101,19,377,33]
let segment='Utvalda',offset=0
function loveOpen(){
 if(location.hash==='#design'){tab(0);if(!onlyFav)$('faves').click();$('faves').scrollIntoView({block:'center'});return}
 segment='Favoriter';offset=0;paint();location.hash='motiv';$('motiv').scrollIntoView()
}
$('love').onclick=loveOpen
$('see').onclick=()=>{tab(0);category='Alla motiv';onlyFav=false;page=0;$('search').value='';gallery()}
const countM=matchMedia('(max-width:820px)'),midM=matchMedia('(max-width:1000px)')
function paint(){
 const n=countM.matches?6:midM.matches?4:6
 const items=segment==='Utvalda'?pickSet:segment==='Favoriter'?favorites:(['Akvarell','Djurungar','Sagor','Fantasi','Dinosaurier','Fordon'].includes(segment)?order:all).filter(i=>fitsGroup(i,segment))
 if(offset>=items.length)offset=Math.max(0,offset-n)
 $('filters').replaceChildren()
 for(let item of ['Utvalda','Akvarell','Djurungar','Sagor','Fjärilar','Dinosaurier','Fordon','Blommor','Djur','Fantasi','Hav','Natur','Sport','Mat','Vingar','Hobby','Symboler','Favoriter']){
 const el=document.createElement('button');el.textContent=item;el.setAttribute('aria-pressed',segment===item);el.onclick=()=>{segment=item;offset=0;paint()};$('filters').append(el)}
 $('tiles').replaceChildren()
 items.slice(offset,offset+n).forEach((i,j)=>{
 let part=document.createElement('div')
 part.innerHTML='<button class="choose"><span>'+tileIcon(i)+'</span><b class="motifName">'+softHyphen(options.icons[i])+'</b></button><button class="heart" aria-label="Favorit '+options.icons[i]+'" aria-pressed="'+favorites.includes(i)+'">'+$('love').innerHTML+'</button>'
 part.firstChild.onclick=()=>design(starter(i,[0,1,2,4,8,0][j],$('quick').value.trim()||'Alma Lind'))
 part.lastChild.onclick=()=>{favorites=favorites.includes(i)?favorites.filter(x=>x!==i):[...favorites,i];try{localStorage.lillaFav=JSON.stringify(favorites)}catch{}paint();gallery()}
 $('tiles').append(part)})
 if(!items.length)$('tiles').innerHTML='<p>Tryck på hjärtat vid ett motiv så hittar du det här.</p><button class="cta" onclick="segment=\'Utvalda\';paint()">Utforska motiv</button>'
 $('collectionPage').textContent=(1+offset/n)+' / '+Math.ceil(items.length/n)
 $('earlier').disabled=!offset;$('later').disabled=offset+n>=items.length
 $('collectionPage').parentNode.hidden=items.length<=n
}
$('earlier').onclick=()=>{offset-=midM.matches&&!countM.matches?4:6;paint()}
$('later').onclick=()=>{offset+=midM.matches&&!countM.matches?4:6;paint()}
for(let m of [countM,midM])m.onchange=()=>{offset=0;paint()}
window.addEventListener('hashchange',()=>{if(!$('home').hidden)paint()})
;const lookSpecs=[
 {text:'Ryggsäcken',ic:19,col:1,scene:0},
 {text:'Regnjackan',ic:17,col:0,scene:2},
 {text:'Vattenflaskan',ic:101,col:2,scene:1}
]
lookSpecs.forEach(({text,ic,col,scene},i)=>{
 let b=document.createElement('button')
 b.className='lookCard'
 const image='motiv'+i,version=i===2?'?v=2':''
 const width=[581,582,800][i]
 b.innerHTML=`<span class="lookStage"><img loading="lazy" decoding="async" src="${image}.webp${version}" srcset="storlekar/${image}_384.webp${version} 384w, ${image}.webp${version} ${width}w" sizes="(max-width:620px) 77vw, 29vw" alt=""></span>`+'<span class="lookRow"><span class="lookTitle">'+text+'</span><svg class="ico ico-arrow-ne" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></span>'
 b.onclick=()=>{design(starter(ic,col,$('quick').value.trim()||'Alma Lind'));pickedView=true;object(scene)}
 $('looks').append(b)
})
if($('guideLabel'))$('guideLabel').innerHTML=label(starter(17,0,'Alma Lind'))
function compareNames(){
 $('trio').replaceChildren()
 ;[33,17,101].forEach((ic,j)=>{let b=document.createElement('button'),v=starter(ic,[1,0,2][j],$('quick').value.trim()||'Lou Berg');v.pattern=[6,0,8][j];b.innerHTML=label(v);b.setAttribute('aria-label','Anpassa '+options.icons[ic]);b.onclick=()=>design(v);$('trio').append(b)})
}
$('quick').oninput=compareNames
paint();compareNames();route()
