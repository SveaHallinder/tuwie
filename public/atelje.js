window.refreshLabel=()=>{
 const artwork=label(state)
 $('proof').innerHTML=$('flat').innerHTML=artwork
 for(const thumb of $('objects').querySelectorAll('.miniLabel'))thumb.innerHTML=artwork
 $('flat').setAttribute('aria-label','Förhandsvisning')
 $('add').disabled=false
}
window.updatePin=()=>{
 const saved=favorites.includes(state.icons)
 $('pin').hidden=!!state.photo||state.icons===6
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
 $('first').setAttribute('aria-current',pack?'false':'step')
 $('second').setAttribute('aria-current',pack?'step':'false')
 if(move) window.scrollTo(0,compact.matches?Math.max(0,$('studio').getBoundingClientRect().top+scrollY):0)
}
$('forward').onclick=$('second').onclick=()=>stepTo(true)
$('first').onclick=$('backEdit').onclick=()=>stepTo(false)
$('afterChip').onclick=()=>strip.scrollBy({left:strip.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
$('beforeChip').onclick=()=>strip.scrollBy({left:-strip.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
function edges(){
 $('beforeChip').disabled=strip.scrollLeft<2
 $('afterChip').disabled=strip.scrollWidth-strip.clientWidth-strip.scrollLeft<2
}
strip.addEventListener('scroll',edges)
new ResizeObserver(edges).observe(strip)
$('name').addEventListener('focus',()=>{if($('name').value==='Alma Lind')$('name').select()})
$('objects').querySelectorAll('button').forEach(el=>{
 const i=Number(el.dataset.scene)
 const {src,srcset}=productPhotos[i]||{
  src:'storlekar/'+(i+1)+'_240.webp',
  srcset:'storlekar/'+(i+1)+'_240.webp 240w, storlekar/'+(i+1)+'_720.webp 720w'
 }
 const img=`<img alt="" loading="lazy" decoding="async" src="${src}" srcset="${srcset}" sizes="(max-width:820px) 1px, 10vw">`
 el.insertAdjacentHTML('afterbegin',productPhotos[i]?'<span aria-hidden="true" class="miniScene">'+img+'<span class="miniLabel"></span></span>':img)
})
$('fonts').querySelectorAll('button').forEach(el=>el.insertAdjacentHTML('afterbegin','<span>Aa</span>'))


stepTo(false,false);refreshLabel();updatePin()
for(const control of ['panX','panY','zoom'])$(control).addEventListener('input',refreshLabel)
$('progress').insertAdjacentHTML('beforebegin','<div class="mobileStep"></div>')
$('studio').addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return
 if(e.target.id==='name'){e.preventDefault();$('line2').focus()}
 if(e.target.id==='line2'){e.preventDefault();e.target.blur()}
})
