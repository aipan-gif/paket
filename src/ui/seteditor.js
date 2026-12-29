// Verkstadens redigerare: setets namn och kort.
import { config } from "../config.js";
import { rarities } from "../content/catalog.js";
import { setPrice } from "../engine/customsets.js";
import { formatOre } from "../engine/money.js";
import { el, button } from "./dom.js";
import { blankCard } from "./setlist.js";

export function setEditor(workshop) {
  const { draft } = workshop;
  const { minCards, maxCards, nameLength } = config.workshop;
  const price = el("p", { id: "price" });
  const showPrice = () => {
    price.textContent = `Ett paket kommer att kosta ${formatOre(setPrice(draft.cards))}`;
  };
  const rows = draft.cards.map((card, i) =>
    el(
      "div",
      { className: "row editrow" },
      el("input", {
        type: "text",
        value: card.name,
        maxLength: nameLength,
        placeholder: `Kort ${i + 1}`,
        ariaLabel: `Namn på kort ${i + 1}`,
        oninput: e => {
          card.name = e.target.value;
        }
      }),
      el(
        "select",
        {
          ariaLabel: `Sällsynthet för kort ${i + 1}`,
          onchange: e => {
            card.rarity = e.target.value;
            showPrice();
          }
        },
        ...Object.entries(rarities).map(([id, name]) =>
          el("option", { value: id, textContent: name, selected: id === card.rarity })
        )
      ),
      card.image && el("img", { className: "thumb", src: card.image, alt: "" }),
      button(card.image ? "Ändra bild" : "Skapa bild", () => workshop.go({ painting: i }), {
        className: "picture"
      }),
      button(
        "✕",
        () => {
          draft.cards.splice(i, 1);
          workshop.go();
        },
        { ariaLabel: `Ta bort kort ${i + 1}`, disabled: draft.cards.length <= minCards }
      )
    )
  );
  showPrice();
  const refundNote = draft.id ? ". Oöppnade paket betalas tillbaka när du sparar." : "";
  return [
    el("input", {
      type: "text",
      id: "set-name",
      value: draft.name,
      maxLength: nameLength,
      placeholder: "Setets namn",
      ariaLabel: "Setets namn",
      oninput: e => {
        draft.name = e.target.value;
      }
    }),
    el("p", {
      textContent: `${draft.cards.length} kort (${minCards}–${maxCards})${refundNote}`
    }),
    ...rows,
    button(
      "Lägg till kort",
      () => {
        draft.cards.push(blankCard());
        workshop.go();
      },
      { disabled: draft.cards.length >= maxCards }
    ),
    price,
    el(
      "div",
      { className: "actions" },
      button(
        "Spara setet",
        () => {
          const message = workshop.actions.save(draft);
          workshop.go(
            message ? { message } : { draft: null, message: "Setet är sparat och finns i butiken." }
          );
        },
        { className: "primary", id: "save-set" }
      ),
      button("Avbryt", () => workshop.go({ draft: null }))
    )
  ];
}
