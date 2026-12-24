// Keeps the app working without internet. The build fills in the two values below.
const VERSION = '%VERSION%'; const FILES = [/*FILES*/]; const HOME = '%BASE%/index.html';
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('nightcrumb-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Pages come fresh from the site when there is a connection. Everything else has its version in its name.
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).then((r) => (r.ok ? r : caches.match(HOME))).catch(() => caches.match(HOME)));
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
