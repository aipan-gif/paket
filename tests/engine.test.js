import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
import { cards } from "../src/content/cards.js";
import { drawPack } from "../src/engine/pack.js";
import { newGame, openPack, sellSpares, tradeFor, spares, sparesValue } from "../src/engine/game.js";
import { isUnlocked } from "../src/engine/unlock.js";
import { chestCoins, emptyChest, takeGift } from "../src/engine/money.js";

const minute = 60000;

test("alla kort har text och känd sällsynthet", () => {
  for (const c of cards) assert.ok(c.text && config.weights[c.rarity], c.id);
});
const mid = () => 0.5; // vanligt kort utan tryckfel

test("paketet ger rätt antal kort ur sin samling", () => {
  assert.deepEqual(drawPack("sagoriket", mid).map(c => c.id), ["babajaga", "babajaga", "babajaga"]);
  assert.equal(drawPack("sagoriket", () => 0.999)[0].id, "kosjtjej");
  for (const set of Object.keys(config.packs)) assert.equal(drawPack(set, mid).length, config.packs[set].cards, set);
});
test("öppna kostar pengar och markerar nya kort", () => {
  const s = newGame(0);
  const r = openPack(s, "garden", mid);
  assert.equal(s.coins, config.startCoins - config.packs.garden.price);
  assert.deepEqual(r.events.map(e => e.isNew), [true, false, false]);
});
test("utan råd händer inget", () => {
  const s = { ...newGame(0), coins: 49 };
  assert.equal(openPack(s, "garden").ok, false);
  assert.equal(s.coins, 49);
});
test("säljvärdet beror på sällsynthet och samling, och ett av varje behålls", () => {
  const s = { ...newGame(0), coins: 0, owned: { domovoj: 3, babajaga: 2, zmej: 1 } };
  assert.equal(sparesValue(s), 2 * 10 + 50);
  sellSpares(s);
  assert.deepEqual([s.coins, s.owned.domovoj, s.owned.babajaga, s.owned.zmej], [70, 1, 1, 1]);
  assert.equal(sellSpares(s).ok, false);
});
test("tryckfel sparas för sig och går inte att sälja", () => {
  const s = newGame(0);
  const r = openPack(s, "garden", () => 0);
  assert.equal(r.events[0].misprint, "spegelvand");
  assert.deepEqual(s.misprints, { "domovoj:spegelvand": 3 });
  assert.deepEqual(s.owned, {});
  assert.equal(sellSpares(s).ok, false);
});
test("byte räknar bara dubbletter från lika dyra eller dyrare samlingar", () => {
  const s = { ...newGame(0), owned: { domovoj: 30, babajaga: 1 } };
  assert.equal(tradeFor(s, "eldfageln").ok, false);
  s.owned.babajaga = 9;
  assert.equal(tradeFor(s, "eldfageln").ok, true);
  assert.deepEqual([s.owned.babajaga, s.owned.domovoj, spares(s)], [1, 30, 29]);
  s.owned.babajaga = 9;
  assert.equal(tradeFor(s, "lesjij").ok, true); // Sagoriket räcker till Skogen
});
test("kistan fylls, har ett tak och sparar påbörjad tid", () => {
  const s = newGame(0);
  assert.equal(chestCoins(s, 4 * minute), 0);
  emptyChest(s, 7 * minute);
  assert.equal(s.coins, config.startCoins + 10);
  assert.equal(chestCoins(s, 10 * minute), 10);
  assert.equal(chestCoins(s, 10000 * minute), config.chest.max);
});
test("gåvan ges en gång per dag, även om klockan vrids tillbaka", () => {
  const s = newGame(0);
  assert.equal(takeGift(s, "2026-12-29").ok, true);
  assert.equal(takeGift(s, "2026-12-29").ok, false);
  assert.equal(takeGift(s, "2026-12-28").ok, false);
  assert.equal(takeGift(s, "2026-12-30").ok, true);
});

test("testmynt kan läggas till om och om igen, men inte när testläget är av", async () => {
  const { addTestCoins } = await import("../src/engine/money.js");
  const s = newGame(0);
  addTestCoins(s);
  addTestCoins(s);
  assert.equal(s.coins, config.startCoins + 2 * config.testMode.coins);
  config.testMode.enabled = false;
  assert.equal(addTestCoins(s).ok, false);
  config.testMode.enabled = true;
});

test("gudarna är hemliga tills alla andra kort är hittade", () => {
  const owned = Object.fromEntries(cards.filter(c => c.set !== "gudarna").map(c => [c.id, 1]));
  delete owned.kosjtjej;
  const s = { ...newGame(0), coins: 2000, owned };
  assert.equal(isUnlocked(s, "gudarna"), false);
  assert.equal(openPack(s, "gudarna", () => 0.5).ok, false);
  assert.equal(tradeFor(s, "perun").reason, "Kortet finns inte ännu");
  s.owned.kosjtjej = 1;
  assert.equal(openPack(s, "gudarna", () => 0.5).ok, true);
});
