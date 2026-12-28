window.refreshLabel=()=>{
 if(!$('pack').hidden)$('packSheet').innerHTML=sheetPreview(state,'packArt')
 $('add').disabled=false
}
window.updatePin=()=>{
 const saved=favorites.includes(state.icons)
 $('pin').hidden=!!state.photo||!order.includes(state.icons)
 $('pin').setAttribute('aria-pressed',saved)
 $('pin').setAttribute('aria-label',saved?'Ta bort från favoriter':'Spara som favorit')
 $('star').setAttribute('aria-pressed',saved)
}
$('pin').onclick=()=>$('star').click()
$('enlarge').onclick=()=>{
 $('content').innerHTML='<h2>Din namnlapp</h2><div class="bigLabel">'+label(state)+'</div><p>'+options.sizes[state.sizes]+' · '+measures[state.sizes]+'</p><button class="cta" id="resume">Fortsätt designa</button>'
 $('resume').onclick=()=>$('modal').close()
 $('modal').showModal()
}
window.stepTo=(pack,move=true)=>{
 if(pack&&!state.full&&!state.name.trim()){
 nameError('Skriv ett namn först.');return
 }
 $('creative').hidden=$('forward').hidden=pack
 $('pack').hidden=$('add').hidden=!pack
 if(pack)$('packSheet').innerHTML=sheetPreview(state,'packArt')
 $('first').setAttribute('aria-current',pack?'false':'step')
 $('second').setAttribute('aria-current',pack?'step':'false')
 if(move) window.scrollTo(0,compact.matches?Math.max(0,$('studio').getBoundingClientRect().top+scrollY):0)
}
$('forward').onclick=$('second').onclick=()=>stepTo(true)
$('first').onclick=$('backEdit').onclick=()=>stepTo(false)
$('afterChip').onclick=()=>strip.scrollBy({left:strip.clientWidth*.8,behavior:'instant'})
$('beforeChip').onclick=()=>strip.scrollBy({left:-strip.clientWidth*.8,behavior:'instant'})
function edges(){
 $('beforeChip').disabled=strip.scrollLeft<2
 $('afterChip').disabled=strip.scrollWidth-strip.clientWidth-strip.scrollLeft<2
}
strip.addEventListener('scroll',edges)
new ResizeObserver(edges).observe(strip)
$('name').addEventListener('focus',()=>{if($('name').value==='Alma Lind')$('name').select()})
stepTo(false,false);refreshLabel();updatePin()
for(const control of ['panX','panY','zoom'])$(control).addEventListener('input',refreshLabel)
$('studio').addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return
 if(e.target.id==='name'){e.preventDefault();$('line2').focus()}
 if(e.target.id==='line2'){e.preventDefault();e.target.blur()}
})
