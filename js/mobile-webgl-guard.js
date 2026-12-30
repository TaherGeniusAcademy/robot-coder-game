/**
 * MobileWebGLGuard — Production WebGL & Mobile Stability Lifecycle Manager
 * يمنع انهيار متصفحات الهواتف (OOM) أثناء شاشة الدخول ويضمن تهيئة WebGL
 * بحجم حقيقي وإخفاء طبقة الروبوت 2D بالكامل أثناء العرض ثلاثي الأبعاد.
 */
(function (global) {
  'use strict';

  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|SamsungBrowser|FBAN|FBAV|Instagram|Telegram/i.test(ua);
  const isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|TikTok|Snapchat|MicroMessenger|wv\)/i.test(ua);
  const deviceMem = (typeof navigator !== 'undefined' && navigator.deviceMemory) || (isMobileUA ? 3 : 8);
  const isLowMemoryDevice = isMobileUA && (deviceMem <= 4 || isInAppBrowser);

  const state = {
    phase: 'BOOT', // BOOT | WAITING_AUTH | READY | PAUSED | CONTEXT_LOST | FALLBACK_2D
    initAttempted: false,
    resizeObserver: null,
    resizeTimer: null,
    bootCallback: null,
    resizeCallback: null,
    pauseCallback: null,
    resumeCallback: null,
  };

  function isAuthGateOpen() {
    return typeof document !== 'undefined' && document.body && document.body.classList.contains('auth-gate-active');
  }

  function isDocumentHidden() {
    return typeof document !== 'undefined' && document.hidden === true;
  }

  function getSafeRendererOptions(canvasEl) {
    const maxDpr = isLowMemoryDevice ? 1.0 : isMobileUA ? 1.25 : 1.5;
    return {
      canvas: canvasEl || undefined,
      antialias: !isLowMemoryDevice,
      alpha: true,
      powerPreference: isMobileUA ? 'default' : 'high-performance',
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
      stencil: false,
      depth: true,
      maxPixelRatio: Math.min(global.devicePixelRatio || 1, maxDpr),
      enableShadows: !isLowMemoryDevice,
      maxShadowMapSize: isMobileUA ? 512 : 1024,
    };
  }

  function sync2DSpriteVisibility(isWebGL3DActive) {
    if (typeof document === 'undefined' || !document.body) return;
    document.body.classList.toggle('webgl-3d-active', !!isWebGL3DActive);
    document.body.classList.toggle('view-3d', !!isWebGL3DActive);

    ['#robot-sprite', '.robot-sprite', '#robot-2d-overlay'].forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (isWebGL3DActive) {
          el.classList.add('hidden');
          el.setAttribute('data-hidden-3d', '1');
          el.style.display = 'none';
          el.style.visibility = 'hidden';
          el.setAttribute('aria-hidden', 'true');
        } else {
          el.classList.remove('hidden');
          el.removeAttribute('data-hidden-3d');
          el.style.display = '';
          el.style.visibility = '';
          el.removeAttribute('aria-hidden');
        }
      });
    });
  }

  function shouldRender3DFrame() {
    if (state.phase === 'CONTEXT_LOST' || state.phase === 'FALLBACK_2D') return false;
    if (isAuthGateOpen() || isDocumentHidden()) return false;
    return true;
  }

  function getBoardHost() {
    // نقيس #board-container أولاً لأنه ظاهر بمجرد إزالة auth-gate-active (بخلاف #board-3d-wrap الذي قد يحمل hidden قبل التهيئة!)
    const container = document.getElementById('board-container');
    if (container) return container;
    return document.getElementById('board-3d-wrap') || document.getElementById('board-3d-container');
  }

  function hasValidBoardSize() {
    const host = getBoardHost();
    if (!host) return false;
    const rect = host.getBoundingClientRect();
    return rect.width >= 32 && rect.height >= 32;
  }

  let retryCount = 0;
  function tryBoot3DWhenReady() {
    if (state.initAttempted || state.phase === 'FALLBACK_2D') return;
    if (isAuthGateOpen() || isDocumentHidden()) {
      state.phase = 'WAITING_AUTH';
      return;
    }
    if (!hasValidBoardSize()) {
      if (retryCount < 20) {
        retryCount++;
        setTimeout(tryBoot3DWhenReady, 80);
      }
      return;
    }
    retryCount = 0;

    // نضمن إظهار #board-3d-wrap قبل استدعاء WebGLRenderer حتى يأخذ المقاس الحقيقي ولا يعود 0×0
    const wrap3d = document.getElementById('board-3d-wrap');
    if (wrap3d && (typeof viewMode3D === 'undefined' || viewMode3D)) {
      wrap3d.classList.remove('hidden');
    }

    state.initAttempted = true;
    state.phase = 'READY';
    try {
      if (typeof state.bootCallback === 'function') {
        const ok = state.bootCallback();
        if (ok === false) {
          console.error('[MobileWebGLGuard] bootCallback returned false — activating 2D/CSS fallback');
          state.initAttempted = false;
          activateSafe2DFallback('init_returned_false');
          return;
        }
      }
      scheduleSafeResize();
    } catch (err) {
      console.error('[MobileWebGLGuard] 3D boot failed, falling back safely to 2D:', err);
      activateSafe2DFallback('init_exception');
    }
  }

  function activateSafe2DFallback(reason) {
    state.phase = 'FALLBACK_2D';
    sync2DSpriteVisibility(false);
    try {
      if (typeof global.setViewMode === 'function') {
        global.setViewMode('2d', { silentFallback: true, reason });
      } else if (typeof global.setViewMode3D === 'function') {
        global.setViewMode3D(false);
      }
    } catch (_) {}
  }

  function scheduleSafeResize() {
    if (state.resizeTimer) clearTimeout(state.resizeTimer);
    state.resizeTimer = setTimeout(() => {
      state.resizeTimer = null;
      if (!shouldRender3DFrame() || !hasValidBoardSize()) return;
      try {
        if (typeof state.resizeCallback === 'function') state.resizeCallback();
      } catch (err) {
        console.warn('[MobileWebGLGuard] resize error:', err);
      }
    }, 60);
  }

  function attachCanvasLifecycle(canvas) {
    if (!canvas || canvas.dataset.webglGuardAttached === '1') return;
    canvas.dataset.webglGuardAttached = '1';

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      state.phase = 'CONTEXT_LOST';
      if (typeof state.pauseCallback === 'function') state.pauseCallback();
    }, false);

    canvas.addEventListener('webglcontextrestored', () => {
      state.phase = 'READY';
      if (typeof state.resumeCallback === 'function') state.resumeCallback();
      scheduleSafeResize();
    }, false);
  }

  function register({ onBoot3D, onResize3D, onPause3D, onResume3D }) {
    state.bootCallback = onBoot3D || null;
    state.resizeCallback = onResize3D || null;
    state.pauseCallback = onPause3D || null;
    state.resumeCallback = onResume3D || null;

    if (typeof MutationObserver !== 'undefined' && document.body) {
      const mo = new MutationObserver(() => {
        if (isAuthGateOpen()) {
          state.phase = 'WAITING_AUTH';
          if (typeof state.pauseCallback === 'function') state.pauseCallback();
        } else {
          if (!state.initAttempted) {
            setTimeout(tryBoot3DWhenReady, 80);
          } else if (state.phase !== 'FALLBACK_2D') {
            state.phase = 'READY';
            if (typeof state.resumeCallback === 'function') state.resumeCallback();
            scheduleSafeResize();
          }
        }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('visibilitychange', () => {
      if (isDocumentHidden()) {
        if (typeof state.pauseCallback === 'function') state.pauseCallback();
      } else if (!isAuthGateOpen() && state.phase !== 'FALLBACK_2D') {
        if (!state.initAttempted) tryBoot3DWhenReady();
        else {
          if (typeof state.resumeCallback === 'function') state.resumeCallback();
          scheduleSafeResize();
        }
      }
    });

    const boardHost = getBoardHost();
    if (typeof ResizeObserver !== 'undefined' && boardHost) {
      state.resizeObserver = new ResizeObserver(() => {
        if (!state.initAttempted && !isAuthGateOpen() && hasValidBoardSize()) {
          tryBoot3DWhenReady();
        } else {
          scheduleSafeResize();
        }
      });
      state.resizeObserver.observe(boardHost);
    }

    global.addEventListener('orientationchange', () => setTimeout(scheduleSafeResize, 180));
    global.addEventListener('resize', scheduleSafeResize);

    if (!isAuthGateOpen()) setTimeout(tryBoot3DWhenReady, 40);
    else state.phase = 'WAITING_AUTH';
  }

  function resetAndRetryBoot() {
    state.initAttempted = false;
    if (state.phase === 'FALLBACK_2D') state.phase = 'BOOT';
    retryCount = 0;
    tryBoot3DWhenReady();
  }

  global.MobileWebGLGuard = {
    isMobileUA, isInAppBrowser, isLowMemoryDevice,
    getSafeRendererOptions, sync2DSpriteVisibility, shouldRender3DFrame,
    attachCanvasLifecycle, scheduleSafeResize, tryBoot3DWhenReady, resetAndRetryBoot, register,
  };
})(typeof window !== 'undefined' ? window : globalThis);
