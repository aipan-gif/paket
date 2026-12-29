// Innehåll: samlingar, sällsyntheter, paket, kort och tryckfel.
import garden from "./sets/garden.js";
import skogen from "./sets/skogen.js";
import vattnet from "./sets/vattnet.js";
import falten from "./sets/falten.js";
import sagoriket from "./sets/sagoriket.js";
import gudarna from "./sets/gudarna.js";
export const rarities = {
  vanlig: "Vanlig", ovanlig: "Ovanlig", sallsynt: "Sällsynt", legendarisk: "Legendarisk"
};
export const sets = {
  garden: "Gården",
  skogen: "Skogen",
  vattnet: "Vattnet",
  falten: "Fälten",
  sagoriket: "Sagoriket",
  gudarna: "Gudarna"
};
export const packNames = {
  garden: "Gårdspaketet",
  skogen: "Skogspaketet",
  vattnet: "Vattenpaketet",
  falten: "Fältpaketet",
  sagoriket: "Sagopaketet",
  gudarna: "Gudapaketet"
};
export const misprints = {
  spegelvand: "Spegelvänt motiv", forskjutet: "Förskjutet tryck", felfargad: "Fel färg"
};
// Ny samling: lägg en fil i sets/, lägg in den här och i sets ovan, och ett paket i config.js.
const bySet = { garden, skogen, vattnet, falten, sagoriket, gudarna };
export const cards = Object.entries(bySet).flatMap(([set, list]) => list.map(card => ({ ...card, set })));
