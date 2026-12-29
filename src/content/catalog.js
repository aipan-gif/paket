// Kortkatalogen. Nytt kort: en rad i sin serie. Ny serie: en post här och ett pris i config.js.
export const series = {
  bogatyrer: { name: "Kievrikets Bogatyrer", coin: "Peruns Mynt" },
  sagor: { name: "Skogens & Sagornas Väsen", coin: "Mokosjs Mynt" },
  mardrommar: { name: "Mardrömmar & Förbannelser", coin: "Chernobogs Mynt" },
  vatten: { name: "Vatten & Djup", coin: "Veles Mynt" },
  vastern: { name: "Västerns Kronor & Stigar", coin: "Svantovits Mynt" },
  sodern: { name: "Söderns Epos", coin: "Svarogs Mynt" },
};

const list = (seriesId, entries) => entries.map(([name, rarity], i) =>
  ({ id: `${seriesId}-${i + 1}`, seriesId, name, rarity }));

export const baseCards = [
  ...list("bogatyrer", [
    ["Ilja Muromets", "legendary"], ["Dobrynja Nikititj", "epic"], ["Aljosja Popovitj", "rare"], ["Svjatogor", "legendary"], ["Mikula Seljaninovitj", "rare"], ["Volga Svyatoslavitj", "epic"], ["Solovej-Razbojnik", "rare"], ["Tugarin Zmejevitj", "rare"], ["Furst Vladimir", "common"], ["Polkan", "common"], ["Dunaj Ivanovitj", "common"], ["Stavr Godinovitj", "common"]
  ]),
  ...list("sagor", [
    ["Eldfågeln", "legendary"], ["Vasilisa den vackra", "epic"], ["Ivan Tsarevitj", "epic"], ["Ivan-Durak", "rare"], ["Grå Vargen", "rare"], ["Leshy", "rare"], ["Kikimora", "common"], ["Poludnitsa", "common"], ["Alkonost", "rare"], ["Sirin", "rare"], ["Gamayun", "common"], ["Moderns Docka", "common"]
  ]),
  ...list("mardrommar", [
    ["Kosjtjej den odödlige", "legendary"], ["Baba Jaga", "legendary"], ["Likho", "epic"], ["Morana / Mara", "epic"], ["Chernobog", "epic"], ["Viy", "rare"], ["Nav", "rare"], ["Upir", "rare"], ["Strzyga", "common"], ["Kikimora av Natten", "common"], ["Benhyddan på Kycklingben", "common"], ["Dodola-skuggan", "common"]
  ]),
  ...list("vatten", [
    ["Havskungen", "legendary"], ["Sadko", "epic"], ["Rusalka", "rare"], ["Vodyanoy", "epic"], ["Mavka", "rare"], ["Bereginya", "rare"], ["Bolotnik", "common"], ["Veles", "legendary"], ["Gusli-harpan", "common"], ["Näcken-slöjan", "common"], ["Djupets Gädda", "common"], ["Sjöjungfruns Kam", "common"]
  ]),
  ...list("vastern", [
    ["Svantovit", "legendary"], ["Janosik", "epic"], ["Lech", "rare"], ["Tjech", "rare"], ["Rus", "rare"], ["Bivoj", "epic"], ["Krok", "rare"], ["Libuše", "epic"], ["Smoczy Wawel", "rare"], ["Rusałka-väktaren", "common"], ["Silver-yxan", "common"], ["Gränsstenen", "common"]
  ]),
  ...list("sodern", [
    ["Kraljević Marko", "legendary"], ["Zmej Gorynytj", "legendary"], ["Hästen Šarac", "epic"], ["Svarog", "epic"], ["Vila", "rare"], ["Zmij", "rare"], ["Ala / Hala", "rare"], ["Miloš Obilić", "epic"], ["Jug Bogdan", "common"], ["Strahinjic Ban", "common"], ["Glödhammaren", "common"], ["Solskölden", "common"]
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
