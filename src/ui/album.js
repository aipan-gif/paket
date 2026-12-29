// Albumet med flikar för grundkort, varianter, tryckfel och gudakort.
import { config } from "../config.js";
import { rarities } from "../content/catalog.js";
import { series } from "../content/library.js";
import { excess } from "../engine/album.js";
import { albumSlots, paginate } from "../engine/binder.js";
import { ritualKnown } from "../engine/ritual.js";
import { $, el, button } from "./dom.js";
import { cardFace } from "./cardview.js";
import { renderToploaders } from "./toploaders.js";

const tabs = { base: "Grundkort", variants: "Varianter", misprints: "Tryckfel", gods: "Gudakort" };

export class Album {
  constructor(actions) {
    this.actions = actions;
    this.tab = "base";
    this.series = Object.keys(series)[0];
    this.page = 0;
  }

  go(change) {
    Object.assign(this, change);
    this.render(this.state);
  }

  render(state) {
    this.state = state;
    renderToploaders(state, this.actions.buySleeves);
    if (!series[this.series]) this.series = Object.keys(series)[0]; // setet kan ha tagits bort
    $("tabs").replaceChildren(
      ...Object.entries(tabs)
        .filter(([id]) => id !== "gods" || ritualKnown(state))
        .map(([id, name]) =>
          button(name, () => this.go({ tab: id, page: 0 }), { ariaPressed: String(id === this.tab) })
        )
    );
    $("series-pick").hidden = this.tab !== "base";
    $("series-pick").replaceChildren(
      ...Object.entries(series).map(([id, s]) =>
        el("option", { value: id, textContent: s.name, selected: id === this.series })
      )
    );
    $("series-pick").onchange = event => this.go({ series: event.target.value, page: 0 });

    const slots = albumSlots(state, this.tab, this.series);
    const view = paginate(slots, this.page);
    this.page = view.page;
    const fixed = this.tab === "base" || this.tab === "gods";
    $("album-title").textContent = fixed
      ? `${tabs[this.tab]}: ${slots.filter(s => s.instance).length}/${slots.length}`
      : `${tabs[this.tab]}: ${slots.length}`;
    $("pockets").replaceChildren(...view.slots.map(slot => this.pocket(state, slot)));
    $("page-number").textContent = `Sida ${view.page + 1} av ${view.pages}`;
    $("prev").disabled = view.page === 0;
    $("next").disabled = view.page === view.pages - 1;
    $("prev").onclick = () => this.go({ page: this.page - 1 });
    $("next").onclick = () => this.go({ page: this.page + 1 });
  }

  pocket(state, { card, number, count, instance }) {
    if (instance) {
      const face = cardFace(state, instance);
      if (count > 1) face.append(el("p", { className: "sub", textContent: `${count} exemplar` }));
      if (config.toploader.rarities.includes(instance.rarity)) {
        const inside = state.sleeved[instance.instanceId];
        face.append(
          button(
            inside ? "Ta ur toploadern" : "Sätt i toploader",
            () => this.actions.sleeve(instance.instanceId),
            { disabled: !inside && !state.toploaders }
          )
        );
      }
      return face;
    }
    const face = el(
      "article",
      { className: "card missing" },
      el("h3", { textContent: `? nr ${number}` }),
      el("p", {}, el("span", { className: `badge ${card.rarity}`, textContent: rarities[card.rarity] }))
    );
    if (!card.isGodCard) {
      const cost = config.tradeCost[card.rarity];
      const spare = excess(state).filter(c => c.seriesId === card.seriesId).length;
      face.append(
        button(`Byt ${cost} dubbletter`, () => this.actions.trade(card.id), { disabled: spare < cost })
      );
    }
    return face;
  }
}
