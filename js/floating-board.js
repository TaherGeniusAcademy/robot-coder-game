/*****************************************************************
 * النافذة العائمة بأسلوب YouTube (Floating Mini-Board + Document PiP)
 * تنقل اللوحة الحية (#board-container) دون إنشاء WebGL ثانٍ أو مقاطعة التنفيذ،
 * مع سحب سلس، توافق RTL/LTR والثيمات الستة، ودعم نافذة المتصفح العائمة الحقيقية.
 *****************************************************************/
const floatBoardState = {
  floating: false,
  pipWindow: null,
  pipRunBtn: null,
  pipResizeObserver: null,
  homeParent: null,
  placeholder: null,
  boardEl: null,
  wrap3dEl: null,
  bound: false,
  customPos: null, // { left, top }
  rafId: null,
};

function isDocumentPipSupported() {
  return typeof window !== 'undefined' && 'documentPictureInPicture' in window && window.documentPictureInPicture && typeof window.documentPictureInPicture.requestWindow === 'function';
}

function getFloatBoardSize() {
  return window.innerWidth < 640 ? 196 : 264;
}

function ensureFloatBoardRefs() {
  if (!floatBoardState.boardEl) floatBoardState.boardEl = document.getElementById('board-container');
  if (!floatBoardState.wrap3dEl) floatBoardState.wrap3dEl = document.getElementById('board-3d-wrap');
  return !!floatBoardState.boardEl;
}

function syncFloatBoardToggleUI() {
  const btn = document.getElementById('btn-float-board');
  if (btn) {
    btn.classList.toggle('bg-indigo-600', floatBoardState.floating);
    btn.classList.toggle('text-white', floatBoardState.floating);
    btn.classList.toggle('border-indigo-700', floatBoardState.floating);
    btn.classList.toggle('shadow-sm', floatBoardState.floating);
    btn.classList.toggle('bg-slate-100', !floatBoardState.floating);
    btn.classList.toggle('text-slate-700', !floatBoardState.floating);
    btn.classList.toggle('border-slate-200', !floatBoardState.floating);
    btn.setAttribute('aria-pressed', floatBoardState.floating ? 'true' : 'false');
  }
  const popBtn = document.getElementById('btn-float-popout');
  if (popBtn) {
    const canPip = isDocumentPipSupported();
    popBtn.classList.toggle('hidden', !canPip);
    popBtn.classList.toggle('inline-flex', canPip);
    popBtn.classList.toggle('opacity-60', !!floatBoardState.pipWindow);
  }
  syncFloatingBoardRunBtn();
}

function syncFloatingBoardRunBtn() {
  const btn = document.getElementById('btn-float-run');
  if (btn) {
    btn.textContent = isRunning ? '⏹' : '▶';
    btn.title = isRunning ? t('btn_stop') : t('btn_run');
    btn.classList.toggle('bg-rose-600', isRunning);
    btn.classList.toggle('hover:bg-rose-500', isRunning);
    btn.classList.toggle('bg-emerald-600', !isRunning);
    btn.classList.toggle('hover:bg-emerald-500', !isRunning);
  }
  if (floatBoardState.pipRunBtn) {
    floatBoardState.pipRunBtn.textContent = isRunning ? `⏹ ${t('btn_stop')}` : `▶ ${t('btn_run')}`;
    floatBoardState.pipRunBtn.style.background = isRunning ? '#e11d48' : '#059669';
  }
}

function resizeLiveBoardCanvas(explicitSide = null, forceNow = false) {
  const doResize = () => {
    floatBoardState.rafId = null;
    const board = floatBoardState.boardEl || document.getElementById('board-container');
    const wrap3d = floatBoardState.wrap3dEl || document.getElementById('board-3d-wrap');
    if (explicitSide && board) {
      board.style.width = `${explicitSide}px`;
      board.style.height = `${explicitSide}px`;
      board.style.maxWidth = `${explicitSide}px`;
      board.style.maxHeight = `${explicitSide}px`;
    }
    if (wrap3d && floatBoardState.pipWindow) {
      wrap3d.style.position = 'absolute';
      wrap3d.style.inset = '0';
      wrap3d.style.width = '100%';
      wrap3d.style.height = '100%';
    }
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    // في حالة وجود اللوحة داخل نافذة Document PiP نحدّث Renderer مباشرة مع updateStyle = true
    if (floatBoardState.pipWindow && wrap3d && typeof r3d !== 'undefined' && r3d.available && r3d.renderer && r3d.camera) {
      const w = Math.max(150, Math.floor(explicitSide || wrap3d.clientWidth || board.clientWidth || 280));
      const h = Math.max(150, Math.floor(explicitSide || wrap3d.clientHeight || board.clientHeight || 280));
      r3d.canvasW = w;
      r3d.canvasH = h;
      r3d.camera.aspect = w / h;
      r3d.camera.updateProjectionMatrix();
      r3d.renderer.setSize(w, h, true);
      if (r3d.renderer.domElement) {
        r3d.renderer.domElement.style.width = '100%';
        r3d.renderer.domElement.style.height = '100%';
      }
      r3d.shadowDirty = true;
    } else if (typeof resize3DRenderer === 'function') {
      resize3DRenderer();
    }
  };

  if (forceNow) {
    if (floatBoardState.rafId) {
      cancelAnimationFrame(floatBoardState.rafId);
      floatBoardState.rafId = null;
    }
    doResize();
    return;
  }
  if (floatBoardState.rafId) cancelAnimationFrame(floatBoardState.rafId);
  floatBoardState.rafId = requestAnimationFrame(doResize);
}

function positionFloatingShellDefault() {
  const shell = document.getElementById('floating-board-shell');
  if (!shell) return;
  const width = getFloatBoardSize();
  shell.style.width = `${width}px`;
  const isRtl = document.documentElement.dir === 'rtl';
  if (floatBoardState.customPos) {
    clampFloatingShellPos(floatBoardState.customPos.left, floatBoardState.customPos.top);
    return;
  }
  shell.style.top = 'auto';
  shell.style.bottom = '16px';
  if (isRtl) {
    shell.style.left = '16px';
    shell.style.right = 'auto';
  } else {
    shell.style.right = '16px';
    shell.style.left = 'auto';
  }
}

function clampFloatingShellPos(left, top) {
  const shell = document.getElementById('floating-board-shell');
  if (!shell) return;
  const rect = shell.getBoundingClientRect();
  const w = rect.width || getFloatBoardSize();
  const h = rect.height || (w + 38);
  const clampedL = Math.max(8, Math.min(window.innerWidth - w - 8, Math.round(left)));
  const clampedT = Math.max(8, Math.min(window.innerHeight - h - 8, Math.round(top)));
  shell.style.left = `${clampedL}px`;
  shell.style.top = `${clampedT}px`;
  shell.style.right = 'auto';
  shell.style.bottom = 'auto';
  floatBoardState.customPos = { left: clampedL, top: clampedT };
}

function initFloatingBoardControls() {
  if (floatBoardState.bound) return;
  const shell = document.getElementById('floating-board-shell');
  const header = document.getElementById('floating-board-drag-header');
  if (!shell || !header) return;
  floatBoardState.bound = true;

  let drag = null;
  header.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target && e.target.closest('button')) return;
    e.preventDefault();
    const rect = shell.getBoundingClientRect();
    drag = {
      pointerId: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: rect.left,
      oy: rect.top,
    };
    shell.classList.add('is-dragging');
    try { header.setPointerCapture(e.pointerId); } catch (_) {}
  });
  header.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    clampFloatingShellPos(drag.ox + (e.clientX - drag.sx), drag.oy + (e.clientY - drag.sy));
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag = null;
    shell.classList.remove('is-dragging');
    try { header.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  header.addEventListener('pointerup', endDrag);
  header.addEventListener('pointercancel', endDrag);
  header.addEventListener('dblclick', (e) => {
    if (e.target && e.target.closest('button')) return;
    restoreFloatingMiniBoard(true);
  });

  window.addEventListener('resize', () => {
    if (!floatBoardState.floating || floatBoardState.pipWindow) return;
    const width = getFloatBoardSize();
    shell.style.width = `${width}px`;
    if (floatBoardState.customPos) {
      clampFloatingShellPos(floatBoardState.customPos.left, floatBoardState.customPos.top);
    } else {
      positionFloatingShellDefault();
    }
    resizeLiveBoardCanvas(width - 12);
  });
}

function toggleFloatingMiniBoard(forceState = null) {
  if (typeof execFullscreenOpen !== 'undefined' && execFullscreenOpen) {
    if (typeof closeExecFullscreen === 'function') closeExecFullscreen();
  }
  const next = forceState !== null ? !!forceState : !floatBoardState.floating;
  if (next) openFloatingMiniBoard();
  else closeFloatingMiniBoard();
}

function openFloatingMiniBoard() {
  if (!ensureFloatBoardRefs()) return;
  const shell = document.getElementById('floating-board-shell');
  const host = document.getElementById('floating-board-host');
  const board = floatBoardState.boardEl;
  if (!shell || !host || !board) return;

  initFloatingBoardControls();

  if (!floatBoardState.floating) {
    // حفظ العنصر البديل بنفس الارتفاع حتى لا تقفز الصفحة
    if (!floatBoardState.placeholder) {
      const ph = document.createElement('div');
      ph.id = 'floating-board-placeholder';
      ph.className = 'float-board-placeholder w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 text-xs font-extrabold cursor-pointer transition';
      ph.onclick = () => restoreFloatingMiniBoard(true);
      floatBoardState.placeholder = ph;
    }
    const curRect = board.getBoundingClientRect();
    const keepH = Math.max(220, Math.round(curRect.height || 320));
    floatBoardState.placeholder.style.height = `${keepH}px`;
    floatBoardState.placeholder.innerHTML = `<span class="text-2xl">📌</span><span>${escapeHtml(t('float_board_btn'))}</span><span class="px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[10px]">${escapeHtml(t('float_restore_btn'))}</span>`;

    floatBoardState.homeParent = board.parentNode;
    if (floatBoardState.homeParent) {
      floatBoardState.homeParent.insertBefore(floatBoardState.placeholder, board);
    }

    host.appendChild(board);
    board.classList.add('is-in-float');
    shell.classList.remove('hidden');
    floatBoardState.floating = true;
  }

  positionFloatingShellDefault();
  syncFloatBoardToggleUI();
  resizeLiveBoardCanvas(getFloatBoardSize() - 12);
  setTimeout(() => resizeLiveBoardCanvas(getFloatBoardSize() - 12), 120);
  playSound('click');
}

function closeFloatingMiniBoard() {
  if (!floatBoardState.floating && !floatBoardState.pipWindow) return;
  if (floatBoardState.pipWindow) {
    try { floatBoardState.pipWindow.close(); } catch (_) {}
    floatBoardState.pipWindow = null;
  }
  const shell = document.getElementById('floating-board-shell');
  const board = floatBoardState.boardEl;
  if (board) {
    board.classList.remove('is-in-float');
    board.style.width = '';
    board.style.height = '';
    board.style.maxWidth = '';
    board.style.maxHeight = '';
    if (floatBoardState.wrap3dEl) {
      floatBoardState.wrap3dEl.style.position = '';
      floatBoardState.wrap3dEl.style.inset = '';
      floatBoardState.wrap3dEl.style.width = '';
      floatBoardState.wrap3dEl.style.height = '';
    }
    if (floatBoardState.homeParent && floatBoardState.placeholder && floatBoardState.placeholder.parentNode === floatBoardState.homeParent) {
      floatBoardState.homeParent.insertBefore(board, floatBoardState.placeholder);
      floatBoardState.placeholder.remove();
    }
  }
  floatBoardState.pipRunBtn = null;
  if (floatBoardState.pipResizeObserver) {
    try { floatBoardState.pipResizeObserver.disconnect(); } catch (_) {}
    floatBoardState.pipResizeObserver = null;
  }
  if (shell) shell.classList.add('hidden');
  floatBoardState.floating = false;
  syncFloatBoardToggleUI();
  resizeLiveBoardCanvas(null);
  setTimeout(() => resizeLiveBoardCanvas(null), 100);
}

function restoreFloatingMiniBoard(scrollToBoard = true) {
  closeFloatingMiniBoard();
  if (scrollToBoard && floatBoardState.boardEl) {
    setTimeout(() => {
      try {
        floatBoardState.boardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (_) {}
    }, 60);
  }
  playSound('click');
}

async function openDocumentPipBoard() {
  if (!isDocumentPipSupported()) return;
  if (floatBoardState.pipWindow) {
    try { floatBoardState.pipWindow.close(); } catch (_) {}
    return;
  }
  if (!floatBoardState.floating) openFloatingMiniBoard();
  const board = floatBoardState.boardEl;
  if (!board) return;

  try {
    const pipW = 300;
    const pipH = 344;
    const pipWin = await window.documentPictureInPicture.requestWindow({ width: pipW, height: pipH });
    floatBoardState.pipWindow = pipWin;

    // نسخ جميع ملفات CSS ووسوم <style> (بما فيها Tailwind المولّد أثناء التشغيل!)
    const doc = pipWin.document;
    doc.title = 'Robot Coder — Live Board';
    const htmlTheme = document.documentElement.getAttribute('data-theme');
    if (htmlTheme) doc.documentElement.setAttribute('data-theme', htmlTheme);
    doc.documentElement.dir = document.documentElement.dir || 'rtl';

    Array.from(document.querySelectorAll('link[rel="stylesheet"]')).forEach((lnk) => {
      try {
        const clone = doc.createElement('link');
        clone.rel = 'stylesheet';
        clone.href = lnk.href;
        doc.head.appendChild(clone);
      } catch (_) {}
    });
    Array.from(document.querySelectorAll('style')).forEach((st) => {
      try {
        const clone = doc.createElement('style');
        clone.textContent = st.textContent;
        doc.head.appendChild(clone);
      } catch (_) {}
    });
    const inlineStyle = doc.createElement('style');
    inlineStyle.textContent = `
      html, body { margin: 0; padding: 8px; background: #0f172a; color: #f8fafc; width: 100%; height: 100%; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 8px; box-sizing: border-box; font-family: 'Cairo', system-ui, sans-serif; }
      .hidden { display: none !important; }
      .pip-bar { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; font-weight: 800; flex-shrink: 0; }
      .pip-btn { border: 0; border-radius: 9px; padding: 5px 12px; font-size: 12px; font-weight: 800; cursor: pointer; color: #fff; background: #4f46e5; white-space: nowrap; }
      .pip-btn.run { background: #059669; }
      .pip-stage { flex: 1; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
      #board-container { position: relative !important; margin: 0 auto !important; overflow: hidden !important; flex-shrink: 0; border-radius: 16px !important; box-sizing: border-box !important; }
      #board-3d-wrap { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
      #board-3d-wrap canvas { display: block !important; width: 100% !important; height: 100% !important; }
    `;
    doc.head.appendChild(inlineStyle);

    const bar = doc.createElement('div');
    bar.className = 'pip-bar';
    const runB = doc.createElement('button');
    runB.className = 'pip-btn run';
    runB.textContent = isRunning ? `⏹ ${t('btn_stop')}` : `▶ ${t('btn_run')}`;
    runB.style.background = isRunning ? '#e11d48' : '#059669';
    runB.onclick = () => runProgram();
    floatBoardState.pipRunBtn = runB;

    const backB = doc.createElement('button');
    backB.className = 'pip-btn';
    backB.textContent = `↩ ${t('float_restore_btn')}`;
    backB.onclick = () => pipWin.close();
    bar.appendChild(runB);
    bar.appendChild(backB);
    doc.body.appendChild(bar);

    const stage = doc.createElement('div');
    stage.className = 'pip-stage';
    doc.body.appendChild(stage);

    // نقل اللوحة الحية مباشرة (بدون إنشاء سياق WebGL ثانٍ)
    stage.appendChild(board);
    const shell = document.getElementById('floating-board-shell');
    if (shell) shell.classList.add('hidden');

    const fitPip = () => {
      const availW = Math.max(160, stage.clientWidth || (pipWin.innerWidth - 16));
      const availH = Math.max(160, stage.clientHeight || (pipWin.innerHeight - 58));
      const side = Math.floor(Math.min(availW, availH) - 2);
      resizeLiveBoardCanvas(side, true);
    };
    fitPip();
    requestAnimationFrame(fitPip);
    setTimeout(fitPip, 120);
    setTimeout(fitPip, 320);
    pipWin.addEventListener('resize', fitPip);
    if (typeof pipWin.ResizeObserver === 'function') {
      try {
        floatBoardState.pipResizeObserver = new pipWin.ResizeObserver(fitPip);
        floatBoardState.pipResizeObserver.observe(stage);
      } catch (_) {}
    }

    pipWin.addEventListener('pagehide', () => {
      floatBoardState.pipRunBtn = null;
      if (floatBoardState.pipResizeObserver) {
        try { floatBoardState.pipResizeObserver.disconnect(); } catch (_) {}
        floatBoardState.pipResizeObserver = null;
      }
      if (floatBoardState.wrap3dEl) {
        floatBoardState.wrap3dEl.style.position = '';
        floatBoardState.wrap3dEl.style.inset = '';
        floatBoardState.wrap3dEl.style.width = '';
        floatBoardState.wrap3dEl.style.height = '';
      }
      const host = document.getElementById('floating-board-host');
      if (floatBoardState.pipWindow === pipWin) floatBoardState.pipWindow = null;
      if (floatBoardState.floating && host && board) {
        host.appendChild(board);
        board.style.maxHeight = '';
        if (shell) shell.classList.remove('hidden');
        positionFloatingShellDefault();
        resizeLiveBoardCanvas(getFloatBoardSize() - 12, true);
      } else {
        closeFloatingMiniBoard();
      }
      syncFloatBoardToggleUI();
    });

    syncFloatBoardToggleUI();
  } catch (err) {
    floatBoardState.pipWindow = null;
    syncFloatBoardToggleUI();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  syncFloatBoardToggleUI();
});
