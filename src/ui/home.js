// Startsidan: pengar, gåva, kista och paket.
import { config } from "../config.js";
import { packNames } from "../content/cards.js";
import { chestCoins, giftReady } from "../engine/money.js";
import { spares } from "../engine/game.js";
import { $ } from "./dom.js";

export function renderHome(state, now, day) {
  const pack = config.packs.sagor;
  $("coins").textContent = state.coins;
  $("open").textContent = `Öppna ${packNames.sagor} (${pack.price})`;
  $("open").disabled = state.coins < pack.price;
  $("gift").textContent = giftReady(state, day) ? `Dagens gåva (+${config.dailyGift})` : "Gåvan hämtad";
  $("gift").disabled = !giftReady(state, day);
  const chest = chestCoins(state, now);
  $("chest").textContent = `Töm kistan (+${chest})`;
  $("chest").disabled = !chest;
  $("sell").textContent = `Sälj dubbletter (${spares(state)})`;
  $("sell").disabled = !spares(state);
}
