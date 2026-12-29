const KEY = "paketoppnaren-1";

export function load(fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved && typeof saved.coins === "number" && saved.owned
      ? { ...fallback, ...saved } // äldre sparningar får de nya fälten
      : fallback;
  } catch { return fallback; }
}

export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* spelet går ändå */ }
}
