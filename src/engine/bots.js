// Robotarna: ett steg per tick. Nivån låser upp funktionerna.
import { config } from "../config.js";
import { series } from "../content/library.js";
import { excess } from "./album.js";
import { feed } from "./combo.js";
import { spend } from "./money.js";
import { buyPack, openPack } from "./pack.js";
import { done, fail } from "./result.js";

export const unlocked = (state, kind) => state.bots.level >= config.bots.unlocks[kind];

export const buyingPaused = state => excess(state).length >= config.bots.maxSpares;

export function upgradeBots(state) {
  const price = config.bots.upgradeOre[state.bots.level];
  if (price === undefined) return fail("Robotarna har högsta nivån");
  if (!spend(state, price)) return fail("Du har inte råd");
  state.bots.level += 1;
  return done({ type: "upgraded", level: state.bots.level });
}

export function botTick(state, options = {}) {
  const { bots } = state;
  const events = [];
  const run = result => events.push(...result.events);
  const ready = kind => unlocked(state, kind) && bots[`${kind}Enabled`];
  const waiting = () => Object.keys(state.packs).find(id => series[id] && state.packs[id] > 0);
  if (ready("autoBuy") && !waiting() && !buyingPaused(state)) run(buyPack(state, bots.buySeries));
  if (ready("autoOpen") && waiting()) run(openPack(state, waiting(), options));
  if (ready("autoFeed")) {
    const card = excess(state, bots.keepFirst)[0];
    if (card) run(feed(state, card.instanceId, options.now ?? 0, bots.keepFirst));
  }
  return done(...events);
}
