import { misprints, rarities } from "../content/cards.js";
import { art } from "./art.js";
import { value } from "../engine/game.js";
import { el } from "./dom.js";

export function cardFace(card, badge = "", misprint = null) {
  return el("article", { className: `card ${card.rarity}${misprint ? ` mis-${misprint}` : ""}`, innerHTML:
    `${badge ? `<span class="badge">${badge}</span>` : ""}${art(card.id)}
     <h3>${card.name}</h3><p class="rarity">${rarities[card.rarity]}</p><p>${card.text}</p>
     <p class="value">${misprint ? `${misprints[misprint]}. Kan inte säljas.` : `Värde: ${value(card)} mynt`}</p>` });
}

// Kort som ligger med baksidan upp. Ovanliga och bättre får ett sken.
export function cardBack(card, badge, misprint, onTurn) {
  const button = el("button", { className: `back ${card.rarity}`, textContent: "Vänd" });
  button.onclick = () => { button.replaceWith(cardFace(card, badge, misprint)); onTurn(); };
  return button;
}
