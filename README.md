# Slaviska Sägner: Kortsamling

Köp paket ur sex serier, avtäck korten, fyll albumet och sälj dubbletter i följd för en kombobonus. En full serie ger ett forntida mynt som öppnar ett gudapaket. Bara låtsaspengar. Kort utan bild visas med text och märken. Hur bilder läggs till står i `assets/cards/README.md`.

På Windows: dubbelklicka på `Starta.bat`. Annars `npm start`. Tester: `npm test`, gränssnittstester: `npm run test:ui` (kör först `npm install` och `npx playwright install chromium`). Balans: `npm run balans`.

## Verkstaden
Spelaren kan göra egna set med 6–30 kort, rita eller importera bilder och dela setet som en setkod. Paketpriset räknas ut efter korternas sällsynthet. Egna set ger inga mynt och ingår inte i ritualen. Seten sparas i webbläsaren.

## Filer
- `src/config.js`: alla siffror (priser, odds, kombo, robotar). De flesta är förslag.
- `src/content/`: `catalog.js` med de 72 grundkorten och 6 gudakorten, `library.js` med det som finns just nu
- `src/app/`: spelklockan och kopplingen för egna set
- `src/engine/`: reglerna (pengar, slump, paket, album, kombo, ritual, robotar, toploaders, sparning)
- `src/ui/`, `src/main.js`, `index.html`, `style.css`: det som visas
- `tests/`, `ui-tests/`, `tools/balance.js`

Roboten slutar köpa paket när 300 dubbletter väntar osålda, så att sparningen inte sväller av dem.

Testknappen för pengar stängs av med `testMode.enabled: false`.
