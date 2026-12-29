// Mobil: flytta testlägesraden ur den fasta köpraden till slutet av designern.
// På dator flyttas den tillbaka.
(()=>{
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
(()=>{
 const scroller=$('sceneGallery')
 const mini=$('miniPreview')
 const stage=document.querySelector('#studio .stage')
 const slides=Array.from(scroller.children)
 const mq=matchMedia('(max-width:820px)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let settleTimer,requestedScene=Number(document.querySelector('.photo').dataset.view)
 const selected=()=>Number(document.querySelector('.photo').dataset.view)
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
 }
 scroller.addEventListener('scroll',()=>{
  clearTimeout(settleTimer)
  settleTimer=setTimeout(settled,150)
 },{passive:true})
 scroller.addEventListener('scrollend',()=>{clearTimeout(settleTimer);settled()})
 scroller.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  const index=slides.findIndex(slide=>Number(slide.dataset.view)===selected())
  const next=slides[index+(e.key==='ArrowRight'?1:-1)]
  if(next){e.preventDefault();pickedView=true;object(Number(next.dataset.view))}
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
 go(selected(),true)
})()
