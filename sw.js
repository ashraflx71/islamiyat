"use strict";

const CACHE_NAME = "islamiyat-pwa-v39-quran-storage-isolated-shell-ready";
const IMAGE_CACHE_NAME = "islamiyat-pwa-images-v4";
const MAX_CACHED_IMAGES = 40;

// These files are required for the Quran reader and local offline storage.
const CORE_FILES = [
  "./",
  "./index.html",
  "./style.css?v=20261204-mishary-read-along-v1",
  "./readability.css?v=20261203-bold-clear-v1",
  "./supabase-config.js?v=20261204-native-rest-v1",
  "./offline-storage.js?v=20261211-complete-quran-isolated-v3",
  "./content-sections.js?v=20261204-offline-libraries-v1",
  "./quran-integrity.js?v=20261211-tanzil-reference-v2",
  "./quran-uthmani-1.1.txt",
  "./app.js?v=20261211-quran-offline-shell-ready-v3",
  "./pwa.js?v=20261204-simple-download-guide-v1",
  "./manifest.json",
  "./icon.svg"
];

// Optional assets are cached independently: a missing optional file must not
// prevent the application shell from becoming available offline.
const OPTIONAL_FILES = [
  "./icon-192.png",
  "./icon-512.png",
  "./video-studio.html",
  "./video-studio.css",
  "./video-studio.js",
  "./image-kingdom.html",
  "./image-kingdom.css",
  "./image-kingdom.js",
  "./assets/islamic/hero.svg",
  "./assets/islamic/quran.svg",
  "./assets/islamic/hadith.svg",
  "./assets/islamic/adhkar.svg",
  "./assets/islamic/dua.svg",
  "./assets/islamic/tafsir.svg",
  "./assets/islamic/seerah.svg",
  "./assets/islamic/fiqh.svg",
  "./assets/islamic/articles.svg",
  "./assets/islamic/library.svg",
  "./assets/islamic/gallery.svg",
  "./assets/islamic/home-hero.webp"
];

async function cacheSuccessfulResponse(cache, request, response) {
  if (!response || !response.ok) return response;
  try {
    const copy = response.clone();
    await cache.put(request, copy);
  } catch (error) {
    // Storage pressure must not make an otherwise successful page request fail.
    console.warn("Islamiyat cache write skipped:", error);
  }
  return response;
}

async function trimImageCache(cache) {
  const keys = await cache.keys();
  const excess = keys.slice(0, Math.max(0, keys.length - MAX_CACHED_IMAGES));
  await Promise.all(excess.map(key => cache.delete(key)));
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Essential shell files are installed as one verified set.
    await cache.addAll(CORE_FILES);
    // Optional content is best-effort and cannot break offline shell setup.
    await Promise.allSettled(OPTIONAL_FILES.map(path => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => ![CACHE_NAME, IMAGE_CACHE_NAME].includes(key))
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type !== "GET_SHELL_STATUS") return;

  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const missing = [];
      for (const asset of CORE_FILES) {
        const url = new URL(asset, self.location.href).href;
        if (!await cache.match(url)) missing.push(asset);
      }
      event.ports?.[0]?.postMessage({
        type: "SHELL_STATUS",
        cacheName: CACHE_NAME,
        ready: missing.length === 0,
        missing
      });
    } catch (_) {
      event.ports?.[0]?.postMessage({
        type: "SHELL_STATUS",
        cacheName: CACHE_NAME,
        ready: false,
        reason: "cache-check-failed"
      });
    }
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Cache successful Pexels images only; retain a bounded image cache.
  if (request.destination === "image" && url.hostname === "images.pexels.com") {
    event.respondWith((async () => {
      const cache = await caches.open(IMAGE_CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) {
        event.waitUntil((async () => {
          try {
            const fresh = await fetch(request);
            if (fresh.ok) {
              await cache.put(request, fresh.clone());
              await trimImageCache(cache);
            }
          } catch (_) {
            // The cached image remains available offline.
          }
        })());
        return cached;
      }
      try {
        const response = await fetch(request);
        if (response.ok) {
          await cache.put(request, response.clone()).catch(() => undefined);
          await trimImageCache(cache).catch(() => undefined);
        }
        return response;
      } catch (_) {
        return new Response("", { status: 504, statusText: "Image unavailable offline" });
      }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  // HTML is network-first so visitors receive updates, with a reliable
  // cached home-page fallback when the device has no connection.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cacheSuccessfulResponse(cache, request, response);
        return response;
      } catch (_) {
        return await cache.match(request) ||
          await cache.match("./index.html") ||
          new Response("إسلاميات غير متاحة حاليًا. افتح التطبيق مرة أخرى بعد الاتصال بالإنترنت.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
    })());
    return;
  }

  // App shell scripts and styles use cache-first for dependable offline
  // startup; refresh the cached copy in the background when online.
  if (["script", "style"].includes(request.destination)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
      if (cached) {
        event.waitUntil((async () => {
          try {
            const fresh = await fetch(request);
            await cacheSuccessfulResponse(cache, request, fresh);
          } catch (_) {
            // Keep the previously cached application file.
          }
        })());
        return cached;
      }
      try {
        const response = await fetch(request);
        return await cacheSuccessfulResponse(cache, request, response);
      } catch (_) {
        return new Response("", { status: 504, statusText: "App resource unavailable offline" });
      }
    })());
    return;
  }

  // Same-origin images, fonts and other static resources: cache first, then
  // network; store only successful responses.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      return await cacheSuccessfulResponse(cache, request, response);
    } catch (_) {
      return new Response("", { status: 504, statusText: "Resource unavailable offline" });
    }
  })());
});
