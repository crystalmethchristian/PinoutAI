// PinoutAI service worker: network-first app shell with cache fallback so the UI still opens
// (and the offline queues in app.js can work) when the server / tailnet is unreachable.
const CACHE = "pinoutai-shell-v1";

self.addEventListener("install", () => { self.skipWaiting(); });

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE && k.startsWith("pinoutai-shell-")).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function cacheable(req, url) {
  if (req.method !== "GET" || url.origin !== self.location.origin) return false;
  const p = url.pathname;
  // Live data, audio clips, uploads, sockets and share targets must always hit the network.
  if (/\/(api|ws|uploads|share-target)(\/|$)/.test(p)) return false;
  return true;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (!cacheable(req, url)) return; // default browser handling (network)
  event.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res && res.ok && res.status === 200 && !req.headers.has("range")) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req, { ignoreSearch: req.mode !== "navigate" ? false : true });
      if (hit) return hit;
      if (req.mode === "navigate") {
        const shell = await caches.match(new URL("./", self.location).href, { ignoreSearch: true });
        if (shell) return shell;
      }
      throw err;
    }
  })());
});
