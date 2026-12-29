// Delar upp en samling i bindarsidor. Numret följer kortets plats i samlingen.
import { config } from "../config.js";
import { count } from "./game.js";

export function binderPage(state, cards, set, page, size = config.binder.pocketsPerPage) {
  const all = cards.filter(card => card.set === set);
  const pages = Math.max(1, Math.ceil(all.length / size));
  const current = Math.min(pages - 1, Math.max(0, page));
  return {
    page: current,
    pages,
    total: all.length,
    found: all.filter(card => count(state, card.id)).length,
    slots: all.slice(current * size, (current + 1) * size)
      .map((card, i) => ({ card, number: current * size + i + 1, owned: count(state, card.id), loaded: Boolean(state.loaded?.[card.id]) })),
    empty: size - Math.max(0, Math.min(size, all.length - current * size))
  };
}
