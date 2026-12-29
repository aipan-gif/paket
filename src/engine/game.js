// Ingången till reglerna. Rör aldrig skärm eller lagring.
import { config } from "../config.js";
import { cards } from "../content/cards.js";
import { drawPack } from "./pack.js";
import { isUnlocked } from "./unlock.js";
import { done, fail } from "./money.js";

export const newGame = now => ({ coins: config.startCoins, owned: {}, chestAt: now, giftDay: "", opened: 0, toploaders: 0, loaded: {}, misprints: {} });

const card = id => cards.find(c => c.id === id);
export const count = (state, id) => state.owned[id] || 0;
export const value = c => config.sellValue[c.rarity] * config.packs[c.set].factor;
// Dubbletter från samlingar vars paket kostar minst minPrice.
export const spares = (state, minPrice = 0) => cards
  .filter(c => config.packs[c.set].price >= minPrice)
  .reduce((sum, c) => sum + Math.max(0, count(state, c.id) - 1), 0);
export const sparesValue = state => cards
  .reduce((sum, c) => sum + Math.max(0, count(state, c.id) - 1) * value(c), 0);

// Tryckfel sparas för sig. De kan varken säljas eller bytas bort.
export function openPack(state, set, rng) {
  const pack = config.packs[set];
  if (!isUnlocked(state, set)) return fail("Paketet finns inte ännu");
  if (state.coins < pack.price) return fail("Du har inte råd med paketet");
  state.coins -= pack.price;
  state.opened += 1;
  return done(...drawPack(set, rng).map(({ id, misprint }) => {
    const key = misprint ? `${id}:${misprint}` : id;
    const stock = misprint ? state.misprints : state.owned;
    const isNew = !stock[key];
    stock[key] = (stock[key] || 0) + 1;
    return { type: "card", id, misprint, isNew };
  }));
}

export function sellSpares(state) {
  const coins = sparesValue(state);
  if (!coins) return fail("Du har inga dubbletter");
  for (const c of cards) if (count(state, c.id) > 1) state.owned[c.id] = 1;
  state.coins += coins;
  return done({ type: "coins", coins });
}

// Byt dubbletter mot ett saknat kort. Bara lika dyra eller dyrare samlingar räknas,
// så att billiga paket inte ger de finaste korten. De minst värda går åt först.
export function tradeFor(state, id) {
  const wanted = card(id);
  if (!isUnlocked(state, wanted.set)) return fail("Kortet finns inte ännu");
  if (count(state, id)) return fail("Du har redan kortet");
  const minPrice = config.packs[wanted.set].price;
  let left = config.tradeCost[wanted.rarity];
  if (spares(state, minPrice) < left) return fail(`Det krävs ${left} dubbletter`);
  const usable = cards.filter(c => config.packs[c.set].price >= minPrice).sort((a, b) => value(a) - value(b));
  for (const c of usable) {
    const used = Math.min(left, Math.max(0, count(state, c.id) - 1));
    if (used) state.owned[c.id] -= used;
    left -= used;
  }
  state.owned[id] = 1;
  return done({ type: "card", id, isNew: true });
}
