import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../content-sections.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

for (const slug of ["hadith", "adhkar", "dua", "tafsir", "seerah", "fiqh", "articles", "library"]) {
  assert.match(source, new RegExp(slug + ":"));
}
assert.match(source, /\.eq\("status", "published"\)/);
assert.match(source, /textContent/);
assert.doesNotMatch(source, /\.innerHTML\s*=/);
assert.match(source, /text_en/);
assert.match(source, /content-library-search/);
assert.match(source, /noopener noreferrer/);
assert.match(worker, /islamiyat-pwa-v3/);
console.log("Islamiyat content-library smoke checks passed.");
