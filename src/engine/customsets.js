// Spelarnas egna set: kontroll, pris, spara, ta bort och dela.
import { config } from "../config.js";
import { rarities } from "../content/catalog.js";
import { all, removeInstance } from "./album.js";
import { earn } from "./money.js";
import { done, fail } from "./result.js";

const expected = cards => {
  const present = Object.entries(config.rarityWeights).filter(([r]) => cards.some(c => c.rarity === r));
  const total = present.reduce((sum, [, w]) => sum + w, 0);
  return (
    present.reduce(
      (sum, [r, w]) => sum + Math.floor((config.priceRangeOre[r][0] + config.priceRangeOre[r][1]) / 2) * w,
      0
    ) / total
  );
};

// Lika god affär som ett vanligt paket, avrundat till hela kronor.
export function setPrice(cards) {
  const reference = expected(Object.keys(config.rarityWeights).map(rarity => ({ rarity })));
  const standard = Object.values(config.packPriceOre)[0];
  return Math.round((standard * expected(cards)) / reference / 100) * 100;
}

const text = value => (typeof value === "string" ? value.trim() : "");
const validImage = image =>
  !image ||
  (typeof image === "string" &&
    image.length <= config.workshop.maxImageChars &&
    /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(image));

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

// store(sets) sparar seten och svarar om det gick. Går det inte ändras ingenting.
const full = "Webbläsarens lagring är full. Ta bort bilder eller ett set.";
const refund = (state, set) => earn(state, set.priceOre * (state.packs[set.id] || 0));

export function saveSet(state, sets, draft, { store, newId = () => `egen-${Date.now().toString(36)}` }) {
  const reason = problem(draft);
  if (reason) return fail(reason);
  const old = sets.find(s => s.id === draft.id);
  const id = old ? old.id : newId();
  // Kort-id återanvänds aldrig, så att albumet inte blandar ihop kort.
  let next = old?.nextCard || 1;
  const known = new Set(old?.cards.map(c => c.id));
  const cards = draft.cards.map(c => ({
    id: known.has(c.id) ? c.id : `${id}-${next++}`,
    name: text(c.name),
    rarity: c.rarity,
    image: c.image || null
  }));
  const set = { id, name: text(draft.name), cards, nextCard: next, priceOre: setPrice(cards) };
  const updated = old ? sets.map(s => (s.id === id ? set : s)) : [...sets, set];
  if (!store(updated)) return fail(full);
  // Oöppnade paket betalas tillbaka, så att ett ändrat set inte kan utnyttjas.
  if (old) refund(state, old);
  state.packs[id] = 0;
  return done({ type: "sets", sets: updated });
}

export function deleteSet(state, sets, id, { store }) {
  const old = sets.find(s => s.id === id);
  if (!old) return fail("Setet finns inte");
  const updated = sets.filter(s => s.id !== id);
  if (!store(updated)) return fail(full);
  refund(state, old);
  const ids = new Set(old.cards.map(c => c.id));
  for (const card of Object.values(state.album)
    .flat()
    .filter(c => ids.has(c.cardId))) {
    if (state.sleeved[card.instanceId]) state.toploaders += 1;
    removeInstance(state, card);
  }
  for (const cardId of ids) delete state.album[cardId];
  delete state.packs[id];
  delete state.series[id];
  return done({ type: "sets", sets: updated });
}

export const exportSet = set =>
  JSON.stringify({
    name: set.name,
    cards: set.cards.map(({ name, rarity, image }) => ({ name, rarity, image }))
  });

// Ger händelsen "draft" med ett utkast utan id:n, eller en felorsak.
export function importSet(code) {
  let raw;
  try {
    raw = JSON.parse(code);
  } catch {
    return fail("Setkoden går inte att läsa");
  }
  const reason = problem(raw);
  if (reason) return fail(reason);
  const cards = raw.cards.map(({ name, rarity, image }) => ({ name, rarity, image }));
  return done({ type: "draft", draft: { name: raw.name, cards } });
}
