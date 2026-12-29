// All räkning sker med heltal i ören.
const whole = n => Number.isSafeInteger(n) && n >= 0;

export const applyBps = (ore, bps) => Math.floor((ore * bps + 5000) / 10000);

export function spend(state, ore) {
  if (!whole(ore) || state.balanceOre < ore) return false;
  state.balanceOre -= ore;
  return true;
}

export function earn(state, ore) {
  if (!whole(ore)) return false;
  state.balanceOre += ore;
  return true;
}

export function formatOre(ore) {
  const rest = ore % 100;
  return `${((ore - rest) / 100).toLocaleString("sv-SE")},${String(rest).padStart(2, "0")} kr`;
}
