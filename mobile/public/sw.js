// Keeps the app working without internet. The build fills in the two values below.
const VERSION = '%VERSION%'; const FILES = [/*FILES*/]; const HOME = '%BASE%/';
// The host may answer with a redirect, and browsers refuse to show a saved redirect as a page. So this saves only what was in it.
const keepHome = async (c) => { const r = await fetch(HOME, { cache: 'no-cache' }); if (!r.ok) throw new Error('No start page'); await c.put(HOME, new Response(await r.blob(), { headers: { 'content-type': 'text/html; charset=utf-8' } })); };
self.addEventListener('install', (e) => e.waitUntil(caches.open(VERSION).then((c) => Promise.all([c.addAll(FILES), keepHome(c)])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('nightcrumb-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Pages come fresh from the site when there is a connection. Everything else has its version in its name.
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).then((r) => (r.ok ? r : caches.match(HOME))).catch(() => caches.match(HOME)));
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});
