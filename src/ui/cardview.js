// Ett kort: bild om den finns, namn, märken och pris.
import { config } from "../config.js";
import { finishes, misprints, rarities } from "../content/catalog.js";
import { cardById, series, allCards } from "../content/library.js";
import { applyBps, formatOre } from "../engine/money.js";
import { el } from "./dom.js";

const finishIcon = { standard: "", hologram: "✦ ", polychrome: "◆ " };

export function cardName(instance) {
  const card = cardById(instance.cardId);
  // Förväxlat namn visar ett annat korts namn.
  return instance.misprint === "swapped"
    ? allCards[(allCards.indexOf(card) + 13) % allCards.length].name
    : card.name;
}

// Bilden hämtas om den finns. Saknas den visas kortet utan, och vi frågar inte igen.
const missing = new Set();
function cardImage(cardId) {
  const card = cardById(cardId);
  // Egna set har bilden i kortet, de andra i assets/cards/.
  const custom = series[card.seriesId]?.custom;
  if (custom && !card.image) return null;
  if (missing.has(cardId)) return null;
  const image = el("img", {
    className: "art",
    alt: "",
    loading: "lazy",
    src: card.image || `assets/cards/${cardId}.webp`
  });
  image.onerror = () => {
    missing.add(cardId);
    image.remove();
  };
  return image;
}

export function cardFace(state, instance) {
  const { rarity, finish, misprint, sellPriceOre, isGodCard, seriesId, instanceId } = instance;
  const badge = (text, kind = "") => el("span", { className: `badge ${kind}`, textContent: text });
  return el(
    "article",
    { className: "card" },
    cardImage(instance.cardId),
    el("h3", { textContent: cardName(instance) }),
    el("p", { className: "sub", textContent: isGodCard ? "Gudakort" : series[seriesId]?.name }),
    el(
      "p",
      {},
      badge(rarities[rarity], rarity),
      finish !== "standard" && badge(finishIcon[finish] + finishes[finish]),
      misprint && badge(`⚠ ${misprints[misprint]}`, "warn"),
      state.sleeved[instanceId] && badge("▣ Toploader")
    ),
    el("p", {
      className: "price",
      textContent: misprint
        ? `Kan inte säljas. Samlarvärde ca ${formatOre(applyBps(sellPriceOre, config.misprintCollectorBps))}`
        : formatOre(sellPriceOre)
    })
  );
}
