// Ingången till reglerna. Rör aldrig skärm eller lagring.
import { config } from "../config.js";
import { cards } from "../content/cards.js";
import { drawPack } from "./pack.js";
import { done, fail } from "./money.js";

export const newGame = now => ({ coins: config.startCoins, owned: {}, chestAt: now, giftDay: "", opened: 0, toploaders: 0, loaded: {} });

const card = id => cards.find(c => c.id === id);
export const count = (state, id) => state.owned[id] || 0;
export const spares = (state, rarity) => cards
  .filter(c => !rarity || c.rarity === rarity)
  .reduce((sum, c) => sum + Math.max(0, count(state, c.id) - 1), 0);

export function openPack(state, packId, rng) {
  const pack = config.packs[packId];
  if (state.coins < pack.price) return fail("Du har inte råd med paketet");
  state.coins -= pack.price;
  state.opened += 1;
  return done(...drawPack(packId, rng).map(id => {
    const isNew = count(state, id) === 0;
    state.owned[id] = count(state, id) + 1;
    return { type: "card", id, isNew };
  }));
}

export function sellSpares(state) {
  let coins = 0;
  for (const c of cards) {
    const extra = count(state, c.id) - 1;
    if (extra < 1) continue;
    coins += extra * config.sellValue[c.rarity];
    state.owned[c.id] = 1;
  }
  if (!coins) return fail("Du har inga dubbletter");
  state.coins += coins;
  return done({ type: "coins", coins });
}

// Byt valfria dubbletter mot ett saknat kort. De minst värda går åt först.
export function tradeFor(state, id) {
  const wanted = card(id);
  if (count(state, id)) return fail("Du har redan kortet");
  let left = config.tradeCost[wanted.rarity];
  if (spares(state) < left) return fail(`Det krävs ${left} dubbletter`);
  const cheapestFirst = [...cards].sort((a, b) => config.sellValue[a.rarity] - config.sellValue[b.rarity]);
  for (const c of cheapestFirst) {
    const used = Math.min(left, Math.max(0, count(state, c.id) - 1));
    if (used) state.owned[c.id] -= used;
    left -= used;
  }
  state.owned[id] = 1;
  return done({ type: "card", id, isNew: true });
}
