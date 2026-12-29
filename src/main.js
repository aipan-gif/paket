// Kopplar ihop reglerna med skärmen. Inga egna regler här.
import { cards } from "./content/cards.js";
import { newGame, openPack, sellSpares, tradeFor } from "./engine/game.js";
import { addTestCoins, emptyChest, takeGift } from "./engine/money.js";
import { load, save } from "./ui/storage.js";
import { renderHome } from "./ui/home.js";
import { Packs } from "./ui/packs.js";
import { Shop } from "./ui/shop.js";
import { buyToploaders, insertCard, removeCard } from "./engine/toploader.js";
import { showView } from "./ui/views.js";
import { showTestButton } from "./ui/testmode.js";
import { createBinder } from "./ui/binder.js";
import { cardBack } from "./ui/cardview.js";
import { $ } from "./ui/dom.js";

const state = load(newGame(Date.now()));
const today = () => new Date().toLocaleDateString("sv-SE");
let hidden = 0; // kort som ännu inte vänts
const binder = createBinder({
  trade: id => act(tradeFor(state, id)),
  insert: id => act(insertCard(state, id)),
  remove: id => act(removeCard(state, id))
});
const shop = new Shop({ buy: bundle => act(buyToploaders(state, bundle)) });

const packs = new Packs(set => {
  const result = openPack(state, set);
  if (result.ok) {
    binder.lock();
    hidden = result.events.length;
    $("table").replaceChildren(...result.events.map(({ id, misprint, isNew }) =>
      cardBack(cards.find(c => c.id === id), misprint ? "Tryckfel!" : isNew ? "Ny!" : "Dubblett", misprint,
        () => { hidden -= 1; render(); })));
  }
  act(result);
});

function render() {
  renderHome(state, Date.now(), today());
  shop.render(state);
  // Bindaren väntar tills alla kort är vända, så att den inte avslöjar dem.
  if (!hidden) binder.show(state);
  packs.render(state.coins, hidden > 0);
  if (hidden) Object.assign($("sell"), { textContent: "Sälj dubbletter", disabled: true });
}

function act(result) {
  $("message").textContent = result.reason;
  save(state);
  render();
}

$("gift").onclick = () => act(takeGift(state, today()));
$("chest").onclick = () => act(emptyChest(state, Date.now()));
$("sell").onclick = () => act(sellSpares(state));

$("to-binder").onclick = () => showView("binder");
$("to-shop").onclick = () => showView("shop");
for (const back of document.querySelectorAll(".to-home")) back.onclick = () => showView("home");
showTestButton(() => act(addTestCoins(state)));

save(state);
render();
setInterval(render, 15000);
