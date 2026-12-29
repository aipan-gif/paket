// Innehåll: samlingar, sällsyntheter, paket och kort.
export const rarities = {
  vanlig: "Vanlig", ovanlig: "Ovanlig", sallsynt: "Sällsynt", legendarisk: "Legendarisk"
};
export const sets = { sagoriket: "Sagoriket" };
export const packNames = { sagor: "Sagopaketet" };
export const cards = [
  { id: "babajaga", set: "sagoriket", rarity: "vanlig", name: "Baba Jaga",
    text: "Häxan i stugan på hönsben. Hon flyger i en mortel och kan både hjälpa och sluka den som knackar på." },
  { id: "eldfageln", set: "sagoriket", rarity: "ovanlig", name: "Eldfågeln",
    text: "Dess fjädrar lyser som eld. En enda tappad fjäder kan locka hjälten ut på en lång och farlig färd." },
  { id: "zmej", set: "sagoriket", rarity: "sallsynt", name: "Zmej Gorynytj",
    text: "Draken med flera huvuden. I de ryska kvädena möter han hjälten Dobrynja Nikititj." },
  { id: "kosjtjej", set: "sagoriket", rarity: "legendarisk", name: "Kosjtjej",
    text: "Den odödlige. Hans död ligger i en nål, i ett ägg, i en anka, i en hare, i en kista." }
];
