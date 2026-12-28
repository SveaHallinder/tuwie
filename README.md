# Tuwie

Privat arbetsarkiv för tuwie.se. Börja med att hämta senaste main. Gör ändringar i en egen gren och granska dem i en pull request.

## Underlag 28 december 2026

Netlify publicerade versionen [6b31b431c18ef758c625dc20](https://app.netlify.com/projects/tuwie/deploys/6b31b431c18ef758c625dc20) kl 01.58 svensk tid. Katalogen public innehåller 523 filer hämtade från sajten. Netlify visade ytterligare en fil, netlify.toml, som inte gick att hämta publikt. Konfigurationen i projektroten är en tillfällig spärr mot publicering.

Grenen archive/release innehåller den äldre sparade projektkopian med fyra serverfunktioner. Den är inte verifierad mot produktion. Kopiera inte hela grenen över main. De två versionerna använder olika varukorgar och priser. De publicerade filerna visar 179 kr. Önskat pris är 199 kr för ett paket och 349 kr per par även med olika namn.

## Före produktionsanslutning

1. Återställ aktuell serverkod och byggkonfiguration. Jämför särskilt session, orders, shop och cleanup med den äldre kopian. Kontrollera ordermejl och leveransmejl mot public/order-design.mjs.
2. Behåll nycklar i Netlify. Lägg aldrig kunddata, beställningar eller lokala miljöfiler i Git.
3. Prova designer, admin, testkassa, prisberäkning och orderflöde i en isolerad testmiljö. Ändra inte butikens betalningsläge. Kontrollera även att schemalagd rensning inte påverkar riktiga order.
4. Ersätt byggspärren först efter granskning. Kontrollera en komplett förhandsversion innan automatisk publicering till tuwie.se aktiveras.
