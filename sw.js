const CACHE = "dojo-cache-v2-11";

const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./daily-mission.js",
  "./backup.js",
  "./goals.js",
  "./focus.js",
  "./pomodoro.js",
  "./timeline.js",
  "./reflections.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./privacy.html",
  "./terms.html"
];

const APP_URLS = new Set(
  FILES
    .filter(path => path !== "./")
    .map(path => new URL(path, self.location).href)
);

const INDEX_URL = new URL("./index.html", self.location).href;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith("dojo-cache-") && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Nunca armazenar respostas de APIs, autenticação, perfis ou outros domínios.
  if (url.origin !== self.location.origin) return;

  // Navegações usam rede primeiro e somente o shell público como fallback offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE);
        const cachedShell = await cache.match(INDEX_URL);
        return cachedShell || new Response("DOJO indisponível offline.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })
    );
    return;
  }

  // Cache restrito aos arquivos estáticos explicitamente listados acima.
  if (!APP_URLS.has(url.href)) return;

  event.respondWith(
    caches.open(CACHE).then(cache => cache.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          cache.put(request, copy);
        }
        return response;
      }).catch(() => new Response("Recurso indisponível offline.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      }));
    }))
  );
});
