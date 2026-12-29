function softHyphen(s){return s.replace(/Regnbågsenhörning/g,'Regnbågs\u00ADenhörning').replace(/Blomsterälva/g,'Blomster\u00ADälva').replace(/Tyrannosaurus/g,'Tyranno\u00ADsaurus').replace(/tyrannosaurus/g,'tyranno\u00ADsaurus').replace(/Leopardunge/g,'Leopard\u00ADunge').replace(/Rosettnalle/g,'Rosett\u00ADnalle').replace(/Goldenvalp/g,'Golden\u00ADvalp').replace(/Fjärilsflicka/g,'Fjärils\u00ADflicka').replace(/Brandbil/g,'Brand\u00ADbil').replace(/Grävmaskin/g,'Gräv\u00ADmaskin')}
const starter=(icons,colors=0,name='')=>({name,icons,colors,fonts:0,sizes:0,qty:0,pattern:0})
const quickName=()=>$('quick').value.trim()
let segment='Utvalda',offset=0
function loveOpen(){
 if(location.hash==='#design'){tab(0);if(!onlyFav)$('faves').click();window.showGroup?.($('faves'));return}
 segment='Favoriter';offset=0;paint();requestAnimationFrame(revealFilter);location.hash='motiv';$('motiv').scrollIntoView()
}
$('love').onclick=loveOpen
$('see').onclick=()=>{tab(0);category='Alla motiv';onlyFav=false;page=0;$('search').value='';gallery()}
const countM=matchMedia('(max-width:820px)'),midM=matchMedia('(max-width:1100px)')
function paint(){
 const n=countM.matches?6:midM.matches?4:6
 const items=segment==='Utvalda'?featured:segment==='Favoriter'?favorites:segment==='Alla'?order:order.filter(i=>fitsGroup(i,segment))
 if(offset>=items.length)offset=Math.max(0,offset-n)
 if(!$('filters').children.length){
 for(let item of ['Utvalda','Alla',...groupNames,'Favoriter']){
 const el=document.createElement('button');el.textContent=item;el.setAttribute('aria-pressed',segment===item);el.onclick=()=>{segment=item;offset=0;paint()};$('filters').append(el)}
 }
 for(const button of $('filters').children)button.setAttribute('aria-pressed',segment===button.textContent)
 $('tiles').replaceChildren()
 items.slice(offset,offset+n).forEach((i,j)=>{
 let part=document.createElement('div')
 part.innerHTML='<button class="choose"><span>'+tileIcon(i)+'</span><b class="motifName">'+softHyphen(options.icons[i])+'</b></button><button class="heart" aria-label="Favorit '+options.icons[i]+'" aria-pressed="'+favorites.includes(i)+'">'+$('love').innerHTML+'</button>'
 part.firstChild.onclick=()=>design(starter(i,[0,1,2,4,8,0][j],quickName()))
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
 {text:'Kläderna',image:'troja-alma',file:448,col:0,scene:2,name:'Alma'},
 {text:'Gummistövlarna',image:'stovlar-ebbe',file:418,col:8,scene:3,name:'Ebbe'},
 {text:'Vattenflaskan',image:'flaska-saga',file:432,col:4,scene:1,name:'Saga'},
 {text:'Pennorna',image:'pennor',width:1920,height:1080,file:418,col:8,scene:3,name:'Ebbe'},
 {text:'Matlådan',image:'matlada-noah',width:2048,height:1024,file:398,col:3,scene:3,name:'Noah'}
]
// Bekräfta möjliga exempelnamn i varukorgar från den tidigare designern.
const oldSamples=new Set(['Alma Lind','Lou Berg',...lookSpecs.map(s=>s.name)])
lookSpecs.forEach(({text,image,width=1080,height=1350,file,col,scene})=>{
 let b=document.createElement('button')
 b.className=width>height?'lookCard landscape':'lookCard'
 const sample=starter(motifId(file),col)
 b.innerHTML=`<span class="lookStage"><span class="lookPhoto ${image}"><img loading="lazy" decoding="async" width="${width}" height="${height}" src="original/${image}.webp" alt=""></span></span><span class="lookTitle">${text}</span>`
 b.setAttribute('aria-label',text+' · Anpassa namnlappen med motivet '+options.icons[sample.icons])
 b.onclick=()=>{design({...sample,name:quickName()});pickedView=true;object(scene)}
 $('looks').append(b)
})
function renderExamples(){
 const sample=starter(defaultMotif,0,'Agnes')
 const slot='<rect x="3" y="3" width="58" height="58" fill="none" stroke="#62584f" stroke-dasharray="3 3"/><path d="M22 32h20M32 22v20" stroke="#62584f" stroke-width="1.5"/>'
 $('sampleLabel').innerHTML=label(sample).replace(illustration(sample),slot)
 $('sampleSheet').innerHTML=sheetPreview(starter(motifId(448),1,'Alma'),'almaArt')
 compareNames()
}
function compareNames(){
 $('trio').replaceChildren()
 ;[384,428,375].forEach((file,j)=>{
  const ic=motifId(file),b=document.createElement('button')
  const v=starter(ic,[1,0,2][j],quickName())
  b.innerHTML=label({...v,name:v.name||'Lou Berg'})
  b.setAttribute('aria-label','Anpassa '+options.icons[ic])
  b.onclick=()=>design(v)
  $('trio').append(b)
 })
}
$('quick').oninput=compareNames
if(location.hash==='#favoriter')loveOpen()
paint();renderExamples();route()
document.fonts.ready.then(renderExamples)

// Spara hela ord vid kanten på den rullande raden och håll valt filter i bild.
const filters=$('filters')
function filterEdges(){
 const edge=filters.getBoundingClientRect()
 for(const b of filters.children){
  const box=b.getBoundingClientRect()
  const space=Math.min(edge.right-box.right,box.left-edge.left)
  const faded=space<24&&box.left>edge.left+24&&filters.scrollLeft+filters.clientWidth<filters.scrollWidth-1
  b.style.opacity=space<-.5?'0':faded?'.8':'1'
  b.style.pointerEvents=space<-.5?'none':''
 }
}
function revealFilter(){
 const current=filters.querySelector('[aria-pressed=true]')
 if(!current)return
 filters.scrollLeft=current.offsetLeft
 filterEdges()
}
filters.addEventListener('scroll',filterEdges,{passive:true})
filters.addEventListener('focusin',event=>{
 if(event.target.style.opacity==='0')filters.scrollLeft=event.target.offsetLeft
})
new ResizeObserver(filterEdges).observe(filters)
document.fonts.ready.then(revealFilter)
