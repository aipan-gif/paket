// Rutan i albumet där man köper toploaders.
import { config } from "../config.js";
import { formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";

export function renderToploaders(state, buy) {
  const { price, bundleSize, bundlePrice } = config.toploader;
  $("toploaders").replaceChildren(
    el("h3", { textContent: `Toploaders: ${state.toploaders} lediga` }),
    el("p", { textContent: "För episka och legendariska kort." }),
    el(
      "div",
      { className: "buttons" },
      button(`1 för ${formatOre(price)}`, () => buy(false), {
        id: "buy-one",
        disabled: state.balanceOre < price
      }),
      button(`${bundleSize} för ${formatOre(bundlePrice)}`, () => buy(true), {
        id: "buy-bundle",
        disabled: state.balanceOre < bundlePrice
      })
    )
  );
}
