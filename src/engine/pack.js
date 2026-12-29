import { config } from "../config.js";
import { cards } from "../content/cards.js";
import { pickWeighted } from "./random.js";

// Först lottas sällsynthet, sedan ett kort med den sällsyntheten.
export function drawPack(packId, rng = Math.random) {
  const pack = config.packs[packId];
  const pool = cards.filter(card => card.set === pack.set);
  const present = [...new Set(pool.map(card => card.rarity))];
  return Array.from({ length: pack.cards }, () => {
    const rarity = pickWeighted(present, r => config.weights[r], rng);
    return pickWeighted(pool.filter(card => card.rarity === rarity), () => 1, rng).id;
  });
}
