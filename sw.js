/* Melto service worker: fast repeat visits + offline fallback. Works at the site root or under a sub-path. Videos are never cached. */
const V = 'melto-9kGXpW-3NUZdyOKxW5pTD';
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const HOME = BASE + '/';
const CORE = [HOME, BASE + '/manifest.webmanifest', BASE + '/icons/icon-192.png', BASE + '/og.jpg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return; // fonts, stock video, WhatsApp: network only
  if (/\.(mp4|webm)$/i.test(u.pathname) || r.headers.has('range')) return; // media is streamed, never cached
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then((hit) => hit || caches.match(HOME))));
    return;
  }
  const cacheable = ['/_next/', '/art/', '/img/', '/icons/'].some((p) => u.pathname.startsWith(BASE + p));
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok && cacheable) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
