const orderApi='/.netlify/functions/orders'
async function renderPrint(s){
 const loadAsset=async src=>{
 const r=await fetch(src)
 if(!r.ok)throw Error()
 const blob=await r.blob()
 return new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob)})
 }
 if(s.fonts>=3&&!(await document.fonts.load('600 52px '+font[s.fonts])).length)throw Error('Typsnittet kunde inte laddas')
 await document.fonts.ready
 const width=709,height=307
 const box=document.createElement('div')
 box.innerHTML=label(s)
 const svg=box.firstElementChild
 svg.setAttribute('width',width);svg.setAttribute('height',height)
 svg.setAttribute('preserveAspectRatio','none')
 svg.querySelectorAll('rect').forEach(el=>{if(el.getAttribute('rx')==='18')el.setAttribute('rx','0')})
 let low=false
 for(const el of svg.querySelectorAll('image')){
 const file=el.getAttribute('href')
 if(!file.startsWith('data:'))el.setAttribute('href',await loadAsset(file))
 const img=new Image();img.src=el.getAttribute('href');await img.decode()
 if(s.full&&s.photo){
 const ratio=(s.cover?Math.max(width/img.width,height/img.height)*s.zoom/100:Math.min(width/img.width,height/img.height))
 low=ratio>2
 }else if(Math.max(img.width,img.height)<height*.36)low=true
 }
 if(s.fonts!==2&&svg.querySelector('text')){
 const style=document.createElementNS(svg.namespaceURI,'style')
 style.textContent='@font-face{font-family:'+font[s.fonts].split(',')[0]+';font-weight:600;src:url("'+await loadAsset(['Solway700.ttf','Inter.woff2',null,'Cormorant.woff2','Tomatoku.woff','Oblata.woff'][s.fonts])+'")}'
 svg.prepend(style)
 }
 const img=new Image()
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 await img.decode()
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,width,height);ctx.drawImage(img,0,0)
 return {image:canvas.toDataURL(),size:3,qty:3,low}
}
let pendingBuy
async function sendTest(fast,upload,approval){
 const signature=JSON.stringify([cart,fast])
 if(pendingBuy?.signature!==signature)pendingBuy={signature,uid:crypto.randomUUID().replaceAll('-','')}
 const items=[]
 for(const s of cart){const item=await renderPrint(s);for(let n=0;n<packs(s);n++)items.push(item)}
 if(!upload){
 const number='TEST'+pendingBuy.uid.slice(0,10).toUpperCase()
 pendingBuy=null
 return {number,mailed:false,time:Date.now(),fast,items}
 }
 const body=JSON.stringify({uid:pendingBuy.uid,approval,fast:false,items,saveDemo:true,format:'T135'})
 if(body.length>3800000||items.length>25)throw Error('limit')
 const r=await fetch(orderApi,{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(25000)})
 if(!r.ok)throw Error()
 const {number,mailed,time}=await r.json()
 if(!/^TEST[A-F0-9]{10}$/.test(number))throw Error()
 pendingBuy=null
 return {number,mailed,time:time||Date.now(),fast,items}
}
