;(()=>{
 const cost=TuwiePricing.total
 const notice='Jag godkänner köpvillkoren och förstår att namnlapparna tillverkas efter mina önskemål och därför inte omfattas av ångerrätt (2 kap. 11 § 3 distansavtalslagen). Mina rättigheter vid fel enligt konsumentköplagen gäller.'
 const approval='Jag har kontrollerat stavning och design'
 const delivery='Tryck tar 3 till 5 arbetsdagar. Postgång tillkommer.'
 const vatOre=total=>Math.round(total*100/5)
 const sek=ore=>(ore/100).toFixed(2).replace('.',',')+' kr'
 const breakdown=total=>'Varav moms (25 %) '+sek(vatOre(total))+'. Pris utan moms '+sek(Math.round(total*100)-vatOre(total))+'.'
 const receipt=(n,seller,email,total=cost(n))=>[
  n+' paket · '+(135*n)+' namnlappar · 30 × 13 mm · '+(3*n)+' ark i A5',
  'Totalt '+total+' kr inklusive moms och brevfrakt i Sverige.',breakdown(total),delivery,
  'Säljare · '+seller,
  'Personligt tillverkade namnlappar omfattas inte av ångerrätt. Din reklamationsrätt gäller.',
  'Är något fel? Mejla '+email+' och beskriv felet. Ange gärna ordernumret.'
 ]
 globalThis.Tuwie=Object.freeze({cost,vatOre,sek,breakdown,notice,approval,delivery,receipt,version:'1'})
})()
