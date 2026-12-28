# Tuwie · Granskning av butik och kassa

Arbetet utgår från design-polish vid 2954b489 i PR #5. [Nuläget](Nulage.md) innehåller observationer och den ursprungliga måttinventeringen. [Före](fore) och [efter](efter) innehåller samma vyer. Filnamnen börjar med bredden i CSS-pixlar. Detaljbilderna visar knappen, informationsikonerna, guiden, priset och inspirationskortet för ryggsäcken.

## Förändringar

| Plats | Justering | Syfte |
| --- | --- | --- |
| Sidhuvud | Menytext i 16 eller 14 px och ikoner i 24 px. Samma höjd på tryckytorna. | Ge logotyp och navigation en gemensam mittlinje. |
| Första bilden | Begränsad till 1440 px. Den dekorativa toningen togs bort. På telefon ligger texten kvar under bilden. | Behålla barnens ansikten och få en ren yta bakom texten på små skärmar. |
| Introduktion | 12 px från rubrik till text och 24 px till knapp. Prisparen hålls samman. Frakten ligger på egen rad på telefon. | Undvika att 270 hamnar ensamt på en rad. |
| Primärknappar | Switzer 16 med vikt 500, höjd 52, sidor 24, radie 10 och 12 px till pilen. Mörkare tryckläge med skala 0,97. | Samma optiska avstånd även när knappbredden varierar. |
| Sekundära åtgärder | Gemensam kontur för ny design och bildval. Textlänkar och valbara kontroller har egna semantiska tillstånd. | Hålla huvudåtgärden tydlig. |
| Motiv | Reserverat bildutrymme och plats för flera textrader. Inpassade illustrationer, 14 px namn, 12 px radie och skugga med 2 px förskjutning och 12 px oskärpa vid 6 procent svart. | Minska rörelse när bilder laddas och lämna motivet synligt. |
| Inspiration | Tre ljusa, raka lappvisningar med gemensamt ljus, pil och kortmått. De simulerade materialen togs bort. Tre kolumner även på surfplatta. | Minska tomma ytor vid 768 px. |
| Namnprov och egen bild | Tog bort slumpmässiga vinklar. Centrerade etiketter och jämnade ut skuggorna. | Göra motiven lättare att jämföra. |
| Guide | SVG från butikens befintliga bock, 24 px radbox, 16 px mellan punkter och 24 px utanför listan. Tvättrådsetiketten har en plan yta. | Första textraden linjerar med bocken. |
| Vanliga frågor | Öppna och stäng med SVG i stället för tecken. Större länkyta. | Samma symboler i olika webbläsare. |
| Designer | 44 px breda bläddringsknappar och 44 px höga filter. Yttre radie 12 och inre 8 vid 4 px utfyllnad. Anpassade kolumner och en lugn förhandsvisning. | Underlätta tryck på telefon och minska trängsel i mellanbredder. |
| Namnfält | Svenskt fel under namnet och fokus i fältet. Beskrivningen kopplad till fältet. | Fel ska finnas kvar när webbläsarens felbubbla annars försvinner. |
| Paket och varukorg | Stående siffror med samma bredd, obrutna belopp, radbrytbara namn och en rak förhandsvisning. | Långa namn ska lämna plats för totalbeloppet. |
| Kassa | Etiketter ovanför fälten, rätt tangentbord och autofyllnad, sex teckens maxlängd för postnummer inklusive eventuellt blanksteg. Fel under respektive fält, fokus på det första felet. | Rättelser ska kunna göras på samma plats som inmatningen. |
| Testbetalning | SVG för valt testkort, större klickytor, status för pågående behandling och tydligare sammanställning. | Bättre återkoppling utan ändring av betalningsanrop. |
| Sidfot | Enhetliga länkytor, symbolhöjder och inpassade betalningsmärken. PNG för ordmärket kvar. | Raka rader utan att beskära betalningsmärkena. |
| Rörelse | 180 ms för gemensamma interaktioner, tydlig fokusmarkering samt direkt förflyttning i motivfiltren vid minskad rörelse. | Underlätta tangentbord och minska rörelse. |

## Kontroller

* npm test gick igenom. Butik, order, administration, lagring och lokalt prov av trycköverföring ingår.
* Samtliga 15 scenarier i test/browser.py gick igenom med isolerade anrop. Inga riktiga köp eller tryckordrar gjordes.
* Kontrollerna kördes i Chromium vid 360, 390, 768, 1024, 1440 och 1920 px. Ingen extra dokumentbredd eller horisontell överströmning i öppen köpdialog. Ingen fellogg i konsolen. Motivfilter kan fortfarande rullas inom sin egen yta.
* Tomt namn, tom adress, felaktigt postnummer och återställning med testuppgifter kontrollerades i alla sex bredder.
* Testerna gäller lokal rendering. De omfattar inte fysiska enheter, Safari, verklig betalning eller provtryck.

## Underlag som återstår

* Fotografera tryckta lappar på ryggsäck, regnjacka och vattenflaska i samma ljus och vinkel. Inspirationskorten visar etiketter i väntan på fotografier.
* Ersätt public/1.webp, public/2.webp och public/3.webp samt deras mindre versioner med verkliga scenbilder. Nuvarande filer är kvar.
* Leverera originalet av hela ordmärket som SVG i proportionen 844 × 240. public/tuwie.svg är en kvadratisk symbol med bokstaven T. public/tuwie-mark.png är därför kvar.
* GitHub markerade PR #5 som ej sammanslagningsbar redan vid start. Den här grenen saknar de senare separata textreglagen. Bevara dem när grenarna förenas. Inga ändringar från main har förts in. Inget har publicerats i produktion.
