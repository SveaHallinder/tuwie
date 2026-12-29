// Endast scenvyn böjs. Ritningen som används för tryck är alltid plan.
function onBottle(artwork,artId='bottleArt'){
 const width=108*30/13
 const slice=width/24
 const strips=Array.from({length:24},(_,i)=>{
  const x=slice*i
  const y=3*(1-((i+.5)/12-1)**2)
  return `<svg x="${x}" y="${y}" width="${slice+.65}" height="108" viewBox="${x} 0 ${slice+.65} 108"><use href="#${artId}"/></svg>`
 })
 return `<svg viewBox="0 0 ${width} 112" class="label" role="img" aria-label="Namnlapp på flaskan">
  ${artwork?'<defs><g id="'+artId+'">'+artwork.replace('class="label"','width="'+width+'" height="108"')+'</g></defs>':''}
  ${strips.join('')}
 </svg>`
}
const mobileWidth=108*30/13
const flatMobileArt='<svg class="label" role="img" aria-label="Din namnlapp" viewBox="0 0 '+mobileWidth+' 108"><use href="#mobileStickerArt"/></svg>'
// One definition is shared by all four views and the compact preview. Typing updates
// one SVG, instead of regenerating multiple labels or loading images on each keystroke.
for(const target of document.querySelectorAll('[data-mobile-art]')){
 target.innerHTML=target.dataset.mobileArt==='bottle'?onBottle(null,'mobileStickerArt'):flatMobileArt
}
window.refreshLabel=()=>{
 const artwork=label(state)
 if(compact.matches){
  $('mobileArt').innerHTML='<g id="mobileStickerArt">'+artwork.replace('class="label"','width="'+mobileWidth+'" height="108"')+'</g>'
 }else{
  $('preview').innerHTML=document.querySelector('.photo').dataset.view==='1'?onBottle(artwork):artwork
 }
}
window.updatePin=()=>{
 const saved=favorites.includes(state.icons)
 $('pin').hidden=!!state.photo||!order.includes(state.icons)
 $('pin').setAttribute('aria-pressed',saved)
 $('pin').setAttribute('aria-label',saved?'Ta bort från favoriter':'Spara som favorit')
}
$('pin').onclick=()=>toggleFavorite(state.icons)
function review(content){
 $('content').innerHTML=content+'<button class="cta" id="resume">Fortsätt designa</button>'
 $('resume').onclick=()=>$('modal').close()
 $('modal').showModal()
}
$('enlarge').onclick=()=>review('<h2>Din namnlapp</h2><div class="bigLabel">'+label(state)+'</div><p>'+measures[0]+'</p>')
$('showSheet').onclick=()=>review('<h2>Ditt ark</h2><div id="packSheet" class="sheetExample">'+sheetPreview(state,'packArt')+
 '</div><p>45 lappar per ark · '+measures[0]+'</p><p>Vill du ha olika namn? Lägg ett paket i taget i varukorgen. Samma pris gäller.</p>'+
 '<p>Fri frakt i Sverige. Trycks i Skene på 3–5 arbetsdagar. Postgång tillkommer. Brevet går inte att spåra.</p>')
$('name').addEventListener('focus',()=>{if($('name').value==='Alma Lind')$('name').select()})
$('studio').addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return
 if(e.target.id==='name'){e.preventDefault();$('line2').focus()}
 if(e.target.id==='line2'){e.preventDefault();e.target.blur()}
})
$('findToggle').onclick=()=>{
 const opening=$('find').hidden
 $('find').hidden=!opening
 $('findToggle').setAttribute('aria-expanded',opening)
 if(opening){window.revealPanel();$('search').focus({preventScroll:true})}
 else{$('search').value='';page=0;gallery();$('findToggle').focus()}
}
$('search').oninput=()=>{
 page=0;category='Alla motiv';onlyFav=false;gallery()
 window.showGroup(strip.firstElementChild)
}
// Mät efter typsnittsbyte och storleksändring. Visa bara hela kategorier.
const groups=Array.from(strip.children)
let pages=[],groupPage=0
function showPage(index){
 groupPage=Math.max(0,Math.min(index,pages.length-1))
 const visible=pages[groupPage]||groups
 for(const button of groups)button.hidden=!visible.includes(button)
 $('beforeChip').disabled=groupPage===0
 $('afterChip').disabled=groupPage>=pages.length-1
 strip.classList.toggle('more',!$('afterChip').disabled)
}
window.showGroup=button=>{if(!compact.matches)showPage(pages.findIndex(part=>part.includes(button)))}
function fitGroups(){
 if(compact.matches||!strip.clientWidth)return
 const first=pages[groupPage]?.[0]||groups[0]
 const gap=parseFloat(getComputedStyle(strip).columnGap)
 for(const button of groups)button.hidden=false
 pages=[[]]
 let used=0
 for(const button of groups){
  const width=button.getBoundingClientRect().width
  if(used+width>strip.clientWidth&&used){pages.push([]);used=0}
  pages.at(-1).push(button)
  used+=width+gap
 }
 window.showGroup(first)
}
$('afterChip').onclick=()=>showPage(groupPage+1)
$('beforeChip').onclick=()=>showPage(groupPage-1)
let start
strip.addEventListener('touchstart',e=>{if(!compact.matches)start=e.touches[0].clientX},{passive:true})
strip.addEventListener('touchend',e=>{
 if(compact.matches||start===undefined)return
 const delta=start-e.changedTouches[0].clientX;start=undefined
 if(Math.abs(delta)>40)showPage(groupPage+Math.sign(delta))
},{passive:true})
new ResizeObserver(fitGroups).observe(strip)
compact.addEventListener('change',()=>{if(!compact.matches)requestAnimationFrame(fitGroups)})
function markTabs(bar){
 const selection=bar.querySelector('button[aria-pressed=true]:not([hidden])')
 bar.style.setProperty('--left',(selection?.offsetLeft||0)+'px')
 bar.style.setProperty('--width',(selection?.offsetWidth||0)+'px')
}
for(const bar of document.querySelectorAll('.tabs')){
 const update=()=>markTabs(bar)
 new MutationObserver(update).observe(bar,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']})
 new ResizeObserver(update).observe(bar)
 update()
}
document.fonts.ready.then(()=>{
 fitGroups()
 document.querySelectorAll('.tabs').forEach(markTabs)
})
// The mobile preview is a stable sticky card. Do not constantly read layout
// and write styles during scrolling; only reposition for panel navigation when needed.
window.revealPanel=(force=false)=>{
 if(!compact.matches||$('studio').hidden)return
 const tabs=$('tabs'),stage=document.querySelector('.stage')
 const top=getComputedStyle(stage).position==='sticky'?stage.offsetHeight+12:$('miniPreview').hidden?12:88
 const rect=tabs.getBoundingClientRect()
 const bottom=$('dock').getBoundingClientRect().top
 if(force||rect.top<top||bottom-rect.bottom<96){
  scrollTo({top:Math.max(0,scrollY+rect.top-top),behavior:'instant'})
 }
}
refreshLabel()
updatePin()
