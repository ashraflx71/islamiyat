"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = (name) => fs.readFileSync(path.join(__dirname, "..", name), "utf8");

test("the public page declares Arabic right-to-left layout", () => {
  const html = read("index.html");
  assert.match(html, /<html\\s+lang=["']ar["']\\s+dir=["']rtl["']/i);
});

test("Supabase configuration loads before application scripts", () => {
  const html = read("index.html");
  const config = html.indexOf('src="supabase-config.js"');
  const sections = html.indexOf('src="content-sections.js"');
  const app = html.indexOf('src="app.js"');
  assert.ok(config >= 0 && sections > config && app > sections);
});

test("Quran reading controls exist exactly once", () => {
  const html = read("index.html");
  for (const id of [
    "quran-font-decrease",
    "quran-font-reset",
    "quran-font-increase"
  ]) {
    const matches = html.match(new RegExp('id=["\\']' + id + '["\\']', "g")) || [];
    assert.equal(matches.length, 1, id + " should appear once");
  }
});

test("app.js is the single owner of Quran font control initialization", () => {
  const app = read("app.js");
  const sections = read("content-sections.js");
  assert.match(app, /setupQuranFontControls\\s*\\(/);
  assert.doesNotMatch(sections, /setupQuranFontControls\\s*\\(/);
});

test("the service worker precaches the essential application files", () => {
  const worker = read("sw.js");
  for (const file of ["index.html", "style.css", "app.js", "content-sections.js", "manifest.json"]) {
    assert.ok(worker.includes('"./' + file + '"'), file + " should be precached");
  }
});
