const scope = new URL(self.registration.scope);
const prefix = `master-plan-offline-shell:${scope.pathname}:`;
const cacheName = prefix + '/*BUILD_COMMIT*/';
const shell = new URL('./', scope);
const index = new URL('./index.html', scope);
const aiModule = new URL('./offline-ai.js', scope);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(shell.href, {cache: 'reload'}));
    // Earlier versions cached the optional adapter. Refresh it before retiring
    // the old worker. A missing adapter must never invalidate the playable shell.
    try {
      if (await caches.match(aiModule.href)) {
        await cache.add(new Request(aiModule.href, {cache: 'reload', signal: AbortSignal.timeout(4000)}));
      }
    } catch { /* The next online opt-in can populate it. */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  if (request.mode === 'navigate' && [shell.pathname, index.pathname].includes(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match(shell.href, { cacheName })));
  } else if (url.href === aiModule.href) {
    // Cache optional code only when a player asks for it.
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      try {
        const result = await fetch(request);
        if (result.ok) await cache.put(request, result.clone());
        return result;
      } catch (error) {
        const saved = await cache.match(request);
        if (saved) return saved;
        throw error;
      }
    })());
  }
});
