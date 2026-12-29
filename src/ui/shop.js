import { config } from "../config.js";
import { packNames } from "../content/cards.js";
import { chestCoins, giftReady } from "../engine/money.js";
import { spares } from "../engine/game.js";
import { $ } from "./dom.js";

export function renderShop(state, now, day) {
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
  const { price, bundleSize, bundlePrice } = config.toploader;
  $("buy-one").textContent = `1 toploader (${price})`;
  $("buy-one").disabled = state.coins < price;
  $("buy-bundle").textContent = `${bundleSize} toploaders (${bundlePrice})`;
  $("buy-bundle").disabled = state.coins < bundlePrice;
  $("stock").textContent = `Lediga: ${state.toploaders}`;
}
