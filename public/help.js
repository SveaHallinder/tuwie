;(()=>{
 const delivery=document.getElementById('leverans')
 function reveal(){
  if(location.hash!=='#leverans'||!delivery)return
  delivery.open=true
  requestAnimationFrame(()=>delivery.scrollIntoView({block:'center'}))
 }
 reveal()
 window.addEventListener('hashchange',reveal)
 const reset=document.getElementById('resetLocal')
 if(reset)reset.onclick=()=>{
  if(!confirm('Rensa varukorgen och favoriterna i den här webbläsaren? Även designen du arbetar med försvinner. Redan lagda beställningar påverkas inte.'))return
  try{
   for(const storage of [localStorage,sessionStorage]){
    for(const key of ['tuwie135','lillaCart','lillaFav'])storage.removeItem(key)
   }
   location.replace('/')
  }catch{alert('Webbläsaren kunde inte rensa sparade uppgifter.')}
 }
})()
;(()=>{
 const menu=document.getElementById('menu')
 if(!menu)return
 document.getElementById('mobile').onclick=()=>menu.showModal()
 menu.addEventListener('click',event=>{if(event.target.closest('button,a'))menu.close()})
 if(document.querySelector('.policyPage')){
  const link=(id,target)=>document.getElementById(id).onclick=()=>location.assign('/#'+target)
  link('love','favoriter')
  link('bag','varukorg')
  try{
   const items=JSON.parse(sessionStorage.tuwie135||'[]')
   document.getElementById('count').textContent=items.reduce((sum,item)=>sum+(item.packs===2?2:1),0)||''
  }catch{}
 }
})()
