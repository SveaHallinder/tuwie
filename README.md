# Tuwie

Privat källkod för [tuwie.se](https://tuwie.se). Börja varje uppgift från senaste main. Gör ändringar i en separat gren och öppna en pull request. Jämför förhandsversionen med produktion innan ändringen slås ihop.

## Ursprung

Importen motsvarar [publiceringen den 28 december 2026](https://app.netlify.com/projects/tuwie/deploys/6b3242b62ab7360f4aea20e7). Alla 542 filer i public samt netlify.toml är jämförda med publiceringens filförteckning. Serverkoden kommer från samma arbetsversion. Grenen archive/release är en äldre kopia och ska inte publiceras.

## Utveckling

Installera med npm ci. Använd Netlify Dev för att testa funktionerna lokalt. Webbplatsen ligger i public, serverfunktionerna i netlify/functions och gemensam serverkod i lib. Netlify läser netlify.toml i projektroten. Lägg aldrig nycklar, kunduppgifter eller testorder i Git.

Kontrollera startsidan, designern, varukorgen, kassan och admin i mobilbredd och på dator. Prisregeln är 199 kr för ett paket och 349 kr per par även med olika namn. Ett till fyra paket ska ge 199, 349, 548 och 698 kr. Ändra inte betalläge eller tryckinställningar vid test.

Kontrollera att rätt version av main ligger live i Netlify efter publicering. Vid avvikelse ska den senaste fungerande publiceringen bevaras och skillnaderna utredas innan nästa ändring.

## Butik och integrationer

## Bygg och kontrollera

Kör Node 24, npm ci, node scripts/pages.mjs och npm test. Kör sedan python test/browser.py med Python, Playwright och en Chromiuminstallation. Vid behov anger CHROME sökvägen till Chromium. Webbläsarproven använder en lokal server och simulerade svar. De gör inga köp och skickar inga meddelanden.

Priserna beräknas i public/pricing.js. Ett paket med 135 lappar kostar 199 kr. Två paket kostar 349 kr även med olika namn. Ett paket är förvalt. Varje paket har en egen tryckfil. Kontrollera även startsida, produktdata, villkor, admin, orderhistorik och provkassa efter prisändring. Gamla order använder det pris som gällde när ordern skapades.

## Publicering och provdrift

Netlifyprojektet tuwie använder public och konfigurationen i netlify.toml. Skydda hemligheter i Netlifys miljövariabler för funktioner. Lägg aldrig nycklar eller lokala projektinställningar i Git. Provkassan i admin använder Tuwies separata Stripekonto för test. Ett giltigt signerat betalningsbesked krävs för en bekräftad betalning. Provläget skickar varken kundmejl eller tryckorder.

Kontrollera status i admin före säljstart. Säljaren, moms, kontaktuppgifter, radering, personuppgiftsbiträden, skötselråd och villkor behöver vara bekräftade. Uppdatera även webbsidornas statiska reservtext vid öppning. Produktens båda erbjudanden får automatiskt lagerstatus InStock när butikens server bekräftar att försäljningen är öppen. Kontrollera detta i den renderade sidan. Bekräfta att betalningshändelser för slutförd och utgången session når rätt funktion i respektive miljö. Kontrollera att skarpa nycklar och testnycklar hålls åtskilda. Slå inte på försäljning eller tryck innan proverna är godkända.

Det schemalagda jobbet körs varje timme och tar bort tryckbilder 30 dygn efter bekräftad avsändning. Sparade testorder tas bort 30 dygn efter att de skapades. Radering hos tryckeriet och av lokala exporter hanteras separat. Säkerställ leverans innan ordern markeras som skickad.

## Markbladet

Kör npm run preview för fiktiva tryckfiler. Kataloger med testutskrifter undantas från Git. Dubbel överföring spärras i shop.mjs. Stäm av orderreferensen direkt med tryckeriet vid oklar status innan ett nytt försök.
## Prov mot Markbladet

1. Bekräfta att kontot står i non-print-mode och få serverns SHA256 fingeravtryck från Markbladet via en betrodd kanal. Invänta lösenordet. Ingen automatisk tillit till första anslutningen. Be även om XMLOrder.docx för slutlig avstämning. Kontoblad och exempel från Tomas används nu.
2. Ange PREPRI_PASSWORD och PREPRI_HOST_SHA256 enbart i en privat processmiljö. Stöd finns för OpenSSH SHA256:… och hex. PREPRI_API_KEY behövs vid statuskontroll. Inga nycklar i filer, Git eller publika inställningar. PREPRI_NON_PRINT_CONFIRMED=yes gäller bara den separata provprocessen efter bekräftelse. PREPRI_LIVE, PREPRI_APPROVED och SHOP_OPEN ska vara avstängda.
3. Efter godkännande av testöverföring, kör en gång `node scripts/markbladet.mjs send-test one`. Spara referensen som skrivs ut före anslutningen. Kommandot använder enbart testbilder och fiktiv adress. Kör `node scripts/markbladet.mjs status TESTXXXXXXXXXX` med rätt referens. Be tryckeriet kontrollera importen. Testad lokal server tillåter exklusiv filskapning, stat och namnbyte i rotkatalogen. Verifiera att riktiga servern tillåter detta. Vid fel, kontrollera även om delvis överförda filer behöver rensas av supporten.
4. Prova därefter same och different för två kompletta paket med lika respektive olika namn. Ett paket innehåller 135 lappar. Varje paket har en orderrad och en egen PDF med en sida. Inga delade ark. Stäm av orderrader, fler än tre paket, porto och eventuell obligatorisk kundmejl med tryckeriet. Produktion använder butikens SHOP_EMAIL. För brevet lämnas sms tomt.
5. Begär fysiskt prov separat med avtalad mottagaradress. Kontrollera 30 × 13 mm, 1 mm utfall, Fotokloks skärlinje, läsbarhet och kuvertfönster. Nuvarande motiv har rasteriserad text och fyller utfall genom att förlänga kantpixlarna. Granska även utfall på foton och mönster. Ingen skärlinje i tryckfilen.

## Drift

Kontot är låst till Tuwie, kund 63, användare 198, produkt 286 och brev 110. Motsägande gamla variabler blockerar. Håll produktion avstängd tills konto, prov och butik är godkända. Butikens ordinarie spärrar gäller. Ta bort PREPRI_NON_PRINT_CONFIRMED från drift. Markbladet måste uttryckligen ha godkänt skarp start före PREPRI_LIVE=yes. Ingen publicering eller aktivering sker via detta paket.

Status hämtas på begäran i butikens admin. Kontrollera att nyckeln är aktiv efter nästa kontrollerade Netlifypublicering. API kan ge HTTP 200 med ErrorMessage för okänd referens. Status 0 betyder mottagen, 1 bekräftad för produktion, 2 packad med frakt bokad och minus 1 avbruten. Inget av dessa besked styr kundmejl eller radering. Kontrollera faktisk avsändning separat.

## Säljare och integritet

SHOP_SELLER, SHOP_ADDRESS, SHOP_PHONE och SHOP_EMAIL är offentliga kontaktuppgifter i Netlify. Bygget använder bara dessa fyra fält i de statiska reservsidorna i produktion. Publicera aldrig personuppgifter i Git. SHOP_VAT=included innebär svenska konsumentpriser med 25 procent moms. SHOP_VAT_STATUS=pending visar inget momsnummer. När registerutdraget kommit används registered och det bekräftade SHOP_VAT_ID. SHOP_REG avser säljarens identitetsnummer och visas bara vid öppnad försäljning. För enskild firma är det personnumret. Kontrollera publiceringen med innehavaren före öppning.

SHOP_RETENTION och SHOP_TRANSFERS är de publika beskrivningarna för skarpa köp. Kontrollera leverantörernas avtal, överföringsgrunder och gallring av mejl, exporter, kontaktuppgifter och tryckfiler före öppning. Dokumentera avvägningen för namn och bilder som avser någon annan än den som beställer, särskilt barn. Fält för samtycke till att lagra testorder är frivilligt. Återkallat samtycke hanteras i orderpanelen med testorderns nummer. Betaltester i admin rensas automatiskt efter 30 dygn. Ange SHOP_STRIPE_VAT_RATE som ID för en aktiv svensk momssats i Stripe med land SE, 25 procent och moms inkluderad. Verifiera momsen i Stripe innan säljstart. Beloppen i Tuwies kassa och orderbekräftelse beräknas i öre på hela ordern.
