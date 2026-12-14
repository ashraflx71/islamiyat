import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../pwa.js", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const supabaseConfig = readFileSync(new URL("../supabase-config.js", import.meta.url), "utf8");

assert.match(supabaseConfig, /currentOrder \+ "," \+ nextOrder/, "Multiple order clauses must be preserved for stable Quran pagination");
assert.match(app, /تنزيل السورة المحددة وحفظها دون إنترنت/, "The selected-Surah offline save control must be clearly labelled");
assert.match(app, /quran-full-download-button/, "A separate complete-Quran download action must be available");
assert.match(app, /\.range\(offset, offset \+ pageSize - 1\)/, "The complete Quran must be fetched in bounded pages");
assert.equal((app.match(/offset \+= data\.length/g) || []).length, 2, "Both full-Quran retrieval paths must advance by the actual returned row count");
assert.doesNotMatch(app, /if \(data\.length < pageSize\) break;/, "A short Supabase page must not terminate pagination before all rows are retrieved");
assert.match(app, /compareVersesToReference\([\s\S]*?allVerses[\s\S]*?referenceText/, "The downloadable Quran must be checked against the independent Tanzil reference before export");
assert.match(app, /orderedSurahs\.length !== 114 \|\| allVerses\.length !== 6236/, "The complete download must verify the expected Quran record counts");
assert.match(app, /IslamiyatQuranIntegrity\?\.validateVerses/, "Every Surah must pass Quran text integrity validation before export");
assert.match(app, /islamiyat-holy-quran-complete-114-surahs\.txt/, "The complete Quran export must have a clear filename");
assert.match(app, /توقف التنزيل حفاظًا على صحة النص القرآني/, "The download must fail closed if integrity checks fail");
assert.match(html, /id="install-app"/, "A single app installation button must be present");
assert.match(html, /تنزيل \/ تثبيت إسلاميات على الهاتف/, "The homepage download/install action must be easy to find");
assert.match(pwa, /beforeinstallprompt/, "Native browser installation prompt must be supported");
assert.match(app, /fullOfflineButton/, "A separate action must save the complete Quran for offline reading");
assert.match(app, /saveCompleteQuran\(orderedSurahs, allVerses\)/, "The complete Quran must be committed to local storage only after validation");
assert.match(app, /juz_number,page_number,hizb_quarter,sajda/, "Offline Quran records must retain reading metadata");
assert.match(pwa, /حفظ القرآن الكريم كاملًا دون إنترنت/, "Mobile guidance must explain the complete Quran offline-save action");
assert.match(pwa, /ملفات التلاوة الصوتية تحتاج إلى الإنترنت/, "Guidance must clarify that remote recitation audio remains online");
assert.match(pwa, /showManualSteps/, "Manual installation instructions must remain available");

const stylesheetUrl = html.match(/href="([^"]*style\.css\?[^\"]+)"/)?.[1];
assert.ok(stylesheetUrl, "The homepage must load a versioned main stylesheet");

const coreFilesMatch = sw.match(/const CORE_FILES = \[([\s\S]*?)\];/);
assert.ok(coreFilesMatch, "The service worker must declare its required app-shell files");
const coreFiles = [...coreFilesMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const normalizeCacheUrl = (value) => {
  const url = new URL(value, "https://islamiyat.example/");
  return "./" + url.pathname.replace(/^\/+/, "") + url.search;
};
const expectedStylesheet = normalizeCacheUrl(stylesheetUrl);
assert.ok(
  coreFiles.some((path) => normalizeCacheUrl(path) === expectedStylesheet),
  "The service worker must precache the exact stylesheet URL used by the homepage"
);

console.log("Quran download, PWA guidance, and cache consistency smoke checks passed.");
