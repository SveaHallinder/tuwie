# Tuwie

Privat källkod för [tuwie.se](https://tuwie.se). Börja varje uppgift från senaste main. Gör ändringar i en separat gren och öppna en pull request. Jämför förhandsversionen med produktion innan ändringen slås ihop.

## Ursprung

Importen motsvarar [publiceringen den 28 december 2026](https://app.netlify.com/projects/tuwie/deploys/6b3242b62ab7360f4aea20e7). Alla 542 filer i public samt netlify.toml är jämförda med publiceringens filförteckning. Serverkoden kommer från samma arbetsversion. Grenen archive/release är en äldre kopia och ska inte publiceras.

## Utveckling

Installera med npm ci. Använd Netlify Dev för att testa funktionerna lokalt. Webbplatsen ligger i public, serverfunktionerna i netlify/functions och gemensam serverkod i lib. Netlify läser netlify.toml i projektroten. Lägg aldrig nycklar, kunduppgifter eller testorder i Git.

Kontrollera startsidan, designern, varukorgen, kassan och admin i mobilbredd och på dator. Prisregeln är 199 kr för ett paket och 349 kr per par även med olika namn. Ett till fyra paket ska ge 199, 349, 548 och 698 kr. Ändra inte betalläge eller tryckinställningar vid test.

Kontrollera att rätt version av main ligger live i Netlify efter publicering. Vid avvikelse ska den senaste fungerande publiceringen bevaras och skillnaderna utredas innan nästa ändring.
