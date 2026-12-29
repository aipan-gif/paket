// Avtäckning ett kort i taget.
import { $, button } from "./dom.js";
import { cardFace } from "./cardview.js";

export function reveal(state, instances) {
  const queue = [...instances];
  $("table").replaceChildren();
  const next = () => {
    $("table").append(cardFace(state, queue.shift()));
    $("reveal-next").hidden = !queue.length;
  };
  $("reveal-next").onclick = next;
  $("reveal-next").hidden = false;
  $("reveal").hidden = false;
  $("reveal-next").scrollIntoView({ block: "nearest" });
}

export function setupReveal() {
  $("reveal").replaceChildren(
    Object.assign(document.createElement("div"), { id: "table", className: "grid" }),
    button("Visa nästa kort", null, { id: "reveal-next", className: "primary" })
  );
}
