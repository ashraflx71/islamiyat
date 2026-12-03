const CACHE_NAME = "islamiyat-pwa-v18-stable-layout";
const IMAGE_CACHE_NAME = "islamiyat-pwa-images-v4";
const MAX_CACHED_IMAGES = 40;
const CORE_FILES = [
  "./", "./index.html", "./style.css", "./supabase-config.js",
  "./content-sections.js", "./app.js", "./pwa.js", "./manifest.json",
  "./icon.svg", "./video-studio.html", "./video-studio.css", "./video-studio.js",
  "./image-kingdom.html", "./image-kingdom.css", "./image-kingdom.js",
  "./assets/islamic/hero.svg", "./assets/islamic/quran.svg",
  "./assets/islamic/hadith.svg", "./assets/islamic/adhkar.svg",
  "./assets/islamic/dua.svg", "./assets/islamic/tafsir.svg",
  "./assets/islamic/seerah.svg", "./assets/islamic/fiqh.svg",
  "./assets/islamic/articles.svg", "./assets/islamic/library.svg",
  "./assets/islamic/gallery.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_FILES))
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

  // Cache Pexels photographs after the first successful online load.
  if (request.destination === "image" && url.hostname === "images.pexels.com") {
    const refresh = caches.open(IMAGE_CACHE_NAME).then(cache =>
      fetch(request).then(response => {
        // Pexels image requests are commonly no-cors and return opaque responses.
        // Cache those successful network fetches too, so images remain available offline.
        if (response.ok || response.type === "opaque") {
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
