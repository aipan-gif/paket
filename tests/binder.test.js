import test from "node:test";
import assert from "node:assert/strict";
import { config } from "../src/config.js";
import { cards, sets } from "../src/content/cards.js";
import { binderPage, misprintPage } from "../src/engine/binder.js";

const many = Array.from({ length: 500 }, (_, i) => ({ id: "k" + i, set: i < 250 ? "a" : "b" }));
const state = { owned: { k0: 2, k9: 1, k300: 1 } };

test("många kort delas upp i sidor per samling", () => {
  const view = binderPage(state, many, "a", 1, 9);
  assert.deepEqual([view.pages, view.total, view.found, view.empty], [28, 250, 2, 0]);
  assert.deepEqual([view.slots[0].card.id, view.slots[0].number, view.slots[0].owned], ["k9", 10, 1]);
});
test("sista sidan har tomma fickor och sidnumret hålls inom gränserna", () => {
  const view = binderPage(state, many, "a", 999, 9);
  assert.deepEqual([view.page, view.slots.length, view.empty], [27, 7, 2]);
  assert.equal(binderPage(state, many, "a", -1, 9).page, 0);
  assert.equal(binderPage(state, many, "saknas", 0, 9).empty, 9);
});
test("alla kort har unikt id och känd samling och sällsynthet", () => {
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  for (const c of cards) assert.ok(sets[c.set] && config.weights[c.rarity] && c.name && c.text, c.id);
});

test("tryckfelssidan visar bara hittade tryckfel", () => {
  const view = misprintPage({ misprints: { "k3:felfargad": 2 } }, many, 0, 9);
  assert.deepEqual([view.found, view.slots[0].card.id, view.slots[0].misprint, view.slots[0].owned, view.empty],
    [1, "k3", "felfargad", 2, 8]);
});
