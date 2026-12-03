/* DEVOCRAT service worker: faster repeat visits.
 *
 * Pages, CSS and JS always come from the network first, so a new push shows up on the next
 * load; the saved copy is only used when the network fails. Pictures, 3D models, sounds and
 * fonts are served from the saved copy at once and refreshed in the background. The versioned
 * three.js and font files from the CDNs never change, so they are saved once and reused.
 *
 * apps/ is left alone: some demos (CRMcrat, SALONcrat) have their own service workers.
 * Bump VERSION to throw away every saved copy (rarely needed: refreshes happen on their own).
 */
const VERSION = 'v1';
const CODE = 'devocrat-code-' + VERSION;     // html, css, js, json
const MEDIA = 'devocrat-media-' + VERSION;   // images, models, sounds, fonts
const CDN = 'devocrat-cdn-' + VERSION;       // versioned CDN files
const MEDIA_MAX = 250;                       // saved pictures/models/sounds kept at most

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = [CODE, MEDIA, CDN];
    for (const k of await caches.keys()) if (k.startsWith('devocrat-') && !keep.includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

const SCOPE = new URL(self.registration.scope);
const isCode = (url, req) =>
  req.mode === 'navigate' || ['document', 'script', 'style', 'manifest'].includes(req.destination) ||
  /\.(html?|js|mjs|css|json|webmanifest)$/i.test(url.pathname) || url.pathname.endsWith('/');

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;   // video/audio seeking goes straight through
  const url = new URL(req.url);

  if (url.origin === SCOPE.origin) {
    if (!url.pathname.startsWith(SCOPE.pathname)) return;
    if (url.pathname.startsWith(SCOPE.pathname + 'apps/')) return;
    if (url.pathname.endsWith('/sw.js')) return;
    e.respondWith(isCode(url, req) ? networkFirst(req, CODE) : staleWhileRevalidate(e, req, MEDIA));
    return;
  }

  // three.js (pinned version) and font files never change at the same address
  if ((url.hostname === 'cdn.jsdelivr.net' && /@\d/.test(url.pathname)) || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(cacheFirst(req, CDN));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com') e.respondWith(staleWhileRevalidate(e, req, CDN));
});

async function networkFirst(req, name) {
  const cache = await caches.open(name);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    throw err;
  }
}

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(e, req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  const update = fetch(req).then(async (res) => {
    if (res.ok) { await cache.put(req, res.clone()); if (name === MEDIA) await trim(cache); }
    return res;
  });
  if (hit) { e.waitUntil(update.catch(() => {})); return hit; }
  return update;
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MEDIA_MAX; i++) await cache.delete(keys[i]);
}
