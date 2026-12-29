// Vaktar uppdelningen, så att koden går att överblicka även senare.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../src/", import.meta.url);
const files = readdirSync(root, { recursive: true }).filter(file => file.endsWith(".js"));
const read = file => readFileSync(new URL(file.replaceAll("\\", "/"), root), "utf8");
const lines = file => read(file).split("\n");

test("inga långa rader eller stora filer", () => {
  for (const file of files) {
    assert.ok(lines(file).length <= 160, `${file} är för stor, dela den`);
    lines(file).forEach((line, i) => assert.ok(line.length <= 120, `${file} rad ${i + 1} är för lång`));
  }
});
test("reglerna rör aldrig skärm eller lagring, och bara library läser katalogens serier och kort", () => {
  for (const file of files.filter(f => f.startsWith("engine"))) {
    assert.ok(!/\bdocument\.|\blocalStorage\b|\.\.\/(ui|app)\//.test(read(file)), file);
  }
  for (const file of files.filter(f => !f.startsWith("content"))) {
    for (const [, names] of read(file).matchAll(/import \{([^}]*)\} from "[^"]*content\/catalog\.js"/g))
      assert.ok(!/\b(series|baseCards|allCards)\b/.test(names), `${file} ska använda library.js`);
  }
});
