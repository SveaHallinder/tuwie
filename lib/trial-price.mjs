;(()=>{
 const cost=n=>Math.floor(n/2)*349+(n%2)*199
 const notice='Jag förstår att namnlapparna tillverkas efter mina önskemål och därför inte omfattas av ångerrätt (2 kap. 11 § 3 distansavtalslagen). Mina rättigheter vid fel enligt konsumentköplagen gäller.'
 const approval='Jag har kontrollerat stavning och design'
 const delivery='Tryck tar 3 till 5 arbetsdagar. Postgång tillkommer.'
 const receipt=(n,seller,email)=>[
  n+' paket · '+(135*n)+' namnlappar · 30 × 13 mm · '+(3*n)+' ark i A5',
  'Totalt '+cost(n)+' kr inklusive moms och brevfrakt i Sverige.',delivery,
  'Säljare: '+seller,
  'Personligt tillverkade namnlappar omfattas inte av ångerrätt. Din reklamationsrätt gäller.',
  'Är något fel? Mejla '+email+' och beskriv felet. Ange gärna ordernumret.'
 ]
 globalThis.Tuwie=Object.freeze({cost,notice,approval,delivery,receipt,version:'1'})
})()
