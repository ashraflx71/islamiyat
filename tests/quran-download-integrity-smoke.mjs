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

console.log("Quran integrity Surah/Ayah validation tests passed.");
