// Byter mellan butiken och bindaren.
import { $ } from "./dom.js";

export function showView(name) {
  for (const view of ["shop", "binder"]) $(`${view}-view`).hidden = view !== name;
  window.scrollTo(0, 0);
}
