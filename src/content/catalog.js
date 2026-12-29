// Kortkatalogen. Nytt kort: en post med nytt id i sin serie. Ny serie: en post här och ett pris i config.js.
export const series = {
  bogatyrer: { name: "Kievrikets Bogatyrer", coin: "Peruns Mynt" },
  sagor: { name: "Skogens & Sagornas Väsen", coin: "Mokosjs Mynt" },
  mardrommar: { name: "Mardrömmar & Förbannelser", coin: "Chernobogs Mynt" },
  vatten: { name: "Vatten & Djup", coin: "Veles Mynt" },
  vastern: { name: "Västerns Kronor & Stigar", coin: "Svantovits Mynt" },
  sodern: { name: "Söderns Epos", coin: "Svarogs Mynt" },
};

// Id:t styr sparningar och bildfiler. Ändra eller återanvänd aldrig ett id.
const list = (seriesId, entries) => entries.map(([id, name, rarity]) => ({ id, seriesId, name, rarity }));

export const baseCards = [
  ...list("bogatyrer", [
    ["bogatyrer-1", "Ilja Muromets", "legendary"], ["bogatyrer-2", "Dobrynja Nikititj", "epic"], ["bogatyrer-3", "Aljosja Popovitj", "rare"], ["bogatyrer-4", "Svjatogor", "legendary"], ["bogatyrer-5", "Mikula Seljaninovitj", "rare"], ["bogatyrer-6", "Volga Svyatoslavitj", "epic"], ["bogatyrer-7", "Solovej-Razbojnik", "rare"], ["bogatyrer-8", "Tugarin Zmejevitj", "rare"], ["bogatyrer-9", "Furst Vladimir", "common"], ["bogatyrer-10", "Polkan", "common"], ["bogatyrer-11", "Dunaj Ivanovitj", "common"], ["bogatyrer-12", "Stavr Godinovitj", "common"]
  ]),
  ...list("sagor", [
    ["sagor-1", "Eldfågeln", "legendary"], ["sagor-2", "Vasilisa den vackra", "epic"], ["sagor-3", "Ivan Tsarevitj", "epic"], ["sagor-4", "Ivan-Durak", "rare"], ["sagor-5", "Grå Vargen", "rare"], ["sagor-6", "Leshy", "rare"], ["sagor-7", "Kikimora", "common"], ["sagor-8", "Poludnitsa", "common"], ["sagor-9", "Alkonost", "rare"], ["sagor-10", "Sirin", "rare"], ["sagor-11", "Gamayun", "common"], ["sagor-12", "Moderns Docka", "common"]
  ]),
  ...list("mardrommar", [
    ["mardrommar-1", "Kosjtjej den odödlige", "legendary"], ["mardrommar-2", "Baba Jaga", "legendary"], ["mardrommar-3", "Likho", "epic"], ["mardrommar-4", "Morana / Mara", "epic"], ["mardrommar-5", "Chernobog", "epic"], ["mardrommar-6", "Viy", "rare"], ["mardrommar-7", "Nav", "rare"], ["mardrommar-8", "Upir", "rare"], ["mardrommar-9", "Strzyga", "common"], ["mardrommar-10", "Kikimora av Natten", "common"], ["mardrommar-11", "Benhyddan på Kycklingben", "common"], ["mardrommar-12", "Dodola-skuggan", "common"]
  ]),
  ...list("vatten", [
    ["vatten-1", "Havskungen", "legendary"], ["vatten-2", "Sadko", "epic"], ["vatten-3", "Rusalka", "rare"], ["vatten-4", "Vodyanoy", "epic"], ["vatten-5", "Mavka", "rare"], ["vatten-6", "Bereginya", "rare"], ["vatten-7", "Bolotnik", "common"], ["vatten-8", "Veles", "legendary"], ["vatten-9", "Gusli-harpan", "common"], ["vatten-10", "Näcken-slöjan", "common"], ["vatten-11", "Djupets Gädda", "common"], ["vatten-12", "Sjöjungfruns Kam", "common"]
  ]),
  ...list("vastern", [
    ["vastern-1", "Svantovit", "legendary"], ["vastern-2", "Janosik", "epic"], ["vastern-3", "Lech", "rare"], ["vastern-4", "Tjech", "rare"], ["vastern-5", "Rus", "rare"], ["vastern-6", "Bivoj", "epic"], ["vastern-7", "Krok", "rare"], ["vastern-8", "Libuše", "epic"], ["vastern-9", "Smoczy Wawel", "rare"], ["vastern-10", "Rusałka-väktaren", "common"], ["vastern-11", "Silver-yxan", "common"], ["vastern-12", "Gränsstenen", "common"]
  ]),
  ...list("sodern", [
    ["sodern-1", "Kraljević Marko", "legendary"], ["sodern-2", "Zmej Gorynytj", "legendary"], ["sodern-3", "Hästen Šarac", "epic"], ["sodern-4", "Svarog", "epic"], ["sodern-5", "Vila", "rare"], ["sodern-6", "Zmij", "rare"], ["sodern-7", "Ala / Hala", "rare"], ["sodern-8", "Miloš Obilić", "epic"], ["sodern-9", "Jug Bogdan", "common"], ["sodern-10", "Strahinjic Ban", "common"], ["sodern-11", "Glödhammaren", "common"], ["sodern-12", "Solskölden", "common"]
  ]),
];

// Gudakorten finns bara i gudapaket från ritualen.
export const godCards = ["Perun", "Mokosj", "Tjernobog", "Veles", "Svantovit", "Svarog"].map((name, i) =>
  ({ id: `gud-${i + 1}`, seriesId: "gud", name: `Guden ${name}`, rarity: "legendary", isGodCard: true }));

export const allCards = [...baseCards, ...godCards];
export const cardById = id => allCards.find(card => card.id === id);
export const rarities = { common: "Vanlig", rare: "Sällsynt", epic: "Episk", legendary: "Legendarisk" };
export const finishes = { standard: "Standard", hologram: "Hologram", polychrome: "Polykrom" };
export const misprints = {
  inverted: "Inverterat tryck", cmyk: "Färgförskjutning", swapped: "Förväxlat namn", nofoil: "Saknad folie"
};

// Spelarnas egna set läggs in i samma listor, så att resten av spelet hanterar dem som vanliga serier.
const officialSeries = Object.keys(series);
export function useCustomSets(sets) {
  for (const id of Object.keys(series)) if (!officialSeries.includes(id)) delete series[id];
  const cards = baseCards.filter(card => officialSeries.includes(card.seriesId));
  for (const set of sets) {
    series[set.id] = { name: set.name, custom: true, priceOre: set.priceOre };
    cards.push(...set.cards.map(card => ({ ...card, seriesId: set.id })));
  }
  baseCards.splice(0, baseCards.length, ...cards);
  allCards.splice(0, allCards.length, ...cards, ...godCards);
}
