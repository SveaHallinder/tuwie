# Tuwie och Markbladet

Fristående integrationsgren för den privata butiken. Hela webbplatsen ingår inte. Publicera inte den här grenen som en butik.

## Kontrollera lokalt

Använd Node 24. Kör `npm ci`, `npm test` och `npm run preview`. Det sista kommandot skapar en ny lokal mapp med två fiktiva motiv från designern och en orderfil. Inga nycklar behövs. Testerna kör en tillfällig SFTP server på loopback och simulerar statusanrop.

## Infoga i butikens serverkod

Utgångspunkt är Tuwie_release.zip, katalogen release. Netlify visade en manuell publicering 28 december 2026. Kontrollera skillnader mot den aktuella källan innan publicering. Byt ut lib/press.mjs efter jämförelse. Behåll butikens egna package.json, låsfil och netlify.toml. Kopiera scripts/markbladet.mjs, test/markbladet.mjs och test/fixtures till samma sökvägar i butiken. Kör git apply --check checkout.patch och sedan git apply checkout.patch för att uppdatera enbart de simulerade kontouppgifterna i butikens test. Installera ssh2 som testberoende om det inte redan finns. Kör node test/checkout.mjs, node test/retention.mjs, node test/admin.mjs, node --test test/markbladet.mjs och python test/browser.py i butikskopian.

Butikens befintliga shop.mjs anropar dispatch efter verifierad betalning. Den sparar ett unikt försök per order före överföringen. Behåll den spärren vid införandet. Om nätet bryts, slå upp referensen och stäm av med Markbladet innan du hanterar ett nytt försök. Spärren lämnas kvar även vid fel. Generera inte en ersättningsorder vid oklar status. Skicka aldrig en vanlig provkassa till tryck.

## Prov mot Markbladet

1. Bekräfta att kontot står i non-print-mode och få serverns SHA256 fingeravtryck från Markbladet via en betrodd kanal. Invänta lösenordet. Ingen automatisk tillit till första anslutningen. Be även om XMLOrder.docx för slutlig avstämning. Kontoblad och exempel från Tomas används nu.
2. Ange PREPRI_PASSWORD och PREPRI_HOST_SHA256 enbart i en privat processmiljö. Stöd finns för OpenSSH SHA256:… och hex. PREPRI_API_KEY behövs vid statuskontroll. Inga nycklar i filer, Git eller publika inställningar. PREPRI_NON_PRINT_CONFIRMED=yes gäller bara den separata provprocessen efter bekräftelse. PREPRI_LIVE, PREPRI_APPROVED och SHOP_OPEN ska vara avstängda.
3. Efter godkännande av testöverföring, kör en gång `node scripts/markbladet.mjs send-test one`. Spara referensen som skrivs ut före anslutningen. Kommandot använder enbart testbilder och fiktiv adress. Kör `node scripts/markbladet.mjs status TESTXXXXXXXXXX` med rätt referens. Be tryckeriet kontrollera importen. Testad lokal server tillåter exklusiv filskapning, stat och namnbyte i rotkatalogen. Verifiera att riktiga servern tillåter detta. Vid fel, kontrollera även om delvis överförda filer behöver rensas av supporten.
4. Prova därefter same och different för två kompletta paket med lika respektive olika namn. Ett paket innehåller 135 lappar. Varje paket har en orderrad och en egen PDF med en sida. Inga delade ark. Stäm av orderrader, fler än tre paket, porto och eventuell obligatorisk kundmejl med tryckeriet. Produktion använder butikens SHOP_EMAIL. För brevet lämnas sms tomt.
5. Begär fysiskt prov separat med avtalad mottagaradress. Kontrollera 30 × 13 mm, 1 mm utfall, Fotokloks skärlinje, läsbarhet och kuvertfönster. Nuvarande motiv har rasteriserad text och fyller utfall genom att förlänga kantpixlarna. Granska även utfall på foton och mönster. Ingen skärlinje i tryckfilen.

## Drift

Kontot är låst till Tuwie, kund 63, användare 198, produkt 286 och brev 110. Motsägande gamla variabler blockerar. Håll produktion avstängd tills konto, prov och butik är godkända. Butikens ordinarie spärrar gäller. Ta bort PREPRI_NON_PRINT_CONFIRMED från drift. Markbladet måste uttryckligen ha godkänt skarp start före PREPRI_LIVE=yes. Ingen publicering eller aktivering sker via detta paket.

Status hämtas på begäran i butikens admin. Kontrollera att nyckeln är aktiv efter nästa kontrollerade Netlifypublicering. API kan ge HTTP 200 med ErrorMessage för okänd referens. Status 0 betyder mottagen, 1 bekräftad för produktion, 2 packad med frakt bokad och minus 1 avbruten. Inget av dessa besked styr kundmejl eller radering. Kontrollera faktisk avsändning separat.
