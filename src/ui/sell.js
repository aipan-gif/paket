// Säljkön: dubbletter matas in ett i taget.
import { excess } from "../engine/album.js";
import { applyBps, formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";
import { cardName } from "./cardview.js";
import { rarities, finishes } from "../content/catalog.js";

export function renderCombo(state, now) {
  const { count, multiplierBps, queuedOre, expiresAt } = state.combo;
  const left = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const decimals = String(Math.floor((multiplierBps % 10000) / 100)).padStart(2, "0");
  const times = `x${Math.floor(multiplierBps / 10000)},${decimals}`;
  $("combo").textContent = count
    ? `Kombo ${count} · ${times} · ${formatOre(applyBps(queuedOre, multiplierBps))} · ${left} s kvar`
    : "Mata in dubbletter i följd för att bygga kombo.";
  $("cash-out").disabled = !count;
}

export function renderSell(state, onFeed) {
  const list = excess(state);
  $("spares").replaceChildren(
    ...(list.length
      ? list.slice(0, 30).map(card =>
          el(
            "div",
            { className: "row" },
            el("p", {
              textContent: `${cardName(card)} · ${rarities[card.rarity]} · ${finishes[card.finish]}`
            }),
            button(`Mata in ${formatOre(card.sellPriceOre)}`, () => onFeed(card.instanceId), {
              className: "feed"
            })
          )
        )
      : [el("p", { textContent: "Inga dubbletter att sälja." })])
  );
}
