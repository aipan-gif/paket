import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
import { cards } from "../src/content/cards.js";
import { drawPack } from "../src/engine/pack.js";
import { newGame, openPack, sellSpares, tradeFor, spares } from "../src/engine/game.js";
import { chestCoins, emptyChest, takeGift } from "../src/engine/money.js";

const minute = 60000;

test("alla kort har text och känd sällsynthet", () => {
  for (const c of cards) assert.ok(c.text && config.weights[c.rarity], c.id);
});
test("paketet ger rätt antal kort, låg slump ger vanliga", () => {
  assert.deepEqual(drawPack("sagor", () => 0), ["babajaga", "babajaga", "babajaga"]);
  assert.equal(drawPack("sagor", () => 0.999)[0], "kosjtjej");
});
test("öppna kostar pengar och markerar nya kort", () => {
  const s = newGame(0);
  const r = openPack(s, "sagor", () => 0);
  assert.equal(s.coins, config.startCoins - 100);
  assert.deepEqual(r.events.map(e => e.isNew), [true, false, false]);
});
test("utan råd händer inget", () => {
  const s = { ...newGame(0), coins: 99 };
  assert.equal(openPack(s, "sagor").ok, false);
  assert.equal(s.coins, 99);
});
test("försäljning behåller ett av varje", () => {
  const s = { ...newGame(0), coins: 0, owned: { babajaga: 3, zmej: 1 } };
  sellSpares(s);
  assert.deepEqual([s.coins, s.owned.babajaga, s.owned.zmej], [20, 1, 1]);
  assert.equal(sellSpares(s).ok, false);
});
test("byte ger saknat kort och tar de billigaste dubbletterna", () => {
  const s = { ...newGame(0), owned: { babajaga: 6, zmej: 2 } };
  assert.equal(tradeFor(s, "eldfageln").ok, false);
  s.owned.babajaga = 9;
  assert.equal(tradeFor(s, "eldfageln").ok, true);
  assert.deepEqual([s.owned.babajaga, s.owned.zmej, s.owned.eldfageln, spares(s)], [1, 2, 1, 1]);
  assert.equal(tradeFor(s, "eldfageln").ok, false);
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
