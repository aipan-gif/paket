// Sidhuvudet och knapparna för gåva, kista och testpengar.
import { config } from "../config.js";
import { chestOre, giftReady } from "../engine/income.js";
import { formatOre } from "../engine/money.js";
import { ritualKnown } from "../engine/ritual.js";
import { $ } from "./dom.js";

export const today = () => new Date().toLocaleDateString("sv-SE");

export function renderHeader(state) {
  $("balance").textContent = formatOre(state.balanceOre);
  $("nav-ritual").hidden = !ritualKnown(state);
  const ready = giftReady(state, today());
  $("gift").textContent = ready ? `Dagens gåva ${formatOre(config.gift)}` : "Gåvan hämtad";
  $("gift").disabled = !ready;
  const chest = chestOre(state, Date.now());
  $("chest").textContent = `Töm kistan ${formatOre(chest)}`;
  $("chest").disabled = !chest;
}

export function setupIncome({ gift, chest, testMoney }) {
  $("gift").onclick = gift;
  $("chest").onclick = chest;
  $("test-money").hidden = !config.testMode.enabled;
  $("test-money").textContent = `Testpengar ${formatOre(config.testMode.ore)}`;
  $("test-money").onclick = testMoney;
}
