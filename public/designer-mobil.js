// Mobil: flytta testlägesraden ur den fasta köpraden till slutet av designern.
// På dator flyttas den tillbaka.
;(()=>{
 const dock=document.querySelector('#dock')
 const pre=dock?.querySelector('.pre')
 const work=document.querySelector('#studio .work')
 if(!dock||!pre||!work)return
 const mq=matchMedia('(max-width:820px)')
 const find=document.querySelector('#find')
 const toggle=document.querySelector('#findToggle')
 let desktopSearchOpen=!find.hidden
 const configureSearch=()=>{
  if(mq.matches){desktopSearchOpen=!find.hidden;find.hidden=false}
  else{find.hidden=!desktopSearchOpen&&!document.querySelector('#search').value}
  toggle.setAttribute('aria-expanded',String(!find.hidden))
 }
 const place=()=>{
  if(mq.matches){ if(pre.parentElement!==work) work.append(pre) }
  else if(pre.parentElement!==dock) dock.append(pre)
 }
 // Priset står i segmentvalet, så knappen visar bara handlingen på mobil.
 const add=document.querySelector('#add')
 let full=add.textContent
 const label=()=>{
  const want=mq.matches?full.split(' · ')[0]:full
  if(add.textContent!==want) add.textContent=want
 }
 new MutationObserver(()=>{
  if(add.textContent.includes(' · ')){ full=add.textContent; label() }
 }).observe(add,{childList:true,characterData:true,subtree:true})
 label()
 configureSearch()
 mq.addEventListener('change',configureSearch)
 mq.addEventListener('change',label)
 place()
 mq.addEventListener('change',place)
})()


// Native scroll snapping allows the photos to follow the finger, including momentum.
// The existing scene buttons and the swipe gesture always share the selected view.
;(()=>{
 const scroller=$('sceneGallery')
 const mini=$('miniPreview')
 const stage=document.querySelector('#studio .stage')
 const slides=Array.from(scroller.children)
 const mq=matchMedia('(max-width:820px)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let settleTimer,requestedScene=Number(document.querySelector('.photo').dataset.view)
 const selected=()=>Number(document.querySelector('.photo').dataset.view)
 const prev=$('galleryPrev'),next=$('galleryNext'),dots=Array.from($('galleryDots').children)
 function updateNavigation(view){
  const index=slides.findIndex(slide=>Number(slide.dataset.view)===view)
  prev.disabled=index<=0
  next.disabled=index>=slides.length-1
  dots.forEach((dot,i)=>dot.classList.toggle('active',i===index))
 }
 function step(delta){
  const index=slides.findIndex(slide=>Number(slide.dataset.view)===selected())
  const target=slides[index+delta]
  if(target){pickedView=true;object(Number(target.dataset.view))}
 }
 prev.onclick=()=>step(-1)
 next.onclick=()=>step(1)
 function go(view,instant){
  if(!mq.matches||!scroller.clientWidth)return
  const index=slides.findIndex(slide=>Number(slide.dataset.view)===view)
  if(index<0)return
  // Use the physical slide width so resize and Safari fractional pixels do not drift.
  const left=index*scroller.clientWidth
  if(Math.abs(scroller.scrollLeft-left)<2)return
  scroller.scrollTo({left,behavior:instant||reduced.matches?'auto':'smooth'})
 }
 window.selectMobileScene=(view,fromGallery=false)=>{
  requestedScene=view
  updateNavigation(view)
  if(!fromGallery)go(view,false)
 }
 const settled=()=>{
  if(!mq.matches||!scroller.clientWidth)return
  const index=Math.max(0,Math.min(slides.length-1,Math.round(scroller.scrollLeft/scroller.clientWidth)))
  const view=Number(slides[index].dataset.view)
  if(view!==selected()){
   pickedView=true
   object(view,true)
  }
  requestedScene=view
  updateNavigation(view)
 }
 scroller.addEventListener('scroll',()=>{
  clearTimeout(settleTimer)
  settleTimer=setTimeout(settled,150)
 },{passive:true})
 scroller.addEventListener('scrollend',()=>{clearTimeout(settleTimer);settled()})
 scroller.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();step(e.key==='ArrowRight'?1:-1)
 })
 new ResizeObserver(()=>go(requestedScene,true)).observe(scroller)
 window.addEventListener('hashchange',()=>requestAnimationFrame(()=>{
  go(selected(),true)
  if($('studio').hidden)mini.hidden=true
 }))
 mq.addEventListener('change',()=>{
  if(mq.matches){requestedScene=selected();requestAnimationFrame(()=>go(requestedScene,true))}
  else mini.hidden=true
 })
 $('miniEnlarge').onclick=()=>$('enlarge').click()
 // Keep a small, live label available after the large swipeable gallery leaves
 // the viewport. No scroll handler or repeated layout reads are necessary.
 new IntersectionObserver(entries=>{
  const entry=entries[entries.length-1]
  mini.hidden=!mq.matches||$('studio').hidden||entry.boundingClientRect.bottom>0
 }).observe(stage)
 updateNavigation(selected())
 go(selected(),true)
})()


// While editing, free the space taken by the full scene and quantity controls.
// Hysteresis prevents flicker as the sticky card changes height; only scrollY is read.
;(()=>{
 const studio=$('studio'),add=$('add'),dialog=$('quantityDialog')
 const mq=matchMedia('(max-width:820px)')
 let scheduled=false,compactEditing=false
 const update=()=>{
  scheduled=false
  const next=mq.matches&&!studio.hidden&&(compactEditing?scrollY>24:scrollY>104)
  if(next===compactEditing)return
  compactEditing=next
  studio.classList.toggle('editingCompact',next)
  if(next)add.setAttribute('aria-haspopup','dialog')
  else add.removeAttribute('aria-haspopup')
 }
 const schedule=()=>{if((!mq.matches||studio.hidden)&&!compactEditing)return;if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('hashchange',schedule)
 mq.addEventListener('change',()=>{if(!mq.matches&&dialog.open)dialog.close();schedule()})
 update()
 const direct=add.onclick
 const choices=Array.from(dialog.querySelectorAll('input[name=quantityPacks]'))
 const current=()=>Number(choices.find(input=>input.checked)?.value||1)
 const confirm=$('quantityConfirm')
 function updateConfirm(){
  const base=packCount()-(edit<0?0:packs(cart[edit]))
  confirm.textContent=(edit<0?'Lägg i varukorgen':'Spara ändringar')+' · '+addedPrice(current(),base)+' kr'
 }
 function openQuantity(){
  const base=packCount()-(edit<0?0:packs(cart[edit]))
  $('quantityPrice1').textContent=addedPrice(1,base)+' kr'
  $('quantityPrice2').textContent=addedPrice(2,base)+' kr'
  choices.forEach(input=>input.checked=Number(input.value)===packs(state))
  updateConfirm()
  dialog.showModal()
 }
 choices.forEach(input=>input.addEventListener('change',updateConfirm))
 $('quantityClose').onclick=()=>dialog.close()
 $('quantitySheet').onclick=()=>{dialog.close();$('showSheet').click()}
 confirm.onclick=()=>{
  state.packs=current()
  dialog.close()
  direct()
 }
 add.onclick=()=>{
  if(!mq.matches||!compactEditing||(!(state.photo&&state.full)&&!state.name.trim())){direct();return}
  openQuantity()
 }
})()
