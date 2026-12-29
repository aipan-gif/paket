// Pengar i portioner: daglig gåva och en kista som fylls på med tiden.
import { config } from "../config.js";

export function chestCoins(state, now) {
  const { coinsPerStep, stepMinutes, max } = config.chest;
  const steps = Math.floor(Math.max(0, now - state.chestAt) / (stepMinutes * 60000));
  return Math.min(max, steps * coinsPerStep);
}

export function emptyChest(state, now) {
  const coins = chestCoins(state, now);
  if (!coins) return fail("Kistan är tom ännu");
  const stepMs = config.chest.stepMinutes * 60000;
  // Påbörjad tid sparas, utom när kistan var full.
  const rest = coins < config.chest.max ? (now - state.chestAt) % stepMs : 0;
  state.coins += coins;
  state.chestAt = now - rest;
  return done({ type: "coins", coins });
}

// day är spelarens lokala datum, "ÅÅÅÅ-MM-DD". Ett tidigare datum ger inget.
export const giftReady = (state, day) => day > state.giftDay;

export function takeGift(state, day) {
  if (!giftReady(state, day)) return fail("Dagens gåva är redan hämtad");
  state.giftDay = day;
  state.coins += config.dailyGift;
  return done({ type: "coins", coins: config.dailyGift });
}

// Bara för testning. Kan användas hur många gånger som helst.
export function addTestCoins(state) {
  if (!config.testMode.enabled) return fail("Testläget är avstängt");
  state.coins += config.testMode.coins;
  return done({ type: "coins", coins: config.testMode.coins });
}

export const done = (...events) => ({ ok: true, reason: "", events });
export const fail = reason => ({ ok: false, reason, events: [] });
