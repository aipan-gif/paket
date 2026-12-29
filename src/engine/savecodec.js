// Sparformatet: varje kort blir en kort rad i stället för ett helt objekt.
// Listorna får bara byggas på i slutet, annars läses gamla sparningar fel.
const rarity = ["common", "rare", "epic", "legendary"];
const finish = ["standard", "hologram", "polychrome"];
const misprint = [null, "inverted", "cmyk", "swapped", "nofoil"];

const encode = c => [
  Number(c.instanceId.slice(1)),
  rarity.indexOf(c.rarity),
  finish.indexOf(c.finish),
  c.basePriceOre,
  c.sellPriceOre,
  misprint.indexOf(c.misprint),
  c.pulledAt
];

function decode(cardId, [nr, r, f, basePriceOre, sellPriceOre, m, pulledAt]) {
  const whole = [nr, basePriceOre, sellPriceOre, pulledAt].every(n => Number.isSafeInteger(n) && n >= 0);
  if (!whole || !rarity[r] || !finish[f] || misprint[m] === undefined) throw new Error("trasig kortrad");
  // Serien står först i kortets id, så den behöver inte sparas.
  const seriesId = cardId.slice(0, cardId.lastIndexOf("-"));
  return {
    instanceId: `k${nr}`,
    cardId,
    seriesId,
    rarity: rarity[r],
    finish: finish[f],
    basePriceOre,
    sellPriceOre,
    misprint: misprint[m],
    isGodCard: seriesId === "gud",
    pulledAt
  };
}

const mapAlbum = (album, change) =>
  Object.fromEntries(Object.entries(album).map(([id, list]) => [id, change(id, list)]));

export const packAlbum = album => mapAlbum(album, (_, list) => list.map(encode));
export const unpackAlbum = album => mapAlbum(album, (id, list) => list.map(row => decode(id, row)));
