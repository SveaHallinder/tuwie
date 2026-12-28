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
