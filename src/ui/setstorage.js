// Egna set sparas för sig, så att "Börja om" inte raderar dem.
import { config } from "../config.js";
import { problem, setPrice } from "../engine/customsets.js";

const KEY = "slaviska-sagner-set";

export function loadSets() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    // Priset räknas om, så att ändrade siffror i config slår igenom.
    return saved
      .filter(s => s.id?.startsWith("egen-") && !problem(s))
      .map(s => ({ ...s, priceOre: setPrice(s.cards) }));
  } catch {
    return [];
  }
}

export function storeSets(sets) {
  try {
    localStorage.setItem(KEY, JSON.stringify(sets));
    return true;
  } catch {
    return false;
  }
}
