/*****************************************************************
 * وضع ملء الشاشة التفاعلي أثناء تنفيذ التعليمات (Fullscreen Execution)
 * ينقل مساحة اللعب الحقيقية (WebGL 3D / 2D) بسلاسة إلى شاشة كاملة
 * مع لوحة جانبية حيّة لتتبّع تنفيذ اللبنات وكود Python لحظة بلحظة.
 *****************************************************************/
let execFullscreenOpen = false;
let execFsSideTab = 'blocks'; // 'blocks' | 'python'
let autoFullscreenEnabled = safeGetStorage('robot_coder_v5_auto_fs', true);
let boardHomeParent = null;
let boardHomePlaceholder = null;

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
  const slot = document.getElementById('exec-fs-board-slot');
  const boardContainer = document.getElementById('board-container');
  if (!overlay || !slot || !boardContainer) return;

  if (!execFullscreenOpen) {
    boardHomeParent = boardContainer.parentNode;
    if (!boardHomePlaceholder) {
      boardHomePlaceholder = document.createElement('div');
      boardHomePlaceholder.id = 'board-home-placeholder';
      boardHomePlaceholder.className = 'w-full aspect-square max-w-[340px] sm:max-w-[420px] lg:max-w-[450px] mx-auto rounded-2xl border-2 border-dashed border-indigo-400/50 bg-indigo-50/40 flex items-center justify-center text-xs font-extrabold text-indigo-700 p-4 text-center';
      boardHomePlaceholder.textContent = '⛶';
    }
    if (boardHomeParent && boardContainer.parentNode !== slot) {
      boardHomeParent.insertBefore(boardHomePlaceholder, boardContainer);
      slot.appendChild(boardContainer);
    }
    execFullscreenOpen = true;
    overlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // محاولة تفعيل Browser Fullscreen API بلطف إن أراد المستخدم ذلك
    try {
      if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
    } catch (e) {}
  }

  // مزامنة الحالة والأزرار
  const chk2 = document.getElementById('exec-fs-auto-chk');
  if (chk2) chk2.checked = autoFullscreenEnabled;
  const sp = document.getElementById('exec-fs-speed');
  if (sp) sp.value = String(runSpeedMs);

  switchExecFsTab(execFsSideTab, false);
  syncExecFullscreenHUD();
  syncExecFullscreenRunBtn();
  renderExecFullscreenPanel();

  requestAnimationFrame(() => {
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    if (typeof resize3DRenderer === 'function') resize3DRenderer();
    setTimeout(() => {
      if (typeof resize3DRenderer === 'function') resize3DRenderer();
    }, 120);
  });
}

function closeExecFullscreen() {
  if (!execFullscreenOpen) return;
  const overlay = document.getElementById('exec-fullscreen-overlay');
  const boardContainer = document.getElementById('board-container');

  if (boardContainer && boardHomeParent && boardHomePlaceholder && boardHomePlaceholder.parentNode === boardHomeParent) {
    boardHomeParent.insertBefore(boardContainer, boardHomePlaceholder);
    boardHomePlaceholder.remove();
  }
  execFullscreenOpen = false;
  if (overlay) overlay.classList.add('hidden');
  document.body.style.overflow = '';

  requestAnimationFrame(() => {
    const grid = currentMode === 'editor' ? editorGrid : gridState;
    if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
      positionRobotSprite(grid.length, grid[0].length);
    }
    if (typeof resize3DRenderer === 'function') resize3DRenderer();
  });
}

function switchExecFsTab(tab, playAudio = true) {
  execFsSideTab = tab === 'python' ? 'python' : 'blocks';
  const bBtn = document.getElementById('exec-fs-tab-blocks');
  const pBtn = document.getElementById('exec-fs-tab-python');
  const bWrap = document.getElementById('exec-fs-blocks-list');
  const pWrap = document.getElementById('exec-fs-python-code');
  const activeCls = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black bg-indigo-600 text-white shadow-sm transition';
  const idleCls = 'flex-1 py-1.5 px-2.5 rounded-lg text-xs font-black text-slate-300 hover:text-white transition';
  if (bBtn) bBtn.className = execFsSideTab === 'blocks' ? activeCls : idleCls;
  if (pBtn) pBtn.className = execFsSideTab === 'python' ? activeCls : idleCls;
  if (bWrap) bWrap.classList.toggle('hidden', execFsSideTab !== 'blocks');
  if (pWrap) pWrap.classList.toggle('hidden', execFsSideTab !== 'python');
  renderExecFullscreenPanel();
  if (playAudio) playSound('click');
}

function renderExecFsBlockNode(b, depth = 0) {
  if (!b || !BLOCK_META[b.type]) return '';
  const meta = BLOCK_META[b.type];
  let label = getBlockLabel(b.type);
  if (b.type === 'repeat') label = `${label.replace('[N]', String(b.count || 3))}`;
  else if (b.type === 'if_cond' || b.type === 'if_else') {
    const condLbl = typeof getCondLabel === 'function' ? getCondLabel(b.condition) : b.condition;
    label = `${label.replace('[شرط]', condLbl).replace('[cond]', condLbl).replace('[Bedingung]', condLbl)}`;
  }

  const padPx = depth * 12;
  let html = `<div data-fs-block-id="${b.id}" class="exec-fs-block scratch-block ${meta.cat} px-2.5 py-1.5 text-xs font-extrabold flex items-center justify-between gap-2 transition" style="margin-inline-start:${padPx}px">
    <span class="truncate">${escapeHtml(label)}</span>
    <span class="exec-fs-arrow hidden text-amber-200 font-black shrink-0">◀</span>
  </div>`;

  if (Array.isArray(b.children) && b.children.length > 0) {
    html += `<div class="space-y-1 border-s-2 border-white/20 ps-1.5 mt-1" style="margin-inline-start:${padPx + 6}px">`;
    b.children.forEach((ch) => { html += renderExecFsBlockNode(ch, 0); });
    html += `</div>`;
  }
  if (Array.isArray(b.elseChildren) && b.elseChildren.length > 0) {
    html += `<div class="text-[10px] font-black text-amber-300 mt-1" style="margin-inline-start:${padPx + 10}px">${t('else_label')}</div>`;
    html += `<div class="space-y-1 border-s-2 border-amber-300/40 ps-1.5 mt-0.5" style="margin-inline-start:${padPx + 6}px">`;
    b.elseChildren.forEach((ch) => { html += renderExecFsBlockNode(ch, 0); });
    html += `</div>`;
  }
  return html;
}

function renderExecFullscreenPanel() {
  if (!execFullscreenOpen) return;
  const bWrap = document.getElementById('exec-fs-blocks-list');
  if (bWrap) {
    let html = '';
    const renderSection = (title, list, accent) => {
      if (!list || list.length === 0) return;
      html += `<div class="space-y-1.5">
        <div class="text-[10px] font-black ${accent} uppercase tracking-wide px-1">${escapeHtml(title)}</div>
        <div class="space-y-1">${list.map((b) => renderExecFsBlockNode(b, 0)).join('')}</div>
      </div>`;
    };
    renderSection(t('tab_main'), mainBlocks, 'text-sky-300');
    renderSection(t('tab_f1'), f1Blocks, 'text-rose-300');
    renderSection(t('tab_f2'), f2Blocks, 'text-fuchsia-300');
    bWrap.innerHTML = html || `<div class="text-center py-8 text-xs font-bold text-slate-400">${t('msg_empty_prog')}</div>`;
  }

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
  document.querySelectorAll('.exec-fs-block.executing').forEach((el) => {
    el.classList.remove('executing');
    const arr = el.querySelector('.exec-fs-arrow');
    if (arr) arr.classList.add('hidden');
  });
  if (blockId) {
    const target = document.querySelector(`[data-fs-block-id="${blockId}"]`);
    if (target) {
      target.classList.add('executing');
      const arr = target.querySelector('.exec-fs-arrow');
      if (arr) arr.classList.remove('hidden');
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (typeof currentPythonLineMap !== 'undefined' && currentPythonLineMap[blockId] !== undefined) {
      const pyEl = document.getElementById(`fspy-line-${currentPythonLineMap[blockId]}`);
      if (pyEl) {
        pyEl.classList.add('py-line-active');
        pyEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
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
