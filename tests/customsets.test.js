import test from "node:test";
import assert from "node:assert/strict";
import { allCards, series, useCustomSets } from "../src/content/catalog.js";
import { newGame, syncSets } from "../src/engine/state.js";
import { all } from "../src/engine/album.js";
import { deleteSet, exportSet, importSet, saveSet, setPrice } from "../src/engine/customsets.js";
import { buyPack, openPack } from "../src/engine/pack.js";

const draft = (rarity = "common") => ({ name: "Mitt set", cards: Array.from({ length: 6 }, (_, i) => ({ name: `K${i}`, rarity, image: null })) });
const create = (d = draft()) => {
  const state = { ...newGame(0), balanceOre: 1000000 };
  const result = saveSet([], d, () => "egen-a");
  useCustomSets(result.sets);
  result.apply(state);
  return { state, sets: result.sets };
};
test.afterEach(() => useCustomSets([]));

test("utkast kontrolleras", () => {
  for (const bad of [{ ...draft(), name: " " }, { ...draft(), cards: draft().cards.slice(1) }, draft("gud"), draft("toString")])
    assert.equal(saveSet([], bad).ok, false);
  const d = draft();
  d.cards[0].image = "https://exempel.se/bild.png";
  assert.equal(saveSet([], d).ok, false);
});
test("priset följer sällsyntheten", () => {
  assert.ok(setPrice(draft("common").cards) < 12000);
  assert.ok(setPrice(draft("legendary").cards) > 100000);
});
test("eget set går att köpa och öppna men ger inget mynt", () => {
  const { state } = create();
  for (let i = 0; i < 60; i++) { buyPack(state, "egen-a"); openPack(state, "egen-a"); }
  assert.equal(state.series["egen-a"].baseOwnedIds.length, 6);
  assert.equal(state.series["egen-a"].coinsAvailable, 0);
});
test("ändring behåller id:n och betalar tillbaka paket", () => {
  const { state, sets } = create();
  const before = state.balanceOre;
  buyPack(state, "egen-a");
  const next = { ...sets[0], cards: [...sets[0].cards.slice(1), { name: "Ny", rarity: "rare" }] };
  const result = saveSet(sets, next);
  result.apply(state);
  assert.deepEqual([result.sets[0].cards[0].id, result.sets[0].cards[5].id], ["egen-a-2", "egen-a-7"]);
  assert.deepEqual([state.balanceOre, state.packs["egen-a"]], [before, 0]);
});
test("borttagning tar bort korten ur albumet, och serien försvinner", () => {
  const { state, sets } = create();
  buyPack(state, "egen-a");
  openPack(state, "egen-a");
  state.bots.buySeries = "egen-a";
  const result = deleteSet(sets, "egen-a");
  useCustomSets(result.sets);
  result.apply(state);
  syncSets(state);
  assert.equal(state.bots.buySeries, "bogatyrer");
  assert.deepEqual([all(state).length, series["egen-a"], state.packs["egen-a"], allCards.length], [0, undefined, undefined, 78]);
});
test("setkoden går att dela", () => {
  const { sets } = create();
  assert.equal(importSet(exportSet(sets[0])).draft.cards.length, 6);
  assert.equal(importSet("skräp").ok, false);
});
