(function (root) {
  "use strict";

  function validateSurahCatalog(surahs) {
    if (!Array.isArray(surahs) || surahs.length !== 114) {
      return { valid: false, reason: "count" };
    }

    for (let index = 0; index < surahs.length; index += 1) {
      const surah = surahs[index];
      if (
        !surah ||
        Number(surah.surah_number) !== index + 1 ||
        !Number.isInteger(Number(surah.ayah_count)) ||
        Number(surah.ayah_count) < 1 ||
        typeof surah.name_ar !== "string" ||
        surah.name_ar.trim().length === 0
      ) {
        return { valid: false, reason: "sequence", surah: index + 1 };
      }
    }

    return { valid: true };
  }

  function validateVerses(verses, expectedAyahCount, expectedSurahNumber) {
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
      if (
        expectedSurahNumber !== undefined &&
        Number(verse.surah_number) !== Number(expectedSurahNumber)
      ) {
        return { valid: false, reason: "surah", ayah: index + 1 };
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

  root.IslamiyatQuranIntegrity = Object.freeze({ validateSurahCatalog, validateVerses });
})(globalThis);
