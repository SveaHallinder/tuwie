const defaultCrop={zoom:100,panX:0,panY:0,cover:false}
function photoTag(s,x,y,w,h){
 if(!/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(s.photo))return ''
 return '<image href="'+s.photo+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>'
}
function illustration(s){return s.photo?photoTag(s,0,0,64,64):art[s.icons]}
function fullLabel(s,w){
 let k=(s.cover?Math.max(w/s.pw,108/s.ph)*s.zoom/100:Math.min(w/s.pw,108/s.ph)),a=s.pw*k,b=s.ph*k
 let x=(w-a)*(1+(s.cover?s.panX/100:0))/2,y=(108-b)*(1+(s.cover?s.panY/100:0))/2
 let uid='crop'+ ++serial
 return '<svg class="label" role="img" aria-label="Egen design" viewBox="0 0 '+w+' 108"><defs><clipPath id="'+uid+'"><rect width="'+w+'" height="108" rx="18"/></clipPath></defs>'+bg(s,w,108)+'<g clip-path="url(#'+uid+')">'+photoTag(s,x,y,a,b)+'</g></svg>'
}
function photoUI(){
 let on=!!state.photo,full=on&&state.full
 $('customSettings').hidden=!on;$('thumb').hidden=!on;$('demo').hidden=on
 $('choose').textContent=on?'Byt bild':'Välj bild'
 if(on&&$('thumb').getAttribute('src')!==state.photo)$('thumb').src=state.photo
 if(!on)$('thumb').removeAttribute('src')
 $('crop').hidden=!full;$('pan').hidden=!state.cover;$('restore').hidden=!full
 $('fullNote').hidden=!full
 for(let id of ['name','line2','plus'])$(id).disabled=full
 $('asIcon').setAttribute('aria-pressed',!full);$('asFull').setAttribute('aria-pressed',full)
 $('fit').setAttribute('aria-pressed',!state.cover);$('cover').setAttribute('aria-pressed',!!state.cover)
 $('info').textContent=full?'Din bild ersätter text och motiv. Välj färg under Bakgrund för ytan runt bilden.':'Under Text kan du flytta bilden till höger eller vänster.'
 for(let id of ['zoom','panX','panY'])$(id).value=state[id]??defaultCrop[id]
}
function connectUpload(){
 let last=0
 async function read(file){
  if(!file)return
  let ticket=++last
  $('notice').textContent='Läser bilden…'
  try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10485760)throw Error()
   const pic=await createImageBitmap(file)
   if(pic.width*pic.height>50000000){pic.close();throw Error()}
   let canvas=document.createElement('canvas'),k=Math.min(1,1280/Math.max(pic.width,pic.height))
   canvas.width=Math.max(1,Math.round(pic.width*k));canvas.height=Math.max(1,Math.round(pic.height*k))
   let ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(pic,0,0,canvas.width,canvas.height);pic.close()
   const photo=canvas.toDataURL('image/webp',.94)
   if(ticket!==last)return
   change({photo,pw:canvas.width,ph:canvas.height,full:false,...defaultCrop})
   $('notice').textContent=Math.max(canvas.width,canvas.height)<240?'Liten bild. Välj gärna en större för tydligare detaljer.':''
  }catch{if(ticket===last)$('notice').textContent='Bilden gick inte att läsa. Prova en mindre PNG, JPG eller WebP.'}
 }
 $('choose').onclick=()=>$('upload').click()
 $('upload').onchange=e=>{read(e.target.files[0]);e.target.value=''}
 $('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')}
 $('drop').ondragleave=()=>$('drop').classList.remove('over')
 $('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');read(e.dataTransfer.files[0])}
 $('demo').onclick=async()=>{try{await read(await (await fetch(matchMedia('(max-width:820px)').matches?'storlekar/agnes_800.webp':'bilder/agnes.webp')).blob())}catch{$('notice').textContent='Kunde inte visa exempelbilden.'}}
 $('asIcon').onclick=$('returnIcon').onclick=()=>change({full:false})
 $('asFull').onclick=()=>change({full:true})
 $('fit').onclick=$('restore').onclick=()=>change(defaultCrop)
 $('cover').onclick=()=>change({cover:true})
 $('removeImg').onclick=()=>{last++;$('notice').textContent='';change({photo:null,full:false})}
 for(let id of ['zoom','panX','panY'])$(id).oninput=e=>{state[id]=+e.target.value;$('preview').innerHTML=label(state)}
}
