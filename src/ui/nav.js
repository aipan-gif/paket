// Menyn, vilken vy som syns och knappen Börja om.
import { $ } from "./dom.js";

export function setupNav(select) {
  for (const button of $("nav").children) button.onclick = () => select(button.dataset.view);
}

export function showView(view) {
  $("series").hidden = view !== "shop"; // paketkolumnen hör till butiken
  for (const { dataset } of $("nav").children) $(`${dataset.view}-view`).hidden = dataset.view !== view;
  for (const button of $("nav").children) button.ariaPressed = String(button.dataset.view === view);
}

export function setupReset(reset) {
  $("reset").onclick = () => {
    $("reset-confirm").hidden = false;
  };
  $("reset-confirm").onclick = () => {
    $("reset-confirm").hidden = true;
    reset();
  };
}
