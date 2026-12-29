// Verkstaden: listan med egna set och redigeraren.
import { config } from "../config.js";
import { rarities } from "../content/catalog.js";
import { exportSet, importSet, setPrice } from "../engine/customsets.js";
import { formatOre } from "../engine/money.js";
import { $, el, button } from "./dom.js";
import { paintEditor } from "./paint.js";

const blankCard = () => ({ name: "", rarity: "common", image: null });
const blankSet = () => ({ name: "", cards: Array.from({ length: config.workshop.minCards }, blankCard) });

export class Workshop {
  constructor(actions) {
    this.actions = actions;
    this.draft = null; // utkastet ligger kvar även om spelaren byter vy
    this.painting = null;
    this.message = "";
    this.code = "";
  }

  go(change = {}) {
    Object.assign(this, { message: "" }, change);
    this.render();
  }

  render() {
    const body = this.painting !== null ? this.paint() : this.draft ? this.editor() : this.list();
    $("workshop").replaceChildren(el("p", { id: "workshop-message", role: "status", textContent: this.message }), ...body);
  }

  list() {
    const incoming = el("textarea", { id: "import-code", placeholder: "Klistra in en setkod här", ariaLabel: "Setkod att importera" });
    const rows = this.actions.sets().map(set => {
      const confirm = button("Ja, ta bort setet och dess kort", () => this.go({ message: this.actions.remove(set.id) }), { hidden: true, className: "confirm" });
      return el("div", { className: "row" },
        el("h3", { textContent: set.name }),
        el("p", { textContent: `${set.cards.length} kort · paket ${formatOre(set.priceOre)}` }),
        el("div", { className: "actions" },
          button("Redigera", () => this.go({ draft: structuredClone(set), code: "" })),
          button("Dela", () => this.go({ code: exportSet(set) })),
          button("Ta bort", () => { confirm.hidden = false; }),
          confirm));
    });
    const shared = this.code && el("div", { className: "row" },
      el("p", { textContent: "Kopiera setkoden och skicka den till en annan spelare." }),
      el("textarea", { id: "export-code", readOnly: true, value: this.code, onfocus: e => e.target.select() }));
    return [
      el("p", { textContent: "Gör egna set. De dyker upp i butiken och albumet." }),
      button("Nytt set", () => this.go({ draft: blankSet(), code: "" }), { className: "primary", id: "new-set" }),
      ...rows, shared,
      el("h3", { textContent: "Hämta ett set" }), incoming,
      button("Importera", () => {
        const result = importSet(incoming.value);
        this.go(result.ok ? { draft: result.draft, code: "" } : { message: result.reason });
      }, { id: "import" })
    ].filter(Boolean);
  }

  editor() {
    const { draft } = this;
    const { minCards, maxCards, nameLength } = config.workshop;
    const price = el("p", { id: "price" });
    const showPrice = () => { price.textContent = `Ett paket kommer att kosta ${formatOre(setPrice(draft.cards))}`; };
    const rows = draft.cards.map((card, i) => el("div", { className: "row editrow" },
      el("input", { type: "text", value: card.name, maxLength: nameLength, placeholder: `Kort ${i + 1}`,
        ariaLabel: `Namn på kort ${i + 1}`, oninput: e => { card.name = e.target.value; } }),
      el("select", { ariaLabel: `Sällsynthet för kort ${i + 1}`, onchange: e => { card.rarity = e.target.value; showPrice(); } },
        ...Object.entries(rarities).map(([id, name]) => el("option", { value: id, textContent: name, selected: id === card.rarity }))),
      card.image && el("img", { className: "thumb", src: card.image, alt: "" }),
      button(card.image ? "Ändra bild" : "Skapa bild", () => this.go({ painting: i }), { className: "picture" }),
      button("✕", () => { draft.cards.splice(i, 1); this.go(); },
        { ariaLabel: `Ta bort kort ${i + 1}`, disabled: draft.cards.length <= minCards })));
    showPrice();
    return [
      el("input", { type: "text", id: "set-name", value: draft.name, maxLength: nameLength, placeholder: "Setets namn",
        ariaLabel: "Setets namn", oninput: e => { draft.name = e.target.value; } }),
      el("p", { textContent: `${draft.cards.length} kort (${minCards}–${maxCards})${draft.id ? ". Oöppnade paket betalas tillbaka när du sparar." : ""}` }),
      ...rows,
      button("Lägg till kort", () => { draft.cards.push(blankCard()); this.go(); }, { disabled: draft.cards.length >= maxCards }),
      price,
      el("div", { className: "actions" },
        button("Spara setet", () => {
          const message = this.actions.save(draft);
          this.go(message ? { message } : { draft: null, message: "Setet är sparat och finns i butiken." });
        }, { className: "primary", id: "save-set" }),
        button("Avbryt", () => this.go({ draft: null })))
    ];
  }

  paint() {
    // Redigeraren byggs en gång per kort, så att teckningen inte försvinner när man byter vy.
    if (this.canvasFor !== this.painting) {
      const card = this.draft.cards[this.painting];
      const close = () => { this.canvasFor = null; this.go({ painting: null }); };
      this.canvas = paintEditor(card.image, image => { card.image = image; close(); }, close);
      this.canvasFor = this.painting;
    }
    return [el("h3", { textContent: this.draft.cards[this.painting].name || `Kort ${this.painting + 1}` }), this.canvas];
  }
}
