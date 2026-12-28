# Checklista före lansering av Tuwie

Texterna är utkast och inget har publicerats. Fyll i eller ta bort allt som står inom hakparenteser innan texterna publiceras.

## Fyll i och besluta

- [ ] Fyll i [ORGANISATIONSNUMMER], [MOMSREGISTRERINGSNUMMER] och [E-POST], till exempel hej@tuwie.se, samt datum för när texterna börjar gälla.
- [ ] Fyll i [TELEFON]. Distansavtalslagen 2 kap. 2 § kräver att säljaren lämnar telefonnummer. Du kan använda ett separat företagsnummer.
- [ ] Vänta på Skatteverkets beslut om F-skatt och moms. Skriv sedan "Godkänd för F-skatt" i stället för [F-SKATT].
- [ ] Bestäm om hemadressen ska visas. Lagen kräver en adress där kunder kan nå dig och framställa klagomål. Använd annars en annan faktisk verksamhetsadress.
- [ ] Bekräfta leveranstiden med Markbladet. Tryckeriet anger 3 till 5 arbetsdagar för tillverkning, plus postgång. Fyll i [LEVERANSTID] med en total normal leveranstid.
- [ ] Bekräfta skötselråden i [SKÖTSELRÅD]. De bygger på det som står på testsajten nu. Gör tvättestet innan du påstår att lapparna är bevisat hållbara.
- [ ] Bestäm om du vill erbjuda någon frivillig lösning när kunden själv har stavat fel. Utkastet ger ingen sådan rätt.
- [ ] Välj e-postleverantör och fyll i [E-POSTLEVERANTÖR]. Lägg till andra leverantörer som hanterar kunddata, till exempel bokföringssystem, eller ta bort raden [ÖVRIGA LEVERANTÖRER].
- [ ] Bestäm lagringstider. Förslagen är 30 dagar efter avsändning för tryckfiler och bilder, 7 dagar för avbrutna köp, 12 månader för avslutade kundärenden och 30 dagar för säkerhetskopior. Fyll i hur länge Netlify sparar tekniska loggar.
- [ ] Om statistik och marknadsföring inte används vid lanseringen: ta bort de avsnitten i cookieinformationen och anpassa motsvarande delar i integritetspolicyn. Uppdatera texterna innan verktygen aktiveras senare.
- [ ] Kontrollera att tvåpaketet för 349 kr fungerar som kunderna förväntar sig, till exempel om de två paketen får ha olika design. Visa detta tydligt i kassan.

## Avtal och rutiner

- [ ] Skriv personuppgiftsbiträdesavtal med Markbladet, Netlify, e-postleverantören och andra biträden, och kontrollera Stripes villkor. Avtala att Markbladet raderar tryckfiler och adresser efter samma tid.
- [ ] Kontrollera vilka överföringar utanför EU och EES som varje leverantör gör och att uppgifterna stämmer med integritetspolicyn.
- [ ] Använd separata konton för Tuwie. Dela inte kunddata med Flossy, Verkli eller Hallinc.
- [ ] Om Cicci får tillgång till beställningar: ge henne bara den åtkomst hon behöver och se till att hon omfattas av tystnadsplikt och dina instruktioner.
- [ ] Skriv ett enkelt register över behandlingar och ha en rutin för personuppgiftsincidenter. En incident som innebär risk ska anmälas till IMY inom 72 timmar.
- [ ] Kontrollera EU:s produktsäkerhetsförordning (GPSR). Produktsidan ska visa tillverkarens namn, postadress och elektroniska adress, uppgifter som identifierar produkten samt eventuella varningar.

## Det här behöver sajten göra

- [ ] Publicera de tre texterna på egna adresser, till exempel /kopvillkor, /integritetspolicy och /cookies, och anpassa länkarna mellan texterna. Köpvillkoren ska gå att spara och läsa igen.
- [ ] Lägg länkar till Köpvillkor, Integritetspolicy och Cookies i sidfoten på alla sidor.
- [ ] Visa säljaruppgifterna lättillgängligt på sajten: Svea Hallinder, Tuwie, organisationsnummer, momsregistreringsnummer, adress, mejl och telefon. Cecilia-Sophie Wahl ska inte anges som säljare.
- [ ] Uppdatera priserna överallt. Visa 199 kr för ett paket och 349 kr för två paket, inklusive moms och frakt inom Sverige.
- [ ] Visa redan när beställningen börjar vilka betalsätt som finns och att leverans bara sker inom Sverige.
- [ ] Visa en tydlig förhandsvisning av varje design före betalning och låt kunden gå tillbaka och rätta fel.
- [ ] Kontrollera att kassan tydligt förklarar undantaget från ångerrätten. Exempel: "Namnlapparna tillverkas efter din design. Därför har du ingen ångerrätt. Din reklamationsrätt gäller ändå."
- [ ] Använd en obligatorisk kryssruta som inte är förkryssad: "Jag har kontrollerat och godkänner min design. Jag godkänner [köpvillkoren] och förstår att personliga namnlappar inte omfattas av ångerrätt." Lägg en separat rad bredvid: "Läs hur vi hanterar dina personuppgifter i vår [integritetspolicy]." Koppla inte ihop köpet med samtycke till reklam.
- [ ] Lägg vid behov till informationen om ångerrätt även i Stripe Checkout, till exempel som anpassad text nära betalningsknappen.
- [ ] Se till att den sista knappen tydligt visar att kunden betalar, till exempel "Betala 199 kr" eller "Beställning med betalningsskyldighet".
- [ ] Spara vilken version av villkoren kunden godkände och när, som bevis.
- [ ] Skicka en orderbekräftelse direkt via mejl. Ta med beställningen, priset, säljaruppgifterna, informationen om att ångerrätt saknas och de köpvillkor som gällde, i mejlet eller som bilaga. Enbart en länk till en webbsida som kan ändras räcker inte säkert.
- [ ] Skicka bara tryckfil och leveransuppgifter till Markbladet. Lägg inte barns namn eller bilder i Stripe metadata, webbadresser, loggar eller bokföring.
- [ ] Informera kort vid uppladdningen av bilder om att bilden används för trycket, och länka till integritetspolicyn. Fortsätt ta bort metadata från bilder.
- [ ] Bygg automatisk radering enligt lagringstiderna, även för avbrutna betalningar, säkerhetskopior och kopior hos tryckeriet. Radera gamla testbeställningar före lansering.
- [ ] Lägg till en knapp för att rensa varukorg och favoriter från webbläsaren. Radera den gamla lokala lagringen `lillaCart` när den har flyttats.
- [ ] Cookiebanner: om bara nödvändig lagring används krävs ingen samtyckesbanner. Innan Meta Pixel, PostHog eller annan statistik eller marknadsföring aktiveras måste en banner finnas. Blockera alla sådana skript och pixlar tills besökaren har samtyckt.
- [ ] Bannern ska ha lika tydliga knappar för "Acceptera alla" och "Neka alla" i första vyn, samt separata val för statistik och marknadsföring. Inga val får vara förkryssade. Fortsatt surfning räknas inte som samtycke.
- [ ] Lägg "Cookieinställningar" i sidfoten och högst upp på cookiesidan, så att besökaren kan ta tillbaka samtycket lika enkelt. Spara bevis på samtycket.
- [ ] Skicka aldrig barns namn, texter från lapparna eller bilder till statistik eller annonsering. Stäng av sessionsinspelning i designverktyget eller maskera allt innehåll där.
- [ ] Gör en genomgång av cookies och lokal lagring i en riktig webbläsare före lansering, inklusive Stripe och Netlifys inbyggda skript (`/.netlify/scripts/hud`). Uppdatera cookielistan efter resultatet.
- [ ] En ångerfunktion krävs sedan 19 juni 2026 för nätköp där kunden har ångerrätt. Så länge Tuwie bara säljer personliga namnlappar behövs den inte för dessa köp. Bygg funktionen om du börjar sälja varor med ångerrätt.

## Källor

- [Distansavtalslagen (2005:59)](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-200559-om-distansavtal-och-avtal-utanfor_sfs-2005-59/)
- [Konsumentköplagen (2022:260)](https://data.riksdagen.se/dokument/sfs-2022-260.html)
- [E-handelslagen (2002:562)](https://data.riksdagen.se/dokument/sfs-2002-562.html)
- [Lagen om elektronisk kommunikation (2022:482)](https://data.riksdagen.se/dokument/sfs-2022-482.html)
- [Bokföringslagen (1999:1078)](https://data.riksdagen.se/dokument/sfs-1999-1078.html)
- [Konsumentverket om informationskrav vid distansavtal](https://www.konsumentverket.se/marknadsratt-foretag/informationskrav-vid-distansavtal-regler-for-foretag/)
- [Konsumentverket om EU:s ODR-plattform](https://www.konsumentverket.se/konsumentratt/odr-tvistlosning-pa-natet/). Plattformen avvecklades den 20 juli 2025 och nämns därför inte i köpvillkoren.
- [PTS om kakor](https://pts.se/internet-och-telefoni/kakor-cookies/)
- [IMY om personuppgifter om barn](https://www.imy.se/lagar--regler/dataskyddsforordningen/rattslig-grund/personuppgifter-om-barn/)
- [ARN för konsumenter](https://www.arn.se/konsument/)
