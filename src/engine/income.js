// Daglig gåva, kista och testpengar, så att ett tomt saldo aldrig låser spelet.
import { config } from "../config.js";
import { earn } from "./money.js";
import { done, fail } from "./result.js";

export function chestOre(state, now) {
  const { orePerStep, stepMinutes, max } = config.chest;
  return Math.min(max, Math.floor(Math.max(0, now - state.chestAt) / (stepMinutes * 60000)) * orePerStep);
}

export function emptyChest(state, now) {
  const ore = chestOre(state, now);
  if (!ore) return fail("Kistan är tom ännu");
  const rest = ore < config.chest.max ? (now - state.chestAt) % (config.chest.stepMinutes * 60000) : 0;
  earn(state, ore);
  state.chestAt = now - rest;
  return done({ type: "money", ore });
}

export const giftReady = (state, day) => day > state.giftDay;

export function takeGift(state, day) {
  if (!giftReady(state, day)) return fail("Dagens gåva är redan hämtad");
  state.giftDay = day;
  earn(state, config.gift);
  return done({ type: "money", ore: config.gift });
}

export function addTestMoney(state) {
  if (!config.testMode.enabled) return fail("Testläget är avstängt");
  earn(state, config.testMode.ore);
  return done({ type: "money", ore: config.testMode.ore });
}
