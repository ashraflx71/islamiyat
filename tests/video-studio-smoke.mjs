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
assert.match(html, /id="content-category"/, "Video Studio must require an Islamic content category");
assert.match(html, /id="islamic-content-confirmation"/, "Video Studio must require explicit Islamic-only confirmation");
assert.match(html, /هذا الاستوديو للمحتوى الإسلامي فقط/);
assert.match(js, /function isIslamicContentApproved\(\)/, "Islamic-only gate must exist");
assert.match(js, /allowedCategories = new Set\(\["quran", "hadith", "adhkar", "tafsir", "seerah", "fiqh", "education"\]\)/, "Only approved Islamic subject categories may be selected");
assert.match(js, /if \(!isIslamicContentApproved\(\)\) return;/, "Preview and export must stop unless Islamic content is confirmed");
assert.match(js, /mediabunny@1\.66\.5/);
assert.match(js, /new Mp4OutputFormat\(\)/);
assert.match(js, /MAX_VIDEO_SECONDS = 60/);
assert.match(js, /getFirstEncodableVideoCodec/);
assert.match(js, /state\.previewFrame = progress/);
assert.match(js, /metadataAudio\.duration > 120/, "Audio duration must be bounded before decoding");
assert.match(js, /new AudioContextClass\(\{ sampleRate: 48000 \}\)/, "Audio decoding must use a bounded sample rate");
assert.match(js, /loadId !== state\.backgroundLoadId \|\| state\.isExporting/, "Obsolete image loads must not restore reset media");
assert.match(js, /loadId !== state\.audioLoadId \|\| state\.isExporting/, "Obsolete audio loads must not restore reset media");
assert.match(js, /const sceneSnapshot = \{/, "Export must freeze the selected scene");
assert.match(js, /Promise\.all\(pendingLoads\)/, "Export must stop when any selected media load fails");
assert.doesNotMatch(js, /Promise\.allSettled\(pendingLoads\)/, "Failed media loads must never be silently ignored");
assert.match(js, /state\.audioLoadError/, "Audio load failures must block export");
assert.match(js, /if \(state\.audioLoadError\) \{\s*throw new Error/, "Export must throw before starting when the selected audio failed to load");
assert.match(js, /trackPendingLoad\("pendingBackgroundLoad"/, "Background loads must be tracked while pending");
assert.match(js, /trackPendingLoad\("pendingAudioLoad"/, "Audio loads must be tracked while pending");

assert.match(js, /timestamp \/ sceneSnapshot\.duration, sceneSnapshot/, "Every export frame must use the frozen scene");
assert.match(js, /state\.backgroundLoadId\+\+;\s*state\.audioLoadId\+\+;/, "Reset must invalidate pending media loads");
assert.doesNotMatch(js, /wrapText\(ctx, (?:title|subtitle), [^)]*\)\.slice/, "Text wrapping must not silently discard overflow lines");
assert.match(js, /Array\.from\(word\)/, "Long unbroken words must wrap instead of being clipped");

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
assert.match(imageHtml, /id="image-upload"/, "Private local upload must remain available alongside curated gallery");
assert.match(imageHtml, /id="personal-grid"/);
assert.match(imageHtml, /id="personal-search"/);
assert.match(imageJs, /indexedDB\.open\(DB_NAME,1\)/);
assert.match(imageJs, /MAX_FILE=12\*1024\*1024/);
assert.match(imageJs, /URL\.createObjectURL/);
assert.match(imageJs, /store\.add\(\{name:file\.name/);
assert.match(imageJs, /function renderPersonal\(\)/);
assert.match(imageHtml, /id="search-input"/);
assert.match(imageHtml, /id="category-filter"/);
assert.match(imageHtml, /id="favorites-filter"/);
assert.match(imageHtml, /id="image-modal"/);
assert.match(imageHtml, /id="prepare-prompt"/);
assert.match(imageJs, /const images = \[/);
assert.match(imageJs, /const labels=/);
assert.match(imageJs, /localStorage\.getItem\(STORAGE/);
assert.match(imageJs, /item\.page/);
assert.match(imageJs, /navigator\.clipboard\.writeText/);
assert.match(imageJs, /function showImage\(item\)/);
assert.match(imageCss, /@media/);
assert.match(imageCss, /\.search:focus-within/, "Image search must expose keyboard focus");
const curatedImages = [...imageJs.matchAll(/\{id:"[^"]+",name:"[^"]+",category:"[^"]+",author:"[^"]+",page:"https:\/\/www\.pexels\.com\/photo\/[^"]+",src:"https:\/\/images\.pexels\.com\/photos\/\d+\//g)];
assert.equal(curatedImages.length, 14, "Curated gallery must contain 14 attributed photographs");
const gallerySources = [...imageJs.matchAll(/src:"(https:\/\/images\.pexels\.com\/[^"]+)"/g)].map(match => match[1]);
assert.equal(gallerySources.length, 14, "Every curated photograph must have one direct CDN source");
for (const url of gallerySources) assert.match(url, /^https:\/\/images\.pexels\.com\/photos\/(\d+)\/pexels-photo-\1\.jpeg\?/, "Gallery source must use the canonical Pexels CDN path");
assert.match(imageJs, /img\.src="\.\/assets\/islamic\/gallery\.svg"/, "Failed gallery photographs must use a local fallback");
assert.match(home, /href="\.\/image-kingdom\.html"/);
assert.match(sw, /\.\/image-kingdom\.html/);
assert.match(sw, /\.\/image-kingdom\.js/);
assert.match(app, /"مملكة الصور"/);
assert.match(app, /"Image Kingdom"/);

console.log("Islamiyat Video Studio and Image Kingdom static smoke checks passed.");
