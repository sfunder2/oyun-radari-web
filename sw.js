// Oyun Radarı service worker (v3).
// Prices must stay live, so data (cross-origin REST calls) and HTML navigations always try the
// network first. Mutable assets revalidate; only generated content-hashed CSS is cache-first.
// The last good public page shell is cached, so the app opens
// offline with the offline bar instead of a browser error. Also handles Web Push notifications.
const VERSION = 'v3';
const SHELL = 'radar-shell-' + VERSION;
const STATIC = 'radar-static-' + VERSION;
const BASE = '/oyun-radari-web/';
const OFFLINE = BASE + 'offline.html';
const PRECACHE = [OFFLINE, BASE + 'icons/icon-192.png', BASE + 'icons/icon.svg', BASE + 'manifest.webmanifest'];
const STATIC_MAX = 160;
// Only the deployment-generated CSS is guaranteed immutable. The retained JS bundle is edited in place.
const HASHED = /\/assets\/site-[0-9a-f]{8}\.css$/;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('radar-') && k !== SHELL && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.registration.navigationPreload && self.registration.navigationPreload.enable().catch(() => {}))
      .then(() => self.clients.claim())
  );
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - STATIC_MAX; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // prices, search and auth are never cached
  if (!url.pathname.startsWith(BASE)) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = (await Promise.resolve(event.preloadResponse).catch(() => null)) || (await fetch(req, { cache: 'no-cache' }));
        if (res.ok && url.pathname === BASE && !url.search && !url.hash) {
          try { const c = await caches.open(SHELL); await c.put(BASE, res.clone()); } catch { /* cache failure must not block navigation */ }
        }
        return res;
      } catch {
        const c = await caches.open(SHELL);
        return (await c.match(BASE)) || (await c.match(OFFLINE)) || Response.error();
      }
    })());
    return;
  }

  if (/\.(?:js|css|woff2?|png|svg|webp|jpg|jpeg|webmanifest)$/.test(url.pathname)) {
    const versioned = url.pathname.startsWith(BASE + 'assets/') || url.pathname.startsWith(BASE + 'icons/');
    if (!versioned) return;
    event.respondWith((async () => {
      let c, hit;
      try { c = await caches.open(STATIC); hit = await c.match(req); } catch { /* storage unavailable */ }
      if (hit && HASHED.test(url.pathname)) return hit;
      // Mutable JS/CSS must revalidate before use, to avoid mixing releases after a merge.
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res.ok && c) { try { await c.put(req, res.clone()); await trim(c); } catch {} }
        if (res.ok || res.status < 500) return res;
      } catch {}
      return hit || Response.error();
    })());
  }
});

// ---- Web Push ---------------------------------------------------------------------------------
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch { d = { body: event.data && event.data.text() }; }
  const title = d.title || 'Oyun Radarı';
  event.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: BASE + 'icons/icon-192.png',
    badge: BASE + 'icons/icon-192.png',
    tag: d.tag || 'radar',
    data: { url: d.url || BASE },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || BASE, self.location.origin);
  if (target.origin !== self.location.origin || !target.pathname.startsWith(BASE)) return;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith(self.location.origin + BASE) && 'focus' in c) { await c.focus(); if ('navigate' in c) { try { await c.navigate(target.href); } catch {} } return; } }
    await self.clients.openWindow(target.href);
  })());
});
