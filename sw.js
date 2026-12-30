const CACHE_NAME = 'robot-coder-v78';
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
  './js/algo-mode.js',
  './js/algo-editor.js',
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
  './js/robot-voices.js',
  './js/expressive-audio.js',
  './js/mobile-webgl-guard.js',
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
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// استراتيجية Network-First صارمة (no-store للتنقل و index.html) لضمان تحميل أحدث نسخة فوراً
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin) {
    const isNav = event.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
    const fetchOpts = isNav ? { cache: 'no-store' } : { cache: 'no-cache' };
    event.respondWith(
      fetch(event.request, fetchOpts)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((m) => m || (isNav ? caches.match('./index.html') : undefined)))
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
