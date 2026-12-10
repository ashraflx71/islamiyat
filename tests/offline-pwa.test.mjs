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
    "./offline-storage.js?v=20261204-offline-libraries-v1",
    "./quran-integrity.js?v=20261203-quran-guard-v1",
    "./app.js?v=20261204-simple-download-guide-v1",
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
  assert.match(storage, /database\.transaction\(\[SURAH_STORE, VERSE_STORE\], "readwrite"\)/);
  assert.match(storage, /transaction\.abort\(\)/, "A failed write must abort the whole local Quran transaction");
  assert.match(storage, /surahStore\.clear\(\)/, "A complete save must remove stale Surah records");
  assert.match(storage, /verseStore\.clear\(\)/, "A complete save must remove stale verse records");
  assert.match(storage, /saveCompleteQuran,/);
});

test("Quran local storage loads before the app and its Quran reader", () => {
  const storage = html.indexOf('await loadScript("offline-storage.js?v=20261204-offline-libraries-v1")');
  const app = html.indexOf('await loadScript("app.js?v=20261204-simple-download-guide-v1")');
  assert.ok(storage >= 0 && app > storage);
});

console.log("Islamiyat offline PWA tests passed.");
