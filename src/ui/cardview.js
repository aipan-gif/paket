import { rarities } from "../content/cards.js";
import { art } from "./art.js";
import { el } from "./dom.js";

export function cardFace(card, badge = "") {
  return el("article", { className: `card ${card.rarity}`, innerHTML:
    `${badge ? `<span class="badge">${badge}</span>` : ""}${art(card.id)}
     <h3>${card.name}</h3><p class="rarity">${rarities[card.rarity]}</p><p>${card.text}</p>` });
}

// Kort som ligger med baksidan upp. Ovanliga och bättre får ett sken.
export function cardBack(card, badge, onTurn) {
  const button = el("button", { className: `back ${card.rarity}`, textContent: "Vänd" });
  button.onclick = () => { button.replaceWith(cardFace(card, badge)); onTurn(); };
  return button;
}
