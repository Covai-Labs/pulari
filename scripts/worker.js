const prefix = "pulari:" + self.registration.scope + ":";
const current = prefix + version;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(current)
      .then((cache) =>
        cache.addAll(
          files.map(
            (file) =>
              new Request(new URL(file, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== current) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).pathname.endsWith(".ics") ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(current);
      let target = e.request;
      if (e.request.mode === "navigate") {
        const url = new URL(e.request.url);
        const rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);
        const slug = rel.replace(/\/$/, "");
        if (/^(methods|datasets|privacy|terms)$/.test(slug)) {
          if (!rel.endsWith("/")) {
            url.pathname += "/";
            return Response.redirect(url.href, 301);
          }
          target = slug + "/index.html";
        } else if (/^(methods|datasets|privacy|terms)\/index\.html$/.test(rel)) {
          target = rel;
        } else {
          target = "index.html";
        }
      }
      return (
        (await cache.match(
          target,
          // Vite varies responses by Origin. Module loads may send it even
          // when the precache fetch didn't. Only hashed static assets are invariant.
          { ignoreVary: e.request.url.startsWith(self.registration.scope + "assets/") },
        )) ?? fetch(e.request)
      );
    })(),
  );
});
