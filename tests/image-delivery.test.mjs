import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const css = readFileSync(resolve(root, "style.css"), "utf8");
const sw = readFileSync(resolve(root, "sw.js"), "utf8");

function imageTags() {
  return [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
}
function sourceOf(tag) {
  return tag.match(/\bsrc="([^"]+)"/)?.[1] ?? "";
}
function fallbackOf(tag) {
  return tag.match(/this\.src='\.\/assets\/islamic\/([^']+)'/)?.[1] ?? "";
}

test("all ten category cards have distinct compressed Pexels photographs", () => {
  const cards = imageTags().filter(tag => tag.includes('class="category-photo"'));
  assert.equal(cards.length, 10, "expected exactly ten category photo elements");
  const sources = cards.map(sourceOf);
  assert.equal(new Set(sources).size, 10, "category photographs must not repeat");
  for (const source of sources) {
    assert.match(source, /^https:\/\/images\.pexels\.com\/photos\//);
    assert.match(source, /auto=compress/);
    assert.match(source, /w=720/);
  }
});

test("category photographs are curated from verified Islamic-themed Pexels pages", () => {
  const cards = imageTags().filter(tag => tag.includes('class="category-photo"'));
  const ids = cards.map(tag => sourceOf(tag).match(/photos\/(\d+)\//)?.[1]);
  assert.deepEqual(ids, ["36513378", "29780228", "36211949", "36593822", "34993385", "34925667", "34317177", "31607767", "29183998", "36025130"]);
  assert.match(html, /image-credits[\s\S]*pexels\.com\/photo\//);
});

test("every photograph has a valid local SVG fallback", () => {
  const photos = imageTags().filter(tag =>
    tag.includes('class="hero-photo"') ||
    tag.includes('class="category-photo"') ||
    tag.includes('class="section-photo"')
  );
  assert.ok(photos.length >= 20);
  for (const tag of photos) {
    const fallback = fallbackOf(tag);
    assert.ok(fallback, "missing fallback on " + tag.slice(0, 100));
    assert.ok(existsSync(resolve(root, "assets/islamic", fallback)), "missing local fallback: " + fallback);
  }
});

test("service worker caches only successful Pexels images and preserves the new image cache on activation", () => {
  assert.match(sw, /const CACHE_NAME = "islamiyat-pwa-v[0-9]+-[a-z0-9-]+"/);
  assert.match(sw, /const IMAGE_CACHE_NAME = "islamiyat-pwa-images-v4"/);
  assert.match(sw, /const MAX_CACHED_IMAGES = 40/);
  assert.match(sw, /keys\.slice\(0, Math\.max\(0, keys\.length - MAX_CACHED_IMAGES\)\)/);
  assert.match(sw, /request\.destination === "image"/);
  assert.match(sw, /url\.hostname === "images\.pexels\.com"/);
  assert.match(sw, /cacheSuccessfulResponse/);\n  assert.doesNotMatch(sw, /response\\.type === "opaque"/);
  assert.match(sw, /fresh\.ok && fresh\.type !== "opaque"/);
  assert.match(sw, /cache\.put\(request, response\.clone\(\)\)/);
  assert.match(sw, /async function trimImageCache/);
  assert.match(sw, /await cache\.keys\(\)/);
  assert.match(sw, /await Promise\.all\(excess\.map/);
  assert.match(sw, /\[CACHE_NAME, IMAGE_CACHE_NAME\]\.includes\(key\)/);
});

test("image CSS keeps photographs fully visible without cropping", () => {
  assert.match(css, /\.hero-photo[\s\S]*?object-fit:\s*contain\s*!important/);
  assert.match(css, /\.category-photo[\s\S]*?object-fit:\s*contain\s*!important/);
  assert.match(css, /\.section-photo[\s\S]*?object-fit:\s*contain\s*!important/);
});

test("readability update preserves larger Arabic text and accessible touch targets", () => {
  assert.match(css, /ACCESSIBILITY REFRESH/);
  assert.match(css, /\.content-entry p[\s\S]*?font-size: 18px/);
  assert.match(css, /\.category-card h3 \{ font-size: 20px/);
  assert.match(css, /min-height: 50px/);
});

test("HTML loads local data client without external SDK CDN dependencies", () => {
  assert.match(html, /style\.css\?v=\d{8}-[a-z0-9-]+/);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net\/npm\/@supabase\/supabase-js@2/);
  assert.doesNotMatch(html, /unpkg\.com\/@supabase\/supabase-js@2/);
  assert.match(html, /await loadScript\("supabase-config\.js\?v=20261204-native-rest-v1"\)/);
  assert.match(html, /await loadScript\("content-sections\.js\?v=20261204-offline-libraries-v1"\)/);
  assert.match(html, /await loadScript\("offline-storage\.js\?v=20261204-offline-libraries-v1"\)[\s\S]*?await loadScript\("app\.js\?v=20261204-(?:offline-quran|simple-download-guide)-v1"\)/);
  assert.match(html, /<script src="\.\/pwa\.js\?v=\d{8}-[a-z0-9-]+" defer><\/script>/);
  assert.doesNotMatch(html, /loadScript\("pwa\.js/);
  assert.doesNotMatch(html, /document\.write\(/);
});

test("native Supabase data client is read-only and supports Quran and library queries", () => {
  const config = readFileSync(resolve(root, "supabase-config.js"), "utf8");
  assert.match(config, /method:\s*"GET"/);
  assert.match(config, /"apikey":\s*CONFIG\.publishableKey/);
  assert.match(config, /select\(columns\)/);
  assert.match(config, /eq\(column, value\)/);
  assert.match(config, /order\(column, options\)/);
  assert.match(config, /range\(from, to\)/);
  assert.match(config, /transport:\s*"native-read-only-rest"/);
  assert.doesNotMatch(config, /method:\s*"(POST|PATCH|PUT|DELETE)"/);
});

test("mobile layout keeps the home hero and controls within narrow viewports", () => {
  assert.match(css, /MOBILE VIEWPORT SAFETY/);
  assert.match(css, /html,[\s\S]*?overflow-x:\s*clip/);
  assert.match(css, /\.hero-content[\s\S]*?width:\s*min\(100%,\s*760px\)/);
  assert.match(css, /\.hero-content h1[\s\S]*?font-size:\s*clamp/);
  assert.match(css, /\.primary-button,[\s\S]*?\.install-app-button[\s\S]*?max-width:\s*100%/);
  assert.match(html, /style\.css\?v=\d{8}-[a-z0-9-]+/);
});


test("Islamic image kingdom keeps failed-photo fallback when opening the viewer", () => {
  const gallery = readFileSync(resolve(root, "image-kingdom.js"), "utf8");
  assert.match(gallery, /item\.imageFailed=true/);
  assert.match(gallery, /modalImage\.src=item\.imageFailed\?"\.\/assets\/islamic\/home-hero\.webp":item\.src/);
  assert.match(gallery, /modalImage\.dataset\.localFallback="1"/);
  assert.match(gallery, /modalImage\.src="\.\/assets\/islamic\/gallery\.svg"/);
  assert.match(sw, /"\.\/assets\/islamic\/home-hero\.webp"/);
  assert.match(gallery, /modalImage\.onerror=\(\)=>\{/);
  assert.ok(existsSync(resolve(root, "assets/islamic/gallery.svg")));
  assert.match(gallery, /render\(\);refreshPersonal\(\);/, "Private IndexedDB images must be restored automatically when the gallery opens");
});


test("latest image overrides preserve the full photo inside each image frame", () => {
  assert.match(css, /2026-12-04: final visible full-image treatment for the home page/);
  assert.match(css, /\.hero-photo\s*\{[\s\S]*?object-fit:\s*contain\s*!important/);
  assert.match(css, /\.category-photo,[\s\S]*?object-fit:\s*contain\s*!important/);
  assert.match(css, /\.content-section \.section-photo[\s\S]*?object-fit:\s*contain\s*!important/);
  assert.match(css, /\.hero-photo\s*\{[\s\S]*?opacity:\s*1\s*!important/);
});
