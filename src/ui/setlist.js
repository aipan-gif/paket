// Verkstadens lista: egna set, dela, ta bort och hämta.
import { config } from "../config.js";
import { exportSet, importSet } from "../engine/customsets.js";
import { formatOre } from "../engine/money.js";
import { el, button } from "./dom.js";

const blankSet = () => ({ name: "", cards: Array.from({ length: config.workshop.minCards }, blankCard) });
export const blankCard = () => ({ name: "", rarity: "common", image: null });

export function setList(workshop) {
  const incoming = el("textarea", {
    id: "import-code",
    placeholder: "Klistra in en setkod här",
    ariaLabel: "Setkod att importera"
  });
  const rows = workshop.actions.sets().map(set => {
    const confirm = button(
      "Ja, ta bort setet och dess kort",
      () => workshop.go({ message: workshop.actions.remove(set.id) }),
      { hidden: true, className: "confirm" }
    );
    return el(
      "div",
      { className: "row" },
      el("h3", { textContent: set.name }),
      el("p", { textContent: `${set.cards.length} kort · paket ${formatOre(set.priceOre)}` }),
      el(
        "div",
        { className: "actions" },
        button("Redigera", () => workshop.go({ draft: structuredClone(set), code: "" })),
        button("Dela", () => workshop.go({ code: exportSet(set) })),
        button("Ta bort", () => {
          confirm.hidden = false;
        }),
        confirm
      )
    );
  });
  const shared =
    workshop.code &&
    el(
      "div",
      { className: "row" },
      el("p", { textContent: "Kopiera setkoden och skicka den till en annan spelare." }),
      el("textarea", {
        id: "export-code",
        readOnly: true,
        value: workshop.code,
        onfocus: e => e.target.select()
      })
    );
  return [
    el("p", { textContent: "Gör egna set. De dyker upp i butiken och albumet." }),
    button("Nytt set", () => workshop.go({ draft: blankSet(), code: "" }), {
      className: "primary",
      id: "new-set"
    }),
    ...rows,
    shared,
    el("h3", { textContent: "Hämta ett set" }),
    incoming,
    button(
      "Importera",
      () => {
        const result = importSet(incoming.value);
        workshop.go(result.ok ? { draft: result.events[0].draft, code: "" } : { message: result.reason });
      },
      { id: "import" }
    )
  ].filter(Boolean);
}
