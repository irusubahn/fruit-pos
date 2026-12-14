// 오프라인 캐시 (앱 셸 우선). 파일을 바꾸면 CACHE 버전을 올릴 것.
const CACHE = 'fruit-pos-v7';
const CORE = ['./', './index.html', './bus.html', './dental.html', './manifest.json', './icon.svg', './jsQR.js'];
const OPTIONAL = [];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    await Promise.all(OPTIONAL.map(u => c.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(e.request);
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        (await caches.open(CACHE)).put(e.request, res.clone());
      }
      return res;
    } catch (_) {
      return (await caches.match('./index.html')) || Response.error();
    }
  })());
});
