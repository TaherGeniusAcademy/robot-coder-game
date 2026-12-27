const CACHE_NAME = 'robot-coder-v14';
const APP_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/genius-academy-logo.png',
  './js/utils.js',
  './js/levels.js',
  './js/data.js',
  './js/state.js',
  './js/i18n.js',
  './js/i18n_langs.js',
  './js/firebase-sync.js',
  './js/account.js',
  './js/social.js',
  './js/renderer3d.js',
  './js/engine.js',
  './js/workspace.js',
  './js/modals.js',
  './js/editor.js',
  './js/main.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
