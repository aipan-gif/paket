// Verkstaden: väljer mellan listan, redigeraren och ritverktyget.
import { $, el } from "./dom.js";
import { paintEditor } from "./paint.js";
import { setEditor } from "./seteditor.js";
import { setList } from "./setlist.js";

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
    const body = this.painting !== null ? this.paint() : this.draft ? setEditor(this) : setList(this);
    $("workshop").replaceChildren(
      el("p", { id: "workshop-message", role: "status", textContent: this.message }),
      ...body
    );
  }

  paint() {
    // Redigeraren byggs en gång per kort, så att teckningen inte försvinner när man byter vy.
    if (this.canvasFor !== this.painting) {
      const card = this.draft.cards[this.painting];
      const close = () => {
        this.canvasFor = null;
        this.go({ painting: null });
      };
      this.canvas = paintEditor(
        card.image,
        image => {
          card.image = image;
          close();
        },
        close
      );
      this.canvasFor = this.painting;
    }
    return [
      el("h3", { textContent: this.draft.cards[this.painting].name || `Kort ${this.painting + 1}` }),
      this.canvas
    ];
  }
}
