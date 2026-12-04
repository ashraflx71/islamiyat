const CACHE_NAME = "islamiyat-pwa-v35-offline-content-libraries";
const IMAGE_CACHE_NAME = "islamiyat-pwa-images-v4";
const MAX_CACHED_IMAGES = 40;

// Keep cache keys identical to the versioned URLs requested by index.html.
const CORE_FILES = [
  "./",
  "./index.html",
  "./style.css?v=20261204-mishary-read-along-v1",
  "./readability.css?v=20261203-bold-clear-v1",
  "./supabase-config.js?v=20261204-native-rest-v1",
  "./content-sections.js?v=20261204-offline-libraries-v1",
  "./quran-integrity.js?v=20261203-quran-guard-v1",
  "./offline-storage.js?v=20261204-offline-libraries-v1",
  "./app.js?v=20261204-simple-download-guide-v1",
  "./pwa.js?v=20261204-simple-download-guide-v1",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png"
];

// Optional features should never prevent the core app from installing offline support.
const OPTIONAL_FILES = [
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

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        // Fail installation only if an essential application-shell file is missing.
        await cache.addAll(CORE_FILES);
        // Cache optional sections independently so one missing file cannot block PWA setup.
        await Promise.allSettled(
          OPTIONAL_FILES.map(path => cache.add(path))
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => ![CACHE_NAME, IMAGE_CACHE_NAME].includes(key))
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.destination === "image" && url.hostname === "images.pexels.com") {
    const refresh = caches.open(IMAGE_CACHE_NAME).then(cache =>
      fetch(request).then(response => {
        if (response.ok) {
          return cache.put(request, response.clone())
            .catch(() => undefined)
            .then(() => cache.keys())
            .then(keys => Promise.all(
              keys.slice(0, Math.max(0, keys.length - MAX_CACHED_IMAGES))
                .map(key => cache.delete(key))
            ))
            .catch(() => undefined)
            .then(() => response);
        }
        return response;
      })
    );
    event.waitUntil(refresh.then(() => undefined).catch(() => undefined));
    event.respondWith(
      caches.open(IMAGE_CACHE_NAME)
        .then(cache => cache.match(request))
        .then(cached => cached || refresh)
        .catch(() => new Response("", { status: 504, statusText: "Image unavailable" }))
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then(cached => cached || caches.match("./index.html")))
    );
    return;
  }

  if (["script", "style"].includes(request.destination)) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }))
  );
});
