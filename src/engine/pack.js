import { config } from "../config.js";
import { misprints } from "../content/catalog.js";
import { baseCards, series } from "../content/library.js";
import { addInstance } from "./album.js";
import { spend, applyBps } from "./money.js";
import { between, below, pick, weighted, cryptoRng } from "./random.js";
import { done, fail } from "./result.js";

export function createInstance(
  state,
  card,
  { rng = cryptoRng, now = 0, odds = config.odds.normal, finish, misprint } = {}
) {
  if (finish === undefined) {
    const roll = below(10000, rng);
    finish =
      roll < odds.polychrome
        ? "polychrome"
        : roll < odds.polychrome + odds.hologram
          ? "hologram"
          : "standard";
  }
  if (misprint === undefined) {
    // "Saknad folie" kan bara drabba kort som skulle haft folie.
    const kinds = Object.keys(misprints).filter(m => m !== "nofoil" || finish !== "standard");
    misprint = below(10000, rng) < odds.misprint ? pick(kinds, rng) : null;
  }
  const basePriceOre = between(...config.priceRangeOre[card.rarity], rng);
  return {
    instanceId: `k${state.nextId++}`,
    cardId: card.id,
    seriesId: card.seriesId,
    rarity: card.rarity,
    finish,
    basePriceOre,
    sellPriceOre: applyBps(basePriceOre, config.finishBps[finish]),
    misprint,
    isGodCard: Boolean(card.isGodCard),
    pulledAt: now
  };
}

export function drawCard(seriesId, rng = cryptoRng) {
  const pool = baseCards.filter(c => c.seriesId === seriesId);
  const rarity = weighted(
    Object.entries(config.rarityWeights).filter(([r]) => pool.some(c => c.rarity === r)),
    rng
  );
  return pick(
    pool.filter(c => c.rarity === rarity),
    rng
  );
}

export const packPrice = seriesId => config.packPriceOre[seriesId] ?? series[seriesId]?.priceOre;

export function buyPack(state, seriesId) {
  if (!series[seriesId]) return fail("Okänd serie");
  if (!spend(state, packPrice(seriesId))) return fail("Du har inte råd med paketet");
  state.packs[seriesId] += 1;
  return done({ type: "bought", seriesId });
}

// Korten läggs i albumet direkt, så inget går förlorat om sidan stängs under avtäckningen.
export function openPack(state, seriesId, options = {}) {
  if (!series[seriesId] || !(state.packs[seriesId] > 0)) return fail("Du har inget sådant paket");
  state.packs[seriesId] -= 1;
  const events = Array.from({ length: config.cardsPerPack }, () => {
    const card = drawCard(seriesId, options.rng);
    const instance = createInstance(state, card, options);
    addInstance(state, instance);
    return { type: "card", instance };
  });
  return done(...events);
}
