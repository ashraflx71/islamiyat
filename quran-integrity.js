(function (root) {
  "use strict";

  function validateVerses(verses, expectedAyahCount) {
    const expected = Number(expectedAyahCount);
    if (!Array.isArray(verses) || !Number.isInteger(expected) || expected < 1 || verses.length !== expected) {
      return {
        valid: false,
        reason: "count",
        expected,
        actual: Array.isArray(verses) ? verses.length : 0
      };
    }

    for (let index = 0; index < verses.length; index += 1) {
      const verse = verses[index];
      if (!verse || Number(verse.ayah_number) !== index + 1) {
        return { valid: false, reason: "sequence", ayah: index + 1 };
      }

      const text = verse.text_uthmani;
      if (
        typeof text !== "string" ||
        text.trim().length === 0 ||
        text.includes("\uFFFD") ||
        !/[\p{L}\p{N}]/u.test(text)
      ) {
        return { valid: false, reason: "text", ayah: index + 1 };
      }
    }

    return { valid: true };
  }

  // Compare against the verbatim Tanzil Uthmani 1.1 reference. The database
  // carries a limited set of extra presentation marks and tatweel. Remove
  // ONLY U+0640, U+06D6-U+06DC, U+06DE, U+06E2, U+06E9 and U+06ED plus
  // whitespace to single spaces without removing word boundaries. Keep every
  // Quranic letter, hamza and vowel diacritic intact.
  // This normalized value is comparison-only and is never displayed or stored.
  function normalizeReferenceComparison(text) {
    return text
      .replace(/[\u0640\u06D6-\u06DC\u06DE\u06E2\u06E9\u06ED]/gu, "")
      .replace(/\s+/gu, " ")
      .trim();
  }

  function compareVersesToReference(verses, surahs, referenceText) {
    if (!Array.isArray(verses) || !Array.isArray(surahs) || typeof referenceText !== "string") {
      return { valid: false, reason: "input" };
    }

    const orderedSurahs = [...surahs].sort(
      (a, b) => Number(a.surah_number) - Number(b.surah_number)
    );
    if (orderedSurahs.length === 0) return { valid: false, reason: "surahs" };

    const expectedKeys = [];
    for (let surahIndex = 0; surahIndex < orderedSurahs.length; surahIndex += 1) {
      const surah = orderedSurahs[surahIndex];
      const surahNumber = Number(surah?.surah_number);
      const ayahCount = Number(surah?.ayah_count);
      if (
        !Number.isInteger(surahNumber) ||
        surahNumber !== surahIndex + 1 ||
        !Number.isInteger(ayahCount) ||
        ayahCount < 1
      ) {
        return { valid: false, reason: "surah-sequence", surah: surahNumber };
      }
      for (let ayahNumber = 1; ayahNumber <= ayahCount; ayahNumber += 1) {
        expectedKeys.push([surahNumber, ayahNumber]);
      }
    }

    const referenceVerses = referenceText
      .split(/\r?\n/u)
      .filter(line => line.length > 0 && !line.startsWith("#"));
    if (referenceVerses.length !== expectedKeys.length) {
      return {
        valid: false,
        reason: "reference-count",
        expected: expectedKeys.length,
        actual: referenceVerses.length
      };
    }
    if (verses.length !== expectedKeys.length) {
      return {
        valid: false,
        reason: "count",
        expected: expectedKeys.length,
        actual: verses.length
      };
    }

    const orderedVerses = [...verses].sort((a, b) =>
      Number(a.surah_number) - Number(b.surah_number) ||
      Number(a.ayah_number) - Number(b.ayah_number)
    );

    for (let index = 0; index < expectedKeys.length; index += 1) {
      const [surahNumber, ayahNumber] = expectedKeys[index];
      const verse = orderedVerses[index];
      if (
        !verse ||
        Number(verse.surah_number) !== surahNumber ||
        Number(verse.ayah_number) !== ayahNumber
      ) {
        return { valid: false, reason: "sequence", surah: surahNumber, ayah: ayahNumber };
      }

      if (
        typeof verse.text_uthmani !== "string" ||
        normalizeReferenceComparison(verse.text_uthmani) !==
          normalizeReferenceComparison(referenceVerses[index])
      ) {
        return { valid: false, reason: "reference-text", surah: surahNumber, ayah: ayahNumber };
      }
    }

    return { valid: true, compared: expectedKeys.length };
  }

  root.IslamiyatQuranIntegrity = Object.freeze({
    validateVerses,
    compareVersesToReference
  });
})(globalThis);
