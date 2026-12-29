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

