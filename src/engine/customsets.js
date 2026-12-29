// Spelarnas egna set: kontroll, pris, spara, ta bort och dela.
import { config } from "../config.js";
import { rarities } from "../content/catalog.js";
import { all, removeInstance } from "./album.js";
import { earn } from "./money.js";
import { syncSets } from "./state.js";
import { fail } from "./result.js";

const expected = cards => {
  const present = Object.entries(config.rarityWeights).filter(([r]) => cards.some(c => c.rarity === r));
  const total = present.reduce((sum, [, w]) => sum + w, 0);
  return present.reduce((sum, [r, w]) => sum + Math.floor((config.priceRangeOre[r][0] + config.priceRangeOre[r][1]) / 2) * w, 0) / total;
};

// Lika god affär som ett vanligt paket, avrundat till hela kronor.
export function setPrice(cards) {
  const reference = expected(Object.keys(config.rarityWeights).map(rarity => ({ rarity })));
  const standard = Object.values(config.packPriceOre)[0];
  return Math.round(standard * expected(cards) / reference / 100) * 100;
}

const text = value => typeof value === "string" ? value.trim() : "";
const validImage = image => !image || (typeof image === "string" &&
  image.length <= config.workshop.maxImageChars && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(image));

export function problem(draft) {
  const { minCards, maxCards, nameLength } = config.workshop;
  const okName = name => text(name).length > 0 && text(name).length <= nameLength;
  if (!okName(draft?.name)) return `Ge setet ett namn (högst ${nameLength} tecken)`;
  if (!Array.isArray(draft.cards) || draft.cards.length < minCards || draft.cards.length > maxCards)
    return `Ett set har ${minCards}–${maxCards} kort`;
  for (const [i, card] of draft.cards.entries()) {
    if (!okName(card?.name)) return `Kort ${i + 1} saknar namn eller har för långt namn`;
    if (!Object.hasOwn(rarities, card.rarity)) return `Kort ${i + 1} har okänd sällsynthet`;
    if (!validImage(card.image)) return `Kort ${i + 1} har en bild som inte går att använda`;
  }
  return "";
}

// Lyckat svar har de nya seten och apply(state), som körs när seten väl är sparade.
// Oöppnade paket betalas tillbaka, så att ett ändrat set inte kan utnyttjas.
const changed = (sets, id, oldPrice, after = () => {}) => ({
  ok: true, reason: "", events: [{ type: "sets", id }], sets,
  apply(state) {
    if (oldPrice) earn(state, oldPrice * (state.packs[id] || 0));
    state.packs[id] = 0;
    after(state);
    syncSets(state);
  }
});

export function saveSet(sets, draft, newId = () => `egen-${Date.now().toString(36)}`) {
  const reason = problem(draft);
  if (reason) return fail(reason);
  const old = sets.find(s => s.id === draft.id);
  const id = old ? old.id : newId();
  // Kort-id återanvänds aldrig, så att albumet inte blandar ihop kort.
  let next = old?.nextCard || 1;
  const known = new Set(old?.cards.map(c => c.id));
  const cards = draft.cards.map(c => ({
    id: known.has(c.id) ? c.id : `${id}-${next++}`, name: text(c.name), rarity: c.rarity, image: c.image || null
  }));
  const set = { id, name: text(draft.name), cards, nextCard: next, priceOre: setPrice(cards) };
  return changed(old ? sets.map(s => s.id === id ? set : s) : [...sets, set], id, old?.priceOre);
}

export function deleteSet(sets, id) {
  const old = sets.find(s => s.id === id);
  if (!old) return fail("Setet finns inte");
  const ids = new Set(old.cards.map(c => c.id));
  const result = changed(sets.filter(s => s.id !== id), id, old.priceOre);
  return {
    ...result,
    apply(state) {
      if (state.packs[id]) earn(state, old.priceOre * state.packs[id]);
      for (const card of Object.values(state.album).flat().filter(c => ids.has(c.cardId))) {
        if (state.sleeved[card.instanceId]) state.toploaders += 1;
        removeInstance(state, card);
      }
      for (const cardId of ids) delete state.album[cardId];
      delete state.packs[id];
      delete state.series[id];
    }
  };
}

export const exportSet = set => JSON.stringify({ name: set.name, cards: set.cards.map(({ name, rarity, image }) => ({ name, rarity, image })) });

// Ger ett utkast utan id:n, eller en felorsak.
export function importSet(code) {
  let raw;
  try { raw = JSON.parse(code); } catch { return fail("Setkoden går inte att läsa"); }
  const reason = problem(raw);
  if (reason) return fail(reason);
  return { ok: true, reason: "", events: [], draft: { name: raw.name, cards: raw.cards.map(({ name, rarity, image }) => ({ name, rarity, image })) } };
}
