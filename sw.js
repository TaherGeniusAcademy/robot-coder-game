const CACHE_NAME = 'robot-coder-v56';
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
  './js/shop.js',
  './js/robot-studio.js',
  './js/level-generator.js',
  './js/daily-challenge.js',
  './js/community-hub.js',
  './js/ghost-replay.js',
  './js/python-mode.js',
  './js/classroom-mode.js',
  './js/bonus-coop.js',
  './js/game-juice.js',
  './js/i18n.js',
  './js/i18n_langs.js',
  './js/i18n_de.js',
  './js/menu.js',
  './js/fullscreen.js',
  './js/floating-board.js',
  './js/tour.js',
  './js/firebase-sync.js',
  './js/account.js',
  './js/social.js',
  './js/robot-idle.js',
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
  // لا نفعّل skipWaiting() تلقائياً حتى لا نقطع جلسة اللاعب — ننتظر موافقة المستخدم عبر رسالة SKIP_WAITING
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// استراتيجية Network-First لملفات التطبيق لضمان وصول التحديثات فوراً بدون تعلّق في الكاش القديم
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // للمكتبات الخارجية والصور: Cache-First مع تحديث في الخلفية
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
