import '../public/pricing.js'
import '../public/commerce.js'

const contact='kontakt@tuwie.se'
const device='Text och bilder i varukorgen sparas i webbläsaren under flikens session. När du väljer ett favoritmotiv sparas motivets nummer på enheten tills du tar bort det. Du kan rensa varukorgen och favoriterna längst ned på startsidan. Läs mer under Cookies.'
const transfers='Netlify och Stripe kan behandla uppgifter i USA. Deras dataskyddsavtal omfattar EU:s standardavtalsklausuler för överföringar som inte omfattas av ett beslut om adekvat skyddsnivå. Kontakta oss för information om mottagarna och en kopia av skyddsåtgärderna.'
const rights='Mejla '+contact+' om du vill få tillgång till dina uppgifter, rätta dem, begära radering eller begränsa användningen. Du kan i vissa fall få ut uppgifter i ett flyttbart format. Du kan invända när vi stödjer oss på ett berättigat intresse. Du har rätt att klaga hos Integritetsskyddsmyndigheten på imy.se.'
const demo='Butiken är i testläge. Du kan prova kassan utan att betala. Inget köp ingås och inga varor skickas.'
const shipment='Brevfrakt inom Sverige ingår.'
export function sellerReady(e){
 const required=[e.SHOP_SELLER,e.SHOP_ADDRESS,e.SHOP_PHONE,e.SHOP_EMAIL,e.SHOP_REG]
 if(!required.every(v=>!!v?.trim())||e.SHOP_VAT!=='included')return false
 const reg=e.SHOP_REG.replace(/[ \-]/g,'')
 if(!/^\d{10}$/.test(reg))return false
 if(e.SHOP_VAT_STATUS==='pending')return !e.SHOP_VAT_ID
 return e.SHOP_VAT_STATUS==='registered' && e.SHOP_VAT_ID==='SE'+reg+'01'
}
export function policies(e,live){
 const email=e.SHOP_EMAIL||contact
 const controller=[e.SHOP_SELLER?'Tuwie · '+e.SHOP_SELLER:'Tuwie',e.SHOP_ADDRESS,email,e.SHOP_PHONE].filter(Boolean).join(' · ')
 const seller=live?[controller+' · Enskild näringsidkare','Organisationsnummer '+e.SHOP_REG,e.SHOP_VAT_STATUS==='registered'&&e.SHOP_VAT_ID&&'Momsnummer '+e.SHOP_VAT_ID].filter(Boolean).join(' · '):controller+' · Testläge'
 const terms=[
 ['Säljare',live?seller:controller+'. '+demo+' Villkoren nedan beskriver hur köp går till när butiken öppnar.'],
 ['Din beställning','Varje paket innehåller 135 självhäftande namnlappar med samma motiv på tre ark. Varje lapp är 30 × 13 mm. Kontrollera stavning, nummer och bild innan du går vidare. Använd en bild du har rätt att trycka. Färger kan variera något mellan skärm och tryck.'],
 ['Pris och betalning','Ett paket kostar 199 kr och två kostar 349 kr, även med olika namn. '+shipment+' Priserna inkluderar 25 procent moms.'+(live?' Du betalar med kort hos Stripe. Avtalet ingås när betalningen godkänts. Du får en bekräftelse via mejl.':'')],
 ['Leverans','Vi levererar inom Sverige. Tillverkning i Skene tar normalt 3 till 5 arbetsdagar. Postens leveranstid tillkommer. Brevet saknar spårning. Kontakta oss vid försening eller om brevet saknas. Vi ansvarar för varan tills du fått den. Vid försening kan du bland annat kräva leverans och i vissa fall häva köpet.'],
 ['Personlig design','Namnlappar med ditt namn eller eget motiv tillverkas särskilt för dig och omfattas normalt inte av ångerrätt. Vill du ändra något, hör av dig direkt så ser vi om trycket går att stoppa. Din reklamationsrätt gäller alltid.'],
 ['Kontakt','Kontakta oss på '+email+'. Du hittar villkoren på https://tuwie.se/kopvillkor.'],
 ['Om något är fel','Reklamera till säljaren inom skälig tid efter att du märkt felet. Två månader räknas alltid som skälig tid. Du har tre års reklamationsrätt från leveransen. Ange gärna ordernummer och beskriv felet. Vi står för kostnaden vid godkänd reklamation. I första hand rättas felet eller varan ersätts. I vissa fall har du rätt till prisavdrag eller att häva köpet. Om vi inte kommer överens kan du vända dig till Allmänna reklamationsnämnden på arn.se eller allmän domstol.']]
 const privacy=[
 ['Personuppgiftsansvarig',controller+(live?'':'. '+demo)],
 ['På din enhet',device],
 ['När du besöker butiken','Netlify driver webbplatsen och lagrar orderuppgifter åt oss. För att hålla tjänsten tillgänglig och skydda den mot missbruk behandlas tekniska uppgifter som din IP adress och tidpunkten för besöket. Grunden är vårt berättigade intresse av säker drift. Vi använder inga verktyg för annonsering eller besöksanalys.'],
 ...(live?[
 ['Din beställning','För att ingå och fullgöra avtalet behöver vi din design, ditt namn, din adress, mejladress och uppgifter om köp och betalning. Vi sparar även ditt godkännande av design och villkor. Utan uppgifterna kan vi inte genomföra köpet. Bokföring och hantering av lagstadgade reklamationer bygger på rättsliga skyldigheter.'],
 ['Namn och bilder på lapparna','Om beställaren lämnar uppgifter om någon annan, till exempel ett barns namn, använder vi dem för att tillverka och leverera just den beställningen. Grunden är vårt och beställarens berättigade intresse av att få rätt personliga lappar. Informera den som berörs och använd bara uppgifter du får dela. Undvik känslig information och välj gärna ett förnamn eller initialer.'],
 ['Betalning, tryck och leverans','Stripe tar emot betalningen och lämnar leveransuppgifter och betalningsbesked till oss. Vi ser inte hela kortnumret. Resend skickar orderbekräftelsen med en bild av din design samt leveransmejl med din design. Markbladet Digitaltryck får tryckfil, orderreferens och leveransuppgifter. Postoperatören får namn och adress.'],
 ['Hur länge sparas uppgifterna?',e.SHOP_RETENTION],
 ]:[
 ['När du provar kassan','Använd påhittade namn och testbilder. Undvik riktiga uppgifter om barn. Kontaktuppgifterna i testkassan stannar i din webbläsare. Ingen betalning görs och vi skickar varken din design eller adress till tryckeriet.'],
 ['Om du sparar en testorder','Bara om du själv väljer att spara testordern får Tuwies administratörer tillgång till den färdiga lappen med text och bild, ordernummer, antal, belopp, tid och godkännanden. Vi använder ditt samtycke för att spara testet hos Netlify. Det raderas automatiskt efter 30 dygn. Du kan när som helst återkalla samtycket genom att mejla '+email+' med testorderns nummer. Det påverkar inte tidigare behandling.'],
 ['Separat betaltest för administratörer','Endast det särskilda betaltestet använder Stripe i testläge. Ange bara testuppgifter där. Vi sparar testets referens, antal paket, tid och om landet är Sverige i 30 dygn för att kontrollera att kassan fungerar. Det är vårt berättigade intresse att kunna felsöka betalningar.']
 ]),
 ['När du kontaktar oss','Vi använder din mejladress och det du skriver för att besvara din fråga. Inför ett köp eller under en beställning är grunden avtalet. För andra frågor har vi ett berättigat intresse av att ge support. Vi behåller korrespondensen medan ärendet pågår och så länge den behövs för eventuella krav. Skicka inte fler uppgifter än vi behöver.'],
 ['Utanför EU och EES',live?e.SHOP_TRANSFERS:transfers],
 ['Dina rättigheter',rights]]
 return {live,terms,privacy,seller,email}
}
