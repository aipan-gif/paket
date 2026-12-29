import { config } from "../config.js";
import { $ } from "./dom.js";

export function showTestButton(onClick) {
  const button = $("test-coins");
  button.hidden = !config.testMode.enabled;
  button.textContent = `Testmynt (+${config.testMode.coins})`;
  button.onclick = onClick;
}
