import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../video-studio.html");
const js = read("../video-studio.js");
const css = read("../video-studio.css");
const sw = read("../sw.js");
const home = read("../index.html");
const app = read("../app.js");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(ids).size, ids.length, "Studio HTML must not contain duplicate IDs");

const referencedIds = [...js.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]);
for (const id of referencedIds) {
  assert.ok(ids.includes(id), `JavaScript references missing HTML id: ${id}`);
}

assert.match(html, /<html lang="ar" dir="rtl">/);
assert.match(html, /type="module" src="\.\/video-studio\.js"/);
assert.match(html, /id="rights-confirmation"/);
assert.match(js, /mediabunny@1\.66\.5/);
assert.match(js, /new Mp4OutputFormat\(\)/);
assert.match(js, /MAX_VIDEO_SECONDS = 60/);
assert.match(js, /getFirstEncodableVideoCodec/);
assert.match(css, /prefers-reduced-motion/);
assert.match(sw, /\.\/video-studio\.html/);
assert.match(sw, /\.\/video-studio\.js/);
assert.match(sw, /cache\.put\(request, copy\)/);
assert.match(home, /href="\.\/video-studio\.html">استوديو الفيديو<\/a>/);
assert.match(app, /"استوديو الفيديو"/);
assert.match(app, /"Video Studio"/);

console.log("Islamiyat Video Studio static smoke checks passed.");
