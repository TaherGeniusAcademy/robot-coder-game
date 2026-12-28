/*****************************************************************
 * وضع ملء الشاشة المتجاوب (Desktop Split IDE + Mobile Tabbed View)
 * ينقل مساحة اللعب الحقيقية (WebGL 3D / 2D) ومكتبة اللبنات وساحة البرمجة
 * مباشرة بدون إعادة بناء سياق WebGL، مع تبويبات واضحة ومريحة على الهاتف.
 *****************************************************************/
let execFullscreenOpen = false;
let execFsSideTab = 'edit';      // Desktop: 'edit' | 'python'
let execFsMobileTab = 'board';   // Mobile:  'board' | 'palette' | 'workspace' | 'python'
let autoFullscreenEnabled = false;
let execFsResizeRaf = null;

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

function scheduleExecFsBoardResize() {
  if (execFsResizeRaf) return;
  execFsResizeRaf = requestAnimationFrame(() => {
    execFsResizeRaf = null;
    if (execFullscreenOpen) {
      const slot = document.getElementById('exec-fs-board-slot');
      const bc = document.getElementById('board-container');
      if (slot && bc && slot.clientWidth > 0 && slot.clientHeight > 0) {
        const side = Math.max(180, Math.floor(Math.min(slot.clientWidth, slot.clientHeight) - 2));
        bc.style.width = `${side}px`;
        bc.style.height = `${side}px`;
        bc.style.maxWidth = `${side}px`;
      }
    }
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    if (typeof resize3DRenderer === 'function') resize3DRenderer();
  });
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

    // إزالة أي بقايا لوضع التعويم القديم في ملء الشاشة
    try { localStorage.removeItem('robot_coder_v33_fs_win'); } catch (_) {}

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

    try { if (typeof refreshLucideIcons === 'function') refreshLucideIcons(); } catch (e) {}
  }

  const sp = document.getElementById('exec-fs-speed');
  if (sp) sp.value = String(runSpeedMs);
  const spMob = document.getElementById('exec-fs-speed-mob');
  if (spMob) spMob.value = String(runSpeedMs);

  applyExecFsLayout();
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
    bc.style.maxWidth = '';
  }

  execFullscreenOpen = false;
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.classList.remove('fs-active-ide');
  }
  document.body.style.overflow = '';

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

function applyExecFsLayout() {
  const isDesktop = window.innerWidth >= 1024;
  const boardCol = document.getElementById('exec-fs-board-col');
  const idePanel = document.getElementById('exec-fs-ide-panel');
  const palSlot = document.getElementById('exec-fs-palette-slot');
  const wsSlot = document.getElementById('exec-fs-workspace-slot');
  const pWrap = document.getElementById('exec-fs-python-code');

  if (isDesktop) {
    if (boardCol) boardCol.classList.remove('hidden');
    if (idePanel) { idePanel.classList.remove('hidden'); idePanel.classList.add('flex'); }
    if (palSlot) palSlot.classList.toggle('hidden', execFsSideTab !== 'edit');
    if (wsSlot) wsSlot.classList.toggle('hidden', execFsSideTab !== 'edit');
    if (pWrap) pWrap.classList.toggle('hidden', execFsSideTab !== 'python');
  } else {
    const showBoard = execFsMobileTab === 'board';
    if (boardCol) boardCol.classList.toggle('hidden', !showBoard);
    if (idePanel) {
      idePanel.classList.toggle('hidden', showBoard);
      idePanel.classList.toggle('flex', !showBoard);
    }
    if (palSlot) palSlot.classList.toggle('hidden', execFsMobileTab !== 'palette');
    if (wsSlot) wsSlot.classList.toggle('hidden', execFsMobileTab !== 'workspace');
    if (pWrap) pWrap.classList.toggle('hidden', execFsMobileTab !== 'python');
  }

  // تحديث أزرار تبويب سطح المكتب
  const eBtn = document.getElementById('exec-fs-tab-edit');
  const pBtn = document.getElementById('exec-fs-tab-python');
  const dAct = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black bg-indigo-600 text-white shadow-sm transition';
  const dIdle = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black text-slate-300 hover:text-white transition';
  if (eBtn) eBtn.className = execFsSideTab === 'edit' ? dAct : dIdle;
  if (pBtn) pBtn.className = execFsSideTab === 'python' ? dAct : dIdle;

  // تحديث أزرار تبويب الهاتف
  const mAct = 'py-1.5 px-1 rounded-lg text-[10px] sm:text-xs font-black bg-indigo-600 text-white shadow-sm transition truncate';
  const mIdle = 'py-1.5 px-1 rounded-lg text-[10px] sm:text-xs font-black text-slate-300 hover:text-white transition truncate';
  ['board', 'palette', 'workspace', 'python'].forEach((k) => {
    const el = document.getElementById(`exec-fs-mtab-${k}`);
    if (el) el.className = execFsMobileTab === k ? mAct : mIdle;
  });
}

function switchExecFsTab(tab, playAudio = true) {
  execFsSideTab = tab === 'python' ? 'python' : 'edit';
  applyExecFsLayout();
  renderExecFullscreenPanel();
  if (playAudio) playSound('click');
}

function switchExecFsMobileTab(tab, playAudio = true) {
  execFsMobileTab = ['board', 'palette', 'workspace', 'python'].includes(tab) ? tab : 'board';
  applyExecFsLayout();
  if (execFsMobileTab === 'python') renderExecFullscreenPanel();
  if (execFsMobileTab === 'board') {
    requestAnimationFrame(() => {
      scheduleExecFsBoardResize();
      setTimeout(scheduleExecFsBoardResize, 80);
    });
  }
  if (playAudio) playSound('click');
}

function execFsMobileRun() {
  if (!isRunning && execFsMobileTab !== 'board') {
    switchExecFsMobileTab('board', false);
  }
  runProgram();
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
  const label = isRunning
    ? `<span>⏹️</span><span>${t('btn_stop')}</span>`
    : `<span>▶️</span><span>${t('btn_run')}</span>`;
  const btn = document.getElementById('exec-fs-btn-run');
  if (btn) btn.innerHTML = label;
  const btnMob = document.getElementById('exec-fs-btn-run-mob');
  if (btnMob) btnMob.innerHTML = label;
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

window.addEventListener('resize', () => {
  if (!execFullscreenOpen) return;
  applyExecFsLayout();
  scheduleExecFsBoardResize();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && execFullscreenOpen) {
    closeExecFullscreen();
  }
});
