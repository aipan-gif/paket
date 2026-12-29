// Alla serier och kort som finns just nu: katalogens och spelarnas egna.
// Det enda stället som ändras medan spelet körs, och bara genom useCustomSets.
import * as catalog from "./catalog.js";

export const series = { ...catalog.series };
export const baseCards = [...catalog.baseCards];
export const allCards = [...catalog.allCards];
export const cardById = id => allCards.find(card => card.id === id);

export function useCustomSets(sets) {
  for (const id of Object.keys(series)) if (!Object.hasOwn(catalog.series, id)) delete series[id];
  const custom = [];
  for (const set of sets) {
    series[set.id] = { name: set.name, custom: true, priceOre: set.priceOre };
    custom.push(...set.cards.map(card => ({ ...card, seriesId: set.id })));
  }
  baseCards.splice(0, baseCards.length, ...catalog.baseCards, ...custom);
  allCards.splice(0, allCards.length, ...baseCards, ...catalog.godCards);
}
