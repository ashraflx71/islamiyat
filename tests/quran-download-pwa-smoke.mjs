import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../pwa.js", import.meta.url), "utf8");
const supabaseConfig = readFileSync(new URL("../supabase-config.js", import.meta.url), "utf8");

assert.match(supabaseConfig, /currentOrder \+ "," \+ nextOrder/, "Multiple order clauses must be preserved for stable Quran pagination");
assert.match(app, /تنزيل السورة المحددة وحفظها دون إنترنت/, "The selected-Surah offline save control must be clearly labelled");
assert.match(app, /quran-full-download-button/, "A separate complete-Quran download action must be available");
assert.match(app, /\.range\(offset, offset \+ pageSize - 1\)/, "The complete Quran must be fetched in bounded pages");
assert.match(app, /orderedSurahs\.length !== 114 \|\| allVerses\.length !== 6236/, "The complete download must verify the expected Quran record counts");
assert.match(app, /IslamiyatQuranIntegrity\?\.validateVerses/, "Every Surah must pass Quran text integrity validation before export");
assert.match(app, /islamiyat-holy-quran-complete-114-surahs\.txt/, "The complete Quran export must have a clear filename");
assert.match(app, /توقف التنزيل حفاظًا على صحة النص القرآني/, "The download must fail closed if integrity checks fail");
assert.match(html, /id="install-app"/, "A single app installation button must be present");
assert.match(html, /تنزيل \/ تثبيت إسلاميات على الهاتف/, "The homepage download/install action must be easy to find");
assert.match(pwa, /beforeinstallprompt/, "Native browser installation prompt must be supported");
assert.match(pwa, /تثبيت التطبيق وحده لا يعني تنزيل القرآن كاملًا/, "Instructions must clarify that installing the app does not download the entire Quran");
assert.match(pwa, /تُحفظ السور واحدة تلو الأخرى/, "Instructions must explain that Surahs are saved individually");
assert.match(pwa, /showManualSteps/, "Manual installation instructions must remain available");

console.log("Quran download and PWA guidance smoke checks passed.");
