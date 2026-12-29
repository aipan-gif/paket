// Kopplar ihop reglerna med skärmen. Inga egna regler här.
import { newGame, syncSets } from "./engine/state.js";
import { mintCoins, tradeFor } from "./engine/album.js";
import { upgradeBots } from "./engine/bots.js";
import { cashOut, feed, settleExpired } from "./engine/combo.js";
import { addTestMoney, emptyChest, takeGift } from "./engine/income.js";
import { formatOre } from "./engine/money.js";
import { buyPack, createInstance, openPack } from "./engine/pack.js";
import { performRitual } from "./engine/ritual.js";
import { buyToploaders, toggleSleeve } from "./engine/toploader.js";
import { createCustomSets } from "./app/customsets.js";
import { startClock } from "./app/clock.js";
import { Album } from "./ui/album.js";
import { renderBots } from "./ui/bots.js";
import { $ } from "./ui/dom.js";
import { renderHeader, setupIncome, today } from "./ui/header.js";
import { setupNav, setupReset, showView } from "./ui/nav.js";
import { reveal, setupReveal } from "./ui/reveal.js";
import { renderRitual } from "./ui/ritual.js";
import { renderCombo, renderSell } from "./ui/sell.js";
import { Shop } from "./ui/shop.js";
import { load, save } from "./ui/storage.js";
import { Workshop } from "./ui/workshop.js";

const customSets = createCustomSets();
let state = load(Date.now());
syncSets(state);
mintCoins(state);
settleExpired(state, Date.now());
let view = "shop";

// Varje handling går genom act: visa svaret, spara och rita om.
function act(result) {
  const sold = result.events.find(e => e.type === "sold");
  $("message").textContent = sold ? `Sålt ${sold.count} kort för ${formatOre(sold.ore)}` : result.reason;
  commit();
}

function commit() {
  save(state);
  render();
}

// Som act, men avtäcker också korten.
function show(result) {
  act(result);
  if (!result.ok) return;
  const cards = result.events.filter(e => e.type === "card").map(e => e.instance);
  reveal(state, cards);
}

const shop = new Shop({
  buy: id => act(buyPack(state, id)),
  open: id => show(openPack(state, id, { now: Date.now() }))
});

const album = new Album({
  buySleeves: bundle => act(buyToploaders(state, bundle)),
  sleeve: id => act(toggleSleeve(state, id)),
  trade: id => {
    const make = card => createInstance(state, card, { now: Date.now(), finish: "standard", misprint: null });
    act(tradeFor(state, id, make));
  }
});

// Ett lyckat ändrat set sparas direkt. Verkstaden ritar om sig själv.
function changeSet(reason) {
  if (!reason) {
    save(state);
    renderHeader(state);
  }
  return reason;
}

const workshop = new Workshop({
  sets: customSets.list,
  save: draft => changeSet(customSets.save(state, draft)),
  remove: id => changeSet(customSets.remove(state, id))
});

const botActions = {
  upgrade: () => act(upgradeBots(state)),
  set: (key, value) => {
    state.bots[key] = value;
    commit();
  }
};

// Verkstaden saknas med flit: den ritas bara när man går dit, så att skrivandet inte störs.
const views = {
  shop: () => shop.render(state),
  album: () => album.render(state),
  sell: () => {
    renderSell(state, id => act(feed(state, id, Date.now())));
    renderCombo(state, Date.now());
  },
  bots: () => renderBots(state, botActions),
  ritual: () =>
    renderRitual(state, (id, sacrifice) => show(performRitual(state, id, { sacrifice, now: Date.now() })))
};

// Bara den synliga vyn ritas om.
function render() {
  renderHeader(state);
  showView(view);
  views[view]?.();
}

setupReveal();
setupNav(next => {
  view = next;
  $("reveal").hidden = true;
  $("message").textContent = "";
  render();
  if (view === "workshop") workshop.render();
});
setupIncome({
  gift: () => act(takeGift(state, today())),
  chest: () => act(emptyChest(state, Date.now())),
  testMoney: () => act(addTestMoney(state))
});
setupReset(() => {
  state = newGame(Date.now());
  syncSets(state);
  $("reveal").hidden = true;
  $("message").textContent = "";
  commit();
});
$("cash-out").onclick = () => act(cashOut(state));

startClock(() => state, {
  onSold: act,
  onBot: commit,
  onIdle: now => (view === "sell" ? renderCombo(state, now) : renderHeader(state))
});

render();
