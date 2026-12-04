// Offline support. The app itself (the page) comes from the network first, so a new version shows the
// first time it's opened; the saved copy is used only when offline, or when the network takes too
// long. Icons and the manifest come from the saved copy, refreshed in the background.
const CACHE = 'guitarknight-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const PATIENCE = 4000; // ms to wait for the network before showing the saved copy

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isPage = (req) => req.mode === 'navigate' || new URL(req.url).pathname.endsWith('.html');

/** The latest page from the network (checked past the browser's own cache), saved for offline. */
async function fromNetwork(req, cache) {
  const res = await fetch(req, { cache: 'no-cache' });
  if (res.ok) await cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(e.request, { ignoreSearch: true });
      const network = fromNetwork(e.request, cache);
      if (!isPage(e.request)) {
        network.catch(() => {});
        return cached || network;
      }
      // the page: the network if it answers in time, else the saved copy (the network still saves
      // the new version for next time)
      const late = new Promise((resolve) => setTimeout(() => resolve(cached), cached ? PATIENCE : 1e9));
      return Promise.race([network.catch(() => cached || Promise.reject(new Error('offline'))), late]).then(
        (res) => res || network
      );
    })
  );
});
