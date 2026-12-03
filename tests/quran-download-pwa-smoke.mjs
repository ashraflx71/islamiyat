import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../pwa.js", import.meta.url), "utf8");

const fullDownloadStart = app.indexOf('fullDownloadButton.addEventListener("click"');
const selectedDownloadStart = app.indexOf('downloadButton.addEventListener("click"', fullDownloadStart);
assert.ok(fullDownloadStart >= 0, "Complete Quran download control must have a click handler");
assert.ok(selectedDownloadStart > fullDownloadStart, "Complete and selected-surah download handlers must both exist");

const fullDownloadHandler = app.slice(fullDownloadStart, selectedDownloadStart);
assert.match(fullDownloadHandler, /\.range\(offset, offset \+ pageSize - 1\)/, "Complete Quran query must be paginated");
assert.match(fullDownloadHandler, /orderedSurahs\.length !== 114/, "All 114 surahs must be required");
assert.match(fullDownloadHandler, /allVerses\.length !== 6236/, "All 6,236 verses must be required");
assert.match(fullDownloadHandler, /validateVerses\(/, "Every surah must pass Quran integrity validation");
assert.match(fullDownloadHandler, /quran-full|islamiyat-holy-quran-complete-114-surahs\.txt/, "Complete Quran file must have a distinct filename");
assert.match(fullDownloadHandler, /quran-download-fallback/, "A visible fallback save link must be provided");

assert.match(pwa, /installButton\.hidden = false/, "Install entry point must remain visible outside standalone mode");
assert.match(pwa, /beforeinstallprompt/, "Native browser installation prompt must be supported");
assert.match(pwa, /showManualSteps/, "Manual installation instructions must be available when native prompt is absent");

console.log("Quran download and PWA install smoke checks passed.");
