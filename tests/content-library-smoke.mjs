import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../content-sections.js", import.meta.url), "utf8");
const quranSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

for (const slug of ["hadith", "adhkar", "dua", "tafsir", "seerah", "fiqh", "articles", "library"]) {
  assert.match(source, new RegExp(slug + ":"));
}
assert.match(source, /\.eq\("status", "published"\)/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "false"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "false"\)/);
assert.match(source, /textContent/);
assert.doesNotMatch(source, /\.innerHTML\s*=/);
assert.match(source, /text_en/);
assert.match(source, /title_en/);
assert.match(source, /summary_en/);
assert.match(source, /content\.title_en/);
assert.match(source, /content\.summary_en/);
assert.match(source, /key \+ "_en"/);
assert.match(source, /lang === "en"/);
assert.match(source, /content-library-search/);
assert.doesNotMatch(source, /function setupQuranFontControls/);
assert.match(source, /noopener noreferrer/);
assert.match(source, /\.range\(from, from \+ pageSize - 1\)/);
assert.doesNotMatch(source, /\.limit\(200\)/);
assert.match(worker, /islamiyat-pwa-v14-image-delivery/);
console.log("Islamiyat content-library smoke checks passed.");
