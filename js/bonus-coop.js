/*****************************************************************
 * MODULE 8: حزمة تحديات الزعماء والتعاون (Boss Turret & Twin-Bot Co-op)
 * 4 مراحل إضافية مستقلة (دون المساس بالمراحل الـ 90 الأصلية):
 * - برجا الليزر الدوّاران مع مفاتيح الدرع لتعطيل الزعيم
 * - وضع الروبوتين التوأم (Bot A 🔵 & Bot B 🟠) المتزامن!
 * - يتضمن مدقّق BFS تلقائي + بطاقة هدف وإرشادات حية بجميع اللغات الـ 7
 *****************************************************************/
const BONUS_CHALLENGE_LEVELS = [
  {
    id: 'boss_1',
    world: 13,
    isBonus: true,
    hasBossTurret: true,
    bossPos: { r: 2, c: 2 },
    shieldSwitches: [[0, 4], [4, 0]],
    title: '👾 Boss Turret #1: Shield Duo',
    desc: 'Hide behind walls, activate BOTH shield switches to shut down the rotating boss turret, and reach the flag!',
    grid: [
      [0, 0, 0, 0, 5],
      [0, 1, 0, 0, 0],
      [0, 0, 26, 0, 0],
      [0, 0, 0, 1, 0],
      [5, 0, 0, 0, 3],
    ],
    start: { r: 0, c: 0, dir: 0 },
    par: 9,
    optOps: 18,
  },
  {
    id: 'boss_2',
    world: 13,
    isBonus: true,
    hasBossTurret: true,
    bossPos: { r: 2, c: 3 },
    shieldSwitches: [[0, 0], [4, 0], [0, 5]],
    title: '👾 Boss Fortress #2: Triple Shield',
    desc: 'Outsmart the central laser boss by disabling all 3 shield generators around the fortress!',
    grid: [
      [5, 0, 0, 0, 0, 5],
      [0, 0, 0, 1, 0, 0],
      [0, 1, 0, 26, 0, 0],
      [0, 0, 0, 1, 0, 3],
      [5, 0, 0, 0, 0, 0],
    ],
    start: { r: 2, c: 0, dir: 3 },
    par: 12,
    optOps: 24,
  },
  {
    id: 'coop_1',
    world: 13,
    isBonus: true,
    twinBot: true,
    botBStart: { r: 4, c: 0, dir: 0 },
    title: '🤖🤖 Twin-Bot Co-op #1: Hold the Gate',
    desc: 'Program Bot A (🔵) & Bot B (🟠) together! Hit the purple switch to disable the laser gate and reach the flag!',
    grid: [
      [0, 0, 6, 0, 3],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0],
      [1, 1, 1, 1, 0],
      [0, 0, 5, 0, 0],
    ],
    start: { r: 0, c: 0, dir: 0 },
    par: 8,
    optOps: 16,
  },
  {
    id: 'coop_2',
    world: 13,
    isBonus: true,
    twinBot: true,
    botBStart: { r: 4, c: 0, dir: 0 },
    title: '🤖🤖 Twin-Bot Co-op #2: Mirror Rush',
    desc: 'Coordinate both corridors — collect the gems, hit the switch, open the laser gate, and reach the flag!',
    grid: [
      [0, 4, 0, 6, 0, 3],
      [1, 1, 0, 1, 0, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 0, 1],
      [0, 0, 5, 0, 4, 0],
    ],
    start: { r: 0, c: 0, dir: 0 },
    par: 11,
    optOps: 22,
  },
];

let activeCoopBotTab = 'A'; // 'A' | 'B'
let botBBlocks = [];
let bonusActivatedSwitches = new Set();

function getBonusSwitchPositions(lvl) {
  if (!lvl || !Array.isArray(lvl.grid)) return [];
  const out = [];
  for (let r = 0; r < lvl.grid.length; r++) {
    for (let c = 0; c < lvl.grid[r].length; c++) {
      if (lvl.grid[r][c] === 5) out.push([r, c]);
    }
  }
  return out;
}

function resetBonusSwitchState() {
  bonusActivatedSwitches = new Set();
  updateBonusObjectiveCard();
}

function markBonusSwitchAt(r, c) {
  if (!activeLevelData || !activeLevelData.isBonus || !Array.isArray(gridState)) return;
  if (gridState[r] && gridState[r][c] === 5) {
    const key = `${r},${c}`;
    if (!bonusActivatedSwitches.has(key)) {
      bonusActivatedSwitches.add(key);
      updateBonusObjectiveCard();
    }
  }
}

function updateBonusObjectiveCard() {
  const existing = document.getElementById('bonus-objective-card');
  const isBonus = !!(typeof activeLevelData !== 'undefined' && activeLevelData && activeLevelData.isBonus);
  if (!isBonus) {
    if (existing) existing.classList.add('hidden');
    return;
  }

  let card = existing;
  if (!card) {
    const board = document.getElementById('board-container');
    if (!board || !board.parentNode) return;
    card = document.createElement('div');
    card.id = 'bonus-objective-card';
    card.className = 'mb-2 rounded-2xl border p-2.5 sm:p-3 text-xs shadow-sm transition';
    board.parentNode.insertBefore(card, board);
  }

  const tr = (k, fb) => {
    if (typeof t === 'function') {
      const v = t(k);
      if (v && v !== k) return v;
    }
    return fb;
  };

  const switches = getBonusSwitchPositions(activeLevelData);
  const doneCount = switches.filter(([r, c]) => bonusActivatedSwitches.has(`${r},${c}`)).length;
  const totalCount = switches.length;
  const isBoss = !!activeLevelData.hasBossTurret;
  const isDone = totalCount > 0 && doneCount >= totalCount;

  if (isBoss) {
    card.className = 'mb-2 rounded-2xl border border-purple-300 bg-gradient-to-l from-purple-50 via-fuchsia-50 to-rose-50 text-slate-900 p-2.5 sm:p-3 text-xs shadow-sm';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="font-black text-[11px] sm:text-xs text-purple-950 leading-snug">
          ${escapeHtml(tr('bonus_obj_boss', 'Step on all purple switches to weaken the boss, then reach the flag!'))}
        </p>
        <span id="bonus-switch-counter" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black border ${isDone ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-purple-100 text-purple-900 border-purple-300'}">
          🟣 ${doneCount}/${totalCount}
        </span>
      </div>
      <div class="mt-2 flex flex-wrap gap-1.5 text-[10px] sm:text-[11px] font-extrabold">
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-purple-200 text-purple-900">🟣 ${escapeHtml(tr('bonus_chip_switches', 'Purple Switches'))}</span>
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-rose-200 text-rose-800">👾 ${escapeHtml(tr('bonus_chip_avoid_boss', 'Avoid Boss'))}</span>
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-emerald-200 text-emerald-800">🏁 ${escapeHtml(tr('bonus_chip_goal', 'Reach Flag'))}</span>
      </div>
    `;
  } else {
    card.className = 'mb-2 rounded-2xl border border-sky-300 bg-gradient-to-l from-sky-50 via-indigo-50 to-amber-50 text-slate-900 p-2.5 sm:p-3 text-xs shadow-sm';
    card.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="font-black text-[11px] sm:text-xs text-indigo-950 leading-snug">
          ${escapeHtml(tr('bonus_obj_coop', 'Program Bot A and Bot B to cooperate, hit the switches, and reach the flag!'))}
        </p>
        <span id="bonus-switch-counter" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-black border ${isDone ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-purple-100 text-purple-900 border-purple-300'}">
          🟣 ${doneCount}/${totalCount}
        </span>
      </div>
      <div class="mt-2 flex flex-wrap gap-1.5 text-[10px] sm:text-[11px] font-extrabold">
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-sky-200 text-sky-900">🤖 Bot A</span>
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-amber-200 text-amber-900">🤖 Bot B</span>
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-purple-200 text-purple-900">🟣 ${escapeHtml(tr('bonus_chip_switches', 'Purple Switches'))}</span>
        <span class="px-2 py-0.5 rounded-lg bg-white/90 border border-emerald-200 text-emerald-800">🏁 ${escapeHtml(tr('bonus_chip_goal', 'Reach Flag'))}</span>
      </div>
    `;
  }
  card.classList.remove('hidden');
}

/**
 * Automated BFS Reachability Verifier for ALL Boss & Co-op Levels
 * Proves start can reach every purple switch (5), every gem (4), and goal (3)
 * while avoiding walls (1) and active boss tile (26). Laser gates (6) open once switch (5) is reachable.
 */
function verifyBonusLevelsBFS() {
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const details = BONUS_CHALLENGE_LEVELS.map((lvl) => {
    const g = lvl.grid;
    const rows = g.length;
    const cols = g[0].length;
    const switches = [];
    const gems = [];
    const goals = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (g[r][c] === 5) switches.push([r, c]);
        if (g[r][c] === 4) gems.push([r, c]);
        if (g[r][c] === 3) goals.push([r, c]);
      }
    }

    const bfs = (allowLaser) => {
      const seen = new Set();
      const q = [[lvl.start.r, lvl.start.c]];
      seen.add(`${lvl.start.r},${lvl.start.c}`);
      while (q.length) {
        const [r, c] = q.shift();
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const k = `${nr},${nc}`;
          if (seen.has(k)) continue;
          const tile = g[nr][nc];
          if (tile === 1 || tile === 26) continue;
          if (tile === 6 && !allowLaser) continue;
          seen.add(k);
          q.push([nr, nc]);
        }
      }
      return seen;
    };

    const reachLocked = bfs(false);
    const anySwitchReached = switches.some(([r, c]) => reachLocked.has(`${r},${c}`));
    const reachFinal = anySwitchReached ? bfs(true) : reachLocked;

    const missingSwitches = switches.filter(([r, c]) => !reachFinal.has(`${r},${c}`));
    const missingGems = gems.filter(([r, c]) => !reachFinal.has(`${r},${c}`));
    const missingGoals = goals.filter(([r, c]) => !reachFinal.has(`${r},${c}`));
    const ok = goals.length > 0 && missingSwitches.length === 0 && missingGems.length === 0 && missingGoals.length === 0;
    return {
      id: lvl.id,
      ok,
      switches: switches.length,
      gems: gems.length,
      goals: goals.length,
      missingSwitches,
      missingGems,
      missingGoals,
    };
  });

  const passed = details.filter((d) => d.ok).length;
  const unsolvable = details.length - passed;
  const missing = details.reduce((acc, d) => acc + d.missingSwitches.length + d.missingGems.length + d.missingGoals.length, 0);
  return {
    total: details.length,
    passed,
    missing,
    unsolvable,
    summary: `${passed}/${details.length} levels 100% reachable`,
    details,
  };
}

function openBonusPackModal() {
  let modal = document.getElementById('bonus-coop-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'bonus-coop-modal';
    modal.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-l from-rose-50 to-indigo-50">
        <h3 class="text-base font-black text-slate-900" data-i18n="bonus_title">${escapeHtml(t('bonus_title'))}</h3>
        <button type="button" onclick="document.getElementById('bonus-coop-modal').classList.add('hidden')" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="p-4 space-y-2.5 text-xs">
        ${BONUS_CHALLENGE_LEVELS.map((l, idx) => `
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="font-black text-sm text-slate-900">${escapeHtml(t('bonus_' + l.id + '_t') || l.title)}</div>
              <p class="text-[11px] text-slate-600 font-semibold">${escapeHtml(t('bonus_' + l.id + '_d') || l.desc)}</p>
            </div>
            <button type="button" onclick="launchBonusLevel(${idx})" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shrink-0">▶️</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  playSound('click');
}

function launchBonusLevel(idx) {
  const src = BONUS_CHALLENGE_LEVELS[idx];
  if (!src) return;
  const modal = document.getElementById('bonus-coop-modal');
  if (modal) modal.classList.add('hidden');
  isCustomLevelActive = true;
  activeLevelData = JSON.parse(JSON.stringify(src));
  botBBlocks = [];
  activeCoopBotTab = 'A';
  setMode('play');
  if (typeof resetSolutionViewedState === 'function') resetSolutionViewedState();
  if (typeof clearCodingWorkspaceForNewLevel === 'function') clearCodingWorkspaceForNewLevel();
  else { mainBlocks = []; f1Blocks = []; f2Blocks = []; renderWorkspace(); }
  resetBoardState();
  resetBonusSwitchState();
  renderGrid();
  renderWorkspace();
  sync3DBoard(true);
  updateTwinBotTabsUI();
  updateBonusObjectiveCard();
  showToast(src.title, 2600);
  playSound('gem');
}

function updateTwinBotTabsUI() {
  const bar = document.getElementById('twin-bot-tab-bar');
  if (!bar) return;
  const show = !!(activeLevelData && activeLevelData.twinBot);
  bar.classList.toggle('hidden', !show);
}

function getBossTurretDir(tick) {
  return Math.floor((Number(tick) || 0) / 2) % 4;
}

if (typeof window !== 'undefined') {
  window.verifyBonusLevelsBFS = verifyBonusLevelsBFS;
  window.updateBonusObjectiveCard = updateBonusObjectiveCard;
  window.resetBonusSwitchState = resetBonusSwitchState;
  window.markBonusSwitchAt = markBonusSwitchAt;
}
