// Delar upp en samling i bindarsidor. Numret följer kortets plats i samlingen.
import { config } from "../config.js";
import { count } from "./game.js";

function paginate(list, page, size) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(pages - 1, Math.max(0, page));
  const slice = list.slice(current * size, (current + 1) * size);
  return { page: current, pages, start: current * size, slice, empty: size - slice.length };
}

export function binderPage(state, cards, set, page, size = config.binder.pocketsPerPage) {
  const all = cards.filter(card => card.set === set);
  const { slice, start, ...view } = paginate(all, page, size);
  return {
    ...view,
    total: all.length,
    found: all.filter(card => count(state, card.id)).length,
    slots: slice.map((card, i) => ({ card, number: start + i + 1, owned: count(state, card.id),
      loaded: Boolean(state.loaded?.[card.id]) }))
  };
}

// Tryckfelssidan visar bara de tryckfel spelaren har hittat.
export function misprintPage(state, cards, page, size = config.binder.pocketsPerPage) {
  const all = cards.flatMap(card => Object.entries(state.misprints || {})
    .filter(([key]) => key.split(":")[0] === card.id)
    .map(([key, owned]) => ({ card, misprint: key.split(":")[1], owned })));
  const { slice, start, ...view } = paginate(all, page, size);
  return { ...view, found: all.length, slots: slice };
}
