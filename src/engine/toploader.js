import { config } from "../config.js";
import { all } from "./album.js";
import { spend } from "./money.js";
import { done, fail } from "./result.js";

export function buyToploaders(state, bundle = false) {
  const { price, bundleSize, bundlePrice } = config.toploader;
  if (!spend(state, bundle ? bundlePrice : price)) return fail("Du har inte råd");
  state.toploaders += bundle ? bundleSize : 1;
  return done({ type: "toploaders" });
}

// Ett tryck sätter i kortet, nästa tar ur det.
export function toggleSleeve(state, instanceId) {
  if (state.sleeved[instanceId]) {
    delete state.sleeved[instanceId];
    state.toploaders += 1;
    return done({ type: "removed" });
  }
  const card = all(state).find(c => c.instanceId === instanceId);
  if (!card || !config.toploader.rarities.includes(card.rarity))
    return fail("Kortet får inte plats i en toploader");
  if (!state.toploaders) return fail("Du har ingen ledig toploader");
  state.toploaders -= 1;
  state.sleeved[instanceId] = true;
  return done({ type: "inserted" });
}
