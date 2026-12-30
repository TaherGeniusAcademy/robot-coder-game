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

function showSwUpdateBanner() {
  // أُلغيت لافتة التحديث بناءً على طلب المستخدم لمنع الوميض أو الإزعاج أثناء اللعب
  const existing = typeof document !== 'undefined' ? document.getElementById('sw-update-banner') : null;
  if (existing) existing.remove();
}

function refreshSwUpdateBannerTranslations() {}
function dismissSwUpdateBanner() {
  const existing = typeof document !== 'undefined' ? document.getElementById('sw-update-banner') : null;
  if (existing) existing.remove();
}
function applySwUpdateNow() {}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || (location.protocol !== 'http:' && location.protocol !== 'https:')) return;
  // إزالة أي لافتة قديمة وإلغاء أي إعادة تحميل تلقائية أثناء اللعب
  dismissSwUpdateBanner();
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}

window.addEventListener('DOMContentLoaded', () => {
  if (typeof initAutoLanguageFromCountryOrNavigator === 'function') initAutoLanguageFromCountryOrNavigator();
  initGame();
});
window.addEventListener('beforeunload', (e) => {
  flushAutoSave();
  // تأكيد قبل مغادرة الموقع أثناء اللعب (يُتخطى عند شاشة الدخول أو تسجيل الخروج المتعمّد)
  const onAuth = typeof document !== 'undefined' && document.body && document.body.classList.contains('auth-gate-active');
  if (!onAuth && !window._isIntentionalLogout) {
    const msg = (typeof currentLang !== 'undefined' && currentLang === 'ar')
      ? 'هل أنت متأكد من مغادرة الموقع؟'
      : 'Are you sure you want to leave?';
    e.preventDefault();
    e.returnValue = msg;
    return msg;
  }
});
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
