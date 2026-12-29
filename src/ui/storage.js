import { newGame, parseSave, serialize } from "../engine/state.js";

import { $ } from "./dom.js";

const KEY = "slaviska-sagner-1";

export function load(now) {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return newGame(now);
    const saved = parseSave(text, now);
    if (saved) return saved;
    localStorage.setItem(`${KEY}-trasig`, text); // behåll originalet
  } catch {
    /* lagring saknas */
  }
  return newGame(now);
}

// Går det inte att spara får spelaren veta det, tills det går igen.
export function save(state) {
  let ok = true;
  try {
    localStorage.setItem(KEY, serialize(state));
  } catch {
    ok = false;
  }
  $("save-warning").hidden = ok;
}
