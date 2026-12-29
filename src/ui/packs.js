// Paketen på startsidan. Alla syns från början.
import { config } from "../config.js";
import { packNames } from "../content/cards.js";
import { $, el } from "./dom.js";

export class Packs {
  constructor(open) {
    this.buttons = Object.entries(config.packs).map(([set, pack]) => {
      const button = el("button", { className: `pack pack-${set}` },
        el("b", { textContent: packNames[set] }), el("span", { textContent: `${pack.price} mynt` }));
      button.onclick = () => open(set);
      return { button, price: pack.price };
    });
    $("packs").replaceChildren(...this.buttons.map(b => b.button));
  }

  render(coins, busy) {
    for (const { button, price } of this.buttons) button.disabled = busy || coins < price;
  }
}
