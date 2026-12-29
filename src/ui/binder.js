// Bindaren på skärmen. Visar en kopia av samlingen som uppdateras med show().
import { config } from "../config.js";
import { cards, rarities, sets } from "../content/cards.js";
import { binderPage } from "../engine/binder.js";
import { spares } from "../engine/game.js";
import { $, el } from "./dom.js";
import { art } from "./art.js";
import { cardFace } from "./cardview.js";

export function createBinder(actions) {
  let shown = { owned: {}, loaded: {}, toploaders: 0 };
  let set = Object.keys(sets)[0];
  let page = 0;
  let locked = false; // inga byten medan kort väntar på att vändas

  const action = (text, disabled, run) => {
    const button = el("button", { textContent: text, disabled: locked || disabled });
    button.onclick = () => { $("detail").close(); run(); };
    return button;
  };

  function detail({ card, owned, loaded }) {
    const body = $("detail-body");
    if (!owned) {
      const cost = config.tradeCost[card.rarity];
      body.replaceChildren(el("p", { textContent: `${rarities[card.rarity]} kort som du saknar.` }),
        action(`Byt ${cost} dubbletter`, spares(shown) < cost, () => actions.trade(card.id)));
    } else {
      const face = cardFace(card, owned > 1 ? `×${owned}` : "");
      body.replaceChildren(loaded ? el("div", { className: "sleeve" }, face) : face);
      if (loaded) body.append(action("Ta ur toploadern", false, () => actions.remove(card.id)));
      else if (config.toploader.rarities.includes(card.rarity))
        body.append(action(`Sätt i toploader (${shown.toploaders} lediga)`, !shown.toploaders, () => actions.insert(card.id)));
    }
    $("detail").showModal();
  }

  function pocket(slot) {
    const { card, number, owned, loaded } = slot;
    const button = el("button", { className: `pocket ${card.rarity}${owned ? "" : " missing"}${loaded ? " sleeve" : ""}`, innerHTML: owned
      ? `${art(card.id)}<span>${card.name}</span><small>nr ${number}${owned > 1 ? ` · ×${owned}` : ""}</small>`
      : `<b>?</b><span>${rarities[card.rarity]}</span><small>nr ${number}</small>` });
    button.onclick = () => detail(slot);
    return button;
  }

  function draw() {
    const view = binderPage(shown, cards, set, page);
    page = view.page;
    $("tabs").replaceChildren(...Object.entries(sets).map(([id, name]) => {
      const tab = el("button", { textContent: name, ariaPressed: String(id === set) });
      tab.onclick = () => { set = id; page = 0; draw(); };
      return tab;
    }));
    $("binder-title").textContent = `${sets[set]}: ${view.found} av ${view.total}`;
    $("pockets").replaceChildren(...view.slots.map(pocket),
      ...Array.from({ length: view.empty }, () => el("div", { className: "empty" })));
    $("page-number").textContent = `Sida ${page + 1} av ${view.pages}`;
    $("prev").disabled = page === 0;
    $("next").disabled = page === view.pages - 1;
  }

  const turn = step => { page += step; draw(); };
  $("prev").onclick = () => turn(-1);
  $("next").onclick = () => turn(1);
  document.addEventListener("keydown", event => {
    if ($("binder-view").hidden || $("detail").open) return;
    if (event.key === "ArrowLeft") turn(-1);
    if (event.key === "ArrowRight") turn(1);
  });

  return {
    show(state) {
      const { owned, loaded, toploaders } = state;
      const next = JSON.stringify({ owned, loaded, toploaders });
      const changed = next !== JSON.stringify(shown);
      const wasLocked = locked;
      locked = false;
      // Rita bara om när något ändrats, så att fokus inte hoppar.
      if (changed || wasLocked || !$("pockets").childElementCount) {
        shown = JSON.parse(next);
        draw();
      }
    },
    lock() { locked = true; }
  };
}
