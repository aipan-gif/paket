// Spelklockan: kombon går ut och robotarna arbetar.
import { config } from "../config.js";
import { botTick } from "../engine/bots.js";
import { settleExpired } from "../engine/combo.js";

const STEP_MS = 250;

// onSold: kombon betalades ut. onBot: en robot gjorde något. onIdle: inget hände.
export function startClock(getState, { onSold, onBot, onIdle }) {
  let botAt = 0;
  setInterval(() => {
    const state = getState();
    const now = Date.now();
    const settled = settleExpired(state, now);
    let botted = false;
    if (state.bots.level && now - botAt >= config.bots.intervalMs[state.bots.level]) {
      botAt = now;
      botted = botTick(state, { now }).events.length > 0;
    }
    if (settled.events.length) onSold(settled);
    else if (botted) onBot();
    else onIdle(now);
  }, STEP_MS);
}
