function softHyphen(s){return s.replace(/Regnbågsenhörning/g,'Regnbågs\u00ADenhörning').replace(/Blomsterälva/g,'Blomster\u00ADälva').replace(/Tyrannosaurus/g,'Tyranno\u00ADsaurus').replace(/tyrannosaurus/g,'tyranno\u00ADsaurus').replace(/Leopardunge/g,'Leopard\u00ADunge').replace(/Rosettnalle/g,'Rosett\u00ADnalle').replace(/Goldenvalp/g,'Golden\u00ADvalp').replace(/Fjärilsflicka/g,'Fjärils\u00ADflicka').replace(/Brandbil/g,'Brand\u00ADbil').replace(/Grävmaskin/g,'Gräv\u00ADmaskin')}
const starter=(icons,colors=0,name='Alma Lind')=>({name,icons,colors,fonts:0,sizes:0,qty:0,pattern:0})
let segment='Utvalda',offset=0
function loveOpen(){
 if(location.hash==='#design'){tab(0);if(!onlyFav)$('faves').click();$('faves').scrollIntoView({block:'center'});return}
 segment='Favoriter';offset=0;paint();location.hash='motiv';$('motiv').scrollIntoView()
}
$('love').onclick=e=>{e.preventDefault();loveOpen()}
$('bag').onclick=e=>{e.preventDefault();show('cart')}
$('see').onclick=()=>{tab(0);category='Alla motiv';onlyFav=false;page=0;$('search').value='';gallery()}
const countM=matchMedia('(max-width:820px)'),midM=matchMedia('(max-width:1000px)')
function paint(){
 const n=countM.matches?6:midM.matches?4:6
 const items=segment==='Utvalda'?featured:segment==='Favoriter'?favorites:segment==='Alla'?order:order.filter(i=>fitsGroup(i,segment))
 if(offset>=items.length)offset=Math.max(0,offset-n)
 $('filters').replaceChildren()
 for(let item of ['Utvalda','Alla',...groupNames,'Favoriter']){
 const el=document.createElement('button');el.textContent=item;el.setAttribute('aria-pressed',segment===item);el.onclick=()=>{segment=item;offset=0;paint()};$('filters').append(el)}
 // Se till att även den sista fliken syns när favoriter öppnas från menyn.
 const bar=$('filters'),selected=bar.querySelector('[aria-pressed=true]')
 const edge=bar.getBoundingClientRect(),item=selected.getBoundingClientRect()
 if(item.right>edge.right-16)bar.scrollLeft+=item.right-edge.right+16
 else if(item.left<edge.left)bar.scrollLeft+=item.left-edge.left-16
 $('tiles').replaceChildren()
 items.slice(offset,offset+n).forEach((i,j)=>{
 let part=document.createElement('div')
 part.innerHTML='<button class="choose"><span>'+tileIcon(i)+'</span><b class="motifName">'+softHyphen(options.icons[i])+'</b></button><button class="heart" aria-label="Favorit '+options.icons[i]+'" aria-pressed="'+favorites.includes(i)+'">'+$('love').innerHTML+'</button>'
 part.firstChild.onclick=()=>design(starter(i,[0,1,2,4,8,0][j],$('quick').value.trim()||'Alma Lind'))
 part.lastChild.onclick=()=>{toggleFavorite(i);paint()}
 $('tiles').append(part)})
 if(!items.length)$('tiles').innerHTML='<p>Tryck på hjärtat vid ett motiv så hittar du det här.</p><button class="link" onclick="segment=\'Utvalda\';paint()">Utforska motiv</button>'
 $('collectionPage').textContent=(1+offset/n)+' / '+Math.ceil(items.length/n)
 $('earlier').disabled=!offset;$('later').disabled=offset+n>=items.length
 $('collectionPage').parentNode.hidden=items.length<=n
}
$('earlier').onclick=()=>{offset-=midM.matches&&!countM.matches?4:6;paint()}
$('later').onclick=()=>{offset+=midM.matches&&!countM.matches?4:6;paint()}
for(let m of [countM,midM])m.onchange=()=>{offset=0;paint()}
window.addEventListener('hashchange',()=>{if(!$('home').hidden)paint()})
// Förhandsvisning i A5. Återanvänd samma lapp 45 gånger, även för uppladdade foton.
function sheetPreview(design,id){
 const sticker=label(design).replace('class="label"','width="30" height="13"')
 const rows=Array.from({length:45},(_,i)=>
  `<use href="#${id}" x="${22+(i%5)*34}" y="${7.5+Math.floor(i/5)*15}"/>`)
 return `<svg viewBox="0 0 210 148" aria-hidden="true" focusable="false">
  <defs><g id="${id}">${sticker}</g></defs>
  <rect width="210" height="148" fill="#fffdf8"/>${rows.join('')}
 </svg>`
}
const lookSpecs=[
 {text:'Ryggsäcken',image:'backpack',file:398,col:3,scene:0,name:'Noah'},
 {text:'Kläderna',image:'lifestyle',file:384,col:1,scene:2,name:'Elsa'},
 {text:'Vattenflaskan',image:'bottle',file:459,col:2,scene:1,name:'Leo'}
]
lookSpecs.forEach(({text,image,file,col,scene,name})=>{
 let b=document.createElement('button')
 b.className='lookCard'
 const sample=starter(motifId(file),col,name)
 b.innerHTML=`<span class="lookStage"><span class="lookPhoto ${image}"><img loading="lazy" decoding="async" width="1080" height="1350" src="original/${image}.webp" alt=""></span></span><span class="lookTitle">${text}</span>`
 b.onclick=()=>{design({...sample,name:$('quick').value.trim()||name});pickedView=true;object(scene)}
 $('looks').append(b)
})
function renderExamples(){
 const example=$('sampleLabel')
 example.innerHTML=label(starter(motifId(455),0,'Agnes'))
 // Behåll samma utrymme för kundens bild som på en riktig lapp.
 example.querySelector('image').outerHTML='<path d="M22 32h20 M32 22v20" stroke="currentColor" stroke-width="1.25"/>'

 $('sampleSheet').innerHTML=sheetPreview(starter(motifId(448),1,'Alma'),'almaArt')
 compareNames()
}
function compareNames(){
 $('trio').replaceChildren()
 ;[384,428,375].forEach((file,j)=>{
  const ic=motifId(file),b=document.createElement('button')
  const v=starter(ic,[1,0,2][j],$('quick').value.trim()||'Lou Berg')
  b.innerHTML=label(v)
  b.setAttribute('aria-label','Anpassa '+options.icons[ic])
  b.onclick=()=>design(v)
  $('trio').append(b)
 })
}
$('quick').oninput=compareNames
paint();renderExamples();route()

// Länkarna i sidhuvudet på villkorssidorna öppnar butiken i rätt vy.
if(location.hash==='#favoriter')loveOpen()
if(location.hash==='#varukorg'){
 history.replaceState(null,'',location.pathname+location.search)
 window.addEventListener('DOMContentLoaded',()=>show('cart'),{once:true})
}

const filterBar=$('filters')
function filterEdge(){
 filterBar.classList.toggle('more',filterBar.scrollLeft+filterBar.clientWidth+1<filterBar.scrollWidth)
}
filterBar.addEventListener('scroll',filterEdge,{passive:true})
new ResizeObserver(filterEdge).observe(filterBar)
document.fonts.ready.then(renderExamples)
