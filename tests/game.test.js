import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
import { godCards } from "../src/content/catalog.js";
import { baseCards, series } from "../src/content/library.js";
import { newGame, parseSave, serialize } from "../src/engine/state.js";
import { addInstance, excess, owned, tradeFor, mintCoins } from "../src/engine/album.js";
import { botTick, buyingPaused, upgradeBots } from "../src/engine/bots.js";
import { cashOut, comboBps, feed, settleExpired } from "../src/engine/combo.js";
import { emptyChest, takeGift } from "../src/engine/income.js";
import { applyBps, formatOre, spend, earn } from "../src/engine/money.js";
import { buyPack, createInstance, openPack } from "../src/engine/pack.js";
import { cryptoRng } from "../src/engine/random.js";
import { performRitual } from "../src/engine/ritual.js";
import { buyToploaders, toggleSleeve } from "../src/engine/toploader.js";
import { albumSlots, paginate } from "../src/engine/binder.js";

const card = id => baseCards.find(c => c.id === id);
const plain = { finish: "standard", misprint: null, rng: () => 0 };
const give = (s, id, extra = {}) => {
  const instance = createInstance(s, card(id), { ...plain, ...extra });
  addInstance(s, instance);
  return instance;
};
const fillSeries = (s, seriesId) =>
  baseCards.filter(c => c.seriesId === seriesId).forEach(c => give(s, c.id));

test("sex serier med tolv grundkort var och unika id", () => {
  assert.equal(Object.keys(series).length, 6);
  for (const id of Object.keys(series)) assert.equal(baseCards.filter(c => c.seriesId === id).length, 12, id);
  assert.equal(new Set([...baseCards, ...godCards].map(c => c.id)).size, 78);
});
test("pengar räknas i hela ören och negativa belopp avvisas", () => {
  assert.equal(applyBps(1001, 25000), 2503);
  assert.equal(applyBps(3, 15000), 5);
  assert.equal(formatOre(12093), "120,93 kr");
  const s = newGame(0);
  assert.equal(spend(s, -1), false);
  assert.equal(earn(s, 1.5), false);
  assert.equal(s.balanceOre, 12000);
});
test("priset slumpas inom sällsynthetens gränser och finish multiplicerar", () => {
  const s = newGame(0);
  for (const rarity of Object.keys(config.priceRangeOre)) {
    const c = baseCards.find(b => b.rarity === rarity),
      [min, max] = config.priceRangeOre[rarity];
    for (let i = 0; i < 200; i++) {
      const k = createInstance(s, c, { rng: cryptoRng });
      assert.ok(Number.isSafeInteger(k.sellPriceOre) && k.basePriceOre >= min && k.basePriceOre <= max);
      assert.equal(k.sellPriceOre, applyBps(k.basePriceOre, config.finishBps[k.finish]));
    }
    assert.equal(createInstance(s, c, { ...plain, rng: () => max - min }).basePriceOre, max);
  }
});
test("köp och öppna paket, inget saldo ger inget paket", () => {
  const s = newGame(0);
  assert.equal(openPack(s, "sagor").ok, false);
  assert.equal(buyPack(s, "sagor").ok, true);
  assert.equal(buyPack(s, "sagor").ok, false);
  assert.equal(openPack(s, "sagor").events.length, config.cardsPerPack);
  assert.equal(s.packs.sagor, 0);
});
test("samma instanceId läggs inte in två gånger", () => {
  const s = newGame(0),
    k = give(s, "sagor-1");
  assert.equal(addInstance(s, { ...k }), false);
  assert.equal(owned(s, "sagor-1").length, 1);
});
test("tryckfel kan varken säljas, matas in eller säljas av robot", () => {
  const s = newGame(0);
  const a = give(s, "sagor-1", { misprint: "cmyk" }),
    b = give(s, "sagor-1", { misprint: "cmyk" });
  give(s, "sagor-1");
  assert.equal(excess(s).length, 0);
  assert.deepEqual(
    excess(s, false).map(c => c.misprint),
    [null]
  );
  assert.equal(feed(s, a.instanceId, 0).ok, false);
  assert.equal(feed(s, b.instanceId, 0, false).ok, false);
  assert.equal(owned(s, "sagor-1").length, 1);
});
test("komboräkning, utgången tid och tom kö", () => {
  assert.equal(cashOut(newGame(0)).ok, false);
  assert.deepEqual([comboBps(1), comboBps(3), comboBps(999)], [10000, 10500, 15000]);
  const s = newGame(0);
  for (let i = 0; i < 4; i++) give(s, "sagor-7"); // 10,00 kr styck
  const [a, b, c] = excess(s);
  feed(s, a.instanceId, 0);
  feed(s, b.instanceId, 1000);
  assert.equal(settleExpired(s, 4999).events.length, 0);
  feed(s, c.instanceId, 6000); // första kön har gått ut och betalats
  assert.equal(s.balanceOre, 12000 + 2050);
  assert.equal(s.combo.count, 1);
  settleExpired(s, 20000);
  assert.deepEqual([s.balanceOre, s.combo.queuedOre], [15050, 0]);
});
test("myntet präglas en gång och tryckfel räknas inte", () => {
  const s = newGame(0);
  baseCards
    .filter(c => c.seriesId === "vatten")
    .slice(1)
    .forEach(c => give(s, c.id));
  give(s, "vatten-1", { misprint: "inverted" });
  assert.equal(s.series.vatten.coinsAvailable, 0);
  give(s, "vatten-1");
  mintCoins(s);
  give(s, "vatten-1");
  assert.equal(s.series.vatten.coinsAvailable, 1);
});
test("ritualen drar ett mynt och ger ett gudakort först", () => {
  const s = newGame(0);
  assert.equal(performRitual(s, "vatten").ok, false);
  fillSeries(s, "vatten");
  s.balanceOre = 0;
  assert.equal(performRitual(s, "vatten", { sacrifice: "ore" }).ok, false);
  assert.equal(s.series.vatten.coinsAvailable, 1);
  const r = performRitual(s, "vatten");
  assert.equal(r.events[0].instance.isGodCard, true);
  assert.equal(performRitual(s, "vatten").ok, false);
});
test("byte tar dubbletter ur samma serie", () => {
  const s = newGame(0);
  for (let i = 0; i < 9; i++) give(s, "sagor-7");
  const make = c => createInstance(s, c, plain);
  assert.equal(tradeFor(s, "vatten-3", make).ok, false);
  assert.equal(tradeFor(s, "sagor-4", make).ok, true);
  assert.equal(owned(s, "sagor-7").length, 1);
});
test("toploader skyddar mot försäljning", () => {
  const s = { ...newGame(0), balanceOre: 25000 };
  const a = give(s, "sagor-1");
  give(s, "sagor-1");
  buyToploaders(s);
  toggleSleeve(s, a.instanceId);
  assert.ok(!excess(s, false).some(c => c.instanceId === a.instanceId));
  toggleSleeve(s, a.instanceId);
  assert.equal(s.toploaders, 1);
});
test("robotarna följer nivå, paus och behåll-ett", () => {
  const s = { ...newGame(0), balanceOre: 1000000 };
  s.bots.autoBuyEnabled = s.bots.autoOpenEnabled = s.bots.autoFeedEnabled = true;
  assert.equal(botTick(s).events.length, 0);
  upgradeBots(s);
  upgradeBots(s);
  upgradeBots(s);
  give(s, "sagor-1", { misprint: "cmyk" });
  for (let i = 0; i < 40; i++) botTick(s, { now: i * 1000 });
  cashOut(s);
  assert.equal(s.album["sagor-1"].filter(c => c.misprint).length >= 1, true);
  s.bots.autoBuyEnabled = s.bots.autoOpenEnabled = false;
  while (excess(s).length) botTick(s, { now: 100000 });
  const keys = Object.values(s.album)
    .flat()
    .filter(c => !c.misprint)
    .map(c => `${c.cardId}:${c.finish}`);
  assert.equal(new Set(keys).size, keys.length); // exakt ett kvar av varje
  assert.ok(Number.isSafeInteger(s.balanceOre));
});
test("sparning överlever omladdning, trasig data förkastas", () => {
  const s = newGame(0);
  fillSeries(s, "sodern");
  give(s, "sodern-1", { misprint: "cmyk", finish: "hologram" });
  const god = createInstance(s, godCards[0], plain);
  addInstance(s, god);
  assert.deepEqual(parseSave(serialize(s), 0), s);
  for (const bad of [
    "{",
    "null",
    "{}",
    JSON.stringify({ ...s, balanceOre: -1 }),
    JSON.stringify({ ...s, album: null })
  ])
    assert.equal(parseSave(bad, 0), null, bad);
});
test("gåva och kista", () => {
  const s = newGame(0);
  takeGift(s, "2026-12-29");
  assert.equal(takeGift(s, "2026-12-29").ok, false);
  emptyChest(s, 7 * 60000);
  assert.equal(s.balanceOre, 33000);
});
test("albumet delas i sidor", () => {
  const s = newGame(0);
  assert.deepEqual(
    [albumSlots(s, "base", "sagor").length, albumSlots(s, "gods").length, albumSlots(s, "misprints").length],
    [12, 6, 0]
  );
  assert.deepEqual([paginate(albumSlots(s, "base", "sagor"), 9).page, paginate([], 3).pages], [1, 1]);
});

test("sparningen är kompakt, gamla sparningar läses och trasiga rader förkastas", () => {
  const s = newGame(0);
  for (let i = 0; i < 100; i++) give(s, "sagor-7");
  assert.ok(serialize(s).length < JSON.stringify(s).length / 3);
  const old = JSON.stringify({ ...s, schemaVersion: 1 });
  assert.deepEqual(parseSave(old, 0), s);
  assert.equal(parseSave(serialize(s).replace("[[1,", "[[-1,"), 0), null);
});

test("roboten slutar köpa när för många dubbletter väntar, och börjar igen", () => {
  const s = newGame(0);
  s.balanceOre = 10000000;
  s.bots.level = 5;
  s.bots.autoBuyEnabled = true;
  const card = baseCards[0];
  const add = () => addInstance(s, createInstance(s, card, { finish: "standard", misprint: null }));
  for (let i = 0; i < config.bots.maxSpares; i++) add(); // ett behålls, så en dubblett under gränsen
  assert.equal(buyingPaused(s), false);
  add();
  assert.equal(buyingPaused(s), true);
  assert.equal(botTick(s).events.length, 0);
  feed(s, excess(s)[0].instanceId, 0);
  assert.equal(botTick(s).events[0].type, "bought");
});
