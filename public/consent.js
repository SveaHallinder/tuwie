;(()=>{
 const key='tuwieConsent',box=document.createElement('dialog')
 box.id='consentBox'
 box.setAttribute('aria-labelledby','cookieTitle')
 box.innerHTML='<h2 id="cookieTitle" tabindex="-1" autofocus>Dina val</h2><p>Vi sparar din varukorg och dina val. Vi använder ingen analys eller marknadsföring just nu. <a href="/cookies">Läs mer</a></p><div hidden id="preferences"><label><input type="checkbox"> Analys</label><label><input type="checkbox"> Marknadsföring</label><button>Spara val</button></div><div class="actions"><button>Acceptera alla</button><button>Endast nödvändiga</button><button>Inställningar</button></div>'
 document.body.append(box)
 const [save,all,necessary,settings]=box.querySelectorAll('button')
 const [stats,ads]=box.querySelectorAll('input')
 const options=box.querySelector('#preferences')
 const months=Number(String(globalThis.TuwieConfig?.consentMonths||12).replace(/[^0-9]/g,''))||12
 let choice
 try{choice=JSON.parse(localStorage.getItem(key))}catch{}
 if(choice&&(!choice.time||!Number.isFinite(choice.expires)||Date.now()>=choice.expires)){
  choice=null
  try{localStorage.removeItem(key)}catch{}
 }
 function show(expanded){
 stats.checked=choice?.analytics===true
 ads.checked=choice?.marketing===true
 options.hidden=!expanded
 box.showModal()
 }
 function remember(analytics,marketing){
 const now=new Date()
 choice={analytics,marketing,version:1,time:now.getTime(),expires:now.setUTCMonth(now.getUTCMonth()+months)}
 try{localStorage.setItem(key,JSON.stringify(choice))}catch{}
 box.close()
 }
 all.onclick=()=>remember(true,true)
 necessary.onclick=()=>remember(false,false)
 settings.onclick=()=>{options.hidden=!options.hidden}
 save.onclick=()=>remember(stats.checked,ads.checked)
 document.querySelectorAll('[data-consent]').forEach(b=>b.onclick=e=>{e.preventDefault();show(true)})
 if(location.hash==='#installningar')show(true)
 else if(choice?.version!==1&&!['/cookies','/kopvillkor','/integritetspolicy','/admin','/admin.html'].includes(location.pathname)&&!new URLSearchParams(location.search).has('tack')&&!new URLSearchParams(location.search).has('testorder'))show(false)
})()
