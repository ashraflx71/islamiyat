import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../quran-integrity.js", import.meta.url), "utf8");
const sandbox = {};
sandbox.globalThis = sandbox;
vm.runInNewContext(source, sandbox, { filename: "quran-integrity.js" });

const validate = sandbox.IslamiyatQuranIntegrity.validateVerses;
const valid = [
  { surah_number: 1, ayah_number: 1, text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
  { surah_number: 1, ayah_number: 2, text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
];

assert.equal(validate(valid, 2, 1).valid, true, "Correct Surah and Ayah identifiers must pass");
assert.equal(
  validate(valid.map((verse) => ({ ...verse, surah_number: 2 })), 2, 1).reason,
  "surah",
  "Verses assigned to the wrong Surah must fail"
);
assert.equal(validate(valid, 2).valid, true, "Existing callers without a Surah expectation remain compatible");
assert.equal(validate(valid.slice(0, 1), 2, 1).reason, "count", "Missing verses must fail");
assert.equal(
  validate([valid[0], { ...valid[1], ayah_number: 1 }], 2, 1).reason,
  "sequence",
  "Duplicate or out-of-order Ayah numbers must fail"
);
assert.equal(
  validate([{ ...valid[0], text_uthmani: "" }], 1, 1).reason,
  "text",
  "Blank Quran text must fail"
);


const validCatalog = Array.from({ length: 114 }, (_, index) => ({
  surah_number: index + 1,
  ayah_count: index === 0 ? 7 : 1,
  name_ar: "سورة " + (index + 1)
}));
const validateCatalog = sandbox.IslamiyatQuranIntegrity.validateSurahCatalog;
assert.equal(validateCatalog(validCatalog).valid, true, "A complete ordered 114-Surah catalog must pass");
assert.equal(
  validateCatalog(validCatalog.slice(0, 113)).reason,
  "count",
  "A missing Surah record must fail"
);
const duplicateCatalog = validCatalog.map((surah) => ({ ...surah }));
duplicateCatalog[1].surah_number = 1;
assert.equal(
  validateCatalog(duplicateCatalog).reason,
  "sequence",
  "Duplicate Surah identifiers must fail"
);
const missingCatalog = validCatalog.map((surah) => ({ ...surah }));
missingCatalog[1].surah_number = 3;
assert.equal(
  validateCatalog(missingCatalog).reason,
  "sequence",
  "Missing or out-of-order Surah identifiers must fail"
);
assert.equal(
  validateCatalog(validCatalog.map((surah, index) => index === 4 ? { ...surah, name_ar: " " } : surah)).reason,
  "sequence",
  "A blank Surah name must fail"
);

console.log("Quran integrity Surah/Ayah/catalog validation tests passed.");

const appSource = readFileSync(new URL("../app.js", import.meta.url), "utf8");
assert.match(
  appSource,
  /validateSurahCatalog\(\s*this\.quranSurahs\s*\)/,
  "The original catalog must be validated before any sorting can hide an order defect"
);
assert.match(
  appSource,
  /if \(!catalogIntegrity\?\.valid\)\s*\{[\s\S]*?throw new Error\("Quran Surah catalog integrity check failed"\);\s*\}[\s\S]*?const orderedSurahs = \[\.\.\.this\.quranSurahs\];/,
  "The download must fail closed before preparing the ordered output"
);
