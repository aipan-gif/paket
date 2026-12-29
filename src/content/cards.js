// Innehåll: samlingar, sällsyntheter, paket och kort.
import sagoriket from "./sets/sagoriket.js";
export const rarities = {
  vanlig: "Vanlig", ovanlig: "Ovanlig", sallsynt: "Sällsynt", legendarisk: "Legendarisk"
};
export const sets = { sagoriket: "Sagoriket" };
export const packNames = { sagor: "Sagopaketet" };
// Ny samling: lägg en fil i sets/, och lägg in den här och i sets ovan.
const bySet = { sagoriket };
export const cards = Object.entries(bySet).flatMap(([set, list]) => list.map(card => ({ ...card, set })));
