// Provräknar ekonomin. Kör: npm run balans
import { config } from "../src/config.js";
import { series } from "../src/content/library.js";
import { newGame } from "../src/engine/state.js";
import { excess } from "../src/engine/album.js";
import { feed, cashOut } from "../src/engine/combo.js";
import { buyPack, openPack } from "../src/engine/pack.js";

// Spelaren köper den minst fyllda serien och säljer dubbletter en i taget utan att tappa kombon.
const daily = config.gift + 3 * config.chest.max;
function play() {
  const state = newGame(0);
  for (let day = 1; day <= 365; day++) {
    state.balanceOre += daily;
    for (let packs = 0; packs < 200; packs++) {
      const id = Object.keys(series)
        .filter(s => state.series[s].baseOwnedIds.length < 12)
        .sort((a, b) => state.series[a].baseOwnedIds.length - state.series[b].baseOwnedIds.length)[0];
      if (!id) return day;
      if (!buyPack(state, id).ok) break;
      openPack(state, id);
      for (const card of excess(state)) feed(state, card.instanceId, 0);
      cashOut(state);
    }
  }
  return 366;
}
const runs = Array.from({ length: 200 }, play).sort((a, b) => a - b);
console.log(
  `Alla 72 grundkort (högst 200 paket om dagen): median ${runs[100]} dagar, 90 % klara efter ${runs[180]}`
);
