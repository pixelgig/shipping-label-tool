const CACHE_VERSION = "shipping-label-studio-v2026.12.01";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./batch.html",
  "./editor.html",
  "./legacy.html",
  "./meesho.html",
  "./meesho-optimizer.html",
  "./meesho-optimizer.js",
  "./meesho-image-lab.html",
  "./meesho-image-lab.js",
  "./workbench.html",
  "./workbench.js",
  "./premium.css",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML/JS/CSS/manifest so updates land immediately after deploy,
  // with fallback to cache when offline.
  if (
    request.mode === "navigate" ||
    /\.(?:html|js|css|webmanifest)$/i.test(url.pathname)
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  // Cache-first for static icons/media
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
    )
  );
});
