const CACHE_NAME = "dk-hyper-studio-shell-v1";
const APP_SHELL = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.add(APP_SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("dk-hyper-studio-") && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // The only HTML fallback is the Studio shell. Preview routes and project
  // documents must never be served from an offline cache.
  if (request.mode === "navigate" && url.pathname === APP_SHELL) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(APP_SHELL, copy));
        }
        return response;
      }).catch(async () => (await caches.match(APP_SHELL)) || Response.error()),
    );
    return;
  }

  // Cache immutable, fingerprinted build assets only. Never cache /api,
  // uploaded media, user projects, preview documents or MP4 render output.
  if (url.pathname.startsWith("/assets/") && /-[A-Za-z0-9_-]{8,}\.(?:js|css|woff2?|svg|png|webp)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })),
    );
  }
});
