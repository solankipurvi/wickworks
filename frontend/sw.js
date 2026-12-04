const CACHE_NAME = "wickworks-v15";
const SCOPE = new URL("./", self.location.href);
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./api-client.js",
  "./runtime-config.js",
  "./shared/safety.js",
  "./shared/catalog.js",
  "./shared/repair-case.js",
  "./manifest.json",
  "./assets/lantern.svg",
  "./assets/demo-drip-coffee-maker.svg",
  "./assets/demo-drip-coffee-maker.png",
  "./assets/demo-table-fan.svg",
  "./assets/demo-blender.svg",
  "./assets/repair-bot.svg",
  "./assets/demo-model-label.svg",
  "./assets/demo-model-label.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => (key.startsWith("wickworks-") || key.startsWith("fixit-seance-")) && key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (!request.url.startsWith(SCOPE.href) || new URL(request.url).pathname.includes("/api/")) return;
  event.respondWith(
    fetch(request).then((response) => {
      if (response.ok) {
        event.waitUntil(
          caches.open(CACHE_NAME)
            .then((cache) => cache.put(request, response.clone()))
            .catch((error) => console.error("Could not update the offline cache.", error))
        );
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") return caches.match(new URL("index.html", SCOPE).href);
      return Response.error();
    })
  );
});
