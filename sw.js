/* AS-532AL COUGAR — service worker (offline cache) */
const CACHE = 'cougar-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(resp => {
      // runtime-cache successful GETs (incl. Google Fonts) for full offline use
      try {
        const copy = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      } catch (_) {}
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});
