import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../content-sections.js", import.meta.url), "utf8");
const quranSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const styles = readFileSync(new URL("../style.css", import.meta.url), "utf8");

for (const slug of ["hadith", "adhkar", "dua", "tafsir", "seerah", "fiqh", "articles", "library"]) {
  assert.match(source, new RegExp(slug + ":"));
}
assert.match(source, /\.eq\("status", "published"\)/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "false"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "false"\)/);
assert.match(source, /textContent/);
assert.match(styles, /ACCESSIBILITY REFRESH/);
assert.match(styles, /\.content-entry \.content-body[\s\S]*?font-size: 19px/);
assert.match(styles, /\.category-card h3 \{ font-size: 21px/);
assert.match(quranSource, /const minimum = 26;/);
assert.match(quranSource, /const maximum = 46;/);
assert.match(quranSource, /const defaultSize = 36;/);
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

// Image-cache recovery contract: only successful image responses are cached.
assert.match(worker, /islamiyat-pwa-v17-readable-sections/);
assert.match(worker, /islamiyat-pwa-images-v3/);
assert.match(worker, /if \(response\.ok\)\s*\{/);
assert.doesNotMatch(worker, /response\.type === "opaque"/);

// The home page must retain separate category photographs and local fallbacks.
const categoryImages = [...html.matchAll(/<img class="category-photo"[^>]+>/g)].map(match => match[0]);
assert.equal(categoryImages.length, 10);
assert.equal(categoryImages.filter(tag => tag.includes("onerror=") && tag.includes("./assets/islamic/")).length, 10);

console.log("Islamiyat content-library and image-cache smoke checks passed.");
