const prefix = 'shah:' + self.registration.scope + ':';
const cacheName = prefix + '00aabdae66d9b0dd';
const audioCache = 'shah-audio:' + self.registration.scope; // voice packs: cached on first use, kept across versions
const files = ["index.html","manifest.webmanifest","chess.js","icon-192.png","icon-512.png","maskable-512.png","apple-touch-icon.png"];
const audio = ["audio/common.287ffb72.bin","audio/l-coords.f01200f9.bin","audio/l-rook.abfa9621.bin","audio/l-bishop.c7c482d8.bin","audio/l-queen.0a182248.bin","audio/l-knight.a00da34b.bin","audio/l-pawn.292009de.bin","audio/l-king.50c2b273.bin","audio/l-values.dc9de331.bin","audio/l-check.5aca4bb2.bin","audio/l-mate1.bcec8daa.bin","audio/l-castle.c954e054.bin","audio/l-enpassant.39de6491.bin","audio/l-promo.d8b7dcfe.bin","audio/l-patterns.651b2edf.bin","audio/l-rookmate.02736df7.bin","audio/l-qmate.f65581c1.bin","audio/l-stalemate.b3b9cb09.bin","audio/l-ladder.fae11c13.bin","audio/l-mate2.977023b5.bin","audio/l-mate2b.e16018e6.bin","audio/l-capture.1ae20336.bin","audio/l-trade.23a393a7.bin","audio/l-threats.6a1e163c.bin","audio/l-fork.79643b29.bin","audio/l-pin.5565ed04.bin","audio/l-discovered.009073f7.bin","audio/l-removedef.f8e12882.bin","audio/l-deflection.bf5a7ae1.bin","audio/l-mix.df8aa8da.bin","audio/l-opening.4af9d6e9.bin","audio/l-traps.74972e4c.bin","audio/l-earlyqueen.afcaab8b.bin","audio/l-traps2.890963ee.bin","audio/l-forktrick.1071b353.bin","audio/l-plans.0d39908e.bin","audio/l-pawns.fb6fa82e.bin","audio/l-opposition.40154db3.bin","audio/l-kpk2.a00da810.bin","audio/l-rookend.7b2d50ae.bin","audio/l-lucena.850bb75e.bin","audio/l-philidor.ec40a8ba.bin"];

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
