/*
 * PharmaOS Service Worker
 * v4 — Network-first strategy for all requests (fixes stale cache during development)
 * Falls back to cache only when offline. PWA install + offline mode still work.
 */

const CACHE_NAME = 'pharmaos-shell-v5';
const APP_SHELL = [
  '/',
  '/manifest.json',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
];

// Install: pre-cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        APP_SHELL.map((url) =>
          cache.add(url).catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

// Activate: delete ALL old cache versions (v1, v2, v3 → all gone)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: NETWORK-FIRST for everything (fixes stale cache issue)
// Only falls back to cache when network fails (offline mode)
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return;

  // NEVER cache /api/* routes — they must always hit the network
  if (url.pathname.startsWith('/api/')) return;

  // Network-first for ALL requests (navigations + static assets)
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Network succeeded — cache the fresh response for offline use
        if (response && response.ok && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => {
        // Network failed (offline) — try cache
        return caches.match(request).then((cached) => {
          if (cached) return cached;
          // Last resort: cached app shell for navigations
          if (request.mode === 'navigate') {
            return caches.match('/');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
