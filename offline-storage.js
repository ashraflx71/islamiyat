"use strict";

/*
 * Local Quran storage for the installable Islamiyat app.
 * Quran text is cached on this device only; it is never uploaded.
 */
(() => {
  const DATABASE_NAME = "islamiyat-offline";
  const DATABASE_VERSION = 3;
  const STORAGE_API_VERSION = 3;
  const SURAH_STORE = "surahs";
  const VERSE_STORE = "verses";
  const COMPLETE_SURAH_STORE = "complete_surahs";
  const COMPLETE_VERSE_STORE = "complete_verses";
  const LIBRARY_STORE = "libraries";

  function openDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) {
        reject(new Error("IndexedDB is not supported in this browser."));
        return;
      }

      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      let blocked = false;
      request.onblocked = () => {
        blocked = true;
        reject(new Error("Close older Islamiyat tabs to finish the secure Quran storage update."));
      };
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
        if (!database.objectStoreNames.contains(COMPLETE_SURAH_STORE)) {
          database.createObjectStore(COMPLETE_SURAH_STORE, { keyPath: "surah_number" });
        }
        if (!database.objectStoreNames.contains(COMPLETE_VERSE_STORE)) {
          const completeVerses = database.createObjectStore(COMPLETE_VERSE_STORE, {
            keyPath: ["surah_number", "ayah_number"]
          });
          completeVerses.createIndex("by_surah", "surah_number", { unique: false });
        }
      };
      request.onsuccess = () => {
        if (blocked) {
          request.result.close();
          return;
        }
        resolve(request.result);
      };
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
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([COMPLETE_SURAH_STORE, SURAH_STORE], "readonly");
      const completeRequest = transaction.objectStore(COMPLETE_SURAH_STORE).getAll();
      const legacyRequest = transaction.objectStore(SURAH_STORE).getAll();
      transaction.oncomplete = () => {
        database.close();
        const complete = completeRequest.result || [];
        resolve(complete.length === 114 ? complete : (legacyRequest.result || []));
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("Could not read local Surah records."));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("Local Surah read was cancelled."));
      };
    });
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
      const transaction = database.transaction([COMPLETE_SURAH_STORE, COMPLETE_VERSE_STORE], "readwrite");
      const surahStore = transaction.objectStore(COMPLETE_SURAH_STORE);
      const verseStore = transaction.objectStore(COMPLETE_VERSE_STORE);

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
      const transaction = database.transaction([COMPLETE_VERSE_STORE, VERSE_STORE], "readonly");
      const completeRequest = transaction.objectStore(COMPLETE_VERSE_STORE)
        .index("by_surah").getAll(Number(surahNumber));
      const legacyRequest = transaction.objectStore(VERSE_STORE)
        .index("by_surah").getAll(Number(surahNumber));
      transaction.oncomplete = () => {
        database.close();
        const complete = completeRequest.result || [];
        resolve(complete.length ? complete : (legacyRequest.result || []));
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("Local Quran storage read failed."));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("Local Quran storage read was cancelled."));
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
    version: STORAGE_API_VERSION,
    saveSurahs,
    getSurahs,
    saveVerses,
    saveCompleteQuran,
    getVerses,
    saveLibrary,
    getLibrary
  });
})();
