/* Melto service worker: fast repeat visits + offline fallback. Videos are never cached. */
const V = 'melto-v1';
const CORE = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/og.jpg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // fonts/videos/WhatsApp: network only
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put('/', cp)); return res; }).catch(() => caches.match('/')));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok && (u.pathname.startsWith('/_next/') || u.pathname.startsWith('/art/') || u.pathname.startsWith('/img/') || u.pathname.startsWith('/icons/'))) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
