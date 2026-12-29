// Paketen på startsidan. Hemliga paket syns först när de är upplåsta.
import { config } from "../config.js";
import { packNames } from "../content/cards.js";
import { isUnlocked } from "../engine/unlock.js";
import { $, el } from "./dom.js";

export class Packs {
  constructor(open) {
    this.buttons = Object.entries(config.packs).map(([set, pack]) => {
      const button = el("button", { className: `pack pack-${set}` },
        el("b", { textContent: packNames[set] }), el("span", { textContent: `${pack.price} mynt` }));
      button.onclick = () => open(set);
      return { set, button, price: pack.price };
    });
    $("packs").replaceChildren(...this.buttons.map(b => b.button));
  }

  render(state, busy) {
    for (const { set, button, price } of this.buttons) {
      button.disabled = busy || state.coins < price;
      // Medan kort väntar på att vändas ändras inget, så att överraskningen inte avslöjas.
      if (!busy) button.hidden = !isUnlocked(state, set);
    }
  }
}
