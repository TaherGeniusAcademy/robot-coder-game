/*****************************************************************
 * MODULE 8: حزمة تحديات الزعماء والتعاون (Boss Turret & Twin-Bot Co-op)
 * 4 مراحل إضافية مستقلة (دون المساس بالمراحل الـ 90 الأصلية):
 * - برجا الليزر الدوّاران مع مفاتيح الدرع لتعطيل الزعيم
 * - وضع الروبوتين التوأم (Bot A 🔵 & Bot B 🟠) المتزامن!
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
      [0, 0, 1, 0, 5],
      [0, 1, 0, 1, 0],
      [0, 0, 26, 0, 0],
      [0, 1, 0, 1, 0],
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
      [5, 0, 1, 0, 0, 5],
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
    desc: 'Program Bot A (🔵) & Bot B (🟠) together! Bot B hits the switch while Bot A crosses to the goal!',
    grid: [
      [0, 0, 6, 0, 3],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 0, 5, 0, 0],
    ],
    start: { r: 0, c: 0, dir: 0 },
    par: 5,
    optOps: 10,
  },
  {
    id: 'coop_2',
    world: 13,
    isBonus: true,
    twinBot: true,
    botBStart: { r: 4, c: 0, dir: 0 },
    title: '🤖🤖 Twin-Bot Co-op #2: Mirror Rush',
    desc: 'Both bots race on parallel corridors — coordinate gems, switch, and laser gate timing!',
    grid: [
      [0, 4, 0, 6, 0, 3],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 5, 0, 4, 0],
    ],
    start: { r: 0, c: 0, dir: 0 },
    par: 7,
    optOps: 12,
  },
];

let activeCoopBotTab = 'A'; // 'A' | 'B'
let botBBlocks = [];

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
  renderGrid();
  renderWorkspace();
  sync3DBoard(true);
  updateTwinBotTabsUI();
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
