import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../pwa.js", import.meta.url), "utf8");

assert.doesNotMatch(app, /fullDownloadButton|downloadButton|تنزيل السورة|تنزيل القرآن الكريم كاملًا/, "Quran download controls must be removed");
assert.match(html, /id="install-app"/, "A single app installation button must be present");
assert.match(html, /hero-install-app-button/, "The installation button must be prominent in the homepage hero");
assert.doesNotMatch(html, /تنزيل السورة|تنزيل القرآن الكريم كاملًا/, "The page must not advertise Quran file downloads");
assert.match(pwa, /beforeinstallprompt/, "Native browser installation prompt must be supported");
assert.match(pwa, /showManualSteps/, "Manual installation instructions must remain available");

console.log("Quran install-only controls smoke checks passed.");
