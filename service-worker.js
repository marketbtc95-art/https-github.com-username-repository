const CACHE_NAME = "market-trader-shell-v5";
const APP_SHELL = [
  "./",
  "./index.html",
  "./explore.html",
  "./learn.html",
  "./videos.html",
  "./markets.html",
  "./social.html",
  "./indicators.html",
  "./privacy.html",
  "./disclaimer.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./assets/market-trader-premium.css",
  "./assets/market-trader-final.css",
  "./assets/market-trader-experience.css",
  "./assets/market-trader-layout.css",
  "./assets/market-trader-pro.css?v=1",
  "./assets/fonts/manrope-latin-wght-normal.woff2",
  "./assets/market-trader-trading-theme.css?v=20261227",
  "./assets/market-trader-premium.svg",
  "./assets/market-trader-app-icon.svg",
  "./assets/market-trader-icon-192.png",
  "./assets/market-trader-icon-512.png",
  "./assets/market-trader-wordmark.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("market-trader-shell-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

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
        .catch(async () => (await caches.match(request)) || (await caches.match("./offline.html")) || Response.error())
    );
    return;
  }

  if (url.pathname.includes("/assets/") || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
  }
});
