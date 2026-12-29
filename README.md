# Paketöppnaren

Öppna paket med väsen ur slavisk mytologi och fyll albumet. Bara låtsaspengar.

På Windows: dubbelklicka på `Starta.bat`. Annars `npm start`. Tester: `npm test`, gränssnittstester: `npm run test:ui` (kör först `npm install` och `npx playwright install chromium`). Balans: `npm run balans`.

Knappen Testmynt ger 1000 mynt per klick. Stäng av den med `testMode.enabled: false` i `src/config.js`.

Korten samlas i en bindare, som öppnas med knappen Bindaren och har en flik per samling och nio fickor per sida (ändras i `src/config.js`). Klicka på en ficka för att läsa kortet eller byta till dig det. Nya kort läggs i `src/content/sets/`, så tillkommer sidor av sig själva. Ett kort utan eget motiv i `src/ui/art.js` får en stjärna.

Butiken har en egen knapp. Där köps toploaders, en eller tio åt gången. Sällsynta och legendariska kort kan sättas i dem från bindaren. De ändrar bara utseendet och kan flyttas. Priserna står i `src/config.js`.

Fem samlingar med ett paket var syns från start. Gudarna är hemliga: paketet och fliken dyker upp först när alla andra kort är hittade. Varje kort har ett säljvärde efter sällsynthet och samling, och dubbletter säljs för att köpa nya paket. Byten mot saknade kort räknar bara dubbletter från lika dyra eller dyrare samlingar.

Ibland har ett kort tryckfel. Sådana hamnar under fliken Tryckfel och kan inte säljas.

Siffrorna i `src/config.js` är förslag. Kortbilderna är platshållare.
