// DecorRadar Service Worker
// 規範來自 SELA Kit 坑 #13/#14：只快取 GET、外部域名放行、版本號隨 app 同步。
const CACHE_VERSION = "decorradar-v0.1.0";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return; // 第一道：排除非 GET
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // 第二道：外部域名（地圖圖磚等）放行

  // 同源資源：network-first，離線時回退快取
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      try {
        const res = await fetch(event.request);
        if (res.ok) cache.put(event.request, res.clone());
        return res;
      } catch {
        const cached = await cache.match(event.request);
        return cached ?? Response.error();
      }
    })(),
  );
});
