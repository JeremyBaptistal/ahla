// Offline support.
// Online: always fetch the latest files (so updates show up right away) and keep a copy.
// Offline or very slow network: use the saved copy.
// Bump VERSION when you change files.
importScripts("audio/manifest.js"); // defines AUDIO: the recorded phrases
const VERSION = "ahla-v8";
const FILES = [
  "./", "index.html", "styles.css", "app.js", "data.js", "voice.js", "manifest.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "audio/manifest.js", ...Object.values(AUDIO),
];

self.addEventListener("install", e => {
  // cache: "reload" skips the browser's HTTP cache, so we never store an old copy.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const network = fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    network.catch(() => {}); // offline: handled below
    // Give the network 4 seconds, then fall back to the saved copy.
    const timeout = new Promise(resolve => setTimeout(resolve, 4000));
    try {
      const res = await Promise.race([network, timeout]);
      if (res) return res;
    } catch (err) {}
    const cached = await cache.match(e.request, { ignoreSearch: true });
    return cached || network;
  })());
});
