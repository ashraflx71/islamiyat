import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sw = readFileSync(resolve(root, "sw.js"), "utf8");
const html = readFileSync(resolve(root, "index.html"), "utf8");

test("offline worker precaches the complete Quran application shell", () => {
  for (const path of [
    "./index.html",
    "./offline-storage.js?v=20261211-complete-quran-isolated-v3",
    "./quran-integrity.js?v=20261211-tanzil-reference-v2",
    "./quran-uthmani-1.1.txt",
    "./app.js?v=20261211-quran-offline-shell-ready-v3",
    "./pwa.js?v=20261204-simple-download-guide-v1"
  ]) assert.ok(sw.includes(path), "missing offline shell resource: " + path);
  assert.match(sw, /await cache\.addAll\(CORE_FILES\)/);
});

test("optional offline assets cannot prevent the service worker installation", () => {
  assert.match(sw, /Promise\.allSettled\(OPTIONAL_FILES\.map\(path => cache\.add\(path\)\)\)/);
});

test("offline navigation falls back to the cached home page", () => {
  assert.match(sw, /request\.mode === "navigate"/);
  assert.match(sw, /await cache\.match\("\.\/index\.html"\)/);
});

test("application scripts and styles remain available offline from cache", () => {
  assert.match(sw, /\["script", "style"\]\.includes\(request\.destination\)/);
  assert.match(sw, /await cache\.match\(request, \{ ignoreSearch: true \}\)/);
  assert.match(sw, /App resource unavailable offline/);
});

test("cache writes complete before successful navigation responses are returned", () => {
  assert.match(sw, /await cacheSuccessfulResponse\(cache, request, response\)/);
  assert.match(sw, /async function cacheSuccessfulResponse/);
});

test("complete Quran offline storage uses one atomic IndexedDB transaction", () => {
  const storage = readFileSync(resolve(root, "offline-storage.js"), "utf8");
  assert.match(storage, /async function saveCompleteQuran\(surahs, verses\)/);
  assert.match(storage, /surahs\.length !== 114/);
  assert.match(storage, /verses\.length !== 6236/);
  assert.match(storage, /database\.transaction\(\[COMPLETE_SURAH_STORE, COMPLETE_VERSE_STORE\], "readwrite"\)/);
  assert.match(storage, /transaction\.abort\(\)/, "A failed write must abort the whole local Quran transaction");
  assert.match(storage, /surahStore\.clear\(\)/, "A complete save must remove stale Surah records");
  assert.match(storage, /verseStore\.clear\(\)/, "A complete save must remove stale verse records");
  assert.match(storage, /saveCompleteQuran,/);
});

test("Quran local storage loads before the app and its Quran reader", () => {
  const storage = html.indexOf('await loadScript("offline-storage.js?v=20261211-complete-quran-isolated-v3")');
  const app = html.indexOf('await loadScript("app.js?v=20261211-quran-offline-shell-ready-v3")');
  assert.ok(storage >= 0 && app > storage);
});

console.log("Islamiyat offline PWA tests passed.");

test("complete Quran save state and result survive Quran browser rerenders", () => {
  const app = readFileSync(resolve(root, "app.js"), "utf8");
  assert.match(app, /completeQuranSaveState: \{ inProgress: false, stage: "idle", checked: 0 \}/);
  assert.match(app, /updateCompleteQuranSaveUI\(\)/);
  assert.match(app, /quran-full-offline-status/);
  const start = app.indexOf('fullOfflineButton.addEventListener("click", async () => {');
  const end = app.indexOf('fullDownloadButton.addEventListener("click", async () => {', start);
  assert.ok(start >= 0 && end > start, "complete-save handler must remain present");
  const handler = app.slice(start, end);
  assert.match(handler, /this\.completeQuranSaveState\.inProgress/);
  assert.doesNotMatch(handler, /\bstatus\.textContent\s*=/, "Surah loading must not overwrite complete-save status");
  assert.match(handler, /this\.updateCompleteQuranSaveUI\(\)/);
});

test("service worker installs a version-locked complete Quran app shell", () => {
  const app = readFileSync(resolve(root, "app.js"), "utf8");
  const storage = readFileSync(resolve(root, "offline-storage.js"), "utf8");
  assert.match(sw, /islamiyat-pwa-v39-quran-storage-isolated-shell-ready/);
  assert.ok(sw.includes("./offline-storage.js?v=20261211-complete-quran-isolated-v3"));
  assert.ok(sw.includes("./app.js?v=20261211-quran-offline-shell-ready-v3"));
  assert.ok(html.includes("offline-storage.js?v=20261211-complete-quran-isolated-v3"));
  assert.ok(html.includes("app.js?v=20261211-quran-offline-shell-ready-v3"));
  assert.match(app, /updateCompleteQuranSaveUI/);
  assert.match(storage, /async function saveCompleteQuran/);
  assert.match(storage, /version: STORAGE_API_VERSION/);
  assert.match(storage, /COMPLETE_SURAH_STORE/);
  assert.match(storage, /COMPLETE_VERSE_STORE/);
  assert.match(sw, /GET_SHELL_STATUS/);
  assert.match(sw, /missing\.length === 0/);
  assert.match(app, /getOfflineShellReadiness/);
  assert.match(app, /saved-online-only/);
  assert.match(app, /requiredOfflineShellCache/);
  assert.match(app, /shellStatus\?\.ready && shellStatus\.cacheName === this\.requiredOfflineShellCache/);
  assert.match(app, /Close older Islamiyat tabs/);
});

test("the verbatim Tanzil Uthmani reference is part of the offline application shell", () => {
  const reference = readFileSync(resolve(root, "quran-uthmani-1.1.txt"), "utf8");
  const verses = reference.split(/\r?\n/u).filter(line => line.length > 0 && !line.startsWith("#"));
  assert.equal(verses.length, 6236);
  assert.ok(reference.includes("Tanzil Quran Text (Uthmani, Version 1.1)"));
  assert.ok(reference.includes("CHANGING IT IS NOT ALLOWED"));
  assert.match(sw, /quran-uthmani-1\.1\.txt/);
  assert.match(sw, /quran-integrity\.js\?v=20261211-tanzil-reference-v2/);
});
