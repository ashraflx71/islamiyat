import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";

const helperSource = readFileSync(new URL("../quran-integrity.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const reference = readFileSync(new URL("../quran-uthmani-1.1.txt", import.meta.url), "utf8");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(helperSource, sandbox, { filename: "quran-integrity.js" });

const validate = sandbox.IslamiyatQuranIntegrity.validateVerses;
const validVerses = [
  { ayah_number: 1, text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  { ayah_number: 2, text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
];

assert.equal(validate(validVerses, 2).valid, true, "Complete ordered Quran text must pass");
assert.equal(validate(validVerses.slice(0, 1), 2).reason, "count", "Missing verses must fail");
assert.equal(validate([validVerses[0], { ...validVerses[1], ayah_number: 3 }], 2).reason, "sequence", "Out-of-order or duplicated numbering must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "" }], 1).reason, "text", "Blank verse text must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "بِسْمِ \uFFFD اللَّهِ" }], 1).reason, "text", "Replacement characters must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "۞ ۞" }], 1).reason, "text", "Invisible-only text must fail");
assert.match(app, /IslamiyatQuranIntegrity\?\.validateVerses\(data, surah\.ayah_count\)/, "The Quran renderer must use the tested integrity validator");
assert.match(app, /if \(!integrity\?\.valid\)[\s\S]*?status\.textContent = t\.quranTextIntegrityError;[\s\S]*?return;/, "The renderer must stop when validation fails");
const compare = sandbox.IslamiyatQuranIntegrity.compareVersesToReference;
assert.equal(
  createHash("sha256").update(reference, "utf8").digest("hex"),
  "ac0724796cbbda0f4801470fbbd11d0f3c5802067bae0493466d0128b0c667af",
  "The bundled Tanzil Uthmani 1.1 reference must remain byte-for-byte unchanged"
);
const referenceLines = reference.split(/\r?\n/u).filter(line => line.length > 0 && !line.startsWith("#"));
assert.equal(referenceLines.length, 6236, "The independent reference must contain all 6,236 verses");
const simpleKeys = readFileSync(new URL("../quran-simple.txt", import.meta.url), "utf8")
  .split(/\r?\n/u)
  .map(line => line.match(/^(\d+)\|(\d+)\|/u))
  .filter(Boolean)
  .map(match => [Number(match[1]), Number(match[2])]);
assert.equal(simpleKeys.length, 6236, "The simple file is used only to map stable Surah/Ayah identifiers");
const surahCounts = new Map();
const fullReferenceRows = referenceLines.map((text, index) => {
  const [surah_number, ayah_number] = simpleKeys[index];
  surahCounts.set(surah_number, (surahCounts.get(surah_number) || 0) + 1);
  return { surah_number, ayah_number, text_uthmani: text };
});
const fullReferenceSurahs = [...surahCounts].map(([surah_number, ayah_count]) => ({ surah_number, ayah_count }));
assert.equal(fullReferenceSurahs.length, 114);
assert.deepEqual(
  JSON.parse(JSON.stringify(compare(fullReferenceRows, fullReferenceSurahs, reference))),
  { valid: true, compared: 6236 },
  "All 6,236 reference verses must pass ordered full-dataset comparison"
);
const changedFullReferenceRows = fullReferenceRows.map((verse, index) =>
  index === 0 ? { ...verse, text_uthmani: verse.text_uthmani.replace("بِسْمِ", "بِزْمِ") } : verse
);
assert.equal(
  compare(changedFullReferenceRows, fullReferenceSurahs, reference).reason,
  "reference-text",
  "A single changed verse in the full dataset must fail closed"
);

assert.ok(reference.includes("Tanzil Quran Text (Uthmani, Version 1.1)"));
assert.ok(reference.includes("CHANGING IT IS NOT ALLOWED"));
const referenceSample = [
  "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
  "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ"
];
const databaseSample = [
  { surah_number: 1, ayah_number: 1, text_uthmani: "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ ۭۚ" },
  { surah_number: 1, ayah_number: 2, text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۖ" }
];
const sampleSurahs = [{ surah_number: 1, ayah_count: 2 }];
assert.deepEqual(
  JSON.parse(JSON.stringify(compare(databaseSample, sampleSurahs, referenceSample.join("\n")))),
  { valid: true, compared: 2 },
  "Only the documented Tanzil/database presentation marks may differ"
);
assert.equal(
  compare([{ ...databaseSample[0], text_uthmani: databaseSample[0].text_uthmani.replace("بِسْمِ", "بِزْمِ") }, databaseSample[1]], sampleSurahs, referenceSample.join("\n")).reason,
  "reference-text",
  "A changed Arabic letter must fail independent reference comparison"
);
assert.equal(
  compare([{ ...databaseSample[0], text_uthmani: databaseSample[0].text_uthmani.replace("بِسْمِ", "بَسْمِ") }, databaseSample[1]], sampleSurahs, referenceSample.join("\n")).reason,
  "reference-text",
  "A changed vowel diacritic must fail independent reference comparison"
);
assert.equal(
  compare([{ ...databaseSample[0], text_uthmani: databaseSample[0].text_uthmani.replace("بِسْمِ ٱللَّهِ", "بِسْمِٱللَّهِ") }, databaseSample[1]], sampleSurahs, referenceSample.join("\n")).reason,
  "reference-text",
  "Removing a word boundary must fail independent reference comparison"
);
assert.equal(
  compare(databaseSample, sampleSurahs, referenceSample[0]).reason,
  "reference-count",
  "A truncated reference must fail closed"
);
assert.match(app, /compareVersesToReference/);
assert.ok(app.includes("quran-uthmani-1.1.txt"));
assert.ok(app.indexOf("compareVersesToReference") < app.indexOf("await offlineStore.saveCompleteQuran"), "Reference comparison must complete before the IndexedDB save");


console.log("Quran integrity behavior tests passed.");

assert.match(app, /Alafasy_128kbps/, "Only Mishary Alafasy recitation source should be configured");
assert.match(app, /setupQuranAudio\(data, surahNumber, verses, status\)/, "Validated Quran verses must initialize the audio read-along player");
assert.match(app, /audio\.addEventListener\("ended"/, "Read-along playback must continue to the next verse");
assert.match(app, /is-playing/, "The verse currently being recited must be highlighted");
assert.match(app, /quran-verse-play/, "Each verse must provide a direct listen button");


assert.match(app, /const updateVerseHighlight = activeIndex =>/, "Verse highlighting must have one shared state updater");
assert.ok(app.includes('audio.addEventListener("play"') && app.includes("updateVerseHighlight(this.quranAudioIndex)"), "Resuming playback must restore the active verse highlight");
assert.ok(app.includes('audio.addEventListener("pause"') && app.includes("updateVerseHighlight(-1)"), "Pausing playback must clear the active verse highlight");


function extractAudioListener(eventName) {
  const marker = `audio.addEventListener("${eventName}", () => {`;
  const start = app.indexOf(marker);
  assert.notEqual(start, -1, `${eventName} listener must exist`);
  const bodyStart = start + marker.length;
  const end = app.indexOf("\n    });", bodyStart);
  assert.notEqual(end, -1, `${eventName} listener must have a bounded end`);
  return app.slice(bodyStart, end);
}

{
  let playHandler;
  const audio = {
    paused: false,
    ended: false,
    error: null,
    addEventListener(name, callback) {
      if (name === "play") playHandler = callback;
    }
  };
  const highlights = [];
  const updateVerseHighlight = index => highlights.push(index);
  const playerContext = { quranAudioIndex: 9 };
  new Function("audio", "isCurrentMediaSource", "updateVerseHighlight", `
    let userPaused = true;
    audio.addEventListener("play", () => {
      ${extractAudioListener("play")}
    });
  `).call(playerContext, audio, () => true, updateVerseHighlight);
  assert.equal(typeof playHandler, "function");
  playHandler();
  assert.deepEqual(highlights, [9], "Native Play must restore the active verse highlight");
}

{
  let pauseHandler;
  const audio = {
    paused: true,
    ended: false,
    error: null,
    addEventListener(name, callback) {
      if (name === "pause") pauseHandler = callback;
    }
  };
  const highlights = [5];
  const updateVerseHighlight = index => highlights.push(index);
  const window = { clearTimeout() {} };
  const isCurrentMediaSource = () => true;
  const showManualRetryMessage = () => {};
  new Function("audio", "window", "isCurrentMediaSource", "showManualRetryMessage", "updateVerseHighlight", `
    let userPaused = false;
    let retryTimer = null;
    let retryScheduled = false;
    audio.addEventListener("pause", () => {
      ${extractAudioListener("pause")}
    });
  `)(audio, window, isCurrentMediaSource, showManualRetryMessage, updateVerseHighlight);
  assert.equal(typeof pauseHandler, "function");
  pauseHandler();
  assert.deepEqual(highlights, [5, -1], "Native Pause must clear the active verse highlight");
}
