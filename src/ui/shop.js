// Butiken: paketkolumnen (billigast överst).
import { series } from "../content/library.js";
import { packPrice } from "../engine/pack.js";
import { baseCards } from "../content/library.js";
import { formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";

// Lika dyra paket behåller sin ordning.
const byPrice = list => list.sort(([a], [b]) => packPrice(a) - packPrice(b));

export class Shop {
  constructor(actions) {
    this.actions = actions;
  }

  render(state) {
    const { balanceOre } = state;
    $("series").replaceChildren(
      ...byPrice(Object.entries(series)).map(([id, { name, custom }]) => {
        const price = packPrice(id);
        const size = baseCards.filter(c => c.seriesId === id).length;
        const owned = state.series[id].baseOwnedIds.length;
        return el(
          "article",
          { className: "row", id: `series-${id}` },
          el("h3", { textContent: name }),
          el("p", {
            className: "sub",
            textContent: `${custom ? "Eget set · " : ""}${owned}/${size} i albumet · ${state.packs[id]} paket väntar`
          }),
          el(
            "div",
            { className: "buttons" },
            button(`Köp ${formatOre(price)}`, () => this.actions.buy(id), {
              className: "buy",
              disabled: balanceOre < price
            }),
            button("Öppna", () => this.actions.open(id), { className: "open", disabled: !state.packs[id] })
          )
        );
      })
    );
  }
}
