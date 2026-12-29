// Ett kort som text och märken. Inga bilder.
import { config } from "../config.js";
import { cardById, finishes, misprints, rarities, series, allCards } from "../content/catalog.js";
import { applyBps, formatOre } from "../engine/money.js";
import { el } from "./dom.js";

const finishIcon = { standard: "", hologram: "✦ ", polychrome: "◆ " };

export function cardName(instance) {
  const card = cardById(instance.cardId);
  // Förväxlat namn visar ett annat korts namn.
  return instance.misprint === "swapped" ? allCards[(allCards.indexOf(card) + 13) % allCards.length].name : card.name;
}

export function cardFace(state, instance) {
  const { rarity, finish, misprint, sellPriceOre, isGodCard, seriesId, instanceId } = instance;
  const badge = (text, kind = "") => el("span", { className: `badge ${kind}`, textContent: text });
  return el("article", { className: "card" },
    el("h3", { textContent: cardName(instance) }),
    el("p", { className: "sub", textContent: isGodCard ? "Gudakort" : series[seriesId].name }),
    el("p", {},
      badge(rarities[rarity], rarity),
      finish !== "standard" && badge(finishIcon[finish] + finishes[finish]),
      misprint && badge(`⚠ ${misprints[misprint]}`, "warn"),
      state.sleeved[instanceId] && badge("▣ Toploader")),
    el("p", { className: "price", textContent: misprint
      ? `Kan inte säljas. Samlarvärde ca ${formatOre(applyBps(sellPriceOre, config.misprintCollectorBps))}`
      : formatOre(sellPriceOre) }));
}
