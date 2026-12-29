// Kopplar ihop reglerna med skärmen. Inga egna regler här.
import { config } from "./config.js";
import { newGame } from "./engine/state.js";
import { tradeFor, mintCoins } from "./engine/album.js";
import { botTick, upgradeBots } from "./engine/bots.js";
import { cashOut, feed, settleExpired } from "./engine/combo.js";
import { addTestMoney, chestOre, emptyChest, giftReady, takeGift } from "./engine/income.js";
import { formatOre } from "./engine/money.js";
import { buyPack, createInstance, openPack } from "./engine/pack.js";
import { performRitual, ritualKnown } from "./engine/ritual.js";
import { buyToploaders, toggleSleeve } from "./engine/toploader.js";
import { useCustomSets } from "./content/catalog.js";
import { deleteSet, saveSet } from "./engine/customsets.js";
import { syncSets } from "./engine/state.js";
import { loadSets, storeSets } from "./ui/setstorage.js";
import { Workshop } from "./ui/workshop.js";
import { load, save } from "./ui/storage.js";
import { Shop } from "./ui/shop.js";
import { Album } from "./ui/album.js";
import { renderCombo, renderSell } from "./ui/sell.js";
import { renderRitual } from "./ui/ritual.js";
import { renderBots } from "./ui/bots.js";
import { reveal, setupReveal } from "./ui/reveal.js";
import { $ } from "./ui/dom.js";

let sets = loadSets();
useCustomSets(sets);
let state = load(Date.now());
syncSets(state);
let view = "shop";
let botAt = 0;
mintCoins(state);
settleExpired(state, Date.now());

const today = () => new Date().toLocaleDateString("sv-SE");
const cardsOf = result => result.events.filter(e => e.type === "card").map(e => e.instance);

const shop = new Shop({
  buy: id => act(buyPack(state, id)),
  open: id => show(openPack(state, id, { now: Date.now() })),
  sleeves: bundle => act(buyToploaders(state, bundle))
});
const album = new Album({
  sleeve: id => act(toggleSleeve(state, id)),
  trade: id => act(tradeFor(state, id, card => createInstance(state, card, { now: Date.now(), finish: "standard", misprint: null })))
});

// Spara seten först. Går det inte ändras ingenting.
function changeSets(result) {
  if (!result.ok) return result.reason;
  if (!storeSets(result.sets)) return "Webbläsarens lagring är full. Ta bort bilder eller ett set.";
  sets = result.sets;
  useCustomSets(sets);
  result.apply(state);
  save(state);
  header();
  return "";
}

const workshop = new Workshop({
  sets: () => sets,
  save: draft => changeSets(saveSet(sets, draft)),
  remove: id => changeSets(deleteSet(sets, id))
});

function header() {
  $("balance").textContent = formatOre(state.balanceOre);
  $("nav-ritual").hidden = !ritualKnown(state);
  $("gift").textContent = giftReady(state, today()) ? `Dagens gåva ${formatOre(config.gift)}` : "Gåvan hämtad";
  $("gift").disabled = !giftReady(state, today());
  const chest = chestOre(state, Date.now());
  $("chest").textContent = `Töm kistan ${formatOre(chest)}`;
  $("chest").disabled = !chest;
}

// Bara den synliga vyn ritas om.
function render() {
  header();
  for (const name of ["shop", "album", "sell", "bots", "workshop", "ritual"]) $(`${name}-view`).hidden = name !== view;
  for (const b of $("nav").children) b.ariaPressed = String(b.dataset.view === view);
  if (view === "shop") shop.render(state);
  if (view === "album") album.render(state);
  if (view === "sell") { renderSell(state, id => act(feed(state, id, Date.now()))); renderCombo(state, Date.now()); }
  if (view === "bots") renderBots(state, {
    upgrade: () => act(upgradeBots(state)),
    set: (key, value) => { state.bots[key] = value; save(state); render(); }
  });
  if (view === "ritual") renderRitual(state, (id, sacrifice) => show(performRitual(state, id, { sacrifice, now: Date.now() })));
}

function act(result) {
  const sold = result.events.find(e => e.type === "sold");
  $("message").textContent = sold ? `Sålt ${sold.count} kort för ${formatOre(sold.ore)}` : result.reason;
  save(state);
  render();
}

function show(result) {
  act(result);
  if (result.ok) reveal(state, cardsOf(result));
}

setupReveal();
for (const b of $("nav").children) b.onclick = () => {
  view = b.dataset.view;
  $("reveal").hidden = true;
  $("message").textContent = "";
  render();
  // Verkstaden ritas bara om här och av sig själv, så att skrivandet inte störs.
  if (view === "workshop") workshop.render();
};
$("gift").onclick = () => act(takeGift(state, today()));
$("chest").onclick = () => act(emptyChest(state, Date.now()));
$("test-money").hidden = !config.testMode.enabled;
$("test-money").textContent = `Testpengar ${formatOre(config.testMode.ore)}`;
$("test-money").onclick = () => act(addTestMoney(state));
$("cash-out").onclick = () => act(cashOut(state));
$("reset").onclick = () => { $("reset-confirm").hidden = false; };
$("reset-confirm").onclick = () => {
  state = newGame(Date.now());
  syncSets(state);
  $("reset-confirm").hidden = true;
  $("reveal").hidden = true;
  act({ events: [], reason: "" });
};

// Klockan: kombon går ut och robotarna arbetar. Vyn ritas bara om när något hänt.
setInterval(() => {
  const now = Date.now();
  const settled = settleExpired(state, now);
  let botted = [];
  if (state.bots.level && now - botAt >= config.bots.intervalMs[state.bots.level]) {
    botAt = now;
    botted = botTick(state, { now }).events;
  }
  if (settled.events.length) act(settled);
  else if (botted.length) { save(state); render(); }
  else if (view === "sell") renderCombo(state, now);
  else header();
}, 250);

render();
