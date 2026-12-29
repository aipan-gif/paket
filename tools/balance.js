// Provräknar ekonomin. Kör: npm run balans
import { config } from "../src/config.js";
import { cards, packNames } from "../src/content/cards.js";
import { newGame, openPack, sellSpares, tradeFor, count, value } from "../src/engine/game.js";

for (const [set, pack] of Object.entries(config.packs)) {
  const pool = cards.filter(c => c.set === set);
  const present = [...new Set(pool.map(c => c.rarity))];
  const total = present.reduce((sum, r) => sum + config.weights[r], 0);
  const back = pack.cards * present.reduce((sum, r) => sum + config.weights[r] / total * value(pool.find(c => c.rarity === r)), 0);
  console.log(`${packNames[set]}: kostar ${pack.price}, ger i snitt ${Math.round(back)} vid försäljning (${Math.round(back / pack.price * 100)} %)`);
}

// Spelaren säljer och byter direkt, och köper billigaste samlingen som inte är full.
const daily = config.dailyGift + 3 * config.chest.max;
const bySet = Object.keys(config.packs).sort((a, b) => config.packs[a].price - config.packs[b].price);
function days() {
  const state = { ...newGame(0), coins: config.startCoins + daily };
  for (let day = 1; ; day++) {
    for (;;) {
      const set = bySet.find(s => cards.some(c => c.set === s && !count(state, c.id)));
      if (!set) return day;
      if (!openPack(state, set).ok) break;
      sellSpares(state);
      for (const c of cards) if (!count(state, c.id)) tradeFor(state, c.id);
    }
    state.coins += daily;
  }
}
const all = Array.from({ length: 2000 }, days).sort((a, b) => a - b);
console.log(`Alla ${cards.length} kort (${daily} mynt om dagen): median ${all[1000]} dagar, 90 % klara efter ${all[1800]}`);
