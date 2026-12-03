import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const helperSource = readFileSync(new URL("../quran-integrity.js", import.meta.url), "utf8");
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(helperSource, sandbox, { filename: "quran-integrity.js" });

const validate = sandbox.IslamiyatQuranIntegrity.validateVerses;
const validVerses = [
  { ayah_number: 1, text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  { ayah_number: 2, text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
];

assert.equal(validate(validVerses, 2).valid, true, "Complete ordered Quran text must pass");
assert.equal(validate(validVerses.slice(0, 1), 2).reason, "count", "Missing verses must fail");
assert.equal(validate([validVerses[0], { ...validVerses[1], ayah_number: 3 }], 2).reason, "sequence", "Out-of-order or duplicated numbering must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "" }], 1).reason, "text", "Blank verse text must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "بِسْمِ \uFFFD اللَّهِ" }], 1).reason, "text", "Replacement characters must fail");
assert.equal(validate([{ ayah_number: 1, text_uthmani: "۞ ۞" }], 1).reason, "text", "Invisible-only text must fail");
assert.match(app, /IslamiyatQuranIntegrity\?\.validateVerses\(data, surah\.ayah_count\)/, "The Quran renderer must use the tested integrity validator");
assert.match(app, /if \(!integrity\?\.valid\)[\s\S]*?status\.textContent = t\.quranTextIntegrityError;[\s\S]*?return;/, "The renderer must stop when validation fails");

console.log("Quran integrity behavior tests passed.");
