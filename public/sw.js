const CACHE_NAME = "sri-lalita-darshan-v40";
const SHELL_ASSETS = [
  "/",
  "/manifest.json",
  "/images/maa-lalita-darshan.webp",
  "/images/sri-chakra-dawn.webp",
  "/images/sri-chakra-logo.webp"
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

  // Bypass Service Worker completely for Cloudflare R2, media/PDFs, and HTTP 206 Range requests
  if (url.hostname.includes("r2.dev") || /\.(mp3|mp4|pdf)$/i.test(url.pathname)) return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/audio/") || url.pathname.startsWith("/video/")) return;
  if (request.headers.get("range")) return;

  // HTML navigations: Network-First with Cache Fallback (prevents stale HTML after deploys)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/")))
    );
    return;
  }

  // Static same-origin shell assets: Stale-While-Revalidate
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
