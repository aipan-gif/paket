// Toploaders: köpa, sätta i ett kort och ta ur det igen.
import { config } from "../config.js";
import { cards } from "../content/cards.js";
import { count } from "./game.js";
import { done, fail } from "./money.js";

export function buyToploaders(state, bundle = false) {
  const { price, bundleSize, bundlePrice } = config.toploader;
  const cost = bundle ? bundlePrice : price;
  const amount = bundle ? bundleSize : 1;
  if (state.coins < cost) return fail("Du har inte råd");
  state.coins -= cost;
  state.toploaders += amount;
  return done({ type: "toploaders", amount });
}

export function insertCard(state, id) {
  const card = cards.find(c => c.id === id);
  if (!count(state, id)) return fail("Du har inte kortet");
  if (!config.toploader.rarities.includes(card.rarity)) return fail("Kortet får inte plats i en toploader");
  if (state.loaded[id]) return fail("Kortet sitter redan i en toploader");
  if (!state.toploaders) return fail("Du har ingen ledig toploader");
  state.toploaders -= 1;
  state.loaded[id] = true;
  return done({ type: "inserted", id });
}

export function removeCard(state, id) {
  if (!state.loaded[id]) return fail("Kortet sitter inte i någon toploader");
  delete state.loaded[id];
  state.toploaders += 1;
  return done({ type: "removed", id });
}
