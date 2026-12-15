/* LongHill moved to https://longhill-games.github.io/longhill/
   This replaces the old offline worker: it clears the saved copy, removes itself and reloads open pages so they reach the redirect. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("longhill-")) await caches.delete(k);
  await self.clients.claim();
  const pages = await self.clients.matchAll({ type: "window" });
  await self.registration.unregister();
  for (const p of pages) p.navigate(p.url).catch(() => {});
})()));
