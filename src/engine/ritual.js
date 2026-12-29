// Ritualen: ett mynt ger ett gudapaket. Ett offer höjer chansen.
import { config } from "../config.js";
import { godCards } from "../content/catalog.js";
import { series } from "../content/library.js";
import { addInstance, excess, removeInstance } from "./album.js";
import { createInstance, drawCard } from "./pack.js";
import { spend } from "./money.js";
import { cryptoRng, pick, below } from "./random.js";
import { done, fail } from "./result.js";

export const ritualKnown = state => Object.values(state.series).some(s => s.coinMinted);

export function performRitual(state, seriesId, { sacrifice = "none", rng = cryptoRng, now = 0 } = {}) {
  if (!(state.series[seriesId]?.coinsAvailable > 0)) return fail("Du har inget sådant mynt");
  if (sacrifice === "cards") {
    const spare = excess(state);
    if (spare.length < config.sacrifice.cards) return fail("Du har för få dubbletter att offra");
    for (const card of spare.slice(0, config.sacrifice.cards)) removeInstance(state, card);
  } else if (sacrifice === "ore" && !spend(state, config.sacrifice.ore))
    return fail("Du har inte råd med offret");
  state.series[seriesId].coinsAvailable -= 1;

  const bonus = sacrifice === "none" ? {} : config.odds.sacrificeBonus;
  const odds = Object.fromEntries(
    Object.entries(config.odds.ritual).map(([k, v]) => [k, v + (bonus[k] || 0)])
  );
  const ids = Object.keys(series).filter(id => !series[id].custom);
  const cards = [
    pick(godCards, rng),
    drawCard(ids[below(ids.length, rng)], rng),
    drawCard(ids[below(ids.length, rng)], rng)
  ];
  return done(
    ...cards.map(card => {
      const instance = createInstance(state, card, { rng, now, odds });
      addInstance(state, instance);
      return { type: "card", instance };
    })
  );
}
