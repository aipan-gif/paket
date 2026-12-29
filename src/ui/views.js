// Byter mellan startsidan, bindaren och butiken.
import { $ } from "./dom.js";

export function showView(name) {
  for (const view of ["home", "binder", "shop"]) $(`${view}-view`).hidden = view !== name;
  window.scrollTo(0, 0);
}
