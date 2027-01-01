// Offline support. The whole app is static, so the cache is the app.

const VERSION = 'hs-v1.0.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './assets/logo-original.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './js/main.js',
  './js/core/i18n.js',
  './js/core/state.js',
  './js/core/router.js',
  './js/data/exercises.js',
  './js/data/exercises-a.js',
  './js/data/exercises-b.js',
  './js/data/programs.js',
  './js/engine/levels.js',
  './js/engine/assessment.js',
  './js/engine/generator.js',
  './js/engine/progress.js',
  './js/engine/coach.js',
  './js/ui/components.js',
  './js/ui/screens/onboarding.js',
  './js/ui/screens/assessment.js',
  './js/ui/screens/home.js',
  './js/ui/screens/train.js',
  './js/ui/screens/exercise.js',
  './js/ui/screens/program.js',
  './js/ui/screens/generator.js',
  './js/ui/screens/player.js',
  './js/ui/screens/summary.js',
  './js/ui/screens/progress.js',
  './js/ui/screens/challenges.js',
  './js/ui/screens/profile.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(ASSETS);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

const MEDIA_CACHE = 'hs-media-v1';

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Exercise clips are fetched on demand and kept for offline use after the
  // first play, so the app shell stays small and a session only downloads the
  // movements it actually uses.
  if (url.pathname.includes('/assets/videos/') || url.pathname.includes('/assets/posters/')) {
    event.respondWith((async () => {
      const media = await caches.open(MEDIA_CACHE);
      const hit = await media.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) media.put(req, res.clone());
        return res;
      } catch (e) { throw e; }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) {
      // Refresh in the background so the next launch has the newest file.
      fetch(req).then((res) => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
      return cached;
    }
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
      throw e;
    }
  })());
});
