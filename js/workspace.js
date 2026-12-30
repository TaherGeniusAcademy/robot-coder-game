/*****************************************************************
 * مكتبة اللبنات وساحة البرمجة (تدرج، F1/F2، إذا..وإلا، تراجع/إعادة، لمس)
 *****************************************************************/
function setMobileView(mode) {
  mobileViewMode = mode;
  const pal = document.getElementById('palette-panel');
  const ws = document.getElementById('workspace-panel');

  pal.classList.remove('hidden', 'lg:block');
  ws.classList.remove('hidden', 'lg:flex');

  if (mode === 'palette') {
    ws.classList.add('hidden', 'lg:flex');
  } else if (mode === 'workspace') {
    pal.classList.add('hidden', 'lg:block');
  }

  ['both', 'palette', 'workspace'].forEach((m) => {
    const btn = document.getElementById(`mview-${m}`);
    if (!btn) return;
    btn.className = m === mode
      ? 'py-2 px-2 rounded-xl text-xs font-black bg-indigo-600 text-white shadow-sm transition'
      : 'py-2 px-2 rounded-xl text-xs font-black text-slate-600 bg-slate-100 transition';
  });
  playSound('click');
}

function toggleProgressivePalette() {
  unlockAllBlocks = !unlockAllBlocks;
  scheduleAutoSave({ includeDraft: false });
  renderPalette();
  playSound('click');
  showToast(unlockAllBlocks ? '🔓 تم إظهار جميع اللبنات' : '🎯 تم تفعيل التدرّج حسب العالم', 1500);
}

function renderPalette() {
  const container = document.getElementById('palette-container');
  if (!container) return;
  container.innerHTML = '';

  const currentWorld = (!isCustomLevelActive && activeLevelData) ? activeLevelData.world : 10;
  const toggleBtn = document.getElementById('btn-toggle-palette-mode');
  if (toggleBtn) {
    toggleBtn.textContent = (typeof learningModeActive !== 'undefined' && learningModeActive)
      ? t('learn_badge_short')
      : (unlockAllBlocks ? t('palette_all_shown') : t('palette_world', { w: currentWorld }));
    toggleBtn.title = unlockAllBlocks
      ? 'انقر لإظهار لبنات العالم الحالي فقط'
      : 'انقر لإظهار جميع اللبنات';
  }

  let hiddenCount = 0;
  const isLearning = typeof learningModeActive !== 'undefined' && learningModeActive && !isCustomLevelActive;

  PALETTE_GROUPS.forEach((group, gIdx) => {
    const visibleBlocks = group.blocks.filter((b) => {
      if (isLearning && typeof isBlockAllowedInLearningMode === 'function') {
        return isBlockAllowedInLearningMode(b.type);
      }
      if (unlockAllBlocks || isCustomLevelActive) return true;
      return (b.minWorld || 1) <= currentWorld;
    });

    hiddenCount += group.blocks.length - visibleBlocks.length;
    if (visibleBlocks.length === 0) return;

    const sec = document.createElement('div');
    sec.className = 'space-y-1.5';
    sec.innerHTML = `<div class="text-[11px] font-black text-slate-500 px-1">${getPaletteGroupTitle(gIdx, group.title)}</div>`;

    const gridWrap = document.createElement('div');
    gridWrap.className = 'grid grid-cols-2 lg:grid-cols-1 gap-1.5';

    visibleBlocks.forEach((b) => {
      const bLbl = getBlockLabel(b.type);
      const el = document.createElement('div');
      el.className = `scratch-block ${b.cat} px-2.5 py-2 text-[11px] sm:text-xs font-extrabold cursor-grab flex items-center justify-between gap-1.5 min-w-0`;
      el.draggable = true;
      el.innerHTML = `<span class="truncate">${bLbl}</span><span class="opacity-75 text-[10px] shrink-0">➕</span>`;

      el.addEventListener('click', () => {
        if (isRunning) return;
        addBlockByClick(b.type);
        showMobileToast(`✅ ${bLbl} (${getTotalProgramBlocks()})`);
      });

      el.addEventListener('dragstart', (e) => {
        if (isRunning) { e.preventDefault(); return; }
        dragPayload = { source: 'palette', type: b.type };
        try { e.dataTransfer.setData('text/plain', b.type); } catch (_) {}
        el.classList.add('dragging');
      });

      el.addEventListener('dragend', () => {
        el.classList.remove('dragging');
        clearDragHighlights();
        dragPayload = null;
      });

      gridWrap.appendChild(el);
    });

    sec.appendChild(gridWrap);
    container.appendChild(sec);
  });

  if (!isLearning && !unlockAllBlocks && !isCustomLevelActive && hiddenCount > 0) {
    const note = document.createElement('button');
    note.className = 'w-full py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-dashed border-slate-300 text-[11px] font-extrabold transition';
    note.textContent = t('palette_locked_note', { n: hiddenCount });
    note.onclick = toggleProgressivePalette;
    container.appendChild(note);
  }
}

// --- النسخ التسلسلي والاستعادة (يشمل if_else و F1/F2) ---
function serializeBlocks(list) {
  if (!Array.isArray(list)) return [];
  return list.map((b) => {
    const clean = { type: b.type };
    if (b.type === 'repeat') clean.count = Math.max(1, Math.min(20, Number(b.count) || 3));
    if (b.type === 'if_cond' || b.type === 'if_else') clean.condition = b.condition || 'on_switch';
    if (Array.isArray(b.children)) clean.children = serializeBlocks(b.children);
    if (Array.isArray(b.elseChildren)) clean.elseChildren = serializeBlocks(b.elseChildren);
    return clean;
  });
}

function normalizeAndCloneBlocks(list) {
  if (!Array.isArray(list)) return [];
  const result = [];
  for (const b of list) {
    if (!b || !BLOCK_META[b.type]) continue;
    const meta = BLOCK_META[b.type];
    const cloned = { id: 'blk_' + (blockIdCounter++), type: b.type };
    if (meta.isContainer) {
      cloned.children = normalizeAndCloneBlocks(b.children || []);
      if (meta.hasElse) cloned.elseChildren = normalizeAndCloneBlocks(b.elseChildren || []);
      if (b.type === 'repeat') cloned.count = Math.max(1, Math.min(20, Number(b.count) || 3));
      if (b.type === 'if_cond' || b.type === 'if_else') cloned.condition = b.condition || meta.defaultCond || 'on_switch';
    }
    result.push(cloned);
  }
  return result;
}

function createBlockInstance(type) {
  const meta = BLOCK_META[type];
  const block = { id: 'blk_' + (blockIdCounter++), type };
  if (meta.isContainer) {
    block.children = [];
    if (meta.hasElse) block.elseChildren = [];
    if (type === 'repeat') block.count = meta.defaultCount || 3;
    if (type === 'if_cond' || type === 'if_else') block.condition = meta.defaultCond || 'on_switch';
  }
  return block;
}

// --- التراجع والإعادة لساحة البرمجة ---
function captureWorkspaceSnapshot() {
  return JSON.stringify({
    mainBlocks: serializeBlocks(mainBlocks),
    f1Blocks: serializeBlocks(f1Blocks),
    f2Blocks: serializeBlocks(f2Blocks),
  });
}

function restoreWorkspaceSnapshot(snapStr) {
  const snap = JSON.parse(snapStr);
  mainBlocks = normalizeAndCloneBlocks(snap.mainBlocks || []);
  f1Blocks = normalizeAndCloneBlocks(snap.f1Blocks || []);
  f2Blocks = normalizeAndCloneBlocks(snap.f2Blocks || []);
  activeContainerId = null;
  activeBranch = 'children';
  renderWorkspace();
}

function resetWorkspaceHistory() {
  wsUndoStack = [];
  wsRedoStack = [];
  updateUndoRedoButtons();
}

function pushWorkspaceUndo() {
  const snap = captureWorkspaceSnapshot();
  if (wsUndoStack[wsUndoStack.length - 1] !== snap) {
    wsUndoStack.push(snap);
    if (wsUndoStack.length > 40) wsUndoStack.shift();
  }
  wsRedoStack = [];
  updateUndoRedoButtons();
}

function undoWorkspace() {
  if (isRunning || wsUndoStack.length === 0) return;
  wsRedoStack.push(captureWorkspaceSnapshot());
  const prev = wsUndoStack.pop();
  restoreWorkspaceSnapshot(prev);
  updateUndoRedoButtons();
  playSound('click');
}

function redoWorkspace() {
  if (isRunning || wsRedoStack.length === 0) return;
  wsUndoStack.push(captureWorkspaceSnapshot());
  const next = wsRedoStack.pop();
  restoreWorkspaceSnapshot(next);
  updateUndoRedoButtons();
  playSound('click');
}

function updateUndoRedoButtons() {
  const uBtn = document.getElementById('btn-ws-undo');
  const rBtn = document.getElementById('btn-ws-redo');
  if (uBtn) uBtn.disabled = wsUndoStack.length === 0;
  if (rBtn) rBtn.disabled = wsRedoStack.length === 0;
  const euBtn = document.getElementById('btn-editor-undo');
  const erBtn = document.getElementById('btn-editor-redo');
  if (euBtn) euBtn.disabled = editorUndoStack.length === 0;
  if (erBtn) erBtn.disabled = editorRedoStack.length === 0;
}

function getCurrentTabArray() {
  if (activeTab === 'f1') return f1Blocks;
  if (activeTab === 'f2') return f2Blocks;
  return mainBlocks;
}

function findBlockById(list, id) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return { parentList: list, index: i, block: list[i] };
    if (list[i].children) {
      const found = findBlockById(list[i].children, id);
      if (found) return found;
    }
    if (list[i].elseChildren) {
      const found = findBlockById(list[i].elseChildren, id);
      if (found) return found;
    }
  }
  return null;
}

function isDescendant(parentBlock, targetId) {
  if (!parentBlock) return false;
  const arrays = [parentBlock.children, parentBlock.elseChildren];
  for (const arr of arrays) {
    if (!arr) continue;
    for (const ch of arr) {
      if (ch.id === targetId) return true;
      if (isDescendant(ch, targetId)) return true;
    }
  }
  return false;
}

function countBlocksRecursive(list) {
  if (!Array.isArray(list)) return 0;
  let total = 0;
  for (const b of list) {
    total += 1;
    if (b.children) total += countBlocksRecursive(b.children);
    if (b.elseChildren) total += countBlocksRecursive(b.elseChildren);
  }
  return total;
}

function getTotalProgramBlocks() {
  return countBlocksRecursive(mainBlocks) + countBlocksRecursive(f1Blocks) + countBlocksRecursive(f2Blocks);
}

function getBranchList(block, branch) {
  if (!block) return null;
  if (branch === 'elseChildren' && Array.isArray(block.elseChildren)) return block.elseChildren;
  return Array.isArray(block.children) ? block.children : null;
}

function addBlockByClick(type) {
  pushWorkspaceUndo();
  const newBlock = createBlockInstance(type);
  const root = getCurrentTabArray();

  if (activeContainerId) {
    const found = findBlockById(root, activeContainerId);
    const destList = found ? getBranchList(found.block, activeBranch) : null;
    if (destList) {
      destList.push(newBlock);
    } else {
      activeContainerId = null;
      activeBranch = 'children';
      root.push(newBlock);
    }
  } else {
    root.push(newBlock);
  }

  if (newBlock.children) {
    activeContainerId = newBlock.id;
    activeBranch = 'children';
  }

  playSound('click');
  renderWorkspace();
}

function insertBlockAt(targetContainerId, insertIndex, branch = 'children') {
  if (!dragPayload || isRunning) return;
  const root = getCurrentTabArray();

  if (dragPayload.source === 'workspace') {
    const found = findBlockById(root, dragPayload.id);
    if (!found) return;
    if (targetContainerId && (targetContainerId === found.block.id || isDescendant(found.block, targetContainerId))) {
      showFeedback('لا يمكن وضع حلقة أو شرط داخل نفسه!', 'warn');
      return;
    }
  }

  pushWorkspaceUndo();
  let blockToInsert = null;

  if (dragPayload.source === 'palette') {
    blockToInsert = createBlockInstance(dragPayload.type);
  } else if (dragPayload.source === 'workspace') {
    const found = findBlockById(root, dragPayload.id);
    if (!found) return;
    const targetObj = targetContainerId ? findBlockById(root, targetContainerId) : null;
    const targetList = targetContainerId ? getBranchList(targetObj && targetObj.block, branch) : root;
    if (!targetList) return;
    if (found.parentList === targetList && found.index < insertIndex) {
      insertIndex -= 1;
    }
    blockToInsert = found.parentList.splice(found.index, 1)[0];
  }

  if (!blockToInsert) return;

  const destObj = targetContainerId ? findBlockById(root, targetContainerId) : null;
  const destList = targetContainerId ? getBranchList(destObj && destObj.block, branch) : root;
  if (!destList) return;

  const safeIdx = Math.max(0, Math.min(insertIndex, destList.length));
  destList.splice(safeIdx, 0, blockToInsert);

  if (targetContainerId === null) {
    activeContainerId = null;
    activeBranch = 'children';
  }
  playSound('click');
  renderWorkspace();
}

function deleteBlockById(id) {
  if (isRunning) return;
  const root = getCurrentTabArray();
  const found = findBlockById(root, id);
  if (found) {
    pushWorkspaceUndo();
    found.parentList.splice(found.index, 1);
    if (activeContainerId === id) {
      activeContainerId = null;
      activeBranch = 'children';
    }
    playSound('click');
    renderWorkspace();
  }
}

function deepCloneBlockWithNewIds(block) {
  if (!block || !BLOCK_META[block.type]) return null;
  const meta = BLOCK_META[block.type];
  const copy = { id: 'blk_' + (blockIdCounter++), type: block.type };
  if (block.type === 'repeat') copy.count = Math.max(1, Math.min(20, Number(block.count) || 3));
  if (block.type === 'if_cond' || block.type === 'if_else') copy.condition = block.condition || meta.defaultCond || 'on_switch';
  if (meta.isContainer) {
    copy.children = (block.children || []).map(deepCloneBlockWithNewIds).filter(Boolean);
    if (meta.hasElse) {
      copy.elseChildren = (block.elseChildren || []).map(deepCloneBlockWithNewIds).filter(Boolean);
    }
  }
  return copy;
}

function duplicateBlockById(id) {
  if (isRunning) return;
  const root = getCurrentTabArray();
  const found = findBlockById(root, id);
  if (!found) return;
  const cloned = deepCloneBlockWithNewIds(found.block);
  if (!cloned) return;
  pushWorkspaceUndo();
  found.parentList.splice(found.index + 1, 0, cloned);
  playSound('click');
  if (typeof showToast === 'function') showToast(t('msg_duplicated'), 1100);
  renderWorkspace();
}

function moveBlockOrder(id, delta) {
  if (isRunning) return;
  const root = getCurrentTabArray();
  const found = findBlockById(root, id);
  if (!found) return;
  const newIdx = found.index + delta;
  if (newIdx < 0 || newIdx >= found.parentList.length) return;
  pushWorkspaceUndo();
  const [item] = found.parentList.splice(found.index, 1);
  found.parentList.splice(newIdx, 0, item);
  playSound('click');
  renderWorkspace();
}

function moveBlockOut(id) {
  if (isRunning) return;
  const root = getCurrentTabArray();
  const found = findBlockById(root, id);
  if (!found || found.parentList === root) return;
  pushWorkspaceUndo();
  const [item] = found.parentList.splice(found.index, 1);
  root.push(item);
  activeContainerId = null;
  activeBranch = 'children';
  playSound('click');
  renderWorkspace();
}

function switchWorkspaceTab(tab) {
  if (isRunning) return;
  activeTab = tab;
  activeContainerId = null;
  activeBranch = 'children';
  const activeStyles = {
    main: 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-black bg-white text-indigo-700 shadow-sm transition',
    f1: 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-black bg-white text-rose-700 shadow-sm transition',
    f2: 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-black bg-white text-fuchsia-700 shadow-sm transition',
  };
  const inactiveStyle = 'px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-black text-slate-600 hover:text-slate-900 transition';
  ['main', 'f1', 'f2'].forEach((t) => {
    const el = document.getElementById(`tab-${t}`);
    if (el) el.className = t === tab ? activeStyles[t] : inactiveStyle;
  });
  playSound('click');
  renderWorkspace();
}

function exitActiveContainer() {
  activeContainerId = null;
  activeBranch = 'children';
  renderWorkspace();
}

function clearCurrentTabBlocks() {
  if (isRunning) return;
  const cur = getCurrentTabArray();
  if (cur.length === 0) return;
  pushWorkspaceUndo();
  if (activeTab === 'main') mainBlocks = [];
  else if (activeTab === 'f1') f1Blocks = [];
  else f2Blocks = [];
  if (mainBlocks.length === 0 && f1Blocks.length === 0 && f2Blocks.length === 0) {
    if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = false;
    if (typeof activeLevelData !== 'undefined' && activeLevelData && activeLevelData.solutionAssisted) activeLevelData.solutionAssisted = false;
  }
  activeContainerId = null;
  activeBranch = 'children';
  playSound('click');
  renderWorkspace();
}

function setupGlobalDropZones() {
  const bottomZone = document.getElementById('bottom-dropzone');
  bottomZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    bottomZone.classList.add('bg-indigo-200', 'border-indigo-600');
  });
  bottomZone.addEventListener('dragleave', () => {
    bottomZone.classList.remove('bg-indigo-200', 'border-indigo-600');
  });
  bottomZone.addEventListener('drop', (e) => {
    e.preventDefault();
    bottomZone.classList.remove('bg-indigo-200', 'border-indigo-600');
    const root = getCurrentTabArray();
    insertBlockAt(null, root.length, 'children');
    clearDragHighlights();
    dragPayload = null;
  });

  const trash = document.getElementById('trash-dropzone');
  trash.addEventListener('dragover', (e) => {
    e.preventDefault();
    trash.classList.add('bg-rose-200', 'scale-[1.01]');
  });
  trash.addEventListener('dragleave', () => {
    trash.classList.remove('bg-rose-200', 'scale-[1.01]');
  });
  trash.addEventListener('drop', (e) => {
    e.preventDefault();
    trash.classList.remove('bg-rose-200', 'scale-[1.01]');
    if (dragPayload && dragPayload.source === 'workspace') {
      deleteBlockById(dragPayload.id);
    }
    clearDragHighlights();
    dragPayload = null;
  });
}

function clearDragHighlights() {
  document.querySelectorAll('.active-drop').forEach((el) => el.classList.remove('active-drop'));
  document.querySelectorAll('.container-drop-active').forEach((el) => el.classList.remove('container-drop-active'));
  const bottom = document.getElementById('bottom-dropzone');
  if (bottom) bottom.classList.remove('bg-indigo-200', 'border-indigo-600');
  const trash = document.getElementById('trash-dropzone');
  if (trash) {
    trash.classList.remove('bg-rose-200', 'scale-[1.01]');
    trash.classList.add('hidden');
  }
}

function startTouchBlockDrag(e, block, meta) {
  if (isRunning || !e.touches || e.touches.length === 0) return;
  e.preventDefault();
  e.stopPropagation();
  const touch = e.touches[0];

  dragPayload = { source: 'workspace', id: block.id };
  activeTouchDropTarget = null;
  document.getElementById('trash-dropzone').classList.remove('hidden');

  touchGhostEl = document.createElement('div');
  touchGhostEl.className = `scratch-block ${meta.cat} touch-ghost px-3 py-2 text-xs font-extrabold`;
  touchGhostEl.textContent = meta.label;
  touchGhostEl.style.left = touch.clientX + 'px';
  touchGhostEl.style.top = touch.clientY + 'px';
  document.body.appendChild(touchGhostEl);

  const onMove = (ev) => {
    if (!ev.touches || ev.touches.length === 0) return;
    ev.preventDefault();
    const t = ev.touches[0];
    if (touchGhostEl) {
      touchGhostEl.style.left = t.clientX + 'px';
      touchGhostEl.style.top = t.clientY + 'px';
    }

    document.querySelectorAll('.active-drop').forEach((el) => el.classList.remove('active-drop'));
    document.querySelectorAll('.container-drop-active').forEach((el) => el.classList.remove('container-drop-active'));
    document.getElementById('bottom-dropzone').classList.remove('bg-indigo-200', 'border-indigo-600');
    document.getElementById('trash-dropzone').classList.remove('bg-rose-200', 'scale-[1.01]');
    activeTouchDropTarget = null;

    const elUnder = document.elementFromPoint(t.clientX, t.clientY);
    if (!elUnder) return;

    if (elUnder.closest('#trash-dropzone')) {
      document.getElementById('trash-dropzone').classList.add('bg-rose-200', 'scale-[1.01]');
      activeTouchDropTarget = { kind: 'trash' };
    } else if (elUnder.closest('#bottom-dropzone')) {
      document.getElementById('bottom-dropzone').classList.add('bg-indigo-200', 'border-indigo-600');
      activeTouchDropTarget = { kind: 'bottom' };
    } else {
      const slot = elUnder.closest('.drop-slot');
      const contBody = elUnder.closest('.container-drop-body');
      if (slot) {
        slot.classList.add('active-drop');
        activeTouchDropTarget = {
          kind: 'slot',
          containerId: slot.dataset.containerId || null,
          branch: slot.dataset.branch || 'children',
          index: Number(slot.dataset.index || 0),
        };
      } else if (contBody) {
        contBody.classList.add('container-drop-active');
        activeTouchDropTarget = {
          kind: 'container',
          containerId: contBody.dataset.containerId,
          branch: contBody.dataset.branch || 'children',
        };
      }
    }
  };

  const onEnd = () => {
    window.removeEventListener('touchmove', onMove);
    window.removeEventListener('touchend', onEnd);
    window.removeEventListener('touchcancel', onEnd);
    if (touchGhostEl) {
      touchGhostEl.remove();
      touchGhostEl = null;
    }
    if (activeTouchDropTarget && dragPayload) {
      if (activeTouchDropTarget.kind === 'trash') {
        deleteBlockById(dragPayload.id);
      } else if (activeTouchDropTarget.kind === 'bottom') {
        insertBlockAt(null, getCurrentTabArray().length, 'children');
      } else if (activeTouchDropTarget.kind === 'slot') {
        insertBlockAt(activeTouchDropTarget.containerId, activeTouchDropTarget.index, activeTouchDropTarget.branch);
      } else if (activeTouchDropTarget.kind === 'container') {
        const found = findBlockById(getCurrentTabArray(), activeTouchDropTarget.containerId);
        const dest = found ? getBranchList(found.block, activeTouchDropTarget.branch) : null;
        insertBlockAt(activeTouchDropTarget.containerId, dest ? dest.length : 0, activeTouchDropTarget.branch);
      }
    }
    clearDragHighlights();
    dragPayload = null;
    activeTouchDropTarget = null;
  };

  window.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onEnd);
  window.addEventListener('touchcancel', onEnd);
}

function createDropSlot(containerId, index, branch = 'children') {
  const slot = document.createElement('div');
  slot.className = 'drop-slot';
  slot.dataset.containerId = containerId || '';
  slot.dataset.branch = branch;
  slot.dataset.index = String(index);
  slot.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    slot.classList.add('active-drop');
  });
  slot.addEventListener('dragleave', () => {
    slot.classList.remove('active-drop');
  });
  slot.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    slot.classList.remove('active-drop');
    insertBlockAt(containerId, index, branch);
    clearDragHighlights();
    dragPayload = null;
  });
  return slot;
}

function renderContainerBranch(block, branchKey, branchLabel, parentEl) {
  const isSelected = activeContainerId === block.id && activeBranch === branchKey;
  const items = getBranchList(block, branchKey) || [];

  if (branchLabel) {
    const lbl = document.createElement('div');
    lbl.className = 'mt-1.5 mr-1 text-[10px] font-black text-white/95 flex items-center gap-1';
    lbl.textContent = branchLabel;
    parentEl.appendChild(lbl);
  }

  const body = document.createElement('div');
  body.className = `container-drop-body ${branchLabel ? 'mt-0.5' : 'mt-1.5'} mr-1 sm:mr-2 p-1.5 sm:p-2 rounded-xl bg-white/90 text-slate-800 border-2 ${
    isSelected ? 'border-yellow-300 ring-2 ring-yellow-300/60' : 'border-white/50'
  } space-y-0.5 min-w-0`;
  body.dataset.containerId = block.id;
  body.dataset.branch = branchKey;

  body.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isRunning) return;
    activeContainerId = block.id;
    activeBranch = branchKey;
    renderWorkspace();
  });

  body.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    body.classList.add('container-drop-active');
  });

  body.addEventListener('dragleave', () => {
    body.classList.remove('container-drop-active');
  });

  body.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    body.classList.remove('container-drop-active');
    insertBlockAt(block.id, items.length, branchKey);
    clearDragHighlights();
    dragPayload = null;
  });

  if (items.length === 0) {
    const hint = document.createElement('div');
    hint.className = 'text-[11px] text-slate-400 font-bold text-center py-2 px-1';
    hint.textContent = isSelected
      ? t('container_hint_sel')
      : t('container_hint_idle');
    body.appendChild(hint);
    body.appendChild(createDropSlot(block.id, 0, branchKey));
  } else {
    renderBlockList(items, body, block.id, branchKey);
  }

  parentEl.appendChild(body);
}

function renderBlockList(list, containerEl, parentContainerId, parentBranch = 'children') {
  containerEl.appendChild(createDropSlot(parentContainerId, 0, parentBranch));

  list.forEach((block, idx) => {
    const meta = BLOCK_META[block.type];
    const wrapper = document.createElement('div');
    wrapper.className = `scratch-block ${meta.cat} p-1.5 sm:p-2 text-[11px] sm:text-xs font-extrabold cursor-grab min-w-0`;
    wrapper.dataset.blockId = block.id;
    wrapper.draggable = true;

    if (currentExecutingBlockId === block.id) {
      wrapper.classList.add('executing');
    }

    wrapper.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      if (isRunning) { e.preventDefault(); return; }
      dragPayload = { source: 'workspace', id: block.id };
      try { e.dataTransfer.setData('text/plain', block.id); } catch (_) {}
      wrapper.classList.add('dragging');
      document.getElementById('trash-dropzone').classList.remove('hidden');
    });

    wrapper.addEventListener('dragend', (e) => {
      e.stopPropagation();
      wrapper.classList.remove('dragging');
      clearDragHighlights();
      dragPayload = null;
    });

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between gap-1 min-w-0';

    const leftPart = document.createElement('div');
    leftPart.className = 'flex items-center gap-1 sm:gap-1.5 flex-wrap min-w-0 flex-1';

    const handle = document.createElement('span');
    handle.className = 'touch-handle px-1 py-0.5 rounded bg-black/15 text-white/90 text-[11px] leading-none shrink-0';
    handle.textContent = '⋮⋮';
    handle.title = 'اسحب لإعادة الترتيب';
    handle.addEventListener('touchstart', (e) => startTouchBlockDrag(e, block, meta), { passive: false });
    leftPart.appendChild(handle);

    if (block.type === 'repeat') {
      const sp1 = document.createElement('span');
      sp1.textContent = t('lbl_repeat');
      leftPart.appendChild(sp1);
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.min = 1;
      inp.max = 20;
      inp.value = block.count;
      inp.className = 'w-11 sm:w-12 px-1 py-0.5 rounded-lg bg-white/95 text-slate-900 font-black text-center text-xs';
      inp.onclick = (e) => e.stopPropagation();
      inp.onchange = (e) => {
        pushWorkspaceUndo();
        block.count = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1));
        e.target.value = block.count;
        renderLivePython();
        scheduleAutoSave();
      };
      leftPart.appendChild(inp);
      const sp2 = document.createElement('span');
      sp2.textContent = t('lbl_times');
      leftPart.appendChild(sp2);
    } else if (block.type === 'if_cond' || block.type === 'if_else') {
      const sp1 = document.createElement('span');
      sp1.textContent = block.type === 'if_else' ? t('lbl_if_else') : t('lbl_if');
      leftPart.appendChild(sp1);
      const sel = document.createElement('select');
      sel.className = 'max-w-[140px] sm:max-w-none px-1.5 py-0.5 rounded-lg bg-white/95 text-slate-900 font-extrabold text-[11px]';
      CONDITION_OPTIONS.forEach((opt) => {
        const o = document.createElement('option');
        o.value = opt.value;
        o.textContent = getCondLabel(opt.value);
        if (opt.value === block.condition) o.selected = true;
        sel.appendChild(o);
      });
      sel.onclick = (e) => e.stopPropagation();
      sel.onchange = (e) => {
        pushWorkspaceUndo();
        block.condition = e.target.value;
        renderLivePython();
        scheduleAutoSave();
      };
      leftPart.appendChild(sel);
    } else {
      const lbl = document.createElement('span');
      lbl.className = 'truncate';
      lbl.textContent = getBlockLabel(block.type);
      leftPart.appendChild(lbl);
    }

    const actions = document.createElement('div');
    actions.className = 'flex items-center gap-0.5 shrink-0';

    if (idx > 0) {
      const upBtn = document.createElement('button');
      upBtn.className = 'w-6 h-6 rounded-lg bg-black/15 hover:bg-black/30 text-white flex items-center justify-center text-[10px]';
      upBtn.textContent = '▲';
      upBtn.title = 'تحريك لأعلى';
      upBtn.onclick = (e) => { e.stopPropagation(); moveBlockOrder(block.id, -1); };
      actions.appendChild(upBtn);
    }

    if (idx < list.length - 1) {
      const downBtn = document.createElement('button');
      downBtn.className = 'w-6 h-6 rounded-lg bg-black/15 hover:bg-black/30 text-white flex items-center justify-center text-[10px]';
      downBtn.textContent = '▼';
      downBtn.title = 'تحريك لأسفل';
      downBtn.onclick = (e) => { e.stopPropagation(); moveBlockOrder(block.id, 1); };
      actions.appendChild(downBtn);
    }

    if (parentContainerId) {
      const outBtn = document.createElement('button');
      outBtn.className = 'w-6 h-6 rounded-lg bg-black/15 hover:bg-black/30 text-white flex items-center justify-center text-[11px]';
      outBtn.textContent = '⤴';
      outBtn.title = 'إخراج خارج التكرار';
      outBtn.onclick = (e) => { e.stopPropagation(); moveBlockOut(block.id); };
      actions.appendChild(outBtn);
    }

    const dupBtn = document.createElement('button');
    dupBtn.className = 'w-6 h-6 rounded-lg bg-black/15 hover:bg-sky-600 text-white flex items-center justify-center text-[11px]';
    dupBtn.textContent = '⧉';
    dupBtn.title = t('tt_duplicate');
    dupBtn.onclick = (e) => {
      e.stopPropagation();
      duplicateBlockById(block.id);
    };
    actions.appendChild(dupBtn);

    const delBtn = document.createElement('button');
    delBtn.className = 'w-6 h-6 rounded-lg bg-black/20 hover:bg-rose-600 text-white flex items-center justify-center text-[11px]';
    delBtn.textContent = '✕';
    delBtn.title = 'حذف اللبنة';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      deleteBlockById(block.id);
    };
    actions.appendChild(delBtn);

    header.appendChild(leftPart);
    header.appendChild(actions);
    wrapper.appendChild(header);

    if (meta.isContainer) {
      if (meta.hasElse) {
        renderContainerBranch(block, 'children', t('branch_then'), wrapper);
        renderContainerBranch(block, 'elseChildren', t('branch_else'), wrapper);
      } else {
        renderContainerBranch(block, 'children', '', wrapper);
      }
    }

    containerEl.appendChild(wrapper);
    containerEl.appendChild(createDropSlot(parentContainerId, idx + 1, parentBranch));
  });
}

function renderWorkspace() {
  const listEl = document.getElementById('workspace-list');
  listEl.innerHTML = '';
  const currentArr = getCurrentTabArray();

  if (currentArr.length === 0) {
    const emptyMsg = activeTab === 'main'
      ? t('ws_empty_main')
      : activeTab === 'f1'
        ? t('ws_empty_f1')
        : t('ws_empty_f2');
    const empty = document.createElement('div');
    empty.className = 'text-center py-10 px-4 text-slate-400 text-xs font-bold space-y-2';
    empty.innerHTML = `<div class="text-3xl">🧩</div><div>${emptyMsg}</div>`;
    listEl.appendChild(empty);
    listEl.appendChild(createDropSlot(null, 0, 'children'));
  } else {
    renderBlockList(currentArr, listEl, null, 'children');
  }

  document.getElementById('tab-main-count').textContent = `(${countBlocksRecursive(mainBlocks)})`;
  document.getElementById('tab-f1-count').textContent = `(${countBlocksRecursive(f1Blocks)})`;
  const f2CountEl = document.getElementById('tab-f2-count');
  if (f2CountEl) f2CountEl.textContent = `(${countBlocksRecursive(f2Blocks)})`;

  const totalBlks = getTotalProgramBlocks();
  document.getElementById('workspace-blocks-count').textContent = totalBlks;
  const mWsCount = document.getElementById('mobile-ws-count');
  if (mWsCount) mWsCount.textContent = `(${totalBlks})`;

  const exitBtn = document.getElementById('btn-exit-container');
  if (activeContainerId) exitBtn.classList.remove('hidden');
  else exitBtn.classList.add('hidden');

  updateUndoRedoButtons();
  if (activeLevelData && typeof updateStatusHUD === 'function') {
    updateStatusHUD();
  }
  renderLivePython();
  if (typeof renderAlgoModeViews === 'function') renderAlgoModeViews();
  else if (typeof window !== 'undefined' && window.AlgoEditor && typeof window.AlgoEditor.syncFromBlocks === 'function') {
    window.AlgoEditor.syncFromBlocks(false);
  }
  if (typeof renderExecFullscreenPanel === 'function') renderExecFullscreenPanel();
  scheduleAutoSave();
}

function highlightExecutingBlock(blockId) {
  currentExecutingBlockId = blockId;
  document.querySelectorAll('.scratch-block.executing').forEach((el) => el.classList.remove('executing'));
  if (blockId) {
    const target = document.querySelector(`[data-block-id="${blockId}"]`);
    if (target) {
      target.classList.add('executing');
      if (typeof scrollChildIfNeeded === 'function') scrollChildIfNeeded(target);
    }
  }
  highlightPythonLineForBlock(blockId);
  if (typeof highlightAlgoBlock === 'function') highlightAlgoBlock(blockId);
  if (typeof highlightExecFullscreenBlock === 'function') highlightExecFullscreenBlock(blockId);
}
