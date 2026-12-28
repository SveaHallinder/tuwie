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

// Use the same artwork and colours on the sample and in the editor.
const lookSpecs=[
 {text:'Ryggsäcken',name:'Alma',ic:462,col:0,scene:0,src:'storlekar/1_720.webp',set:'storlekar/1_480.webp 480w, storlekar/1_720.webp 720w'},
 {text:'Regnjackan',name:'Leo',ic:473,col:2,scene:2,src:'storlekar/3_720.webp',set:'storlekar/3_720.webp 720w, 3.webp 1254w'},
 {text:'Vattenflaskan',name:'Liam',ic:467,col:12,scene:1,src:'motiv2.webp?v=2',set:'storlekar/motiv2_384.webp?v=2 384w, motiv2.webp?v=2 800w'}
]

// A sample keeps its own fallback name until a visitor types one.
const previews=new Map()
const deferred='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  deferred.unobserve(entry.target)
  previews.get(entry.target)()
 }
},{rootMargin:'350px'}):null
function sample(target,control,{ic,col,name,scene=3}){
 const selection=()=>starter(ic,col,$('quick').value.trim()||name)
 const render=()=>{target.innerHTML=label(selection())}
 previews.set(target,render)
 if(deferred)deferred.observe(target)
 else render()
 control.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
  e.preventDefault()
  design(selection())
  pickedView=true
  object(scene)
 })
}
lookSpecs.forEach(spec=>{
 const {text,scene,src,set}=spec
 const b=document.createElement('button')
 b.className='lookCard'
 b.dataset.view=scene
 b.innerHTML='<span class="lookStage" aria-hidden="true"><span class="lookPhoto"><img loading="lazy" decoding="async" src="'+src+'" srcset="'+set+'" sizes="(max-width:599px) 92vw, (max-width:1440px) 31vw, 416px" alt=""><span class="lookLabel"></span></span></span><span class="lookRow"><span class="lookTitle">'+text+'</span><svg class="ico ico-arrow-ne" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></span>'
 $('looks').append(b)
 sample(b.querySelector('.lookLabel'),b,spec)
})

const nameExamples=[[398,1],[412,3],[457,4]]
for(const [ic,col] of nameExamples){
 const button=document.createElement('button')
 button.setAttribute('aria-label','Anpassa '+options.icons[ic])
 $('trio').append(button)
 sample(button,button,{ic,col,name:'Lou Berg'})
}
sample($('guideLabel'),document.querySelector('#guide .cta'),{ic:450,col:0,name:'Wilma'})
$('quick').oninput=()=>{
 for(const [target,render] of previews)if(target.firstChild)render()
}
paint();route()
