import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const html = read("../video-studio.html");
const js = read("../video-studio.js");
const css = read("../video-studio.css");
const sw = read("../sw.js");
const home = read("../index.html");
const app = read("../app.js");
const imageHtml = read("../image-kingdom.html");
const imageJs = read("../image-kingdom.js");
const imageCss = read("../image-kingdom.css");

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
assert.match(js, /state\.previewFrame = progress/);
assert.match(js, /URL\.revokeObjectURL\(url\);\s*throw error/);
assert.match(css, /prefers-reduced-motion/);
assert.match(sw, /\.\/video-studio\.html/);
assert.match(sw, /\.\/video-studio\.js/);
assert.match(sw, /cache\.put\(request, copy\)/);
assert.match(home, /href="\.\/video-studio\.html">استوديو الفيديو<\/a>/);
assert.match(app, /"استوديو الفيديو"/);
assert.match(app, /"Video Studio"/);

const imageIds = [...imageHtml.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
assert.equal(new Set(imageIds).size, imageIds.length, "Image Kingdom HTML must not contain duplicate IDs");
const imageReferencedIds = [...imageJs.matchAll(/\$\("([^"]+)"\)/g)].map((match) => match[1]);
for (const id of imageReferencedIds) {
  assert.ok(imageIds.includes(id), "Image Kingdom JavaScript references missing HTML id: " + id);
}
assert.match(imageHtml, /<html lang="ar" dir="rtl">/);
assert.match(imageHtml, /id="image-upload"/);
assert.match(imageHtml, /id="prepare-prompt"/);
assert.match(imageJs, /indexedDB\.open\(DB_NAME,1\)/);
assert.match(imageJs, /URL\.createObjectURL/);
assert.match(imageJs, /category:\$\("upload-category"\)\.value/);
assert.match(imageJs, /navigator\.clipboard\.writeText/);
assert.match(imageCss, /@media/);
assert.match(home, /href="\.\/image-kingdom\.html"/);
assert.match(sw, /\.\/image-kingdom\.html/);
assert.match(sw, /\.\/image-kingdom\.js/);
assert.match(app, /"مملكة الصور"/);
assert.match(app, /"Image Kingdom"/);

console.log("Islamiyat Video Studio and Image Kingdom static smoke checks passed.");
