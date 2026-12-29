// Provräknar hur lång tid albumet tar. Kör: npm run balans
import { config } from "../src/config.js";
import { cards } from "../src/content/cards.js";
import { newGame, openPack, sellSpares, tradeFor, count } from "../src/engine/game.js";

const runs = 5000;
const wanted = cards.filter(c => c.set === config.packs.sagor.set);
function packsToFill(trade) {
  const state = { ...newGame(0), coins: Infinity };
  while (wanted.some(c => !count(state, c.id))) {
    openPack(state, "sagor");
    if (trade) for (const c of wanted) if (!count(state, c.id)) tradeFor(state, c.id);
  }
  return state.opened;
}
for (const trade of [false, true]) {
  const all = Array.from({ length: runs }, () => packsToFill(trade)).sort((a, b) => a - b);
  console.log(`${trade ? "Med byten" : "Utan byten"}: median ${all[runs / 2]} paket, 90 % klara efter ${all[runs * 0.9]}`);
}
const daily = config.dailyGift + 3 * config.chest.max;
console.log(`Daglig inkomst vid tre kisttömningar: ${daily} mynt = ${daily / config.packs.sagor.price} paket`);
