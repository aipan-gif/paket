// Startsidan: pengar, gåva, kista och försäljning.
import { config } from "../config.js";
import { chestCoins, giftReady } from "../engine/money.js";
import { sparesValue } from "../engine/game.js";
import { $ } from "./dom.js";

export function renderHome(state, now, day) {
  $("coins").textContent = state.coins;
  $("gift").textContent = giftReady(state, day) ? `Dagens gåva (+${config.dailyGift})` : "Gåvan hämtad";
  $("gift").disabled = !giftReady(state, day);
  const chest = chestCoins(state, now);
  $("chest").textContent = `Töm kistan (+${chest})`;
  $("chest").disabled = !chest;
  $("sell").textContent = `Sälj dubbletter (+${sparesValue(state)})`;
  $("sell").disabled = !sparesValue(state);
}
