// Ritualen. Visas först när spelaren har fått sitt första mynt.
import { config } from "../config.js";
import { series } from "../content/library.js";
import { formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";

export function renderRitual(state, onRitual) {
  const rows = Object.entries(series)
    .filter(([id]) => state.series[id].coinMinted)
    .map(([id, s]) =>
      el(
        "div",
        { className: "row" },
        el("p", { textContent: `${s.coin}: ${state.series[id].coinsAvailable}` }),
        button("Utför ritualen", () => onRitual(id, $("sacrifice").value), {
          className: "ritual",
          disabled: !state.series[id].coinsAvailable
        })
      )
    );
  $("coins").replaceChildren(...rows);
  const chosen = $("sacrifice").value || "none";
  $("sacrifice").replaceChildren(
    el("option", { value: "none", textContent: "Inget offer" }),
    el("option", { value: "ore", textContent: `Offra ${formatOre(config.sacrifice.ore)}` }),
    el("option", { value: "cards", textContent: `Offra ${config.sacrifice.cards} dubbletter` })
  );
  $("sacrifice").value = chosen;
}
