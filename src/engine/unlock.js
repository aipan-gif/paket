// Hemliga samlingar syns först när alla kort i de öppna samlingarna är hittade.
import { config } from "../config.js";
import { cards } from "../content/cards.js";

export const isUnlocked = (state, set) => !config.packs[set].secret ||
  cards.filter(card => !config.packs[card.set].secret).every(card => state.owned[card.id] > 0);
