import { config } from "../config.js";
import { series } from "../content/catalog.js";

export const SCHEMA = 1;
const perSeries = make => Object.fromEntries(Object.keys(series).map(id => [id, make()]));

export const newGame = now => ({
  schemaVersion: SCHEMA,
  balanceOre: config.startOre,
  packs: perSeries(() => 0),
  album: {},
  series: perSeries(() => ({ baseOwnedIds: [], coinMinted: false, coinsAvailable: 0 })),
  combo: { count: 0, multiplierBps: 10000, expiresAt: 0, queuedOre: 0 },
  bots: { autoBuyEnabled: false, autoOpenEnabled: false, autoFeedEnabled: false, level: 0, buySeries: "bogatyrer", keepFirst: true },
  toploaders: 0,
  sleeved: {},
  chestAt: now,
  giftDay: "",
  nextId: 1
});

// Egna set kan ha tillkommit sedan sparningen gjordes.
export function syncSets(state) {
  if (!series[state.bots.buySeries]) state.bots.buySeries = Object.keys(series)[0];
  for (const id of Object.keys(series)) {
    state.packs[id] ??= 0;
    state.series[id] ??= { baseOwnedIds: [], coinMinted: false, coinsAvailable: 0 };
  }
}

// Trasig eller okänd sparning ger null.
export function parseSave(text, now) {
  try {
    const saved = JSON.parse(text);
    if (saved?.schemaVersion !== SCHEMA || !Number.isSafeInteger(saved.balanceOre) || saved.balanceOre < 0) return null;
    const fresh = newGame(now);
    for (const key of Object.keys(fresh))
      if (typeof saved[key] !== typeof fresh[key] || saved[key] === null) return null;
    return { ...fresh, ...saved };
  } catch { return null; }
}
