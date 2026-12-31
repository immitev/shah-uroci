const prefix = 'shah:' + self.registration.scope + ':';
const cacheName = prefix + '15f9c8688f2751ec';
const audioCache = 'shah-audio:' + self.registration.scope; // voice packs: cached on first use, kept across versions
const files = ["index.html","manifest.webmanifest","chess.js","icon-192.png","icon-512.png","maskable-512.png","apple-touch-icon.png"];
const audio = ["audio/common.287ffb72.bin","audio/l-coords.bdfb1537.bin","audio/l-rook.abfa9621.bin","audio/l-bishop.c7c482d8.bin","audio/l-queen.0a182248.bin","audio/l-knight.a00da34b.bin","audio/l-pawn.d5c26b99.bin","audio/l-king.50c2b273.bin","audio/l-values.befd3970.bin","audio/l-check.cbc45f08.bin","audio/l-mate1.a7512032.bin","audio/l-castle.43b2d105.bin","audio/l-enpassant.98e1f16e.bin","audio/l-promo.d922195e.bin","audio/l-patterns.651b2edf.bin","audio/l-rookmate.02736df7.bin","audio/l-qmate.51b900a0.bin","audio/l-stalemate.f70e5c9e.bin","audio/l-ladder.fae11c13.bin","audio/l-mate2.977023b5.bin","audio/l-mate2b.e16018e6.bin","audio/l-capture.1ae20336.bin","audio/l-trade.23a393a7.bin","audio/l-threats.e415390e.bin","audio/l-fork.dca6afa7.bin","audio/l-pin.5565ed04.bin","audio/l-discovered.bb60c34b.bin","audio/l-removedef.f8e12882.bin","audio/l-deflection.a7be6f6b.bin","audio/l-mix.56e73be6.bin","audio/l-opening.1784e039.bin","audio/l-traps.74972e4c.bin","audio/l-earlyqueen.afcaab8b.bin","audio/l-traps2.890963ee.bin","audio/l-forktrick.1071b353.bin","audio/l-plans.b5d1c7c9.bin","audio/l-pawns.158f3d10.bin","audio/l-opposition.20f79101.bin","audio/l-kpk2.a00da810.bin","audio/l-rookend.3291a67b.bin","audio/l-lucena.b2d1e6a1.bin","audio/l-philidor.b56ed6f0.bin"];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(files.map(file => new Request(file, {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    const keep = new Set(audio.map(f => new URL(f, self.registration.scope).href));
    const ac = await caches.open(audioCache);
    for (const req of await ac.keys()) if (!keep.has(req.url)) await ac.delete(req);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (url.href.startsWith(self.registration.scope + 'audio/')) {
    event.respondWith((async () => {
      const ac = await caches.open(audioCache);
      const hit = await ac.match(url.href);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) await ac.put(url.href, res.clone());
      return res;
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(url.href) || fetch(request);
  })());
});
