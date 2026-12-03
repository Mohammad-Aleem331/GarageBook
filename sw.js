// IMPORTANT: Increase CACHE_VERSION every time any app file changes, or phones will keep the old version.
const CACHE_VERSION = "garagebook-v1.0";
const APP_FILES = [
  "./index.html",
  "./style.css",
  "./app.js",
  "./db.js",
  "./manifest.json",
  "./icons/192.png",
  "./icons/512.png",
  "./icons/maskable-512.png",
  "./libs/jspdf.umd.min.js",
  "./libs/jspdf.plugin.autotable.min.js",
];
const APP_PATHS = new Set(
  APP_FILES.map((path) => new URL(path, self.registration.scope).pathname),
);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.addAll(APP_FILES)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_VERSION)
          .map((cacheName) => caches.delete(cacheName)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !APP_PATHS.has(url.pathname)) return;

  event.respondWith(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const cachedResponse = await cache.match(request, { ignoreSearch: true });
      return cachedResponse || fetch(request);
    }),
  );
});