;async function currentPolicy(){
 const box=document.querySelector('[data-policy]'),key=box.dataset.policy
 if(!key)return
 const res=await fetch('/.netlify/functions/shop',{cache:'no-store'})
 if(!res.ok)return
 const rows=(await res.json())[key]
 if(!rows?.length)return
 const fragment=document.createDocumentFragment()
 for(const [title,copy] of rows){
  const h=document.createElement('h2'),p=document.createElement('p')
  h.textContent=title;p.textContent=copy.replace(/(\d) kr\b/g,'$1\u00a0kr');fragment.append(h,p)
 }
 box.replaceChildren(fragment)
}
currentPolicy().catch(()=>{})
