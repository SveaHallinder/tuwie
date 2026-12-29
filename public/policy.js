;async function currentPolicy(){
 const box=document.querySelector('[data-policy]'),key=box.dataset.policy
 const res=await fetch('/.netlify/functions/shop',{cache:'no-store'})
 if(!res.ok)return
 const data=await res.json()
 if(data.live===true)document.querySelector('.footPay span').textContent='Betalning via Stripe'
 if(!key)return
 const rows=data[key]
 if(!rows?.length)return
 const fragment=document.createDocumentFragment()
 for(const [title,copy] of rows){
  const h=document.createElement('h2'),p=document.createElement('p')
  h.textContent=title;p.textContent=copy;fragment.append(h,p)
 }
 box.replaceChildren(fragment)
}
currentPolicy().catch(()=>{})
