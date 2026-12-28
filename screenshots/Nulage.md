# Granskning före ändringarna

PR #5, design-polish, 2954b489. Chromium i 390, 768 och 1440 px. Samtliga tre hade noll pixlar dokumentöverflöde och tom fellogg. Skärmbilder i fore. De korta produktnamnen och adressuppgifterna är exempel.

1. Sidhuvudet har 22 px ikoner, 15 px meny och en räknare på 12 px. Logotypens SVG är ett kvadratiskt T, inte ordmärket.
2. Förstasidan har ett tonat lager över bilden, 14 px till prisraden och fri brytning efter 135. På 390 fyller pris och frakt nästan hela bredden. Kontrollera även 360 och 1920 för beskärning. Fördelarnas ikoner har olika linjebredd.
3. Motiv har 13 px namn i mobil, varierande radantal och risk för hopp vid filtrering. Kontrollera favorithjärtat mot ljusa motiv.
4. Inspiration har tre olika simulerade material med ränder, glans och skuggor. Pilar och rubriker har olika optisk mitt. Stora tomma ytor vid 768.
5. Namnprovet roterar och förskjuter varje lapp olika. Egen bild har ytterligare en lutning. Lapp och kort har olika skuggor.
6. Guiden har numrerade cirklar, 28 px till listan och 24 px mellan steg. Tyget har flera mönsterlager. Frågorna har teckensymboler i grundstilen.
7. Designern har 32 px breda pilar och 36 px höga filter vid 390 och 1440. Stegväljaren har 14 och 9 px radie. Bildval har 7 px inre radie. Fälten använder webbläsarens felbubbla. Bildytan och dockan har dekorativa toningar.
8. I paketet och varukorgen kan antal och enhet separeras. Förhandsvisningen har annan vinkel än i kassan. Kontrollera radbrytning av långa namn och två paket.
9. Kassa har 37 px stängknapp, 36 px textknappar, 19 px hög tillbakalänk, 18 px höga villkorslänkar och 12 px hjälptext. Adressfält har avstängd autofyllnad, postnummer dubbla längdgränser och saknar egna feltexter. Testkort har teckenbock och testkvittot utropstecken. Kortet har 21 px radie.
10. Sidfotens länkar och betalningssymboler behöver gemensam vertikal linjering. Brödtext, fokus, rörelse och inaktiva kontroller får olika behandling i butikens äldre stilfiler. Övergångar varierar från 120 till 280 ms och längre.
11. Inga nya produktfoton eller vektororiginal för ordmärket har identifierats. Designgrenen saknar även de senare reglagen för enskilda textrader. Ingen kod från main hämtas in.

## Inventering av ursprungliga avstånd i px

Samtliga explicita px i respektive egenskap, inklusive äldre och överskrivna regler. Relativa värden och variabler ingår inte.


### public/admin.css

* gap  6, 7, 10, 12, 14, 18, 23, 26
* margin  3, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 38, 42, 80
* padding  2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 16, 17, 20, 21, 22, 26, 32, 34, 40
* border-radius  11, 12, 13, 14, 15, 17, 20, 32, 50

### public/akvarell.css

* margin  4

### public/atelje.css

* gap  2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 18, 19, 24
* margin  3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 20, 22, 24, 26
* padding  2, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 24, 25, 30, 32, 40, 41, 54, 58, 60
* border-radius  4, 8, 9, 10, 11, 12, 14, 16, 18, 22, 30

### public/butik.css

* gap  5, 6, 8, 9, 14, 15, 16, 18, 26, 30, 34, 40
* margin  6, 7, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 24, 25, 26, 32, 34
* padding  7, 8, 12, 13, 14, 15, 17, 18, 20, 21, 25, 26, 27, 29, 34, 44, 48, 95
* border-radius  6, 12, 32

### public/butiksdesign.css

* gap  2, 4, 6, 8, 10, 12, 14, 16, 24, 28, 32, 48, 64
* margin  -16, 4, 8, 10, 12, 14, 24, 28, 32
* padding  4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 44, 48, 64
* border-radius  7, 8, 9, 12, 14

### public/kassa.css

* gap  4, 8, 12, 14, 18, 24
* margin  1, 5, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 24, 28, 42, 80
* padding  2, 6, 7, 8, 10, 14, 16, 18, 22, 24, 26, 52
* border-radius  8, 10, 11, 12, 13, 20, 21

### public/legal.css

* gap  8, 9, 10, 12, 24
* margin  8, 10, 12, 14, 16, 18, 20, 30, 40
* padding  10, 12, 13, 14, 16, 18, 24, 48, 86
* border-radius  14, 20, 40

### public/sidfot.css

* gap  8, 10, 12, 16, 20, 24, 28, 32
* margin  4, 12, 16, 28, 40, 48
* padding  5, 20, 40, 48, 72
* border-radius  4

### public/style.css

* gap  4, 6, 7, 8, 9, 10, 12, 14, 15, 18, 20, 22, 24, 26, 28, 30, 36
* margin  3, 4, 5, 6, 7, 8, 10, 12, 14, 16, 17, 18, 20, 22, 23, 24, 26, 28, 30, 36
* padding  1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 14, 18, 20, 22, 24, 25, 26, 28, 36, 38, 40, 42, 44, 48, 52, 56, 60, 64, 70, 86, 108
* border-radius  4, 8, 10, 12, 14, 18, 20, 22, 24, 26, 32, 40
