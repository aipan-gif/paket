// Säljkön: mata in ett kort i taget före tiden går ut för att höja multiplikatorn.
import { config } from "../config.js";
import { all, excess, removeInstance } from "./album.js";
import { applyBps, earn } from "./money.js";
import { done, fail } from "./result.js";

const empty = () => ({ count: 0, multiplierBps: 10000, expiresAt: 0, queuedOre: 0 });

export const comboBps = count =>
  Math.min(config.combo.maxBps, 10000 + Math.max(0, count - 1) * config.combo.stepBps);

export function cashOut(state) {
  const { queuedOre, multiplierBps, count } = state.combo;
  if (!count) return fail("Säljkön är tom");
  const ore = applyBps(queuedOre, multiplierBps);
  earn(state, ore);
  state.combo = empty();
  return done({ type: "sold", ore, count });
}

export const settleExpired = (state, now) =>
  state.combo.count && now >= state.combo.expiresAt ? cashOut(state) : done();

export function feed(state, instanceId, now, keepFirst = true) {
  const settled = settleExpired(state, now);
  const card = all(state).find(c => c.instanceId === instanceId);
  if (!card) return fail("Kortet finns inte");
  if (card.misprint) return fail("Tryckfel kan aldrig säljas");
  if (!excess(state, keepFirst).some(c => c.instanceId === instanceId))
    return fail("Kortet är inte en dubblett");
  removeInstance(state, card);
  const count = state.combo.count + 1;
  state.combo = {
    count,
    multiplierBps: comboBps(count),
    expiresAt: now + config.combo.windowMs,
    queuedOre: state.combo.queuedOre + card.sellPriceOre
  };
  return done(...settled.events, { type: "fed", instanceId });
}
