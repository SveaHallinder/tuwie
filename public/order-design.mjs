const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\n','<br>')
export function orderDesign({number,date,n,cost,fee,shipping,test,terms,extra=[],firstName,items,shipment=false}){
 const subject=(test?'TESTORDER · ':'')+(shipment?'Dina namnlappar är på väg · ':'Orderbekräftelse från Tuwie · ')+number
 const name=String(firstName||'').trim().split(/\s+/)[0]
 const greeting=shipment?"Dina namnlappar är på väg":name&&name.length<=32?'Tack, '+esc(name)+'!':'Tack för din beställning!'
 const intro=shipment?(test?'TESTORDER · Det här är ett exempel på ett leveransmejl. ':'')+'Dina namnlappar har lämnat tryckeriet i Skene. De kommer med brev direkt till din brevlåda. Brevet går inte att spåra.':test?'TESTORDER · Ingen betalning har gjorts och inga lappar skickas.':'Vi har fått din beställning. Dina namnlappar trycks i Skene inom 3 till 5 arbetsdagar. Sedan skickar vi dem med brev.'
 const panels=items.map((item,i)=>item.image?'<div style="background:#e3edf8;text-align:center;'+(item.panel?'':'padding:9% 0;')+'"><img alt="Din namnlapp '+(i+1)+'" src="cid:lilla'+i+'@namnlappar" width="'+(item.panel?540:335)+'" style="display:block;margin:auto;height:auto;width:'+(item.panel?'100%':'62%;border-radius:14px;transform:rotate(-3.8deg);box-shadow:0 6px 12px #22436626')+'"></div>':'').join('')
 const legal=test?'':'<div style="font:14px/21px Arial;color:#40546c">'+extra.map(s=>'<p>'+esc(s)+'</p>').join('')+'<h2>Köpvillkor</h2>'+terms.map(([a,b])=>'<p><strong>'+esc(a)+'</strong><br>'+esc(b)+'</p>').join('')+'</div>'
 const html=`<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Tuwie · Orderbekräftelse</title>
<body style="margin:0;background:#f4f6fa;font:15px/1.5 Arial;color:#192f4b"><div style="max-width:540px;margin:auto;background:white">
<table width="100%" role="presentation" style="padding:23px 6%"><tr><td><img width="92" style="display:block" src="cid:wordmark@namnlappar" alt="Tuwie"></td><td align="right" style="font:12px Arial;letter-spacing:1px;color:#51657c">ORDER ${number}</td></tr></table>
${panels}
<div style="padding:26px 7% 22px">
<h1 style="font:normal 33px/1.15 Georgia;letter-spacing:-1px;margin:0 0 12px">${greeting}</h1>
<p style="margin:0 0 26px;color:#40546c">${intro}</p>
${shipment?`<table width="100%" role="presentation" style="border-collapse:collapse;font:15px/1.5 Arial;color:#192f4b"><tr style="border-top:1px solid #d5dfeb"><td style="padding:14px 0">Skickat</td><td align="right">${date}</td></tr><tr style="border-bottom:1px solid #d5dfeb"><td style="padding:0 0 14px">Namnlappar</td><td align="right" style="padding-bottom:14px">${n} st</td></tr></table>
<h2 style="font:normal 24px/1.2 Georgia;margin:22px 0 8px">När brevet kommer</h2>
<p style="margin:0;color:#40546c">Fäst lappen på en ren och torr tvättrådsetikett. Tryck längs kanterna och låt den sitta i minst ett dygn före första tvätten.</p>`:`<table width="100%" style="border-collapse:collapse;font:15px/1.45 Arial;color:#192f4b"><tr style="border-top:1px solid #d5dfeb"><td style="padding:17px 0 12px">Personliga namnlappar<br><span style="font-size:13px;color:#51657c">${n} st &nbsp;·&nbsp; 30 × 13 mm</span></td><td align="right" valign="top" style="padding-top:17px">${cost} kr</td></tr>
<tr><td style="padding-bottom:16px">Frakt</td><td align="right" style="padding-bottom:16px">${fee} kr</td></tr>
<tr style="border-top:1px solid #d5dfeb"><td style="padding:15px 0;font-weight:bold">Totalt <span style="font:13px Arial;color:#51657c">${test?'inkl. 25 % moms · exempel':'inkl. 25 % moms'}</span></td><td align="right" style="font-size:19px;font-weight:bold">${cost+fee} kr</td></tr></table><div style="font:13px Arial;color:#51657c">${date} · ${shipping}</div>${legal}`}</div>
<div style="padding:20px 7%;background:#eef4fa;font:14px/22px Arial">Har du en fråga? Svara på det här mejlet eller skriv till <a style="color:#24476e" href="mailto:kontakt@tuwie.se">kontakt@tuwie.se</a>.</div></div></body></html>`
 return {subject,html,text:shipment?[subject,intro,'Skickat '+date,n+' namnlappar','Fäst på en ren och torr tvättrådsetikett. Vänta ett dygn före första tvätten.','kontakt@tuwie.se'].join('\n'):[subject,date,intro,n+' namnlappar · 30 × 13 mm · '+cost+' kr',shipping+' · '+fee+' kr','Totalt '+(cost+fee)+' kr inkl. moms','kontakt@tuwie.se',...(test?[]:[...extra,...terms.flat()])].join('\n')}
}
