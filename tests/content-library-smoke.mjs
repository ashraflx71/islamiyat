import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../content-sections.js", import.meta.url), "utf8");
const quranSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const worker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const styles = readFileSync(new URL("../style.css", import.meta.url), "utf8");
const offlineStorage = readFileSync(new URL("../offline-storage.js", import.meta.url), "utf8");
const expansionDrafts = readFileSync(new URL("../supabase/seed/fourth-content-expansion-drafts.sql", import.meta.url), "utf8");

for (const slug of ["hadith", "adhkar", "dua", "tafsir", "seerah", "fiqh", "articles", "library"]) {
  assert.match(source, new RegExp(slug + ":"));
}
assert.match(source, /\.eq\("status", "published"\)/);

// The expansion pack must add sourced hadith and articles as unpublished drafts only.
assert.match(expansionDrafts, /"category_slug":"hadith"/);
assert.match(expansionDrafts, /"category_slug":"articles"/);
assert.match(expansionDrafts, /"source_url":"https:\/\/sunnah\.com\//);
assert.match(expansionDrafts, /"source_url":"https:\/\/quran\.com\//);
assert.match(expansionDrafts, /authenticity_status text/);
assert.match(expansionDrafts, /s\.authenticity_status,\x27draft\x27,NULL/);
assert.doesNotMatch(expansionDrafts, /\x27published\x27/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /quranContainer\.setAttribute\("aria-busy", "false"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "true"\)/);
assert.match(quranSource, /container\.setAttribute\("aria-busy", "false"\)/);
assert.match(source, /textContent/);
assert.match(styles, /@media \(max-width: 520px\)/);
assert.match(styles, /\.content-section/);
assert.match(styles, /\.content-entry/);
assert.match(styles, /\.category-card/);
assert.match(quranSource, /const minimum = 22;/);
assert.match(quranSource, /const maximum = 40;/);
assert.match(quranSource, /const defaultSize = 30;/);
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
assert.match(worker, /islamiyat-pwa-v[0-9]+-[a-z0-9-]+/);
assert.match(worker, /islamiyat-pwa-images-v4/);
assert.match(worker, /\.\/quran-integrity\.js/);
assert.ok(html.includes("app.js?v=20261211-complete-quran-ui-v2"));
assert.match(worker, /!response\.ok/);
assert.match(worker, /cacheSuccessfulResponse/);
assert.doesNotMatch(worker, /response\.type === "opaque"/);

// The home page must retain separate category photographs and local fallbacks.
const categoryImages = [...html.matchAll(/<img class="category-photo"[^>]+>/g)].map(match => match[0]);
assert.equal(categoryImages.length, 10);
assert.equal(categoryImages.filter(tag => tag.includes("onerror=") && tag.includes("./assets/islamic/")).length, 10);

const videoStudio = readFileSync(new URL("../video-studio.html", import.meta.url), "utf8");
assert.ok(html.includes("app.js?v=20261211-complete-quran-ui-v2"));
assert.match(html, /استوديو الفيديو الإسلامي/);
assert.match(videoStudio, /id="video-canvas"/);
assert.match(videoStudio, /id="export-button"/);

assert.match(source, /function mergeJusticeArticles\(items\)/);
assert.match(source, /سورة النحل، الآية 90/);
assert.doesNotMatch(source, /item\.authenticity_status\]\s*\.filter/);
assert.match(source, /content-source-reference/);
assert.match(source, /openReference/);
assert.match(quranSource, /quran-surah-search/);
assert.match(quranSource, /t\.searchSurah/);
assert.match(styles, /\.quran-surah-search/);
assert.ok(html.includes("content-sections.js?v=20261204-offline-libraries-v1"));
assert.match(html, /app\\.js\\?v=20261211-complete-quran-ui-v2/);

// Offline storage must be available before content libraries initialize and before Quran app startup.
const storageLoad = html.indexOf('await loadScript("offline-storage.js?v=20261211-complete-quran-atomic-v2")');
const librariesLoad = html.indexOf('await loadScript("content-sections.js?v=20261204-offline-libraries-v1")');
const quranAppLoad = html.indexOf('await loadScript("app.js?v=20261211-complete-quran-ui-v2")');
assert.ok(storageLoad >= 0 && librariesLoad > storageLoad && quranAppLoad > librariesLoad,
  "offline storage must load before content libraries and the Quran app");
assert.ok(worker.includes("./offline-storage.js?v=20261211-complete-quran-atomic-v2"));
assert.ok(worker.includes("./quran-integrity.js?v=20261211-tanzil-reference-v2"));
assert.ok(worker.includes("./quran-uthmani-1.1.txt"));
assert.match(quranSource, /IslamiyatOfflineStore\?\.saveVerses/);
assert.match(quranSource, /IslamiyatOfflineStore\?\.getVerses/);
assert.match(offlineStorage, /indexedDB\.open\(DATABASE_NAME, DATABASE_VERSION\)/);
assert.match(offlineStorage, /const LIBRARY_STORE = "libraries"/);
assert.match(offlineStorage, /async function saveLibrary\(slug, items\)/);
assert.match(offlineStorage, /async function getLibrary\(slug\)/);
assert.match(source, /showCachedLibraries\(containers, cachedBySlug\)/);
assert.match(source, /offlineStore\.saveLibrary\(slug, matches\)/);
assert.match(source, /offlineStore\.getLibrary\(slug\)/);
assert.match(source, /containers\.filter\(container => !cachedBySlug\.has/);
assert.match(offlineStorage, /createIndex\("by_surah"/);

console.log("Islamiyat content-library, image-cache and offline Quran smoke checks passed.");
