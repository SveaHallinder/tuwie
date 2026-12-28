import '../public/pricing.js'
import '../public/commerce.js'
export function policies(e,live){
 const who=live?[e.SHOP_SELLER,e.SHOP_REG,e.SHOP_ADDRESS,e.SHOP_EMAIL,e.SHOP_PHONE].filter(Boolean).join(' · '):'Tuwie är i testläge. Du kan prova butiken utan att betala. Inga varor skickas. Säljarens kontaktuppgifter ska vara på plats innan butiken öppnar.'
 const terms=[
 ['Säljare',who],
 ['Din beställning','Varje paket innehåller 135 självhäftande namnlappar med samma motiv på tre ark. Varje lapp är 30 × 13 mm. Kontrollera stavning, nummer och bild innan du går vidare. Använd en bild du har rätt att trycka. Färger kan variera något mellan skärm och tryck.'],
 ['Pris och betalning','199 kr för ett paket eller 349 kr för två paket med brevfrakt i Sverige. '+(live?(e.SHOP_VAT==='included'?'Moms ingår. ':'Ingen moms tas ut. '):'')+'Kortbetalning sker hos Stripe. Avtalet ingås när betalningen godkänts. Du får en bekräftelse via mejl.'],
 ['Leverans','Vi levererar inom Sverige. Tillverkning i Skene tar normalt 3 till 5 arbetsdagar. Postens leveranstid tillkommer. Brevet saknar spårning. Kontakta oss vid försening eller om brevet saknas. Vi ansvarar för varan tills du fått den. Vid försening kan du bland annat kräva leverans och i vissa fall häva köpet.'],
 ['Personlig design','Namnlappar med ditt namn eller eget motiv tillverkas särskilt för dig och omfattas normalt inte av ångerrätt. Vill du ändra något, hör av dig direkt så ser vi om trycket går att stoppa. Din reklamationsrätt gäller alltid.'],
 ['Kontakt', 'Kontakta oss på kontakt@tuwie.se. Du hittar villkoren på https://tuwie.se/kopvillkor.'],
 ['Om något är fel','Reklamera till säljaren inom skälig tid efter att du märkt felet. Två månader räknas alltid som skälig tid. Du har tre års reklamationsrätt från leveransen. Ange gärna ordernummer och beskriv felet. Vi står för kostnaden vid godkänd reklamation. I första hand rättas felet eller varan ersätts. I vissa fall har du rätt till prisavdrag eller att häva köpet. Om vi inte kommer överens kan du vända dig till Allmänna reklamationsnämnden på arn.se eller allmän domstol.']]
 const privacy=[['Personuppgiftsansvarig',who],
 ['På din enhet','Varukorgen med text och eventuella bilder sparas under flikens session. Dina favoritmotiv sparas på enheten tills du tar bort dem. Ta bort dem i butiken eller rensa webbplatsdata på din enhet.'],
 ['När du använder butiken',live?'Vi använder namn, adress, mejl, orderuppgifter och din färdiga design för att fullgöra köpet, leverera och hantera frågor. Utan dessa uppgifter kan vi inte leverera. Bokföringsuppgifter behandlas enligt lag.':'Använd påhittade uppgifter. Testköp sker lokalt. Bara om du aktivt väljer att spara testordern skickas den färdiga lappen med text och bild till Tuwies orderpanel hos Netlify. Kontaktuppgifterna i testkassan stannar i webbläsaren.'],
 ['Vem får uppgifterna?', 'Netlify driver webbplatsen och hanterar tekniska uppgifter som IP adress för drift och säkerhet. '+(live?'Stripe tar emot betaluppgifter. Vi får inte hela kortnumret. Resend skickar ordermejlet med din design. Markbladet Digitaltryck får tryckfil och leveransadress. Postoperatören får adressuppgifter. '+e.SHOP_TRANSFERS:'Inga testbeställningar skickas till tryckeriet eller till en betaltjänst.')],
 ['Lagring',live?e.SHOP_RETENTION:'Sparade testbilder tas bort automatiskt efter 30 dygn. Använd inga riktiga personuppgifter eller privata foton i testläget.'],
 ['Dina rättigheter','Du kan be om tillgång, rättelse, radering, begränsning och i vissa fall dataportabilitet. Du kan invända mot behandling som bygger på berättigat intresse, till exempel driftsäkerhet. Du kan klaga hos Integritetsskyddsmyndigheten på imy.se.']]
 return {live,terms,privacy,seller:live?who:'Tuwie (testläge)',email:e.SHOP_EMAIL||'kontakt@tuwie.se'}
}
