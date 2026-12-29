import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { allCards } from "../src/content/library.js";

const folder = new URL("../assets/cards/", import.meta.url);

test("varje kort står i bildlistan", () => {
  const readme = readFileSync(new URL("README.md", folder), "utf8");
  for (const card of allCards) assert.ok(readme.includes(`| ${card.id}.webp | ${card.name} |`), card.id);
});
test("varje bildfil hör till ett kort, så att felstavade namn upptäcks", () => {
  const known = new Set(allCards.map(card => `${card.id}.webp`));
  for (const file of readdirSync(folder)) assert.ok(file === "README.md" || known.has(file), file);
});
