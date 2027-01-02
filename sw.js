const CACHE_NAME = 'robot-coder-v85';
const APP_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/genius-academy-logo.png',
  './seraidi.jpeg',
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
  // تفعيل فوري للإصدار المصحّح حتى يتوقف حجب طلبات Firebase فوراً لدى جميع المستخدمين
  self.skipWaiting();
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

// استراتيجية Network-First صارمة للملفات المحلية فقط — بدون اعتراض أي طلب خارجي أو Firebase إطلاقاً
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // CRITICAL: Never intercept Firebase, Google APIs, analytics, IP APIs, or ANY cross-origin request!
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const fetchOpts = isNav ? { cache: 'no-store' } : { cache: 'no-cache' };
  event.respondWith(
    fetch(req, fetchOpts)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((m) => {
          if (m) return m;
          if (isNav) {
            return caches.match('./index.html').then((idx) => idx || new Response('Offline', { status: 503, statusText: 'Offline' }));
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
