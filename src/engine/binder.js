// Vad som står på en sida i albumet.
import { config } from "../config.js";
import { godCards } from "../content/catalog.js";
import { baseCards } from "../content/library.js";
import { all, instances, owned } from "./album.js";

export function paginate(list, page, size = config.pocketsPerPage) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(pages - 1, Math.max(0, page));
  return { page: current, pages, slots: list.slice(current * size, (current + 1) * size) };
}

// Grundkort och gudakort visar även saknade fickor. Varianter och tryckfel visar bara fynd.
export function albumSlots(state, tab, seriesId) {
  if (tab === "base" || tab === "gods") {
    const cards = tab === "gods" ? godCards : baseCards.filter(c => c.seriesId === seriesId);
    return cards.map((card, i) => {
      const copies = owned(state, card.id).sort((a, b) => b.sellPriceOre - a.sellPriceOre);
      return { card, number: i + 1, count: copies.length, instance: copies[0] || null };
    });
  }
  const list =
    tab === "misprints"
      ? all(state).filter(c => c.misprint)
      : all(state).filter(c => !c.misprint && c.finish !== "standard");
  return list.map(instance => ({
    card: [...baseCards, ...godCards].find(c => c.id === instance.cardId),
    count: instances(state, instance.cardId).length,
    instance
  }));
}
