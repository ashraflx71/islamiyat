import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { indexedDB } from "fake-indexeddb";

const reference = readFileSync(new URL("../quran-uthmani-1.1.txt", import.meta.url), "utf8");
const referenceVerses = reference
  .split(/\r?\n/u)
  .filter(line => line.length > 0 && !line.startsWith("#"));
const simpleKeys = readFileSync(new URL("../quran-simple.txt", import.meta.url), "utf8")
  .split(/\r?\n/u)
  .map(line => line.match(/^(\d+)\|(\d+)\|/u))
  .filter(Boolean)
  .map(match => [Number(match[1]), Number(match[2])]);

assert.equal(referenceVerses.length, 6236);
assert.equal(simpleKeys.length, 6236);

const surahCounts = new Map();
const verses = referenceVerses.map((text, index) => {
  const [surah_number, ayah_number] = simpleKeys[index];
  surahCounts.set(surah_number, (surahCounts.get(surah_number) || 0) + 1);
  return { surah_number, ayah_number, text_uthmani: text };
});
const surahs = [...surahCounts].map(([surah_number, ayah_count]) => ({
  surah_number,
  ayah_count
}));
assert.equal(surahs.length, 114);

const window = { indexedDB };
const context = { window, indexedDB, console };
vm.runInNewContext(
  readFileSync(new URL("../offline-storage.js", import.meta.url), "utf8"),
  context,
  { filename: "offline-storage.js" }
);
const offlineStore = window.IslamiyatOfflineStore;
assert.ok(offlineStore, "Offline storage API must initialize");

assert.equal(
  await offlineStore.saveCompleteQuran(surahs, verses),
  true,
  "A complete Quran snapshot must commit successfully"
);

const savedSurahs = await offlineStore.getSurahs();
assert.equal(savedSurahs.length, 114, "All Surah records must be readable after reopening IndexedDB");

const savedVerses = [];
for (let surahNumber = 1; surahNumber <= 114; surahNumber += 1) {
  const rows = await offlineStore.getVerses(surahNumber);
  assert.equal(rows.length, surahCounts.get(surahNumber), "Each Surah must retain its complete verse count");
  savedVerses.push(...rows);
}
assert.equal(savedVerses.length, 6236, "All 6,236 verses must survive database close and reopen");
assert.equal(savedVerses[0].text_uthmani, referenceVerses[0], "Stored verse text must remain verbatim");
assert.equal(savedVerses.at(-1).text_uthmani, referenceVerses.at(-1), "The final stored verse must remain verbatim");

assert.equal(offlineStore.version, 3, "The storage API must identify the isolated snapshot schema");

// Legacy per-Surah writers continue to use the legacy stores and cannot alter
// the isolated complete snapshot. A pre-v3 client is also prevented from
// opening the upgraded database and writing into the old schema.
await offlineStore.saveVerses([{
  surah_number: 1,
  ayah_number: 1,
  text_uthmani: "LEGACY WRITE MUST NOT REPLACE THE COMPLETE SNAPSHOT"
}]);
const afterLegacyWrite = await offlineStore.getVerses(1);
assert.equal(afterLegacyWrite[0].text_uthmani, referenceVerses[0]);

const oldClientOpen = new Promise((resolve, reject) => {
  const request = indexedDB.open("islamiyat-offline", 2);
  request.onsuccess = () => {
    request.result.close();
    resolve("opened");
  };
  request.onerror = () => reject(request.error);
});
await assert.rejects(oldClientOpen, error => error?.name === "VersionError");


// A missing compound key causes a real IndexedDB DataError after clears and
// writes have been queued. The transaction must abort and preserve the prior
// complete snapshot instead of leaving a partial replacement.
const brokenVerses = verses.map((verse, index) =>
  index === 10 ? { surah_number: verse.surah_number, text_uthmani: verse.text_uthmani } : verse
);
await assert.rejects(
  offlineStore.saveCompleteQuran(surahs, brokenVerses),
  "A malformed verse must reject the complete-save operation"
);

const afterAbort = [];
for (let surahNumber = 1; surahNumber <= 114; surahNumber += 1) {
  afterAbort.push(...await offlineStore.getVerses(surahNumber));
}
assert.equal(afterAbort.length, 6236, "An aborted replacement must preserve the previous complete dataset");
assert.equal(afterAbort[0].text_uthmani, referenceVerses[0]);
assert.equal(afterAbort.at(-1).text_uthmani, referenceVerses.at(-1));

await assert.rejects(
  offlineStore.saveCompleteQuran(surahs.slice(0, 113), verses),
  "Incomplete datasets must be rejected before any transaction"
);

console.log("IndexedDB complete-Quran integration checks passed: 6,236 verses, reopen, abort rollback.");
