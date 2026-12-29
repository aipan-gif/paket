import { config } from "../config.js";
import { cards, rarities, sets } from "../content/cards.js";
import { count, spares } from "../engine/game.js";
import { $, el } from "./dom.js";
import { cardFace } from "./cardview.js";

export function renderAlbum(state, onTrade) {
  const found = cards.filter(c => count(state, c.id)).length;
  $("album-title").textContent = `${sets.sagoriket}: ${found} av ${cards.length}`;
  $("album").replaceChildren(...cards.map(card => {
    const owned = count(state, card.id);
    if (owned) return cardFace(card, owned > 1 ? `×${owned}` : "");
    const cost = config.tradeCost[card.rarity];
    const button = el("button", { textContent: `Byt ${cost} dubbletter`, disabled: spares(state) < cost });
    button.onclick = () => onTrade(card.id);
    return el("div", { className: `card missing ${card.rarity}` },
      el("b", { textContent: "?" }), el("p", { textContent: rarities[card.rarity] }), button);
  }));
}
