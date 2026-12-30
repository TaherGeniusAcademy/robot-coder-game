/*****************************************************************
 * محرك اللعبة: تحميل المراحل، رسم الشبكة والأثر، والتنفيذ المنطقي
 *****************************************************************/
function loadLevel(index, options = {}) {
  stopExecution();
  const wasLoading = isLoadingAccountOrLevel;
  if (!wasLoading && activeLevelData && !isCustomLevelActive) {
    syncCurrentDraftIntoMemory();
  }
  isLoadingAccountOrLevel = true;

  currentLevelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
  lastSavedLevelIndex = currentLevelIndex;
  isCustomLevelActive = false;
  if (typeof cancelRobotExplosionRespawn === 'function') cancelRobotExplosionRespawn();
  if (typeof resetSolutionViewedState === 'function') resetSolutionViewedState();
  else if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = false;
  activeLevelData = LEVELS[currentLevelIndex];
  if (activeLevelData && activeLevelData.solutionAssisted) activeLevelData.solutionAssisted = false;

  const world = WORLDS.find((w) => w.id === activeLevelData.world) || WORLDS[0];
  const lt = getLevelText(activeLevelData);
  document.getElementById('world-badge').textContent = `${world.icon} ${getWorldName(world)}`;
  document.getElementById('level-badge').textContent = t('level_badge', { id: activeLevelData.id, total: LEVELS.length });
  document.getElementById('level-title').textContent = lt.title;
  document.getElementById('level-desc').textContent = lt.desc;
  document.getElementById('status-optimal').textContent = `0/${activeLevelData.par}`;

  // إعادة ضبط التلميح المتدرج
  currentHintStage = 0;
  updateHintBoxUI();
  document.getElementById('btn-hint').classList.remove('hidden');
  document.getElementById('btn-hint').textContent = t('hint_1');
  document.getElementById('custom-level-indicator').classList.add('hidden');
  document.getElementById('custom-level-indicator').classList.remove('flex');

  const savedSol = savedSolutions[activeLevelData.id];
  const savedDraft = savedDrafts && savedDrafts[activeLevelData.id];
  const restoreBtn = document.getElementById('btn-load-saved-solution');
  if (savedSol) {
    restoreBtn.classList.remove('hidden');
    const usedCount = savedSol.blocksUsed || (
      countBlocksRecursive(savedSol.mainBlocks || []) +
      countBlocksRecursive(savedSol.f1Blocks || []) +
      countBlocksRecursive(savedSol.f2Blocks || [])
    );
    restoreBtn.textContent = t('saved_sol_btn', { n: usedCount });
  } else {
    restoreBtn.classList.add('hidden');
  }

  let loadedDraft = false;
  if (options.customBlocks) {
    mainBlocks = normalizeAndCloneBlocks(options.customBlocks.mainBlocks || []);
    f1Blocks = normalizeAndCloneBlocks(options.customBlocks.f1Blocks || []);
    f2Blocks = normalizeAndCloneBlocks(options.customBlocks.f2Blocks || []);
  } else if (savedSol && options.loadSaved !== false) {
    mainBlocks = normalizeAndCloneBlocks(savedSol.mainBlocks || []);
    f1Blocks = normalizeAndCloneBlocks(savedSol.f1Blocks || []);
    f2Blocks = normalizeAndCloneBlocks(savedSol.f2Blocks || []);
  } else if (savedDraft && options.loadDraft !== false) {
    mainBlocks = normalizeAndCloneBlocks(savedDraft.mainBlocks || []);
    f1Blocks = normalizeAndCloneBlocks(savedDraft.f1Blocks || []);
    f2Blocks = normalizeAndCloneBlocks(savedDraft.f2Blocks || []);
    loadedDraft = getTotalProgramBlocks() > 0;
  } else {
    mainBlocks = [];
    f1Blocks = [];
    f2Blocks = [];
  }

  activeTab = 'main';
  activeContainerId = null;
  activeBranch = 'children';
  resetWorkspaceHistory();

  resetBoardState();
  if (typeof renderLearningModeBar === 'function') renderLearningModeBar();
  renderPalette();
  renderQuickLevelBar();
  renderWorkspace();
  if (typeof window !== 'undefined' && window.AlgoEditor && typeof window.AlgoEditor.syncFromBlocks === 'function') {
    window.AlgoEditor.syncFromBlocks(true);
  }

  isLoadingAccountOrLevel = wasLoading;
  if (!wasLoading) {
    scheduleAutoSave({ includeDraft: false });
  }

  if (options.feedbackMsg) {
    showFeedback(options.feedbackMsg, options.feedbackType || 'ok');
  } else if (!options.customBlocks && savedSol && options.loadSaved !== false) {
    showFeedback(t('msg_loaded_sol', { n: savedSol.blocksUsed || getTotalProgramBlocks() }), 'info');
  } else if (loadedDraft) {
    showFeedback(t('msg_loaded_draft'), 'info');
  }
}

function restoreCurrentLevelSolution() {
  if (isRunning || isCustomLevelActive || !activeLevelData) return;
  const savedSol = savedSolutions[activeLevelData.id];
  if (!savedSol) return;
  pushWorkspaceUndo();
  mainBlocks = normalizeAndCloneBlocks(savedSol.mainBlocks || []);
  f1Blocks = normalizeAndCloneBlocks(savedSol.f1Blocks || []);
  f2Blocks = normalizeAndCloneBlocks(savedSol.f2Blocks || []);
  activeTab = 'main';
  activeContainerId = null;
  activeBranch = 'children';
  resetBoardState();
  renderWorkspace();
  playSound('click');
  showFeedback(t('msg_restored_sol', { id: activeLevelData.id }), 'ok');
}

function getNextResumeLevelIndex() {
  let highestCompleted = 0;
  LEVELS.forEach((lvl) => {
    if ((progress[lvl.id] || 0) > 0 && lvl.id > highestCompleted) {
      highestCompleted = lvl.id;
    }
  });
  if (highestCompleted === 0) return 0;
  if (highestCompleted >= LEVELS.length) return LEVELS.length - 1;
  return highestCompleted;
}

function computeLevelCoins(level) {
  if (!level || !level.grid) return [];
  if (Array.isArray(level.coins) && level.coins.length > 0) return level.coins.map((pt) => `${pt[0]},${pt[1]}`);
  const grid = level.grid;
  const rows = grid.length, cols = grid[0].length;
  const sr = level.start ? level.start.r : 0;
  const sc = level.start ? level.start.c : 0;
  const candidates = [];
  // Prefer clean walkable road/high-deck/landing tiles away from start & goal & other pickups
  const goodCodes = new Set([0, 10, 11, 20, 22]);
  const fallbackCodes = new Set([12, 13, 14, 15, 16, 18, 19, 23, 24, 26]);
  const isTrappedDroneLane = (rr, cc) => {
    let adjDrone = false;
    let walls = 0;
    const d4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    for (const [dr, dc] of d4) {
      const nr = rr + dr, nc = cc + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 1) walls++;
      else if (grid[nr][nc] === 23 || grid[nr][nc] === 24) adjDrone = true;
    }
    return adjDrone && walls >= 2;
  };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === sr && c === sc) continue;
      if (goodCodes.has(grid[r][c]) && !isTrappedDroneLane(r, c)) candidates.push([r, c]);
    }
  }
  if (candidates.length < 2) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r === sr && c === sc) continue;
        if (fallbackCodes.has(grid[r][c])) candidates.push([r, c]);
      }
    }
  }
  // Sort deterministically by Manhattan distance from start so coins trace the journey
  candidates.sort((a, b) => (Math.abs(a[0] - sr) + Math.abs(a[1] - sc)) - (Math.abs(b[0] - sr) + Math.abs(b[1] - sc)));
  const maxCoins = Math.min(candidates.length, 4);
  if (maxCoins === 0) return [];
  if (candidates.length <= maxCoins) return candidates.map((p) => `${p[0]},${p[1]}`);
  // Evenly spread across the journey
  const picked = [];
  for (let i = 0; i < maxCoins; i++) {
    const idx = Math.floor(((i + 0.5) * candidates.length) / maxCoins);
    const key = `${candidates[idx][0]},${candidates[idx][1]}`;
    if (!picked.includes(key)) picked.push(key);
  }
  return picked;
}

function resetBoardState() {
  if (typeof stopVictoryOrbit3D === 'function') stopVictoryOrbit3D();
  if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.clearVisuals === 'function') ExpressiveAudio.clearVisuals();
  if (typeof resetBonusSwitchState === 'function') resetBonusSwitchState();
  gridState = activeLevelData.grid.map((row) => [...row]);
  totalGems = 0;
  levelHasJumpBoots = false;
  levelHasJetpack = false;
  levelHasWeapon = false;
  for (const row of gridState) {
    for (const cell of row) {
      if (cell === 4) totalGems++;
      if (cell === 17) levelHasJumpBoots = true;
      if (cell === 21) levelHasJetpack = true;
      if (cell === 25) levelHasWeapon = true;
    }
  }

  destroyedDroneKeys = new Set();
  const coinList = computeLevelCoins(activeLevelData);
  activeBoardCoins = new Set(coinList);
  totalBoardCoins = coinList.length;
  collectedBoardCoinsRun = 0;

  robot = {
    r: activeLevelData.start.r,
    c: activeLevelData.start.c,
    dir: activeLevelData.start.dir,
    visualAngle: DIR_ANGLES[activeLevelData.start.dir],
    flying: false,
  };
  pathTrail = [{ r: robot.r, c: robot.c }];
  collectedGems = 0;
  lasersOff = false;
  hasKey = false;
  // في مراحل المحرك النفاث بدون حذاء قفز، يُعطّل القفز لضمان حلّ اللغز بالطيران الفعلي
  jumpUnlocked = !levelHasJumpBoots && !levelHasJetpack;
  jetpackUnlocked = false;
  weaponUnlocked = false;
  stepCount = 0;
  checkCount = 0;
  opsCount = 0;
  tickCount = 0;
  currentExecutingBlockId = null;
  stepGenerator = null;

  const bubble = document.getElementById('robot-wait-bubble');
  if (bubble) bubble.classList.add('hidden');
  hideFeedback();
  if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.stopAll === 'function') RobotVoices.stopAll(true);
  if (typeof cancelRobotIdleAnim === 'function') cancelRobotIdleAnim();
  if (typeof r3d !== 'undefined') {
    r3d.robotHasSnap = false;
    r3d._idleOffX = 0;
    r3d._idleOffZ = 0;
    r3d._idleYaw = null;
    r3d._idleBank = 0;
  }
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();
  if (typeof sync2DRobotSpriteVisibility === 'function') sync2DRobotSpriteVisibility();
  renderGrid();
  updateStatusHUD();
  highlightExecutingBlock(null);
}

function recordTrailPoint(r, c) {
  const last = pathTrail[pathTrail.length - 1];
  if (!last || last.r !== r || last.c !== c) {
    pathTrail.push({ r, c });
    if (pathTrail.length > 250) pathTrail.shift();
  }
}

function getOptimalOps(level) {
  if (!level) return null;
  if (level.id === 'custom') {
    const res = solveCustomLevelBFS(level.grid, level.start);
    return res.solvable ? res.steps : null;
  }
  if (optimalOpsCache[level.id] !== undefined) return optimalOpsCache[level.id];
  const res = solveCustomLevelBFS(level.grid, level.start);
  optimalOpsCache[level.id] = res.solvable ? res.steps : null;
  return optimalOpsCache[level.id];
}

function updateStatusHUD() {
  document.getElementById('status-tick').textContent = `⏱️ ${tickCount}`;
  document.getElementById('status-gems').textContent = `💎 ${collectedGems}/${totalGems}`;
  document.getElementById('status-key').textContent = hasKey ? t('hud_key_yes') : t('hud_key_no');
  const jumpEl = document.getElementById('status-jump');
  if (jumpUnlocked) {
    jumpEl.textContent = t('hud_jump_ok');
    jumpEl.className = 'text-xs sm:text-sm font-black text-emerald-600';
  } else {
    jumpEl.textContent = t('hud_jump_lock');
    jumpEl.className = 'text-xs sm:text-sm font-black text-rose-600';
  }
  const flyEl = document.getElementById('status-fly');
  if (flyEl) {
    if (levelHasWeapon) {
      flyEl.textContent = weaponUnlocked ? t('hud_weapon_ready') : t('hud_weapon_lock');
      flyEl.className = `text-xs sm:text-sm font-black ${weaponUnlocked ? 'text-rose-600' : 'text-slate-400'}`;
    } else if (robot.flying) {
      flyEl.textContent = t('hud_fly_air');
      flyEl.className = 'text-xs sm:text-sm font-black text-sky-600';
    } else if (jetpackUnlocked) {
      flyEl.textContent = t('hud_fly_ready');
      flyEl.className = 'text-xs sm:text-sm font-black text-emerald-600';
    } else {
      flyEl.textContent = t('hud_fly_none');
      flyEl.className = 'text-xs sm:text-sm font-black text-slate-400';
    }
  }
  const coinRunEl = document.getElementById('status-coins-run');
  if (coinRunEl) {
    coinRunEl.textContent = `🪙 ${collectedBoardCoinsRun}/${totalBoardCoins}`;
  }
  const usedBlocks = getTotalProgramBlocks();
  const parBlocks = activeLevelData ? activeLevelData.par : 0;
  const optOps = getOptimalOps(activeLevelData);

  const stepsEl = document.getElementById('status-steps');
  if (stepsEl) {
    stepsEl.textContent = optOps != null ? `${opsCount}/${optOps}` : String(opsCount);
    stepsEl.className = `text-xs sm:text-sm font-black ${
      opsCount > 0 && optOps != null && opsCount <= optOps ? 'text-emerald-600' : 'text-indigo-600'
    }`;
  }

  const optEl = document.getElementById('status-optimal');
  if (optEl && activeLevelData) {
    optEl.textContent = `${usedBlocks}/${parBlocks}`;
    optEl.className = `text-xs sm:text-sm font-black ${
      usedBlocks > 0 && usedBlocks <= parBlocks ? 'text-emerald-600' : 'text-slate-700'
    }`;
  }

  const breakdownEl = document.getElementById('status-ops-breakdown');
  if (breakdownEl && activeLevelData) {
    const optPart = optOps != null ? ` / ≤ ${optOps}` : '';
    breakdownEl.innerHTML = t('hud_breakdown', {
      used: usedBlocks, par: parBlocks, ops: opsCount, optPart, steps: stepCount, checks: checkCount,
    });
  }
  if (typeof syncExecFullscreenHUD === 'function') syncExecFullscreenHUD();
}

function updateHeaderCounters() {
  const totalStars = Object.values(progress).reduce((a, b) => a + (Number(b) || 0), 0);
  const totalFast = Object.values(fastRecords).filter((r) => r && r.achieved).length;
  document.getElementById('total-stars-badge').innerHTML = `<i class="ph-fill ph-star text-amber-500"></i> ${totalStars}/${LEVELS.length * 3}`;
  const fastBadge = document.getElementById('total-fast-badge');
  if (fastBadge) fastBadge.innerHTML = `<i class="ph-fill ph-lightning text-orange-500"></i> ${totalFast}/${LEVELS.length}`;
  document.getElementById('badges-count-badge').textContent = `${earnedBadges.length}/${BADGES_DEF.length}`;
  if (typeof updateCoinsHeaderUI === 'function') updateCoinsHeaderUI();
}

function renderQuickLevelBar() {
  const bar = document.getElementById('quick-level-bar');
  bar.innerHTML = '';
  LEVELS.forEach((lvl, idx) => {
    const stars = progress[lvl.id] || 0;
    const isFast = !!(fastRecords[lvl.id] && fastRecords[lvl.id].achieved);
    const isActive = !isCustomLevelActive && idx === currentLevelIndex;
    const btn = document.createElement('button');
    btn.onclick = () => { playSound('click'); loadLevel(idx); };
    btn.className = `shrink-0 px-2.5 py-1 rounded-xl text-xs font-extrabold border transition flex items-center gap-1 ${
      isActive
        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm'
        : stars > 0
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
    }`;
    btn.innerHTML = `<span>${lvl.id}</span>${stars > 0 ? `<span class="text-[10px]">${'⭐'.repeat(stars)}${isFast ? '⚡' : ''}</span>` : ''}`;
    bar.appendChild(btn);
  });
}

// --- التلميح المتدرج (3 مستويات) ---
function toggleHint() {
  const hints = getProgressiveHints(activeLevelData);
  if (!hints.length) return;
  if (currentHintStage >= hints.length) {
    currentHintStage = 0;
  } else {
    currentHintStage += 1;
  }
  updateHintBoxUI();
  playSound('click');
}

function setHintStage(stage) {
  currentHintStage = stage;
  updateHintBoxUI();
  playSound('click');
}

function updateHintBoxUI() {
  const box = document.getElementById('hint-box');
  const btn = document.getElementById('btn-hint');
  if (!box || !btn) return;
  const hints = getProgressiveHints(activeLevelData);
  if (currentHintStage === 0 || !hints.length) {
    box.classList.add('hidden');
    btn.textContent = t('hint_1');
    return;
  }

  box.classList.remove('hidden');
  btn.textContent = currentHintStage < 3 ? t('hint_next', { n: currentHintStage + 1 }) : t('hint_hide');

  const lbls = [t('hint_label_1'), t('hint_label_2'), t('hint_label_3')];
  let html = '<div class="flex flex-wrap items-center gap-1.5 mb-2">';
  hints.forEach((h, i) => {
    const s = i + 1;
    const active = s <= currentHintStage;
    const hLabel = lbls[i] || h.label;
    html += `<button onclick="setHintStage(${s})" class="px-2 py-0.5 rounded-lg text-[11px] font-extrabold border transition ${
      active
        ? 'bg-amber-500 text-white border-amber-600'
        : 'bg-white text-amber-800 border-amber-300 hover:bg-amber-100'
    }">${hLabel}</button>`;
  });
  html += '</div><div class="space-y-1.5">';
  for (let i = 0; i < currentHintStage; i++) {
    const hLabel = lbls[i] || hints[i].label;
    const hText = (i === 2 && currentLang !== 'ar') ? getLevelText(activeLevelData).hint : hints[i].text;
    html += `<div class="p-2 rounded-lg bg-white/80 border border-amber-200/80"><span class="text-amber-700 font-black">${hLabel}:</span> ${escapeHtml(hText || hints[i].text)}</div>`;
  }
  html += '</div>';
  box.innerHTML = html;
}

function showFeedback(message, type = 'info') {
  const el = document.getElementById('feedback-banner');
  el.classList.remove('hidden', 'bg-rose-50', 'text-rose-800', 'border-rose-200', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'bg-amber-50', 'text-amber-800', 'border-amber-200', 'bg-sky-50', 'text-sky-800', 'border-sky-200');
  if (type === 'error') el.classList.add('bg-rose-50', 'text-rose-800', 'border-rose-200');
  else if (type === 'ok') el.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
  else if (type === 'warn') el.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
  else el.classList.add('bg-sky-50', 'text-sky-800', 'border-sky-200');
  el.textContent = message;
  if (typeof syncExecFullscreenFeedback === 'function') syncExecFullscreenFeedback(message, type);
}

function hideFeedback() {
  document.getElementById('feedback-banner').classList.add('hidden');
  if (typeof syncExecFullscreenFeedback === 'function') syncExecFullscreenFeedback('');
}

// --- رسم الشبكة والروبوت وأثر الخطوات ---
function isBridgeHorizontal(tileCode, tick) {
  return tileCode === 12 ? (tick % 2 === 0) : (tick % 2 === 1);
}

function isIntermittentLaserOpen(tileCode, tick) {
  return tileCode === 15 ? (tick % 2 === 1) : (tick % 2 === 0);
}

function isElevatorTile(tileCode) {
  return tileCode === 18 || tileCode === 19;
}

function isElevatorHigh(tileCode, tick) {
  return tileCode === 18 ? (tick % 2 === 1) : (tick % 2 === 0);
}

function getTileElevation(tileCode, tick) {
  if (tileCode === 20) return 1;
  if (isElevatorTile(tileCode)) return isElevatorHigh(tileCode, tick) ? 1 : 0;
  return 0;
}

function getRobotElevation(tick = tickCount) {
  if (!gridState || !gridState[robot.r]) return 0;
  return getTileElevation(gridState[robot.r][robot.c], tick);
}

// --- الحراس الآليون المتحركون (23 أفقي ↔ | 24 عمودي ↕) ---
function isDroneTile(tileCode) {
  return tileCode === 23 || tileCode === 24;
}

function getActiveDronePositions(tick = tickCount, grid = gridState) {
  if (!grid || !grid.length) return [];
  const rows = grid.length, cols = grid[0].length;
  const pattern = [0, 1, 0, -1];
  const off = pattern[((tick % 4) + 4) % 4];
  const drones = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tc = grid[r][c];
      if (tc !== 23 && tc !== 24) continue;
      if (typeof destroyedDroneKeys !== 'undefined' && destroyedDroneKeys.has(`${r},${c}`)) continue;
      const horiz = tc === 23;
      let dr = r, dc = c;
      const tr = horiz ? r : r + off;
      const tcIdx = horiz ? c + off : c;
      if (tr >= 0 && tr < rows && tcIdx >= 0 && tcIdx < cols && grid[tr][tcIdx] !== 1) {
        dr = tr; dc = tcIdx;
      }
      drones.push({ r: dr, c: dc, homeR: r, homeC: c, horiz });
    }
  }
  return drones;
}

function isDroneAt(r, c, tick = tickCount, grid = gridState) {
  const list = getActiveDronePositions(tick, grid);
  return list.some((d) => d.r === r && d.c === c);
}

function renderGrid() {
  // تحسين الأداء: عند تفعيل العرض 3D WebGL نتجاوز إعادة بناء عقد HTML المخفية في 2D
  if (typeof viewMode3D !== 'undefined' && viewMode3D && typeof r3d !== 'undefined' && r3d.available && r3d.initialized) {
    if (typeof sync3DBoard === 'function') sync3DBoard();
    if (typeof updateRobotPovHud === 'function') updateRobotPovHud();
    return;
  }
  const board = document.getElementById('game-board');
  const grid = currentMode === 'editor' ? editorGrid : gridState;
  const rows = grid.length;
  const cols = grid[0].length;
  const layoutKey = `${currentMode}:${rows}x${cols}`;
  const activeTick = currentMode === 'editor' ? 0 : tickCount;
  const cellTextClass = cols >= 7 ? 'text-xs sm:text-base' : 'text-sm sm:text-xl';

  if (window._grid2DKey !== layoutKey || !window._grid2DCells || board.children.length !== rows * cols) {
    window._grid2DKey = layoutKey;
    window._grid2DCells = [];
    board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    board.style.gridTemplateRows = `repeat(${rows}, minmax(0, 1fr))`;
    board.innerHTML = '';
    for (let r = 0; r < rows; r++) {
      const rowArr = [];
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('div');
        cell.className = `relative rounded-md sm:rounded-lg flex items-center justify-center ${cellTextClass} select-none overflow-hidden transition-colors`;
        cell.dataset.cellSig = '';
        if (currentMode === 'editor') {
          cell.classList.add('cursor-pointer', 'hover:ring-2', 'hover:ring-purple-400');
          cell.onclick = () => onEditorCellClick(r, c);
        }
        board.appendChild(cell);
        rowArr.push(cell);
      }
      window._grid2DCells.push(rowArr);
    }
  }

  // بناء خريطة أثر الخطوات
  const trailMap = new Map();
  if (currentMode !== 'editor' && pathTrail.length > 1) {
    pathTrail.forEach((pt, idx) => {
      trailMap.set(`${pt.r},${pt.c}`, idx + 1);
    });
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = grid[r][c];
      const cell = window._grid2DCells[r][c];
      const hasCoin = currentMode !== 'editor' && activeBoardCoins && activeBoardCoins.has(`${r},${c}`);
      const hasDrone = currentMode !== 'editor' && isDroneAt(r, c, activeTick, grid);
      const showTrail = !!(trailMap.get(`${r},${c}`) && !(robot.r === r && robot.c === c) && t !== 1 && t !== 2);
      const tPar = (t === 12 || t === 13 || t === 15 || t === 16 || t === 18 || t === 19) ? (activeTick % 2) : 0;
      const sig = `${t}|${lasersOff ? 1 : 0}|${hasKey ? 1 : 0}|${tPar}|${hasCoin ? 1 : 0}|${hasDrone ? 1 : 0}|${showTrail ? 1 : 0}`;
      if (cell.dataset.cellSig === sig) continue; // تخطي المربعات التي لم تتغير (0 DOM work!)
      cell.dataset.cellSig = sig;
      cell.style.backgroundImage = '';
      cell.className = `relative rounded-md sm:rounded-lg flex items-center justify-center ${cellTextClass} select-none overflow-hidden transition-colors${currentMode === 'editor' ? ' cursor-pointer hover:ring-2 hover:ring-purple-400' : ''}`;
      cell.innerHTML = '';

      if (t === 0) {
        cell.classList.add('bg-slate-100', 'border', 'border-slate-200/80');
      } else if (t === 1) {
        cell.classList.add('bg-slate-700', 'border', 'border-slate-600');
        cell.innerHTML = '<span class="opacity-80">🧱</span>';
      } else if (t === 2) {
        cell.classList.add('bg-sky-900', 'border', 'border-sky-700');
        cell.innerHTML = '<span>🌊</span>';
      } else if (t === 3) {
        cell.classList.add('bg-emerald-100', 'border-2', 'border-emerald-400');
        const gFlag = (typeof getGoalFlagEmoji === 'function') ? getGoalFlagEmoji() : '🏁';
        cell.innerHTML = `<span class="animate-float text-lg sm:text-xl leading-none">${gFlag}</span>`;
      } else if (t === 4) {
        cell.classList.add('bg-slate-100', 'border', 'border-cyan-200');
        cell.innerHTML = '<span class="animate-float">💎</span>';
      } else if (t === 5) {
        cell.classList.add('bg-purple-100', 'border', 'border-purple-300');
        cell.innerHTML = `<span>🔘</span>${lasersOff && currentMode !== 'editor' ? '<span class="absolute top-0.5 right-0.5 text-[8px]">✅</span>' : ''}`;
      } else if (t === 6) {
        if (!lasersOff || currentMode === 'editor') {
          cell.classList.add('bg-rose-950', 'border', 'border-rose-500');
          cell.innerHTML = '<span class="animate-pulse">⚡</span>';
        } else {
          cell.classList.add('bg-emerald-50', 'border', 'border-emerald-200');
          cell.innerHTML = '<span class="opacity-35 text-[10px]">⚡</span>';
        }
      } else if (t === 7) {
        cell.classList.add('bg-amber-50', 'border', 'border-amber-300');
        cell.innerHTML = '<span class="animate-float">🔑</span>';
      } else if (t === 8) {
        if (!hasKey || currentMode === 'editor') {
          cell.classList.add('bg-amber-800', 'border', 'border-amber-600');
          cell.innerHTML = '<span>🔒</span>';
        } else {
          cell.classList.add('bg-emerald-50', 'border', 'border-emerald-300');
          cell.innerHTML = '<span class="opacity-60">🔓</span>';
        }
      } else if (t === 9) {
        cell.classList.add('bg-indigo-100', 'border', 'border-indigo-300');
        cell.innerHTML = '<span class="animate-spin-slow">🌀</span>';
      } else if (t === 10) {
        cell.classList.add('bg-cyan-100', 'border', 'border-cyan-300');
        cell.innerHTML = '<span>❄️</span>';
      } else if (t === 11) {
        cell.classList.add('bg-amber-100', 'border', 'border-amber-400');
        cell.innerHTML = '<span>🟫</span>';
      } else if (t === 12 || t === 13) {
        const horiz = isBridgeHorizontal(t, activeTick);
        cell.classList.add('bg-sky-950', 'border', 'border-orange-400/70');
        cell.innerHTML = `
          <div class="bridge-bar w-[84%] h-[34%] rounded bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 border border-amber-200 shadow-sm" style="transform: rotate(${horiz ? 0 : 90}deg);"></div>
          <span class="absolute top-0.5 right-0.5 text-[9px] font-black text-amber-300 leading-none">↻</span>
        `;
      } else if (t === 14) {
        cell.classList.add('bg-amber-100', 'border-2', 'border-amber-400');
        cell.innerHTML = `
          <span class="animate-spin-slow">⚙️</span>
          <span class="absolute top-0.5 right-0.5 text-[9px] font-black text-amber-800 leading-none">↻</span>
        `;
      } else if (t === 15 || t === 16) {
        const isOpen = isIntermittentLaserOpen(t, activeTick);
        if (isOpen) {
          cell.classList.add('bg-emerald-100', 'border', 'border-emerald-400');
          cell.innerHTML = '<span class="text-[11px] sm:text-sm">🟢</span>';
        } else {
          cell.classList.add('bg-rose-950', 'border', 'border-rose-500');
          cell.innerHTML = '<span class="animate-pulse text-[11px] sm:text-sm">🔴⚡</span>';
        }
      } else if (t === 17) {
        cell.classList.add('bg-emerald-50', 'border', 'border-emerald-300');
        cell.innerHTML = '<span class="animate-float">🥾</span>';
      } else if (t === 18 || t === 19) {
        const high = isElevatorHigh(t, activeTick);
        cell.className += high
          ? ' bg-amber-400/90 border-2 border-amber-700 shadow-inner'
          : ' bg-teal-100 border-2 border-teal-500 border-dashed';
        cell.style.backgroundImage = high
          ? 'repeating-linear-gradient(45deg, rgba(15,23,42,0.14) 0 6px, transparent 6px 12px)'
          : 'repeating-linear-gradient(45deg, rgba(13,148,136,0.18) 0 6px, transparent 6px 12px)';
        cell.innerHTML = `<span class="text-[11px] sm:text-xs font-black ${high ? 'text-slate-900' : 'text-teal-800'}">${high ? '▲' : '▼'}</span><span class="absolute bottom-0.5 left-0.5 text-[8px] font-black ${high ? 'text-amber-950' : 'text-teal-700'}">${high ? 'H' : 'L'}</span>`;
      } else if (t === 20) {
        cell.classList.add('bg-slate-600', 'border-2', 'border-amber-400/80', 'shadow-md');
        cell.innerHTML = '<span class="text-[10px] sm:text-xs font-black text-amber-300">⬆</span>';
      } else if (t === 21) {
        cell.classList.add('bg-orange-50', 'border-2', 'border-orange-300');
        cell.innerHTML = '<span class="animate-float">🚀</span>';
      } else if (t === 22) {
        cell.classList.add('bg-cyan-50', 'border-2', 'border-emerald-500');
        cell.innerHTML = '<span class="w-[74%] h-[74%] rounded-full border-2 border-dashed border-emerald-500 bg-emerald-100/80 flex items-center justify-center text-[10px] sm:text-xs font-black text-emerald-800">H</span>';
      } else if (t === 23 || t === 24) {
        cell.classList.add('bg-rose-50', 'border', 'border-rose-300');
        cell.innerHTML = `<span class="text-[9px] font-black text-rose-400">${t === 23 ? '↔' : '↕'}</span>`;
      } else if (t === 25) {
        cell.classList.add('bg-amber-50', 'border-2', 'border-rose-400');
        cell.innerHTML = '<span class="animate-float">🔫</span>';
      } else if (t === 26) {
        cell.classList.add('bg-rose-950', 'border-2', 'border-rose-500');
        cell.innerHTML = '<span class="animate-pulse">🤖</span><span class="absolute top-0.5 right-0.5 text-[8px] font-black text-rose-300">🎯</span>';
      }

      // رسم القطع النقدية القابلة للجمع فوق المسار
      if (currentMode !== 'editor' && activeBoardCoins && activeBoardCoins.has(`${r},${c}`)) {
        const coinEl = document.createElement('span');
        coinEl.className = 'text-sm sm:text-base animate-float drop-shadow';
        coinEl.textContent = '🪙';
        cell.appendChild(coinEl);
      }

      // رسم الحارس الآلي المتحرك فوق موقعه الحالي
      if (currentMode === 'editor' && (t === 23 || t === 24)) {
        cell.innerHTML = `<span class="text-xs sm:text-sm font-black">👾</span><span class="absolute bottom-0.5 right-0.5 text-[8px] font-black text-rose-700">${t === 23 ? '↔' : '↕'}</span>`;
      } else if (currentMode !== 'editor' && isDroneAt(r, c, activeTick, grid)) {
        const dEl = document.createElement('span');
        dEl.className = 'absolute inset-0 flex items-center justify-center text-sm sm:text-base drop-shadow animate-pulse';
        dEl.textContent = '👾';
        cell.appendChild(dEl);
      }

      // إضافة أثر الخطوات البصري الخفيف للروبوت
      if (showTrail) {
        const dot = document.createElement('span');
        dot.className = 'path-trail-dot';
        cell.appendChild(dot);
      }
    }
  }

  positionRobotSprite(rows, cols);
  if (typeof sync3DBoard === 'function') sync3DBoard();
  if (typeof updateRobotPovHud === 'function') updateRobotPovHud();
}

function positionRobotSprite(rows, cols) {
  const sprite = document.getElementById('robot-sprite');
  const inner = document.getElementById('robot-inner');
  if (typeof sync2DRobotSpriteVisibility === 'function') sync2DRobotSpriteVisibility();
  const hide2d = typeof isWebGL3DActive === 'function' ? isWebGL3DActive() : Boolean(viewMode3D && typeof r3d !== 'undefined' && r3d.available && !r3d.usingCssFallback);
  if (sprite && hide2d) {
    sprite.style.display = 'none';
    sprite.style.visibility = 'hidden';
    if (typeof sync3DRobot === 'function') sync3DRobot(true);
    return;
  }
  const boardContainer = document.getElementById('board-container');
  const rObj = currentMode === 'editor'
    ? { r: editorRobot.r, c: editorRobot.c, visualAngle: DIR_ANGLES[editorRobot.dir] }
    : robot;

  const pad = boardContainer ? (parseFloat(getComputedStyle(boardContainer).paddingLeft) || 8) : 8;
  const cellW = `calc((100% - ${pad * 2}px) / ${cols})`;
  const cellH = `calc((100% - ${pad * 2}px) / ${rows})`;
  const transMs = (currentMode === 'editor' || (typeof r3d !== 'undefined' && !r3d.robotHasSnap))
    ? 0
    : Math.min(240, Math.round((Number(runSpeedMs) || 320) * 0.85));
  sprite.style.width = cellW;
  sprite.style.height = cellH;
  sprite.style.transitionDuration = `${transMs}ms`;
  sprite.style.transform = `translate3d(calc(${pad}px + ${rObj.c * 100}%), calc(${pad}px + ${rObj.r * 100}%), 0)`;
  inner.style.transitionDuration = `${Math.min(210, Math.round((Number(runSpeedMs) || 320) * 0.72))}ms`;
  inner.style.transform = `rotate(${rObj.visualAngle}deg)`;
  if (typeof sync3DRobot === 'function') sync3DRobot(true);
}

// --- التحقق من العوائق والشروط ---
function isCellBlocked(r, c, dir) {
  if (r < 0 || r >= gridState.length || c < 0 || c >= gridState[0].length) return true;
  if (robot.flying) return false; // أثناء الطيران يتجاوز الروبوت الجدران والماء والليزر والأسطح المرتفعة
  const t = gridState[r][c];
  if (t === 1 || t === 26) return true;
  if (t === 6 && !lasersOff) return true;
  if (t === 8 && !hasKey) return true;
  if (t === 12 || t === 13) {
    const horiz = isBridgeHorizontal(t, tickCount);
    const movingHoriz = (dir === 0 || dir === 2);
    if (horiz !== movingHoriz) return true;
  }
  if (t === 15 || t === 16) {
    if (!isIntermittentLaserOpen(t, tickCount)) return true;
  }
  const curH = getRobotElevation(tickCount);
  const nextH = getTileElevation(t, tickCount);
  if (curH !== nextH) return true;
  return false;
}

function isCellSafeToWalk(r, c, dir) {
  if (isCellBlocked(r, c, dir)) return false;
  if (robot.flying) return true;
  return gridState[r][c] !== 2;
}

function checkCondition(cond) {
  const d = DIR_DELTAS[robot.dir];
  const nr = robot.r + d.dr;
  const nc = robot.c + d.dc;
  const inBounds = nr >= 0 && nr < gridState.length && nc >= 0 && nc < gridState[0].length;

  if (cond === 'on_switch') return !robot.flying && gridState[robot.r][robot.c] === 5;
  if (cond === 'on_spinner') return !robot.flying && gridState[robot.r][robot.c] === 14;
  if (cond === 'pit') return !robot.flying && inBounds && gridState[nr][nc] === 2;
  if (cond === 'blocked') return !isCellSafeToWalk(nr, nc, robot.dir);
  if (cond === 'wall_ahead') return !inBounds || gridState[nr][nc] === 1;
  if (cond === 'path_open') return isCellSafeToWalk(nr, nc, robot.dir);
  if (cond === 'gem_ahead') return inBounds && gridState[nr][nc] === 4;
  if (cond === 'has_key') return hasKey;
  if (cond === 'can_jump') return jumpUnlocked && !robot.flying;
  if (cond === 'on_landing') return gridState[robot.r][robot.c] === 22;
  if (cond === 'can_fly') return jetpackUnlocked;
  if (cond === 'is_flying') return !!robot.flying;
  if (cond === 'has_weapon') return weaponUnlocked;
  if (cond === 'enemy_ahead') {
    let sr = nr, sc = nc;
    while (sr >= 0 && sr < gridState.length && sc >= 0 && sc < gridState[0].length) {
      if (gridState[sr][sc] === 26) return true;
      if (isDroneAt(sr, sc, tickCount)) return true;
      if (gridState[sr][sc] === 1 || (gridState[sr][sc] === 8 && !hasKey)) return false;
      sr += d.dr; sc += d.dc;
    }
    return false;
  }
  if (cond === 'on_goal') return !robot.flying && gridState[robot.r][robot.c] === 3;
  return false;
}

function isGoalReached() {
  return !robot.flying && gridState[robot.r][robot.c] === 3 && collectedGems >= totalGems;
}

function showWaitBubble() {
  const bubble = document.getElementById('robot-wait-bubble');
  if (!bubble) return;
  bubble.classList.remove('wait-bubble');
  bubble.classList.remove('hidden');
  requestAnimationFrame(() => bubble.classList.add('wait-bubble'));
  setTimeout(() => bubble.classList.add('hidden'), Math.min(360, runSpeedMs));
  if (typeof trigger3DEffect === 'function') trigger3DEffect('wait', robot.r, robot.c);
}

function validateJump(d) {
  if (robot.flying) {
    return { ok: false, message: t('msg_jump_flying') };
  }
  if (!jumpUnlocked) {
    return { ok: false, message: t('msg_jump_locked') };
  }
  const cur = gridState[robot.r][robot.c];
  if (cur === 12 || cur === 13 || cur === 14 || cur === 18 || cur === 19 || cur === 20) {
    return { ok: false, message: t('msg_jump_rot_from') };
  }
  const mr = robot.r + d.dr, mc = robot.c + d.dc;
  if (mr < 0 || mr >= gridState.length || mc < 0 || mc >= gridState[0].length) {
    return { ok: false, message: t('msg_jump_oob') };
  }
  const mid = gridState[mr][mc];
  if (mid === 1) return { ok: false, message: t('msg_jump_wall') };
  if (mid === 26) return { ok: false, message: t('msg_jump_enemy') };
  if (mid === 6 && !lasersOff) return { ok: false, message: t('msg_jump_laser') };
  if (mid === 8 && !hasKey) return { ok: false, message: t('msg_jump_door') };
  if (mid === 12 || mid === 13) return { ok: false, message: t('msg_jump_bridge') };
  if (mid === 14) return { ok: false, message: t('msg_jump_spinner') };
  if (mid === 15 || mid === 16) return { ok: false, message: t('msg_jump_ilaser') };
  if (mid === 18 || mid === 19 || mid === 20) return { ok: false, message: t('msg_jump_water_only') };
  if (mid !== 2) return { ok: false, message: t('msg_jump_water_only') };

  const jr = robot.r + d.dr * 2, jc = robot.c + d.dc * 2;
  if (jr < 0 || jr >= gridState.length || jc < 0 || jc >= gridState[0].length) {
    return { ok: false, message: t('msg_jump_land_oob') };
  }
  const land = gridState[jr][jc];
  if (land === 12 || land === 13 || land === 14 || land === 18 || land === 19 || land === 20) {
    return { ok: false, message: t('msg_jump_rot_land') };
  }
  if (isCellBlocked(jr, jc, robot.dir)) {
    return { ok: false, message: t('msg_jump_land_blocked') };
  }
  return { ok: true, jr, jc };
}

function tryCollectBoardCoin(r, c) {
  const key = `${r},${c}`;
  if (!activeBoardCoins || !activeBoardCoins.has(key)) return;
  activeBoardCoins.delete(key);
  collectedBoardCoinsRun++;
  playSound('coin');
  if (typeof trigger3DEffect === 'function') trigger3DEffect('coin', r, c);
  const isAssistedCoin = Boolean(
    (typeof solutionViewedForLevel !== 'undefined' && solutionViewedForLevel && typeof isCurrentProgramInViewedSolutions === 'function' && isCurrentProgramInViewedSolutions()) ||
    (typeof usedSolutionViewer !== 'undefined' && usedSolutionViewer && !(typeof solutionViewedForLevel !== 'undefined' && solutionViewedForLevel))
  );
  if (!isCustomLevelActive && !isAssistedCoin && activeLevelData) {
    if (!collectedBoardCoinsMap || typeof collectedBoardCoinsMap !== 'object') collectedBoardCoinsMap = {};
    const lid = activeLevelData.id;
    if (!Array.isArray(collectedBoardCoinsMap[lid])) collectedBoardCoinsMap[lid] = [];
    if (!collectedBoardCoinsMap[lid].includes(key)) {
      collectedBoardCoinsMap[lid].push(key);
      coins = (Number(coins) || 0) + 5;
      if (typeof updateCoinsHeaderUI === 'function') updateCoinsHeaderUI();
      scheduleAutoSave({ includeDraft: false });
      showToast('+5 🪙', 1100);
    }
  }
}

function handleStepOnTile(prevR, prevC) {
  recordTrailPoint(robot.r, robot.c);
  tryCollectBoardCoin(robot.r, robot.c);
  if (typeof markBonusSwitchAt === 'function') markBonusSwitchAt(robot.r, robot.c);

  if (robot.flying) {
    const fTile = gridState[robot.r][robot.c];
    if (fTile === 4) {
      gridState[robot.r][robot.c] = 0;
      collectedGems++;
      playSound('gem');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('gem', robot.r, robot.c);
    }
    tickCount++;
    stepCount++;
    opsCount++;
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if ((prevR !== robot.r || prevC !== robot.c) && gridState[prevR][prevC] === 11) {
    gridState[prevR][prevC] = 2;
  }

  let tile = gridState[robot.r][robot.c];
  if (tile === 2) {
    renderGrid();
    updateStatusHUD();
    return { status: 'error', message: t('msg_fell_pit') };
  }

  if (tile === 4) {
    gridState[robot.r][robot.c] = 0;
    collectedGems++;
    playSound('gem');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('pickup');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('gem', robot.r, robot.c);
  }
  if (tile === 7) {
    gridState[robot.r][robot.c] = 0;
    hasKey = true;
    playSound('key');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('pickup');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('key', robot.r, robot.c);
    showFeedback(t('msg_got_key'), 'ok');
  }
  if (tile === 17) {
    gridState[robot.r][robot.c] = 0;
    jumpUnlocked = true;
    playSound('key');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('pickup');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('boots', robot.r, robot.c);
    showFeedback(t('msg_got_boots'), 'ok');
  }
  if (tile === 21) {
    gridState[robot.r][robot.c] = 0;
    jetpackUnlocked = true;
    playSound('portal');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('pickup');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('jetpack', robot.r, robot.c);
    showFeedback(t('msg_got_jetpack'), 'ok');
  }
  if (tile === 25) {
    gridState[robot.r][robot.c] = 0;
    weaponUnlocked = true;
    playSound('key');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('pickup');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('weapon', robot.r, robot.c);
    showFeedback(t('msg_got_weapon'), 'ok');
  }

  if (tile === 10) {
    playSound('ice');
    const d = DIR_DELTAS[robot.dir];
    let guard = 0;
    while (gridState[robot.r][robot.c] === 10 && guard < 20) {
      guard++;
      const nr = robot.r + d.dr, nc = robot.c + d.dc;
      if (isCellBlocked(nr, nc, robot.dir)) break;
      robot.r = nr;
      robot.c = nc;
      recordTrailPoint(robot.r, robot.c);
      tryCollectBoardCoin(robot.r, robot.c);
      const nt = gridState[robot.r][robot.c];
      if (nt === 2) {
        renderGrid();
        updateStatusHUD();
        return { status: 'error', message: t('msg_fell_ice') };
      }
      if (nt === 4) {
        gridState[robot.r][robot.c] = 0; collectedGems++; playSound('gem');
        if (typeof trigger3DEffect === 'function') trigger3DEffect('gem', robot.r, robot.c);
      }
      if (nt === 7) {
        gridState[robot.r][robot.c] = 0; hasKey = true; playSound('key');
        if (typeof trigger3DEffect === 'function') trigger3DEffect('key', robot.r, robot.c);
        showFeedback(t('msg_got_key'), 'ok');
      }
      if (nt === 17) {
        gridState[robot.r][robot.c] = 0; jumpUnlocked = true; playSound('key');
        if (typeof trigger3DEffect === 'function') trigger3DEffect('boots', robot.r, robot.c);
        showFeedback(t('msg_got_boots'), 'ok');
      }
      if (nt === 9 || nt === 3 || nt === 14) break;
    }
    tile = gridState[robot.r][robot.c];
  }

  if (tile === 9) {
    for (let r = 0; r < gridState.length; r++) {
      for (let c = 0; c < gridState[0].length; c++) {
        if (gridState[r][c] === 9 && (r !== robot.r || c !== robot.c)) {
          robot.r = r;
          robot.c = c;
          recordTrailPoint(robot.r, robot.c);
          playSound('portal');
          if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('portal');
          if (typeof trigger3DEffect === 'function') trigger3DEffect('portal', r, c);
          r = gridState.length;
          break;
        }
      }
    }
  }

  if (gridState[robot.r][robot.c] === 14) {
    robot.dir = (robot.dir + 1) % 4;
    robot.visualAngle += 90;
    playSound('turn');
  }

  tickCount++;
  stepCount++;
  opsCount++;
  if (!robot.flying && isDroneAt(robot.r, robot.c, tickCount)) {
    renderGrid();
    updateStatusHUD();
    return { status: 'error', message: t('msg_hit_drone') };
  }
  renderGrid();
  updateStatusHUD();

  if (isGoalReached()) {
    return { status: 'win' };
  }
  return { status: 'ok' };
}

function executeSingleBlock(block) {
  const prevR = robot.r, prevC = robot.c;
  const d = DIR_DELTAS[robot.dir];

  if (block.type === 'move_forward') {
    const nr = robot.r + d.dr, nc = robot.c + d.dc;
    if (isCellBlocked(nr, nc, robot.dir)) {
      return { status: 'error', message: t('msg_blocked') };
    }
    robot.r = nr;
    robot.c = nc;
    playSound('move');
    return handleStepOnTile(prevR, prevC);
  }

  if (block.type === 'turn_left') {
    robot.dir = (robot.dir + 3) % 4;
    robot.visualAngle -= 90;
    tickCount++;
    stepCount++;
    opsCount++;
    playSound('turn');
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'turn_right') {
    robot.dir = (robot.dir + 1) % 4;
    robot.visualAngle += 90;
    tickCount++;
    stepCount++;
    opsCount++;
    playSound('turn');
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'wait') {
    tickCount++;
    stepCount++;
    opsCount++;
    if (gridState[robot.r][robot.c] === 14) {
      robot.dir = (robot.dir + 1) % 4;
      robot.visualAngle += 90;
    }
    showWaitBubble();
    playSound('tick');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('wait');
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'wait_until_open') {
    let waited = 0;
    while (waited < 4) {
      const cd = DIR_DELTAS[robot.dir];
      const cnr = robot.r + cd.dr, cnc = robot.c + cd.dc;
      if (isCellSafeToWalk(cnr, cnc, robot.dir)) break;

      const inBounds = cnr >= 0 && cnr < gridState.length && cnc >= 0 && cnc < gridState[0].length;
      const frontTile = inBounds ? gridState[cnr][cnc] : -1;
      const curTile = gridState[robot.r][robot.c];
      const isTimedFront = frontTile === 12 || frontTile === 13 || frontTile === 15 || frontTile === 16 || frontTile === 18 || frontTile === 19 || frontTile === 20;
      const isOnSpinner = !robot.flying && curTile === 14;
      const isOnElevator = !robot.flying && isElevatorTile(curTile) && frontTile !== -1 && frontTile !== 1 && frontTile !== 2;

      if (!isTimedFront && !isOnSpinner && !isOnElevator) break;

      waited++;
      tickCount++;
      stepCount++;
      opsCount++;
      if (isOnSpinner) {
        robot.dir = (robot.dir + 1) % 4;
        robot.visualAngle += 90;
      }
    }
    if (waited === 0) {
      checkCount++;
      opsCount++;
    } else {
      showWaitBubble();
      playSound('tick');
    }
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'jump_forward') {
    const jv = validateJump(d);
    if (!jv.ok) return { status: 'error', message: jv.message };
    robot.r = jv.jr;
    robot.c = jv.jc;
    playSound('jump');
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('jump');
    if (typeof trigger3DEffect === 'function') trigger3DEffect('jump', jv.jr, jv.jc);
    const sp = document.getElementById('robot-sprite');
    sp.classList.remove('robot-jumping');
    void sp.offsetWidth;
    sp.classList.add('robot-jumping');
    return handleStepOnTile(prevR, prevC);
  }

  if (block.type === 'fly_toggle') {
    if (!robot.flying) {
      if (!jetpackUnlocked) {
        return { status: 'error', message: t('msg_fly_locked') };
      }
      robot.flying = true;
      playSound('portal');
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('fly');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('takeoff', robot.r, robot.c);
      showFeedback(t('msg_fly_on'), 'ok');
    } else {
      if (gridState[robot.r][robot.c] !== 22) {
        return { status: 'error', message: t('msg_land_pad_only') };
      }
      robot.flying = false;
      playSound('key');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('land', robot.r, robot.c);
      showFeedback(t('msg_fly_off'), 'ok');
    }
    tickCount++;
    stepCount++;
    opsCount++;
    renderGrid();
    updateStatusHUD();
    if (isGoalReached()) return { status: 'win' };
    return { status: 'ok' };
  }

  if (block.type === 'fire_weapon') {
    if (!weaponUnlocked) {
      return { status: 'error', message: t('msg_weapon_locked') };
    }
    playSound('laser');
    let sr = robot.r + d.dr;
    let sc = robot.c + d.dc;
    let hitType = null;
    let endR = robot.r;
    let endC = robot.c;
    while (sr >= 0 && sr < gridState.length && sc >= 0 && sc < gridState[0].length) {
      endR = sr; endC = sc;
      const tc = gridState[sr][sc];
      if (tc === 26) {
        gridState[sr][sc] = 0;
        hitType = 'enemy';
        break;
      }
      const droneHit = getActiveDronePositions(tickCount, gridState).find((dr) => dr.r === sr && dr.c === sc);
      if (droneHit) {
        destroyedDroneKeys.add(`${droneHit.homeR},${droneHit.homeC}`);
        hitType = 'drone';
        break;
      }
      if (tc === 1 || (tc === 8 && !hasKey)) {
        hitType = 'wall';
        break;
      }
      sr += d.dr; sc += d.dc;
    }
    if (typeof trigger3DProjectile === 'function') {
      trigger3DProjectile(robot.r, robot.c, endR, endC, hitType === 'enemy' || hitType === 'drone');
    }
    if (hitType === 'enemy' || hitType === 'drone') {
      playSound('explode');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('explode', endR, endC);
      showFeedback(t('msg_enemy_destroyed'), 'ok');
    } else if (typeof trigger3DEffect === 'function') {
      trigger3DEffect('laser_hit', endR, endC);
    }
    tickCount++;
    stepCount++;
    opsCount++;
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'toggle_switch') {
    if (!robot.flying && gridState[robot.r][robot.c] === 5) {
      lasersOff = !lasersOff;
      if (typeof markBonusSwitchAt === 'function') markBonusSwitchAt(robot.r, robot.c);
      playSound('key');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('switch', robot.r, robot.c);
      showFeedback(lasersOff ? t('msg_laser_off') : t('msg_laser_on'), 'ok');
    } else {
      playSound('click');
    }
    tickCount++;
    stepCount++;
    opsCount++;
    renderGrid();
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'move_if_possible') {
    checkCount++;
    opsCount++;
    const nr = robot.r + d.dr, nc = robot.c + d.dc;
    if (isCellSafeToWalk(nr, nc, robot.dir)) {
      robot.r = nr;
      robot.c = nc;
      playSound('move');
      return handleStepOnTile(prevR, prevC);
    }
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'if_blocked_right') {
    checkCount++;
    opsCount++;
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('think');
    const nr = robot.r + d.dr, nc = robot.c + d.dc;
    if (!isCellSafeToWalk(nr, nc, robot.dir)) {
      robot.dir = (robot.dir + 1) % 4;
      robot.visualAngle += 90;
      tickCount++;
      stepCount++;
      opsCount++;
      playSound('turn');
      renderGrid();
    }
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'if_blocked_left') {
    checkCount++;
    opsCount++;
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('think');
    const nr = robot.r + d.dr, nc = robot.c + d.dc;
    if (!isCellSafeToWalk(nr, nc, robot.dir)) {
      robot.dir = (robot.dir + 3) % 4;
      robot.visualAngle -= 90;
      tickCount++;
      stepCount++;
      opsCount++;
      playSound('turn');
      renderGrid();
    }
    updateStatusHUD();
    return { status: 'ok' };
  }

  if (block.type === 'if_pit_jump') {
    checkCount++;
    opsCount++;
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('think');
    if (checkCondition('pit') && jumpUnlocked) {
      const jv = validateJump(d);
      if (!jv.ok) return { status: 'error', message: jv.message };
      robot.r = jv.jr;
      robot.c = jv.jc;
      playSound('jump');
      if (typeof trigger3DEffect === 'function') trigger3DEffect('jump', jv.jr, jv.jc);
      const sp = document.getElementById('robot-sprite');
      sp.classList.remove('robot-jumping');
      void sp.offsetWidth;
      sp.classList.add('robot-jumping');
      return handleStepOnTile(prevR, prevC);
    }
    updateStatusHUD();
    return { status: 'ok' };
  }

  return { status: 'ok' };
}

function* buildExecutionGenerator(blocks, depth = 0, budget = { ops: 0 }) {
  if (depth > 12) {
    yield { error: 'تداخل عميق جداً في الدوال أو الحلقات!' };
    return;
  }

  for (const b of blocks) {
    if (isGoalReached()) return;
    budget.ops++;
    if (budget.ops > 450) {
      yield { error: 'تجاوز البرنامج الحد الأقصى للخطوات (قد توجد حلقة لا نهائية)!' };
      return;
    }

    if (b.type === 'repeat') {
      const times = Math.max(1, Math.min(20, Number(b.count) || 1));
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('loop');
      for (let i = 0; i < times; i++) {
        if (isGoalReached()) return;
        yield* buildExecutionGenerator(b.children || [], depth + 1, budget);
      }
    } else if (b.type === 'repeat_until_goal') {
      let guard = 0;
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('loop');
      while (!isGoalReached() && guard < 120) {
        guard++;
        if (!b.children || b.children.length === 0) {
          yield { error: 'حلقة «كرر حتى الهدف» فارغة!' };
          return;
        }
        yield* buildExecutionGenerator(b.children, depth + 1, budget);
      }
      if (!isGoalReached() && guard >= 120) {
        yield { error: 'لم يصل الروبوت إلى الهدف بعد 120 دورة!' };
        return;
      }
    } else if (b.type === 'if_cond') {
      checkCount++;
      opsCount++;
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('think');
      updateStatusHUD();
      if (checkCondition(b.condition)) {
        yield* buildExecutionGenerator(b.children || [], depth + 1, budget);
      }
    } else if (b.type === 'if_else') {
      checkCount++;
      opsCount++;
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('think');
      updateStatusHUD();
      if (checkCondition(b.condition)) {
        yield* buildExecutionGenerator(b.children || [], depth + 1, budget);
      } else {
        yield* buildExecutionGenerator(b.elseChildren || [], depth + 1, budget);
      }
    } else if (b.type === 'call_f1') {
      if (f1Blocks.length === 0) {
        yield { error: 'الدالة F1 فارغة! أضف لبنات داخل تبويب «الدالة F1» أولاً.' };
        return;
      }
      yield* buildExecutionGenerator(f1Blocks, depth + 1, budget);
    } else if (b.type === 'call_f2') {
      if (f2Blocks.length === 0) {
        yield { error: 'الدالة F2 فارغة! أضف لبنات داخل تبويب «الدالة F2» أولاً.' };
        return;
      }
      yield* buildExecutionGenerator(f2Blocks, depth + 1, budget);
    } else {
      yield { block: b };
    }
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stopExecution() {
  stopRequested = true;
  isRunning = false;
  stepGenerator = null;
  highlightExecutingBlock(null);
  if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.clearVisuals === 'function') ExpressiveAudio.clearVisuals();
  const runBtn = document.getElementById('btn-run');
  if (runBtn) runBtn.innerHTML = `<span>▶️</span><span>${t('btn_run')}</span>`;
  if (typeof syncExecFullscreenRunBtn === 'function') syncExecFullscreenRunBtn();
}

function stopAndReset() {
  stopExecution();
  resetBoardState();
  if (typeof triggerRandomRobotRespawn === 'function') triggerRandomRobotRespawn();
  playSound('click');
}

async function runProgram() {
  if (isRunning) {
    stopExecution();
    return;
  }
  if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.stopAll === 'function') RobotVoices.stopAll(true);
  if (typeof cancelRobotIdleAnim === 'function') cancelRobotIdleAnim();
  if (typeof cancelRobotExplosionRespawn === 'function') cancelRobotExplosionRespawn();
  if (typeof workspaceInputMode !== 'undefined' && workspaceInputMode === 'python' && typeof applyEditablePythonToBlocks === 'function') {
    if (!applyEditablePythonToBlocks()) return;
  }
  if (typeof workspaceInputMode !== 'undefined' && workspaceInputMode === 'algo' && typeof AlgoEditor !== 'undefined' && typeof AlgoEditor.syncToBlocks === 'function') {
    if (!AlgoEditor.syncToBlocks(true)) return;
  }
  if (mainBlocks.length === 0) {
    showFeedback(t('msg_empty_prog'), 'warn');
    playSound('error');
    return;
  }

  resetBoardState();
  isRunning = true;
  stopRequested = false;
  if (typeof startGhostRecording === 'function') startGhostRecording();
  document.getElementById('btn-run').innerHTML = `<span>⏹️</span><span>${t('btn_stop')}</span>`;
  if (typeof syncExecFullscreenRunBtn === 'function') syncExecFullscreenRunBtn();

  const gen = buildExecutionGenerator(mainBlocks);

  try {
    for (const item of gen) {
      if (stopRequested) break;
      if (item.error) {
        if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
        showFeedback(item.error, 'error');
        playSound('error');
        stopExecution();
        if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('crash', { force: true });
        return;
      }
      highlightExecutingBlock(item.block.id);
      const res = executeSingleBlock(item.block);
      if (typeof recordGhostTick === 'function') recordGhostTick();
      if (typeof updateGhost2D === 'function') updateGhost2D();

      if (res.status === 'error') {
        if (typeof triggerVisualDebugPulse === 'function') triggerVisualDebugPulse(robot.r, robot.c, res.message);
        if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
        showFeedback(res.message, 'error');
        playSound('error');
        stopExecution();
        if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('crash', { force: true });
        return;
      }
      if (res.status === 'win') {
        stopExecution();
        handleWin();
        return;
      }
      await sleep(runSpeedMs);
    }
  } catch (execErr) {
    console.error('Execution error:', execErr);
    if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
    showFeedback(String(execErr && execErr.message ? execErr.message : execErr), 'error');
    playSound('error');
    stopExecution();
    return;
  }

  if (!stopRequested) {
    stopExecution();
    if (isGoalReached()) {
      handleWin();
    } else if (robot.flying && gridState[robot.r][robot.c] === 3) {
      showFeedback(t('msg_land_before_goal'), 'warn');
      playSound('error');
    } else if (gridState[robot.r][robot.c] === 3 && collectedGems < totalGems) {
      showFeedback(t('msg_missing_gems', { c: collectedGems, t: totalGems }), 'warn');
      playSound('error');
    } else {
      showFeedback(t('msg_not_reached'), 'warn');
      playSound('error');
    }
  }
}

function stepProgram() {
  if (isRunning) return;
  if (!stepGenerator && typeof workspaceInputMode !== 'undefined' && workspaceInputMode === 'algo' && typeof AlgoEditor !== 'undefined' && typeof AlgoEditor.syncToBlocks === 'function') {
    if (!AlgoEditor.syncToBlocks({ silent: true })) return;
  }
  if (mainBlocks.length === 0) {
    showFeedback(t('msg_empty_prog'), 'warn');
    playSound('error');
    return;
  }

  if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.stopAll === 'function') RobotVoices.stopAll(true);
  if (typeof cancelRobotIdleAnim === 'function') cancelRobotIdleAnim();
  if (typeof cancelRobotExplosionRespawn === 'function') cancelRobotExplosionRespawn();
  if (!stepGenerator) {
    resetBoardState();
    stepGenerator = buildExecutionGenerator(mainBlocks);
  }

  const next = stepGenerator.next();
  if (next.done) {
    stepGenerator = null;
    highlightExecutingBlock(null);
    if (isGoalReached()) handleWin();
    else showFeedback(t('msg_steps_done'), 'warn');
    return;
  }

  const item = next.value;
  if (item.error) {
    if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
    showFeedback(item.error, 'error');
    playSound('error');
    stepGenerator = null;
    return;
  }

  highlightExecutingBlock(item.block.id);
  try {
    const res = executeSingleBlock(item.block);
    if (res.status === 'error') {
      if (typeof triggerVisualDebugPulse === 'function') triggerVisualDebugPulse(robot.r, robot.c, res.message);
      if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
      showFeedback(res.message, 'error');
      playSound('error');
      if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('crash', { force: true });
      stepGenerator = null;
    } else if (res.status === 'win') {
      stepGenerator = null;
      handleWin();
    }
  } catch (execErr) {
    console.error('Step execution error:', execErr);
    if (typeof triggerRobotExplosion === 'function') triggerRobotExplosion();
    showFeedback(String(execErr && execErr.message ? execErr.message : execErr), 'error');
    playSound('error');
    stepGenerator = null;
  }
}
