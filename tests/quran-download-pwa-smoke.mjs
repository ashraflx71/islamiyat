import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const pwa = readFileSync(new URL("../pwa.js", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");

assert.doesNotMatch(app, /fullDownloadButton|downloadButton|تنزيل السورة|تنزيل القرآن الكريم كاملًا/, "Quran download controls must be removed");
assert.match(html, /id="install-app"/, "A single app installation button must be present");
assert.match(html, /hero-install-app-button/, "The installation button must be prominent in the homepage hero");
assert.doesNotMatch(html, /تنزيل السورة|تنزيل القرآن الكريم كاملًا/, "The page must not advertise Quran file downloads");
assert.match(pwa, /beforeinstallprompt/, "Native browser installation prompt must be supported");
assert.match(pwa, /showManualSteps/, "Manual installation instructions must remain available");

const stylesheetUrl = html.match(/href="([^"]*style\.css\?[^"]+)"/)?.[1];
assert.ok(stylesheetUrl, "The homepage must load a versioned main stylesheet");

const coreFilesMatch = sw.match(/const CORE_FILES = \[([\s\S]*?)\];/);
assert.ok(coreFilesMatch, "The service worker must declare its required app-shell files");
const coreFiles = [...coreFilesMatch[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
const normalizeCacheUrl = (value) => {
  const url = new URL(value, "https://islamiyat.example/");
  return `./${url.pathname.replace(/^\/+/, "")}${url.search}`;
};
const expectedStylesheet = normalizeCacheUrl(stylesheetUrl);
assert.ok(
  coreFiles.some((path) => normalizeCacheUrl(path) === expectedStylesheet),
  "The service worker must precache the exact stylesheet URL used by the homepage"
);

console.log("Quran install-only controls and PWA cache consistency checks passed.");
