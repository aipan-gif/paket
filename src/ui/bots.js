import { config } from "../config.js";
import { series } from "../content/library.js";
import { buyingPaused, unlocked } from "../engine/bots.js";
import { formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";

const kinds = { autoBuy: "Köper paket", autoOpen: "Öppnar paket", autoFeed: "Säljer dubbletter" };

const status = level => {
  if (!level) return "Nivå 0";
  const seconds = String(config.bots.intervalMs[level] / 1000).replace(".", ",");
  return `Nivå ${level} · ett steg var ${seconds} s`;
};

export function renderBots(state, actions) {
  const { bots } = state;
  const price = config.bots.upgradeOre[bots.level];
  const toggle = ([kind, name]) => {
    const on = bots[`${kind}Enabled`];
    const text = !unlocked(state, kind)
      ? `${name}: låst till nivå ${config.bots.unlocks[kind]}`
      : `${name}: ${on ? "på" : "pausad"}`;
    return button(text, () => actions.set(`${kind}Enabled`, !on), {
      id: kind,
      ariaPressed: String(on && unlocked(state, kind)),
      disabled: !unlocked(state, kind)
    });
  };
  const pick = el(
    "select",
    { id: "bot-series", onchange: e => actions.set("buySeries", e.target.value) },
    ...Object.entries(series).map(([id, s]) =>
      el("option", { value: id, textContent: s.name, selected: id === bots.buySeries })
    )
  );
  const keep = el("input", {
    type: "checkbox",
    checked: bots.keepFirst,
    onchange: e => actions.set("keepFirst", e.target.checked)
  });
  $("bots").replaceChildren(
    el("p", { textContent: status(bots.level) }),
    el("p", {
      id: "bot-paused",
      role: "status",
      hidden: !(bots.autoBuyEnabled && unlocked(state, "autoBuy") && buyingPaused(state)),
      textContent: `Köpen pausar: ${config.bots.maxSpares} dubbletter eller fler väntar på att säljas.`
    }),
    button(price === undefined ? "Högsta nivån" : `Uppgradera ${formatOre(price)}`, actions.upgrade, {
      id: "upgrade",
      disabled: price === undefined || state.balanceOre < price
    }),
    ...Object.entries(kinds).map(toggle),
    el("label", {}, "Roboten köper: ", pick),
    el("label", {}, keep, " Behåll alltid ett av varje kort")
  );
}
