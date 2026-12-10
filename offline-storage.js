"use strict";

/*
 * Local Quran storage for the installable Islamiyat app.
 * Quran text is cached on this device only; it is never uploaded.
 */
(() => {
  const DATABASE_NAME = "islamiyat-offline";
  const DATABASE_VERSION = 2;
  const SURAH_STORE = "surahs";
  const VERSE_STORE = "verses";
  const LIBRARY_STORE = "libraries";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB is not supported in this browser."));
        return;
      }

      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(SURAH_STORE)) {
          database.createObjectStore(SURAH_STORE, { keyPath: "surah_number" });
        }
        if (!database.objectStoreNames.contains(LIBRARY_STORE)) {
          database.createObjectStore(LIBRARY_STORE, { keyPath: "slug" });
        }
        if (!database.objectStoreNames.contains(VERSE_STORE)) {
          const verses = database.createObjectStore(VERSE_STORE, {
            keyPath: ["surah_number", "ayah_number"]
          });
          verses.createIndex("by_surah", "surah_number", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Could not open local Quran storage."));
    });
  }

  async function withStore(storeName, mode, operation) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      let result;
      try {
        result = operation(store);
      } catch (error) {
        database.close();
        reject(error);
        return;
      }
      transaction.oncomplete = () => {
        database.close();
        resolve(result && result.result !== undefined ? result.result : result);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("Local Quran storage transaction failed."));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("Local Quran storage transaction was cancelled."));
      };
    });
  }

  async function saveSurahs(surahs) {
    if (!Array.isArray(surahs) || !surahs.length) return;
    await withStore(SURAH_STORE, "readwrite", store => {
      surahs.forEach(surah => store.put(surah));
    });
  }

  async function getSurahs() {
    return withStore(SURAH_STORE, "readonly", store => store.getAll());
  }

  async function saveVerses(verses) {
    if (!Array.isArray(verses) || !verses.length) return;
    await withStore(VERSE_STORE, "readwrite", store => {
      verses.forEach(verse => store.put(verse));
    });
  }

  async function saveCompleteQuran(surahs, verses) {
    if (!Array.isArray(surahs) || surahs.length !== 114 ||
        !Array.isArray(verses) || verses.length !== 6236) {
      throw new Error("The complete Quran dataset failed its record-count check.");
    }

    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([SURAH_STORE, VERSE_STORE], "readwrite");
      const surahStore = transaction.objectStore(SURAH_STORE);
      const verseStore = transaction.objectStore(VERSE_STORE);

      try {
        // Replace the previous snapshot inside this same transaction. This
        // removes stale records while preserving the old snapshot if any write
        // fails, because IndexedDB rolls the entire transaction back.
        surahStore.clear();
        verseStore.clear();
        surahs.forEach(surah => surahStore.put(surah));
        verses.forEach(verse => verseStore.put(verse));
      } catch (error) {
        // Abort already-queued writes so a synchronous storage error cannot
        // leave only part of the Quran committed to the local database.
        try {
          transaction.abort();
        } catch (_) {
          // The transaction may already have been aborted by the browser.
        }
        database.close();
        reject(error);
        return;
      }

      transaction.oncomplete = () => {
        database.close();
        resolve(true);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("Complete Quran storage transaction failed."));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("Complete Quran storage transaction was cancelled."));
      };
    });
  }

  async function getVerses(surahNumber) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(VERSE_STORE, "readonly");
      const request = transaction.objectStore(VERSE_STORE)
        .index("by_surah").getAll(Number(surahNumber));
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error("Could not read locally saved verses."));
      transaction.oncomplete = () => database.close();
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("Local Quran storage read failed."));
      };
    });
  }

  async function saveLibrary(slug, items) {
    if (typeof slug !== "string" || !slug.trim() || !Array.isArray(items)) return;
    const safeItems = items.filter(item => item && typeof item === "object" && !Array.isArray(item));
    await withStore(LIBRARY_STORE, "readwrite", store => store.put({
      slug: slug.trim(),
      items: safeItems,
      saved_at: new Date().toISOString()
    }));
  }

  async function getLibrary(slug) {
    if (typeof slug !== "string" || !slug.trim()) return null;
    return withStore(LIBRARY_STORE, "readonly", store => store.get(slug.trim()));
  }

  window.IslamiyatOfflineStore = Object.freeze({
    saveSurahs,
    getSurahs,
    saveVerses,
    saveCompleteQuran,
    getVerses,
    saveLibrary,
    getLibrary
  });
})();
