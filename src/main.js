// Kopplar ihop reglerna med skärmen. Inga egna regler här.
import { cards } from "./content/cards.js";
import { newGame, openPack, sellSpares, tradeFor } from "./engine/game.js";
import { emptyChest, takeGift } from "./engine/money.js";
import { load, save } from "./ui/storage.js";
import { renderShop } from "./ui/shop.js";
import { renderAlbum } from "./ui/album.js";
import { cardBack } from "./ui/cardview.js";
import { $ } from "./ui/dom.js";

const state = load(newGame(Date.now()));
const today = () => new Date().toLocaleDateString("sv-SE");
let hidden = 0; // kort som ännu inte vänts

function render() {
  renderShop(state, Date.now(), today());
  // Albumet väntar tills alla kort är vända, så att det inte avslöjar dem.
  if (!hidden) renderAlbum(state, id => act(tradeFor(state, id)));
  $("open").disabled ||= hidden > 0;
  if (hidden) Object.assign($("sell"), { textContent: "Sälj dubbletter", disabled: true });
}

function act(result) {
  $("message").textContent = result.reason;
  save(state);
  render();
}

$("open").onclick = () => {
  const result = openPack(state, "sagor");
  if (result.ok) {
    hidden = result.events.length;
    $("table").replaceChildren(...result.events.map(event =>
      cardBack(cards.find(c => c.id === event.id), event.isNew ? "Ny!" : "Dubblett",
        () => { hidden -= 1; render(); })));
  }
  act(result);
};
$("gift").onclick = () => act(takeGift(state, today()));
$("chest").onclick = () => act(emptyChest(state, Date.now()));
$("sell").onclick = () => act(sellSpares(state));

save(state);
render();
setInterval(render, 15000);
