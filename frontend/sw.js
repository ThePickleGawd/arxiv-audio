// Minimal service worker: cache-first for the app shell, network-first for /api.
// Bump the version to force clients to fetch new assets.
const VERSION = 'mlpa-v1';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './js/app.jsx',
  './js/data.jsx',
  './js/ui.jsx',
  './js/screen-queue.jsx',
  './js/screen-player.jsx',
  './js/screen-detail.jsx',
  './js/screen-add.jsx',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './covers/2602.18844.png',
  './covers/2602.21109.png',
  './covers/2603.07754.png',
  './covers/2603.09988.png',
  './covers/2603.14421.png',
  './covers/2603.17882.png',
  './covers/2604.00112.png',
  './covers/2604.01823.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Network-first for API + library audio (fresh data + Range requests).
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/library/')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  // Cache-first for everything else.
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        // Opportunistically cache same-origin successful GETs.
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
