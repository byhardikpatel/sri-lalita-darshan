const CACHE_NAME = "sri-lalita-darshan-v11";
const SHELL_ASSETS = [
  "/",
  "/manifest.json",
  "/images/hero-sanctuary.jpg",
  "/images/keshadi-dhyana.jpg",
  "/images/lahari-dark.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Let external CDN audio streams and range-requested MP3/MP4 media bypass shell cache
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/audio/") || url.pathname.startsWith("/video/")) return;
  if (request.headers.get("range")) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
