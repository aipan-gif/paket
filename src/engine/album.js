// Albumet: kortexemplar, dubbletter, byten och mynt.
import { config } from "../config.js";
import { baseCards, cardById, series } from "../content/library.js";
import { done, fail } from "./result.js";

export const instances = (state, cardId) => state.album[cardId] || [];
export const owned = (state, cardId) => instances(state, cardId).filter(c => !c.misprint);
// Kort ur set som inte finns kvar räknas inte, men raderas inte heller.
export const all = state =>
  Object.values(state.album)
    .flat()
    .filter(c => cardById(c.cardId));

export function addInstance(state, instance) {
  if (instances(state, instance.cardId).some(c => c.instanceId === instance.instanceId)) return false;
  (state.album[instance.cardId] ||= []).push(instance);
  mintCoins(state, [instance.seriesId]);
  return true;
}

export function removeInstance(state, instance) {
  state.album[instance.cardId] = instances(state, instance.cardId).filter(
    c => c.instanceId !== instance.instanceId
  );
  delete state.sleeved[instance.instanceId];
}

// Ett mynt per serie, en enda gång. Tryckfel räknas inte.
export function mintCoins(state, seriesIds = Object.keys(state.series)) {
  for (const seriesId of seriesIds) {
    const progress = state.series[seriesId];
    if (!progress) continue; // gudakorten hör inte till någon serie
    const cards = baseCards.filter(c => c.seriesId === seriesId);
    progress.baseOwnedIds = cards.filter(c => owned(state, c.id).length).map(c => c.id);
    // Egna set ger inga mynt.
    if (
      series[seriesId] &&
      !series[seriesId].custom &&
      !progress.coinMinted &&
      progress.baseOwnedIds.length === cards.length
    ) {
      progress.coinMinted = true;
      progress.coinsAvailable += 1;
    }
  }
}

// Dubbletter: allt utom det dyraste av varje kort och finish. Tryckfel och kort i toploader ingår aldrig.
// Med keepFirst = false får även sista exemplaret säljas (bara för robotarna).
export function excess(state, keepFirst = true) {
  const kept = new Set();
  return all(state)
    .filter(c => !c.misprint)
    .sort(
      (a, b) =>
        Boolean(state.sleeved[b.instanceId]) - Boolean(state.sleeved[a.instanceId]) ||
        b.sellPriceOre - a.sellPriceOre
    )
    .filter(c => {
      const key = `${c.cardId}:${c.finish}`;
      const first = !kept.has(key);
      kept.add(key);
      return !state.sleeved[c.instanceId] && !(keepFirst && first);
    })
    .reverse(); // billigast först
}

// Byt dubbletter ur samma serie mot ett saknat grundkort. Priset slumpas som vanligt.
export function tradeFor(state, cardId, make) {
  const card = cardById(cardId);
  if (!card || card.isGodCard) return fail("Kortet kan inte bytas till");
  if (owned(state, cardId).length) return fail("Du har redan kortet");
  const cost = config.tradeCost[card.rarity];
  const spare = excess(state).filter(c => c.seriesId === card.seriesId);
  if (spare.length < cost) return fail(`Det krävs ${cost} dubbletter ur serien`);
  for (const c of spare.slice(0, cost)) removeInstance(state, c);
  addInstance(state, make(card));
  return done({ type: "card", cardId });
}
