import { newGame, parseSave } from "../engine/state.js";

const KEY = "slaviska-sagner-1";

export function load(now) {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return newGame(now);
    const saved = parseSave(text, now);
    if (saved) return saved;
    localStorage.setItem(`${KEY}-trasig`, text); // behåll originalet
  } catch { /* lagring saknas */ }
  return newGame(now);
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* spelet går ändå */ }
}
