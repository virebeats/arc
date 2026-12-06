// Bump this name (arc-v2, arc-v3...) whenever you upload changed files.
const CACHE = 'arc-v2';
const FILES = ['./', './index.html', './manifest.json', './sw.js', './icon-180.png', './icon-192.png', './icon-512.png'];

// Safari refuses redirected responses from a service worker, so store a clean copy.
const clean = async res => res.redirected
  ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers })
  : res;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'reload' })
      .then(r => { if (!r.ok) throw new Error('Missing ' + f); return clean(r); })
      .then(r => c.put(f, r)))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache-first, then refresh the cached copy in the background.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const update = fetch(req)
      .then(r => r && r.ok ? clean(r).then(x => { c.put(req, x.clone()); return x; }) : r)
      .catch(() => null);
    if (hit) { e.waitUntil(update); return hit; }
    const res = await update;
    if (res) return res;
    if (req.mode === 'navigate') return (await c.match('./')) || (await c.match('./index.html'));
    return Response.error();
  }));
});
