/*****************************************************************
 * وضع ملء الشاشة التفاعلي القابل للتعديل (Fullscreen Live IDE)
 * ينقل مساحة اللعب الحقيقية (WebGL 3D / 2D) ومكتبة اللبنات وساحة البرمجة
 * مباشرة إلى شاشة كاملة لإمكانية التعديل والنسخ والتشغيل الحي بدون إعادة بناء.
 *****************************************************************/
let execFullscreenOpen = false;
let execFsSideTab = 'edit'; // 'edit' | 'python'
let autoFullscreenEnabled = false;
let execFsWinBound = false;
let execFsWinFloating = false;
let execFsResizeRaf = null;
const FS_WIN_STORAGE_KEY = 'robot_coder_v33_fs_win';
const FS_WIN_MIN_W = 260;
const FS_WIN_MIN_H = 300;

function scheduleExecFsBoardResize() {
  if (execFsResizeRaf) return;
  execFsResizeRaf = requestAnimationFrame(() => {
    execFsResizeRaf = null;
    if (execFullscreenOpen) {
      const slot = document.getElementById('exec-fs-board-slot');
      const bc = document.getElementById('board-container');
      if (slot && bc) {
        const side = Math.max(180, Math.floor(Math.min(slot.clientWidth || 300, slot.clientHeight || 300) - 2));
        bc.style.width = `${side}px`;
        bc.style.height = `${side}px`;
      }
    }
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    if (typeof resize3DRenderer === 'function') resize3DRenderer();
  });
}

function clampExecFsRect(left, top, width, height) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxW = Math.max(FS_WIN_MIN_W, vw - 16);
  const maxH = Math.max(FS_WIN_MIN_H, vh - 16);
  const w = Math.max(FS_WIN_MIN_W, Math.min(maxW, Math.round(width)));
  const h = Math.max(FS_WIN_MIN_H, Math.min(maxH, Math.round(height)));
  const l = Math.max(8, Math.min(vw - w - 8, Math.round(left)));
  const t = Math.max(8, Math.min(vh - Math.min(h, 48) - 8, Math.round(top)));
  return { left: l, top: t, width: w, height: h };
}

function setExecFsBoardLayoutClass(floating) {
  const win = document.getElementById('exec-fs-board-window');
  const col = document.getElementById('exec-fs-board-col');
  const ide = document.getElementById('exec-fs-ide-panel');
  execFsWinFloating = !!floating;
  if (win) win.classList.toggle('is-floating', execFsWinFloating);
  if (col) col.classList.toggle('hidden', execFsWinFloating);
  if (ide) {
    ide.classList.toggle('lg:col-span-7', !execFsWinFloating);
    ide.classList.toggle('lg:col-span-12', execFsWinFloating);
  }
  // عندما تكون النافذة عائمة ننقلها مباشرة داخل طبقة ملء الشاشة حتى لا تختفي مع العمود
  const overlay = document.getElementById('exec-fullscreen-overlay');
  if (win && col && overlay) {
    if (execFsWinFloating && win.parentNode !== overlay) {
      overlay.appendChild(win);
    } else if (!execFsWinFloating && win.parentNode !== col) {
      col.appendChild(win);
    }
  }
}

function applyExecFsFloatingRect(rect, save = false) {
  const win = document.getElementById('exec-fs-board-window');
  if (!win) return;
  const r = clampExecFsRect(rect.left, rect.top, rect.width, rect.height);
  setExecFsBoardLayoutClass(true);
  win.style.left = `${r.left}px`;
  win.style.top = `${r.top}px`;
  win.style.width = `${r.width}px`;
  win.style.height = `${r.height}px`;
  if (save) {
    try { localStorage.setItem(FS_WIN_STORAGE_KEY, JSON.stringify(r)); } catch (_) {}
  }
  scheduleExecFsBoardResize();
}

function floatExecFsBoardFromCurrentPos() {
  if (execFsWinFloating) return;
  const win = document.getElementById('exec-fs-board-window');
  if (!win) return;
  const rect = win.getBoundingClientRect();
  applyExecFsFloatingRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }, false);
}

function resetExecFsBoardWindow() {
  const win = document.getElementById('exec-fs-board-window');
  if (!win) return;
  win.style.left = '';
  win.style.top = '';
  win.style.width = '';
  win.style.height = '';
  setExecFsBoardLayoutClass(false);
  try { localStorage.removeItem(FS_WIN_STORAGE_KEY); } catch (_) {}
  scheduleExecFsBoardResize();
  setTimeout(scheduleExecFsBoardResize, 120);
  playSound('click');
}

function nudgeExecFsBoardSize(delta) {
  const win = document.getElementById('exec-fs-board-window');
  if (!win) return;
  const cur = win.getBoundingClientRect();
  applyExecFsFloatingRect({
    left: cur.left - delta * 0.5,
    top: cur.top - delta * 0.25,
    width: cur.width + delta,
    height: cur.height + delta,
  }, true);
  playSound('click');
}

function initExecFsWindowControls() {
  if (execFsWinBound) return;
  const win = document.getElementById('exec-fs-board-window');
  const dragHandle = document.getElementById('exec-fs-board-drag-handle');
  const resizeHandle = document.getElementById('exec-fs-board-resize-handle');
  if (!win || !dragHandle || !resizeHandle) return;
  execFsWinBound = true;

  // السحب لتحريك النافذة (يدعم الفأرة واللمس)
  let dragState = null;
  dragHandle.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target && e.target.closest('button, select, input')) return;
    e.preventDefault();
    floatExecFsBoardFromCurrentPos();
    const rect = win.getBoundingClientRect();
    dragState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      origW: rect.width,
      origH: rect.height,
    };
    win.classList.add('is-interacting');
    try { dragHandle.setPointerCapture(e.pointerId); } catch (_) {}
  });
  dragHandle.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    applyExecFsFloatingRect({
      left: dragState.origLeft + dx,
      top: dragState.origTop + dy,
      width: dragState.origW,
      height: dragState.origH,
    }, false);
  });
  const endDrag = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const rect = win.getBoundingClientRect();
    try { localStorage.setItem(FS_WIN_STORAGE_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) })); } catch (_) {}
    dragState = null;
    win.classList.remove('is-interacting');
    try { dragHandle.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  dragHandle.addEventListener('pointerup', endDrag);
  dragHandle.addEventListener('pointercancel', endDrag);
  dragHandle.addEventListener('dblclick', (e) => {
    if (e.target && e.target.closest('button, select, input')) return;
    resetExecFsBoardWindow();
  });

  // السحب من الزاوية لتغيير الحجم (يدعم RTL/LTR والفأرة واللمس)
  let resState = null;
  resizeHandle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    floatExecFsBoardFromCurrentPos();
    const rect = win.getBoundingClientRect();
    resState = {
      pointerId: e.pointerId,
      isRtl: document.documentElement.dir === 'rtl',
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      origW: rect.width,
      origH: rect.height,
    };
    win.classList.add('is-interacting');
    try { resizeHandle.setPointerCapture(e.pointerId); } catch (_) {}
  });
  resizeHandle.addEventListener('pointermove', (e) => {
    if (!resState || e.pointerId !== resState.pointerId) return;
    const dx = e.clientX - resState.startX;
    const dy = e.clientY - resState.startY;
    let nextW = resState.isRtl ? (resState.origW - dx) : (resState.origW + dx);
    let nextH = resState.origH + dy;
    let nextLeft = resState.origLeft;
    if (resState.isRtl) {
      const clampedW = Math.max(FS_WIN_MIN_W, Math.min(window.innerWidth - 16, nextW));
      nextLeft = resState.origLeft + (resState.origW - clampedW);
      nextW = clampedW;
    }
    applyExecFsFloatingRect({
      left: nextLeft,
      top: resState.origTop,
      width: nextW,
      height: nextH,
    }, false);
  });
  const endResize = (e) => {
    if (!resState || e.pointerId !== resState.pointerId) return;
    const rect = win.getBoundingClientRect();
    try { localStorage.setItem(FS_WIN_STORAGE_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) })); } catch (_) {}
    resState = null;
    win.classList.remove('is-interacting');
    try { resizeHandle.releasePointerCapture(e.pointerId); } catch (_) {}
    scheduleExecFsBoardResize();
  };
  resizeHandle.addEventListener('pointerup', endResize);
  resizeHandle.addEventListener('pointercancel', endResize);

  // إبقاء النافذة العائمة داخل الشاشة عند تغيير حجم المتصفح
  window.addEventListener('resize', () => {
    if (!execFullscreenOpen || !execFsWinFloating) return;
    const rect = win.getBoundingClientRect();
    applyExecFsFloatingRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height }, false);
  });
}

const fsSlots = {
  board: { homeParent: null, placeholder: null },
  camera: { homeParent: null, placeholder: null },
  palette: { homeParent: null, placeholder: null },
  workspace: { homeParent: null, placeholder: null },
};

function moveNodeToFsSlot(nodeId, slotId, key) {
  const node = document.getElementById(nodeId);
  const slot = document.getElementById(slotId);
  if (!node || !slot) return;
  const info = fsSlots[key];
  if (!info.placeholder) {
    info.placeholder = document.createElement('div');
    info.placeholder.id = `fs-home-ph-${key}`;
    info.placeholder.className = 'hidden';
  }
  if (node.parentNode !== slot) {
    info.homeParent = node.parentNode;
    if (info.homeParent) info.homeParent.insertBefore(info.placeholder, node);
    slot.appendChild(node);
  }
}

function restoreNodeFromFsSlot(nodeId, key) {
  const node = document.getElementById(nodeId);
  const info = fsSlots[key];
  if (!node || !info.homeParent || !info.placeholder || info.placeholder.parentNode !== info.homeParent) return;
  info.homeParent.insertBefore(node, info.placeholder);
  info.placeholder.remove();
}

function setAutoFullscreen(enabled) {
  autoFullscreenEnabled = !!enabled;
  safeSetStorage('robot_coder_v5_auto_fs', autoFullscreenEnabled);
  const chk = document.getElementById('chk-auto-fs');
  if (chk) chk.checked = autoFullscreenEnabled;
  const chk2 = document.getElementById('exec-fs-auto-chk');
  if (chk2) chk2.checked = autoFullscreenEnabled;
  playSound('click');
}

function toggleExecFullscreen(forceState = null) {
  const next = forceState !== null ? !!forceState : !execFullscreenOpen;
  if (next) openExecFullscreen();
  else closeExecFullscreen();
}

function openExecFullscreen() {
  const overlay = document.getElementById('exec-fullscreen-overlay');
  if (!overlay) return;

  if (!execFullscreenOpen) {
    if (typeof closeFloatingMiniBoard === 'function') closeFloatingMiniBoard();
    // نقل شريط الكاميرا والعرض 2D/3D + اللوحة الحقيقية + مكتبة اللبنات + ساحة البرمجة
    moveNodeToFsSlot('view-camera-toolbar', 'exec-fs-camera-slot', 'camera');
    moveNodeToFsSlot('board-container', 'exec-fs-board-slot', 'board');
    moveNodeToFsSlot('palette-panel', 'exec-fs-palette-slot', 'palette');
    moveNodeToFsSlot('workspace-panel', 'exec-fs-workspace-slot', 'workspace');

    const pal = document.getElementById('palette-panel');
    const ws = document.getElementById('workspace-panel');
    if (pal) pal.classList.remove('hidden');
    if (ws) ws.classList.remove('hidden');

    execFullscreenOpen = true;
    overlay.classList.remove('hidden');
    overlay.classList.add('fs-active-ide');
    document.body.style.overflow = 'hidden';

    initExecFsWindowControls();
    // استعادة موضع وحجم النافذة العائمة المحفوظ (إن وجد)
    try {
      const saved = JSON.parse(localStorage.getItem(FS_WIN_STORAGE_KEY) || 'null');
      if (saved && saved.width && saved.height) {
        applyExecFsFloatingRect(saved, false);
      } else {
        setExecFsBoardLayoutClass(false);
      }
    } catch (_) {
      setExecFsBoardLayoutClass(false);
    }

    try { if (typeof refreshLucideIcons === 'function') refreshLucideIcons(); } catch (e) {}
  }

  const chk2 = document.getElementById('exec-fs-auto-chk');
  if (chk2) chk2.checked = autoFullscreenEnabled;
  const sp = document.getElementById('exec-fs-speed');
  if (sp) sp.value = String(runSpeedMs);

  switchExecFsTab(execFsSideTab, false);
  syncExecFullscreenHUD();
  syncExecFullscreenRunBtn();
  renderExecFullscreenPanel();

  requestAnimationFrame(() => {
    scheduleExecFsBoardResize();
    setTimeout(scheduleExecFsBoardResize, 120);
  });
}

function closeExecFullscreen() {
  if (!execFullscreenOpen) return;
  const overlay = document.getElementById('exec-fullscreen-overlay');

  restoreNodeFromFsSlot('view-camera-toolbar', 'camera');
  restoreNodeFromFsSlot('board-container', 'board');
  restoreNodeFromFsSlot('palette-panel', 'palette');
  restoreNodeFromFsSlot('workspace-panel', 'workspace');

  const bc = document.getElementById('board-container');
  if (bc) {
    bc.style.width = '';
    bc.style.height = '';
  }

  execFullscreenOpen = false;
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('fs-active-ide');
  }
  document.body.style.overflow = '';

  // إعادة ضبط عرض الهاتف المحمول
  if (typeof setMobileView === 'function' && typeof mobileViewMode !== 'undefined' && window.innerWidth < 1024) {
    setMobileView(mobileViewMode);
  }

  requestAnimationFrame(() => {
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    if (typeof resize3DRenderer === 'function') resize3DRenderer();
  });
}

function switchExecFsTab(tab, playAudio = true) {
  execFsSideTab = tab === 'python' ? 'python' : 'edit';
  const eBtn = document.getElementById('exec-fs-tab-edit');
  const pBtn = document.getElementById('exec-fs-tab-python');
  const palSlot = document.getElementById('exec-fs-palette-slot');
  const wsSlot = document.getElementById('exec-fs-workspace-slot');
  const pWrap = document.getElementById('exec-fs-python-code');

  const activeCls = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black bg-indigo-600 text-white shadow-sm transition';
  const idleCls = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black text-slate-300 hover:text-white transition';
  if (eBtn) eBtn.className = execFsSideTab === 'edit' ? activeCls : idleCls;
  if (pBtn) pBtn.className = execFsSideTab === 'python' ? activeCls : idleCls;

  if (palSlot) palSlot.classList.toggle('hidden', execFsSideTab !== 'edit');
  if (wsSlot) wsSlot.classList.toggle('hidden', execFsSideTab !== 'edit');
  if (pWrap) pWrap.classList.toggle('hidden', execFsSideTab !== 'python');

  renderExecFullscreenPanel();
  if (playAudio) playSound('click');
}

function renderExecFullscreenPanel() {
  if (!execFullscreenOpen) return;
  const pWrap = document.getElementById('exec-fs-python-code');
  if (pWrap && typeof renderPythonInto === 'function') {
    renderPythonInto(pWrap, 'fspy');
  }
  if (currentExecutingBlockId) {
    highlightExecFullscreenBlock(currentExecutingBlockId);
  }
}

function highlightExecFullscreenBlock(blockId) {
  if (!execFullscreenOpen) return;
  if (blockId && typeof currentPythonLineMap !== 'undefined' && currentPythonLineMap[blockId] !== undefined) {
    const pyEl = document.getElementById(`fspy-line-${currentPythonLineMap[blockId]}`);
    if (pyEl) {
      pyEl.classList.add('py-line-active');
      if (typeof scrollChildIfNeeded === 'function') scrollChildIfNeeded(pyEl);
    }
  }
}

function syncExecFullscreenHUD() {
  if (!execFullscreenOpen) return;
  const set = (id, srcId) => {
    const dst = document.getElementById(id);
    const src = document.getElementById(srcId);
    if (dst && src) dst.textContent = src.textContent;
  };
  const titleEl = document.getElementById('exec-fs-level-title');
  if (titleEl && activeLevelData) {
    const lt = typeof getLevelText === 'function' ? getLevelText(activeLevelData) : activeLevelData;
    titleEl.textContent = `${isCustomLevelActive ? '🛠️' : `#${activeLevelData.id}`} — ${lt.title}`;
  }
  set('exec-fs-tick', 'status-tick');
  set('exec-fs-gems', 'status-gems');
  set('exec-fs-coins', 'status-coins-run');
  set('exec-fs-key', 'status-key');
  set('exec-fs-ops', 'status-steps');
  set('exec-fs-blocks', 'status-optimal');
  syncExecFullscreenRunBtn();
}

function syncExecFullscreenRunBtn() {
  if (typeof syncFloatingBoardRunBtn === 'function') syncFloatingBoardRunBtn();
  const btn = document.getElementById('exec-fs-btn-run');
  if (!btn) return;
  btn.innerHTML = isRunning
    ? `<span>⏹️</span><span>${t('btn_stop')}</span>`
    : `<span>▶️</span><span>${t('btn_run')}</span>`;
}

function syncExecFullscreenFeedback(msg, type = 'info') {
  const el = document.getElementById('exec-fs-feedback');
  if (!el) return;
  if (!msg) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden', 'bg-rose-900/80', 'text-rose-100', 'border-rose-500', 'bg-emerald-900/80', 'text-emerald-100', 'border-emerald-500', 'bg-amber-900/80', 'text-amber-100', 'border-amber-500', 'bg-sky-900/80', 'text-sky-100', 'border-sky-500');
  if (type === 'error') el.classList.add('bg-rose-900/80', 'text-rose-100', 'border-rose-500');
  else if (type === 'ok') el.classList.add('bg-emerald-900/80', 'text-emerald-100', 'border-emerald-500');
  else if (type === 'warn') el.classList.add('bg-amber-900/80', 'text-amber-100', 'border-amber-500');
  else el.classList.add('bg-sky-900/80', 'text-sky-100', 'border-sky-500');
  el.textContent = msg;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && execFullscreenOpen) {
    closeExecFullscreen();
  }
});
