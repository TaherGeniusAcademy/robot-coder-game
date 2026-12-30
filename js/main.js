/*****************************************************************
 * نقطة البداية، اختصارات لوحة المفاتيح، روابط المشاركة، وPWA
 *****************************************************************/
function initGame() {
  try {
    // مزامنة أيقونة الصوت ومستواه المحفوظين
    if (typeof updateSoundButtonIcon === 'function') updateSoundButtonIcon();
    if (typeof applyDisplayTheme === 'function') applyDisplayTheme(currentDisplayTheme, false);
    const fsChk = document.getElementById('chk-auto-fs');
    if (fsChk && typeof autoFullscreenEnabled !== 'undefined') fsChk.checked = !!autoFullscreenEnabled;
    const vRange = document.getElementById('sound-volume-range');
    if (vRange) vRange.value = String(Math.round(soundVolume * 100));
    const vLbl = document.getElementById('sound-volume-label');
    if (vLbl) vLbl.textContent = `${Math.round(soundVolume * 100)}%`;

    // تهيئة حساب اللاعب النشط أو وضع الضيف
    const session = initAccountSession();

    initEditorGrid(6);
    renderEditorTools();
    renderSavedCustomLevelsList();
    setupGlobalDropZones();
    setupTbotDropzone();
    setupKeyboardShortcuts();
    registerServiceWorker();

    isLoadingAccountOrLevel = true;
    if (!tryLoadSharedLevelFromHash()) {
      const startIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(session.resumeLevelIndex) || 0));
      loadLevel(startIdx);
    }
    isLoadingAccountOrLevel = false;

    updateHeaderCounters();
    updatePlayerHeaderUI();
    if (typeof applyTranslationsToDOM === 'function') applyTranslationsToDOM();
    if (typeof init3DView === 'function') init3DView();
    if (typeof initFirebaseSync === 'function') initFirebaseSync();
    if (typeof detectAndRecordVisitorCountry === 'function') detectAndRecordVisitorCountry();
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();

    if (typeof shouldShowWelcomeOnStart === 'function' && shouldShowWelcomeOnStart()) {
      openWelcomeScreen();
    } else {
      document.body.classList.remove('auth-gate-active');
  if (typeof maybeShowDailyChallengeToast === 'function') maybeShowDailyChallengeToast(1200);
      document.body.style.overflow = '';
      requestAnimationFrame(() => { if (typeof resize3DRenderer === 'function') resize3DRenderer(); });
      if (shouldPromptAccountOnStart()) openAccountModal();
    }
  } catch (err) {
    console.error('Initialization error:', err);
    showFeedback('حدث خطأ أثناء تهيئة اللعبة، حاول إعادة التحميل.', 'error');
  }
}

function tryLoadSharedLevelFromHash() {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#share=')) return false;
    const raw = hash.slice(7);
    const parsed = decodeSharePayload(raw);
    if (!parsed || !Array.isArray(parsed.grid) || !parsed.start) return false;
    editorSize = parsed.grid.length;
    editorGrid = parsed.grid.map((r) => [...r]);
    editorRobot = { ...parsed.start };
    playCustomLevel(parsed);
    showFeedback(`🔗 تم فتح المرحلة المشتركة «${parsed.title || 'مرحلة مخصصة'}»!`, 'ok');
    return true;
  } catch (e) {
    return false;
  }
}

function setupKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (document.querySelector('[id$="-modal"]:not(.hidden)')) return;

    const isCtrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (isCtrl && key === 'z' && !e.shiftKey) {
      e.preventDefault();
      if (currentMode === 'editor') undoEditor();
      else undoWorkspace();
      return;
    }
    if ((isCtrl && key === 'y') || (isCtrl && e.shiftKey && key === 'z')) {
      e.preventDefault();
      if (currentMode === 'editor') redoEditor();
      else redoWorkspace();
      return;
    }

    if (currentMode !== 'play') return;

    if (e.code === 'Space') {
      e.preventDefault();
      runProgram();
    } else if (key === 's' && !isCtrl) {
      e.preventDefault();
      stepProgram();
    } else if (key === 'r' && !isCtrl) {
      e.preventDefault();
      stopAndReset();
    }
  });
}

let pendingSwRegistration = null;
let userRequestedSwUpdate = false;
let swUpdateDismissedThisSession = false;
let swSuppressBannerThisLoad = false;

function getSwText(key, fallback) {
  return (typeof t === 'function' ? t(key) : '') || fallback;
}

function showSwUpdateBanner(reg) {
  if (swUpdateDismissedThisSession || swSuppressBannerThisLoad || typeof document === 'undefined') return;
  if (reg) pendingSwRegistration = reg;
  let banner = document.getElementById('sw-update-banner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'sw-update-banner';
    banner.className = 'fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-24px)] max-w-md rounded-2xl bg-slate-900/95 text-white border border-indigo-400/60 shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 backdrop-blur-md';
    banner.innerHTML = `
      <span id="sw-update-msg" class="text-xs sm:text-sm font-extrabold leading-snug"></span>
      <div class="flex items-center gap-1.5 shrink-0">
        <button id="sw-update-now-btn" type="button" class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition shadow-sm"></button>
        <button id="sw-update-later-btn" type="button" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/20 transition"></button>
      </div>
    `;
    document.body.appendChild(banner);
    document.getElementById('sw-update-now-btn').onclick = applySwUpdateNow;
    document.getElementById('sw-update-later-btn').onclick = dismissSwUpdateBanner;
  }
  refreshSwUpdateBannerTranslations();
  banner.classList.remove('hidden');
  if (typeof repositionDailyChallengeToast === 'function') repositionDailyChallengeToast();
}

function refreshSwUpdateBannerTranslations() {
  if (typeof document === 'undefined') return;
  const msg = document.getElementById('sw-update-msg');
  if (msg) msg.textContent = getSwText('sw_update_msg', '🚀 A new game update is available');
  const nowBtn = document.getElementById('sw-update-now-btn');
  if (nowBtn) nowBtn.textContent = getSwText('sw_update_now', 'Update Now');
  const laterBtn = document.getElementById('sw-update-later-btn');
  if (laterBtn) laterBtn.textContent = getSwText('sw_update_later', 'Later');
}

function dismissSwUpdateBanner() {
  swUpdateDismissedThisSession = true;
  const banner = document.getElementById('sw-update-banner');
  if (banner) banner.classList.add('hidden');
  if (typeof repositionDailyChallengeToast === 'function') repositionDailyChallengeToast();
}

function applySwUpdateNow() {
  userRequestedSwUpdate = true;
  swUpdateDismissedThisSession = true;
  try { if (window.sessionStorage) window.sessionStorage.setItem('sw_just_updated', '1'); } catch (_) {}
  const banner = document.getElementById('sw-update-banner');
  if (banner) banner.classList.add('hidden');
  if (typeof repositionDailyChallengeToast === 'function') repositionDailyChallengeToast();
  const nowBtn = document.getElementById('sw-update-now-btn');
  if (nowBtn) {
    nowBtn.disabled = true;
    nowBtn.classList.add('opacity-70', 'cursor-wait');
    nowBtn.textContent = getSwText('sw_updating', '⏳ Updating...');
  }
  try { if (typeof flushAutoSave === 'function') flushAutoSave(); } catch (_) {}

  let reloading = false;
  const safeReloadOnce = () => {
    if (reloading) return;
    reloading = true;
    try { window.location.reload(); } catch (_) {}
  };

  if ('serviceWorker' in navigator) {
    try {
      navigator.serviceWorker.addEventListener('controllerchange', safeReloadOnce, { once: true });
    } catch (_) {}
    const postSkip = (reg) => {
      if (reg && reg.waiting) {
        try { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); } catch (_) {}
      }
    };
    if (pendingSwRegistration && pendingSwRegistration.waiting) {
      postSkip(pendingSwRegistration);
    } else if (typeof navigator.serviceWorker.getRegistration === 'function') {
      navigator.serviceWorker.getRegistration().then(postSkip).catch(() => {});
    }
  }

  // مهلة أمان 2500ms حتى يكتمل SKIP_WAITING وتفعيل العامل الجديد قبل إعادة التحميل
  setTimeout(safeReloadOnce, 2500);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || (location.protocol !== 'http:' && location.protocol !== 'https:')) return;
  const CURRENT_APP_VER = 'v69'; // Keep strictly synced with CACHE_NAME in sw.js!
  const VER_STORAGE_KEY = 'robot_coder_active_sw_ver';
  let bannerShown = false;

  function showUpdateBannerOnce(waitingWorker) {
    if (bannerShown || !waitingWorker) return;
    const savedVer = localStorage.getItem(VER_STORAGE_KEY);
    if (!savedVer || savedVer === CURRENT_APP_VER) {
      localStorage.setItem(VER_STORAGE_KEY, CURRENT_APP_VER);
      return;
    }
    bannerShown = true;
    showSwUpdateBanner(pendingSwRegistration);
    const btnNow = document.getElementById('sw-update-now-btn');
    if (btnNow) {
      btnNow.onclick = () => {
        localStorage.setItem(VER_STORAGE_KEY, CURRENT_APP_VER);
        userRequestedSwUpdate = true;
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      };
    }
  }

  const hadController = !!navigator.serviceWorker.controller;
  if (!localStorage.getItem(VER_STORAGE_KEY)) {
    localStorage.setItem(VER_STORAGE_KEY, CURRENT_APP_VER);
  }

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    pendingSwRegistration = reg;
    if (hadController && reg.waiting) showUpdateBannerOnce(reg.waiting);

    reg.addEventListener('updatefound', () => {
      const newWorker = reg.installing;
      if (!newWorker) return;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          bannerShown = false;
          localStorage.setItem(VER_STORAGE_KEY, 'outdated');
          showUpdateBannerOnce(newWorker);
        }
      });
    });
  }).catch(() => {});

  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || !hadController || !userRequestedSwUpdate) return;
    reloaded = true;
    localStorage.setItem(VER_STORAGE_KEY, CURRENT_APP_VER);
    window.location.reload();
  });
}

window.addEventListener('DOMContentLoaded', initGame);
window.addEventListener('beforeunload', () => flushAutoSave());
window.addEventListener('pagehide', () => flushAutoSave());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushAutoSave();
});
window.addEventListener('resize', () => {
  const grid = currentMode === 'editor' ? editorGrid : gridState;
  if (grid && grid.length > 0) positionRobotSprite(grid.length, grid[0].length);
  if (typeof resize3DRenderer === 'function') resize3DRenderer();
});
window.addEventListener('click', (e) => {
  const audioWrap = document.getElementById('audio-controls-wrap');
  const audioMenu = document.getElementById('audio-menu');
  if (audioMenu && audioWrap && !audioWrap.contains(e.target)) {
    audioMenu.classList.add('hidden');
  }
  if (!e.target.closest('.theme-switcher-wrap')) {
    ['theme-switcher-menu', 'welcome-theme-menu'].forEach((id) => {
      const m = document.getElementById(id);
      if (m) m.classList.add('hidden');
    });
  }
});
