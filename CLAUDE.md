# Regler för projektet (för människor och AI-verktyg)

## Var saker hör hemma
- src/config.js: alla justerbara värden
- src/content/: catalog.js är bara data. library.js är serierna och korten som finns just nu; läs dem därifrån.
- src/engine/: reglerna. Rör aldrig skärm, nätverk eller lagring.
- src/ui/ och style.css: allt som visas. Inga ritade ramar eller CSS-konst.
- assets/cards/: en bild per kort, se README.md där
- src/app/: kopplingar som behöver egen fil (klockan, egna set)
- src/main.js: kopplar ihop delarna, inga egna regler
- tests/ och ui-tests/: tester

## Regler
1. Moduler med import och export, inga globala variabler.
2. Varje handling i motorn returnerar { ok, reason, events }.
3. En sak per fil. Dela filen när den blir svår att överblicka.
4. Bygg inte för behov som ännu inte finns.
5. Varje bugg som rättas får ett test.
6. Bara låtsaspengar.
7. Pengar räknas alltid i hela ören.
8. Formatera med Prettier (.prettierrc.json). Högst 120 tecken per rad och 160 rader per fil.

## Klart betyder
- Nyheten har ett test och `npm test` går igenom.
- Nytt på skärmen har ett test i ui-tests/ och `npm run test:ui` går igenom.
- Den är provad i webbläsaren.
- README.md stämmer fortfarande.

## Arbetssätt
1. En gren per ändring från senaste main. Testerna på GitHub slår ihop den.
2. Kontrollera om funktionen redan finns innan något nytt byggs.
3. Regeländringar och val som går isär: föreslå först, bygg efter ett ja.
4. Balans mäts, gissas inte: `npm run balans`.
5. Säg vad som inte är provat eller är osäkert.
6. Nytt på skärmen granskas på en skärmbild.
