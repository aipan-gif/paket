import { config } from "../config.js";
import { cards, misprints } from "../content/cards.js";
import { pickWeighted } from "./random.js";

// Först lottas sällsynthet, sedan ett kort med den sällsyntheten.
export function drawPack(set, rng = Math.random) {
  const pack = config.packs[set];
  const pool = cards.filter(card => card.set === set);
  const present = [...new Set(pool.map(card => card.rarity))];
  return Array.from({ length: pack.cards }, () => {
    const rarity = pickWeighted(present, r => config.weights[r], rng);
    const id = pickWeighted(pool.filter(card => card.rarity === rarity), () => 1, rng).id;
    const misprint = rng() < config.misprintChance
      ? pickWeighted(Object.keys(misprints), () => 1, rng) : null;
    return { id, misprint };
  });
}
