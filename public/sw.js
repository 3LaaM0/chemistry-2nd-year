// Safe service worker: never serves a stale app shell while online.
// - Pages (HTML): always network first. The last good copy is kept only as an offline fallback.
// - /_next/static/* files have content hashes in their names, so cache-first is safe for them.
// - Everything else (API calls to Gemini, uploads, analytics) is not touched.
const VERSION = 'sci-v1';
const PAGES = VERSION + '-pages';
const STATIC = VERSION + '-static';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put('/', copy)); }
          return res;
        })
        .catch(() => caches.open(PAGES).then((c) => c.match('/')).then((r) => r || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })))
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(STATIC).then((c) =>
        c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))
      )
    );
  }
});
