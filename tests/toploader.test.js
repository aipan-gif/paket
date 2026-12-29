import test from "node:test";
import assert from "node:assert/strict";
import { newGame } from "../src/engine/game.js";
import { buyToploaders, insertCard, removeCard } from "../src/engine/toploader.js";

test("en kostar 250 och tio kostar 2000", () => {
  const s = { ...newGame(0), coins: 2250 };
  buyToploaders(s, true);
  buyToploaders(s);
  assert.deepEqual([s.coins, s.toploaders], [0, 11]);
  assert.equal(buyToploaders(s).ok, false);
});
test("bara ägda, fina kort får plats, och toploadern går att flytta", () => {
  const s = { ...newGame(0), toploaders: 1, owned: { babajaga: 1, zmej: 1, kosjtjej: 1 } };
  assert.equal(insertCard(s, "babajaga").ok, false);
  assert.equal(insertCard(s, "eldfageln").ok, false);
  assert.equal(insertCard(s, "zmej").ok, true);
  assert.equal(insertCard(s, "zmej").ok, false);
  assert.equal(insertCard(s, "kosjtjej").ok, false);
  removeCard(s, "zmej");
  assert.equal(insertCard(s, "kosjtjej").ok, true);
  assert.equal(removeCard(s, "zmej").ok, false);
});
