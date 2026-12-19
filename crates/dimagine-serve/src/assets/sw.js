/* Public shell only. Never cache pages, /api, auth routes, media, or library data. */
const CACHE = 'dimagine-pwa-v2';
const SHELL = ['/offline.html', '/icons/icon-192.png?v=sunset', '/icons/icon-512.png?v=sunset'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/offline.html')));
    return;
  }
  const hashedAsset = /^\/assets\/app-[a-f0-9]{12}\.(?:js|css)$/.test(url.pathname);
  const icon = /^\/icons\/icon-(?:192|512)\.png$/.test(url.pathname);
  if (hashedAsset || icon) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) void caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
      return response;
    })));
  }
});
