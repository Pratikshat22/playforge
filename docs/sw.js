/* PlayForge service worker: offline + low-bandwidth.
   Cache-first for the app shell; share links (#g=...) never hit network. */
const CACHE = 'playforge-v6';
const ASSETS = ['./', 'index.html', 'styles.css', 'engine.js', 'genres.js', 'genre-app.js', 'app.js', 'keyword.js', 'keyword-app.js', 'shell.js',
  'manifest.webmanifest', 'icon.svg',
  'assets/media-generation-cinematic-video-game-screensho-0-1c368201-9d31-473b-94c8-7e49c7fa116c.webp'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('index.html')))
  );
});
