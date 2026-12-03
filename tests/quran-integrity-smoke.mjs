import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");

assert.match(app, /quranTextIntegrityError:/, "Integrity failures must have a user-facing message");
assert.match(app, /data\.length === expectedAyahCount/, "Every Surah must have its declared verse count");
assert.match(app, /Number\(verse\.ayah_number\) === index \+ 1/, "Verses must be complete and ordered");
assert.match(app, /verse\.text_uthmani\.includes\("\\uFFFD"\)/, "Replacement characters must be rejected");
assert.match(app, /!\/\[\\p\{L\}\\p\{N\}\]\/u\.test\(verse\.text_uthmani\)/, "Invisible-only verse text must be rejected");
assert.match(app, /quranTextIntegrityError/, "The renderer must stop when the integrity check fails");

console.log("Quran render integrity smoke checks passed.");
