/*****************************************************************
 * نظام القطع النقدية 🪙، متجر التخصيص ثلاثي الأبعاد 🛍️،
 * وضع التعليم متعدد الحلول 🎓، وتقرير تقييم المهارات البرمجية.
 *****************************************************************/
const SHOP_CATALOG = {
  models: [
    { id: 'classic', cost: 0, icon: '🤖', ar: 'روبوت كلاسيكي', fr: 'Robot classique', en: 'Classic Bot', zh: '经典机器人', ja: 'クラシック', tr: 'Klasik Robot' },
    { id: 'cube', cost: 0, icon: '🟦', ar: 'روبوت مكعّب', fr: 'Robot cube', en: 'Cubic Bot', zh: '方块机器人', ja: 'キューブ', tr: 'Küp Robot' },
    { id: 'round', cost: 0, icon: '⚪', ar: 'روبوت كروي', fr: 'Robot sphère', en: 'Orb Bot', zh: '球形机器人', ja: 'オーブ', tr: 'Küre Robot' },
    { id: 'rover', cost: 0, icon: '🚜', ar: 'مستكشف بعجلات', fr: 'Rover à roues', en: 'Wheel Rover', zh: '轮式探测车', ja: 'ローバー', tr: 'Tekerlekli Rover' },
    { id: 'ninja', cost: 80, icon: '🥷', ar: 'روبوت النينجا', fr: 'Robot Ninja', en: 'Ninja Bot', zh: '忍者机器人', ja: 'ニンジャ', tr: 'Ninja Robot' },
    { id: 'knight', cost: 120, icon: '🛡️', ar: 'الفارس الذهبي', fr: 'Chevalier d’or', en: 'Golden Knight', zh: '黄金骑士', ja: '黄金ナイト', tr: 'Altın Şövalye' },
    { id: 'astro', cost: 150, icon: '🧑‍🚀', ar: 'رائد الفضاء', fr: 'Astronaute', en: 'Astro Bot', zh: '宇航机器人', ja: 'アストロ', tr: 'Astronot Bot' },
    { id: 'mecha', cost: 220, icon: '🦾', ar: 'ميكا عملاق', fr: 'Titan Mecha', en: 'Titan Mecha', zh: '泰坦机甲', ja: 'タイタンメカ', tr: 'Titan Meka' },
  ],
  colors: [
    { id: 'indigo', cost: 0, hex: '#4f46e5', hexNum: 0x4f46e5, ar: 'نيلي ملكي', fr: 'Indigo', en: 'Royal Indigo', zh: '皇家靛', ja: 'インディゴ', tr: 'İndigo' },
    { id: 'emerald', cost: 35, hex: '#10b981', hexNum: 0x10b981, ar: 'زمردي', fr: 'Émeraude', en: 'Emerald', zh: '翡翠绿', ja: 'エメラルド', tr: 'Zümrüt' },
    { id: 'crimson', cost: 40, hex: '#e11d48', hexNum: 0xe11d48, ar: 'قرمزي ناري', fr: 'Carmin', en: 'Crimson', zh: '绯红', ja: 'クリムゾン', tr: 'Kızıl' },
    { id: 'amber', cost: 45, hex: '#f59e0b', hexNum: 0xf59e0b, ar: 'ذهبي مشرق', fr: 'Or solaire', en: 'Solar Gold', zh: '耀日金', ja: 'ゴールド', tr: 'Altın' },
    { id: 'cyan', cost: 50, hex: '#06b6d4', hexNum: 0x06b6d4, ar: 'سماوي نيون', fr: 'Cyan néon', en: 'Neon Cyan', zh: '霓虹青', ja: 'シアン', tr: 'Neon Camgöbeği' },
    { id: 'violet', cost: 60, hex: '#7c3aed', hexNum: 0x7c3aed, ar: 'بنفسجي سيبراني', fr: 'Violet cyber', en: 'Cyber Violet', zh: '赛博紫', ja: 'バイオレット', tr: 'Siber Mor' },
    { id: 'rose', cost: 65, hex: '#ec4899', hexNum: 0xec4899, ar: 'وردي متوهج', fr: 'Rose éclat', en: 'Rose Quartz', zh: '玫瑰粉', ja: 'ローズ', tr: 'Gül Rengi' },
    { id: 'obsidian', cost: 90, hex: '#1e293b', hexNum: 0x1e293b, ar: 'أسود تيتانيوم', fr: 'Titane noir', en: 'Obsidian', zh: '黑曜石', ja: 'オブシディアン', tr: 'Obsidyen' },
  ],
  accessories: [
    { id: 'none', cost: 0, icon: '⊘', ar: 'بدون إكسسوار', fr: 'Aucun', en: 'None', zh: '无', ja: 'なし', tr: 'Yok' },
    { id: 'antenna', cost: 0, icon: '📡', ar: 'هوائي مزدوج', fr: 'Double antenne', en: 'Twin Antenna', zh: '双天线', ja: 'ツインアンテナ', tr: 'Çift Anten' },
    { id: 'shades', cost: 50, icon: '🕶️', ar: 'نظارة ذكية', fr: 'Lunettes cyber', en: 'Cyber Shades', zh: '赛博墨镜', ja: 'サングラス', tr: 'Siber Gözlük' },
    { id: 'crown', cost: 90, icon: '👑', ar: 'تاج العبقري', fr: 'Couronne', en: 'Genius Crown', zh: '天才皇冠', ja: '王冠', tr: 'Dahi Tacı' },
    { id: 'wizard', cost: 100, icon: '🧙', ar: 'قبعة الساحر', fr: 'Chapeau magique', en: 'Wizard Hat', zh: '法师帽', ja: '魔法の帽子', tr: 'Büyücü Şapkası' },
    { id: 'horns', cost: 110, icon: '⚡', ar: 'قرون الطاقة', fr: 'Cornes énergie', en: 'Power Horns', zh: '能量角', ja: 'パワーホーン', tr: 'Enerji Boynuzu' },
    { id: 'halo', cost: 130, icon: '😇', ar: 'هالة مضيئة', fr: 'Auréole', en: 'Energy Halo', zh: '能量光环', ja: 'ヘイロー', tr: 'Enerji Hale' },
    { id: 'wings', cost: 160, icon: '🪽', ar: 'أجنحة رقمية', fr: 'Ailes cyber', en: 'Cyber Wings', zh: '数字之翼', ja: 'サイバーウイング', tr: 'Siber Kanat' },
  ],
  styles: [
    { id: 'auto', cost: 0, swatch: 'linear-gradient(135deg,#4f46e5,#0ea5e9)', icon: '🧱', ar: 'تلقائي (مكعبات)', fr: 'Auto (blocs)', en: 'Auto (Cubes)', zh: '自动（方块）', ja: '自動（ブロック）', tr: 'Otomatik' },
    { id: 'trees', cost: 70, swatch: 'linear-gradient(135deg,#15803d,#86efac)', icon: '🌲', ar: 'غابة أشجار', fr: 'Forêt de sapins', en: 'Pine Forest', zh: '松林树木', ja: '森の木々', tr: 'Çam Ormanı' },
    { id: 'spikes', cost: 85, swatch: 'linear-gradient(135deg,#334155,#f43f5e)', icon: '⚡', ar: 'أشواك معدنية', fr: 'Pointes métal', en: 'Iron Spikes', zh: '金属尖刺', ja: 'メタルスパイク', tr: 'Metal Diken' },
    { id: 'cactus', cost: 75, swatch: 'linear-gradient(135deg,#ca8a04,#22c55e)', icon: '🌵', ar: 'واحة صبار', fr: 'Oasis cactus', en: 'Desert Cactus', zh: '沙漠仙人掌', ja: 'サボテン', tr: 'Çöl Kaktüsü' },
    { id: 'crystals', cost: 110, swatch: 'linear-gradient(135deg,#6d28d9,#22d3ee)', icon: '💎', ar: 'بلورات كريستال', fr: 'Cristaux', en: 'Crystal Spires', zh: '水晶簇', ja: 'クリスタル', tr: 'Kristal Kule' },
    { id: 'towers', cost: 125, swatch: 'linear-gradient(135deg,#475569,#f59e0b)', icon: '🏰', ar: 'أبراج قلعة', fr: 'Tours château', en: 'Castle Towers', zh: '城堡高塔', ja: '城の塔', tr: 'Kale Kulesi' },
    { id: 'mushrooms', cost: 95, swatch: 'linear-gradient(135deg,#dc2626,#fef08a)', icon: '🍄', ar: 'فطر سحري', fr: 'Champignons', en: 'Giant Shrooms', zh: '巨型蘑菇', ja: '巨大キノコ', tr: 'Dev Mantar' },
    { id: 'candy', cost: 60, swatch: 'linear-gradient(135deg,#f472b6,#fde047)', icon: '🍬', ar: 'مكعبات حلوى', fr: 'Blocs pastel', en: 'Candy Blocks', zh: '糖果方块', ja: 'キャンディ', tr: 'Şeker Blok' },
    { id: 'cyber', cost: 90, swatch: 'linear-gradient(135deg,#0f172a,#22d3ee)', icon: '💠', ar: 'شبكة نيون', fr: 'Grille néon', en: 'Cyber Neon', zh: '赛博霓虹', ja: 'サイバーネオン', tr: 'Siber Neon' },
    { id: 'lava', cost: 110, swatch: 'linear-gradient(135deg,#450a0a,#f97316)', icon: '🌋', ar: 'بركان وحمم', fr: 'Lave volcanique', en: 'Volcanic Lava', zh: '熔岩火山', ja: '溶岩', tr: 'Lav Dünyası' },
    { id: 'space', cost: 130, swatch: 'linear-gradient(135deg,#1e1b4b,#a855f7)', icon: '🌌', ar: 'مجرة زجاجية', fr: 'Galaxie verre', en: 'Galaxy Glass', zh: '星河琉璃', ja: 'ギャラクシー', tr: 'Galaksi Cam' },
    { id: 'gold', cost: 180, swatch: 'linear-gradient(135deg,#78350f,#facc15)', icon: '👑', ar: 'رخام وذهب', fr: 'Marbre & Or', en: 'Royal Gold', zh: '皇家金砖', ja: 'ロイヤルゴールド', tr: 'Altın Mermer' },
  ],
};

let currentShopTab = 'models';

function getDefaultOwnedItems() {
  return ['model:classic', 'model:cube', 'model:round', 'model:rover', 'color:indigo', 'acc:none', 'acc:antenna', 'style:auto'];
}

function getDefaultEquippedCosmetics() {
  return { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' };
}

function ensureCosmeticsInitialized() {
  if (!Array.isArray(ownedItems)) ownedItems = getDefaultOwnedItems();
  getDefaultOwnedItems().forEach((k) => {
    if (!ownedItems.includes(k)) ownedItems.push(k);
  });
  if (!equippedCosmetics || typeof equippedCosmetics !== 'object') {
    equippedCosmetics = getDefaultEquippedCosmetics();
  }
  if (!equippedCosmetics.model) equippedCosmetics.model = 'classic';
  if (!equippedCosmetics.color) equippedCosmetics.color = 'indigo';
  if (!equippedCosmetics.accessory) equippedCosmetics.accessory = 'none';
  if (!equippedCosmetics.style) equippedCosmetics.style = 'auto';
  if (!Number.isFinite(Number(coins))) coins = 0;
  if (!levelCoinRewards || typeof levelCoinRewards !== 'object') levelCoinRewards = {};
  if (!collectedBoardCoinsMap || typeof collectedBoardCoinsMap !== 'object') collectedBoardCoinsMap = {};
  if (!blockRecords || typeof blockRecords !== 'object') blockRecords = {};
  if (!completedTracks || typeof completedTracks !== 'object') completedTracks = {};
  if (!Array.isArray(usedBlockTypes)) usedBlockTypes = [];
}

function getShopItemName(item) {
  return item[currentLang] || item.en || item.ar;
}

function getShopKeyPrefix(tab) {
  if (tab === 'models') return 'model';
  if (tab === 'colors') return 'color';
  if (tab === 'accessories') return 'acc';
  return 'style';
}

function getEquippedKeyForTab(tab) {
  if (tab === 'models') return 'model';
  if (tab === 'colors') return 'color';
  if (tab === 'accessories') return 'accessory';
  return 'style';
}

function updateCoinsHeaderUI() {
  ensureCosmeticsInitialized();
  const el = document.getElementById('header-coins-badge');
  if (el) el.textContent = String(coins);
  const modalBal = document.getElementById('shop-coins-balance');
  if (modalBal) modalBal.textContent = String(coins);
}

function addCoins(amount, reason = '') {
  ensureCosmeticsInitialized();
  const delta = Math.max(0, Math.round(Number(amount) || 0));
  if (delta <= 0) return 0;
  coins += delta;
  updateCoinsHeaderUI();
  scheduleAutoSave({ includeDraft: false });
  if (reason) showToast(`+${delta} 🪙 ${reason}`, 2100);
  return delta;
}

function openShopModal(tab = null) {
  ensureCosmeticsInitialized();
  if (tab) currentShopTab = tab;
  renderShopModal();
  const modal = document.getElementById('shop-modal');
  if (modal) modal.classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  playSound('click');
}

function closeShopModal() {
  const modal = document.getElementById('shop-modal');
  if (modal) modal.classList.add('hidden');
}

function switchShopTab(tab) {
  currentShopTab = tab;
  renderShopModal();
  playSound('click');
}

function renderShopModal() {
  ensureCosmeticsInitialized();
  updateCoinsHeaderUI();
  ['models', 'colors', 'accessories', 'styles'].forEach((tb) => {
    const btn = document.getElementById(`shop-tab-${tb}`);
    if (!btn) return;
    btn.className = tb === currentShopTab
      ? 'flex-1 py-2 px-2 rounded-xl text-xs font-black bg-white text-indigo-700 shadow-sm transition whitespace-nowrap'
      : 'flex-1 py-2 px-2 rounded-xl text-xs font-black text-slate-600 hover:text-slate-900 transition whitespace-nowrap';
  });

  const grid = document.getElementById('shop-items-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const list = SHOP_CATALOG[currentShopTab] || [];
  const prefix = getShopKeyPrefix(currentShopTab);
  const eqKey = getEquippedKeyForTab(currentShopTab);

  list.forEach((item) => {
    const fullId = `${prefix}:${item.id}`;
    const owned = ownedItems.includes(fullId) || item.cost === 0;
    const equipped = equippedCosmetics[eqKey] === item.id;
    const canAfford = coins >= item.cost;

    const card = document.createElement('div');
    card.className = `p-3 rounded-2xl border-2 transition flex flex-col items-center text-center gap-2 ${
      equipped
        ? 'bg-indigo-50/80 border-indigo-500 shadow-md'
        : owned
          ? 'bg-white border-emerald-200 hover:border-emerald-400'
          : 'bg-slate-50 border-slate-200'
    }`;

    let visual = '';
    if (currentShopTab === 'colors') {
      visual = `<div class="w-12 h-12 rounded-full border-4 border-white shadow-md" style="background:${item.hex}"></div>`;
    } else if (currentShopTab === 'styles') {
      visual = `<div class="w-14 h-12 rounded-xl border-2 border-white shadow-md flex items-center justify-center text-2xl" style="background:${item.swatch}">${item.icon || '🧱'}</div>`;
    } else {
      visual = `<div class="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl shadow-sm">${item.icon}</div>`;
    }

    let actionBtn = '';
    if (equipped) {
      actionBtn = `<span class="w-full py-1.5 px-2 rounded-xl bg-indigo-600 text-white text-[11px] font-black">${t('shop_equipped')}</span>`;
    } else if (owned) {
      actionBtn = `<button type="button" onclick="buyOrEquipShopItem('${currentShopTab}','${item.id}')" class="w-full py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black transition">${t('shop_equip')}</button>`;
    } else {
      actionBtn = `<button type="button" onclick="buyOrEquipShopItem('${currentShopTab}','${item.id}')" ${canAfford ? '' : 'disabled'} class="w-full py-1.5 px-2 rounded-xl ${canAfford ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-slate-200 text-slate-500'} text-[11px] font-black transition">${item.cost} 🪙</button>`;
    }

    const freeBadge = item.cost === 0 && !equipped ? `<span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-black">${t('shop_free')}</span>` : '';
    card.innerHTML = `${visual}<div class="text-xs font-black text-slate-800 leading-tight">${escapeHtml(getShopItemName(item))}</div>${freeBadge}${actionBtn}`;
    grid.appendChild(card);
  });
}

function buyOrEquipShopItem(tab, itemId) {
  ensureCosmeticsInitialized();
  const list = SHOP_CATALOG[tab] || [];
  const item = list.find((i) => i.id === itemId);
  if (!item) return;

  const prefix = getShopKeyPrefix(tab);
  const eqKey = getEquippedKeyForTab(tab);
  const fullId = `${prefix}:${itemId}`;

  if (!ownedItems.includes(fullId) && item.cost > 0) {
    if (coins < item.cost) {
      showToast(t('shop_not_enough'), 1800);
      playSound('error');
      return;
    }
    coins -= item.cost;
    ownedItems.push(fullId);
    playSound('win');
    showToast(`${t('shop_bought')}: ${getShopItemName(item)}`, 2000);
  } else {
    playSound('click');
  }

  equippedCosmetics[eqKey] = itemId;
  flushAutoSave({ includeDraft: false });
  updateCoinsHeaderUI();
  renderShopModal();

  if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
  if (typeof sync3DBoard === 'function') sync3DBoard();
}

// --- وضع التعليم متعدد الحلول (Learning Mode) ---
const LEARNING_TRACKS_DEF = [
  { id: 'seq', icon: '➡️', blocks: ['move_forward', 'turn_left', 'turn_right'] },
  { id: 'loops', icon: '🔁', blocks: ['move_forward', 'turn_left', 'turn_right', 'repeat'] },
  { id: 'ai', icon: '🧠', blocks: ['repeat_until_goal', 'move_if_possible', 'if_blocked_right', 'if_blocked_left', 'if_pit_jump', 'if_cond', 'if_else', 'turn_left', 'turn_right'] },
  { id: 'func', icon: '🧩', blocks: ['move_forward', 'turn_left', 'turn_right', 'call_f1', 'call_f2', 'repeat'] },
  { id: 'time', icon: '⏳', blocks: ['move_forward', 'turn_left', 'turn_right', 'wait', 'wait_until_open', 'repeat', 'repeat_until_goal', 'if_cond'] },
];

function getRequiredLevelActionBlocks(level) {
  if (!level || !level.grid) return [];
  const flat = level.grid.flat();
  const req = [];
  if (flat.includes(2)) { req.push('jump_forward', 'if_pit_jump'); }
  if (flat.includes(5)) { req.push('toggle_switch'); }
  if (flat.includes(12) || flat.includes(13) || flat.includes(15) || flat.includes(16) || flat.includes(18) || flat.includes(19) || flat.includes(20)) {
    req.push('wait', 'wait_until_open');
  }
  if (flat.includes(14)) { req.push('wait'); }
  if (flat.includes(21) || flat.includes(22)) { req.push('fly_toggle'); }
  if (flat.includes(25) || flat.includes(26)) { req.push('fire_weapon'); }
  return req;
}

function getAvailableLearningTracks(level) {
  if (!level || !level.grid) return LEARNING_TRACKS_DEF.slice(0, 4);
  const flat = level.grid.flat();
  const hasTimed = flat.some((t) => [12, 13, 14, 15, 16, 18, 19, 20].includes(t));
  const out = LEARNING_TRACKS_DEF.filter((tr) => tr.id !== 'time' || hasTimed);
  return out;
}

function getAllowedBlocksForCurrentTrack() {
  if (!learningModeActive || !activeLevelData) return null;
  const tr = LEARNING_TRACKS_DEF.find((x) => x.id === activeLearningTrack);
  if (!tr) return null;
  const allowed = new Set([...tr.blocks, ...getRequiredLevelActionBlocks(activeLevelData)]);
  return allowed;
}

function isBlockAllowedInLearningMode(blockType) {
  const allowed = getAllowedBlocksForCurrentTrack();
  if (!allowed) return true;
  return allowed.has(blockType);
}

function toggleLearningMode() {
  learningModeActive = !learningModeActive;
  if (learningModeActive && activeLevelData) {
    const avail = getAvailableLearningTracks(activeLevelData);
    if (!avail.some((a) => a.id === activeLearningTrack)) {
      activeLearningTrack = avail[0].id;
    }
  }
  renderLearningModeBar();
  renderPalette();
  playSound('click');
}

function selectLearningTrack(trackId) {
  activeLearningTrack = trackId;
  learningModeActive = true;
  renderLearningModeBar();
  renderPalette();
  playSound('click');
}

function renderLearningModeBar() {
  const btn = document.getElementById('btn-learning-mode');
  const bar = document.getElementById('learning-mode-bar');
  if (btn) {
    btn.className = learningModeActive
      ? 'px-2.5 sm:px-3 py-1.5 rounded-xl bg-teal-600 text-white border border-teal-700 text-[11px] sm:text-xs font-black shadow-sm transition inline-flex items-center gap-1'
      : 'px-2.5 sm:px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] sm:text-xs font-extrabold transition inline-flex items-center gap-1';
  }
  if (!bar) return;
  if (!learningModeActive || isCustomLevelActive || !activeLevelData) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  const tracks = getAvailableLearningTracks(activeLevelData);
  const doneList = (completedTracks && completedTracks[activeLevelData.id]) || [];

  const trackBtns = tracks.map((tr) => {
    const active = tr.id === activeLearningTrack;
    const isDone = doneList.includes(tr.id);
    return `<button type="button" onclick="selectLearningTrack('${tr.id}')" class="px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition inline-flex items-center gap-1 ${
      active
        ? 'bg-teal-600 text-white border-teal-700 shadow-sm'
        : isDone
          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'
    }"><span>${tr.icon}</span><span>${t('learn_tr_' + tr.id)}</span>${isDone ? '<span class="text-[10px]">✓</span>' : ''}</button>`;
  }).join('');

  bar.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="text-[11px] font-black text-teal-900">${t('learn_bar_title')}</div>
      <div class="text-[10px] font-bold text-teal-700">${t('learn_bar_bonus', { n: doneList.length, total: tracks.length })}</div>
    </div>
    <div class="flex flex-wrap gap-1.5 pt-1">${trackBtns}</div>
    <div class="text-[10px] font-semibold text-teal-800 pt-0.5">${t('learn_desc_' + activeLearningTrack)}</div>
  `;
}

// --- تحليل تنوع اللبنات ومهارات اللاعب البرمجية ---
function collectUsedBlockTypes(list, set = new Set()) {
  if (!Array.isArray(list)) return set;
  list.forEach((b) => {
    if (!b) return;
    if (b.type) set.add(b.type);
    if (Array.isArray(b.children)) collectUsedBlockTypes(b.children, set);
    if (Array.isArray(b.elseChildren)) collectUsedBlockTypes(b.elseChildren, set);
  });
  return set;
}

function buildPlayerSkillReport() {
  ensureCosmeticsInitialized();
  const typeSet = new Set(usedBlockTypes || []);
  Object.values(savedSolutions || {}).forEach((sol) => {
    collectUsedBlockTypes(sol.mainBlocks, typeSet);
    collectUsedBlockTypes(sol.f1Blocks, typeSet);
    collectUsedBlockTypes(sol.f2Blocks, typeSet);
  });

  const skills = [
    { id: 'seq', label: t('sk_seq'), mastered: typeSet.has('move_forward') || typeSet.has('turn_left') || typeSet.has('turn_right') },
    { id: 'loops', label: t('sk_loops'), mastered: typeSet.has('repeat') },
    { id: 'ai', label: t('sk_ai'), mastered: typeSet.has('repeat_until_goal') || typeSet.has('if_cond') || typeSet.has('if_else') || typeSet.has('move_if_possible') || typeSet.has('if_blocked_right') || typeSet.has('if_blocked_left') || typeSet.has('if_pit_jump') },
    { id: 'func', label: t('sk_func'), mastered: typeSet.has('call_f1') || typeSet.has('call_f2') },
    { id: 'time', label: t('sk_time'), mastered: typeSet.has('wait') || typeSet.has('wait_until_open') },
    { id: 'fly', label: t('sk_fly'), mastered: typeSet.has('fly_toggle') },
    { id: 'weapon', label: t('sk_weapon'), mastered: typeSet.has('fire_weapon') },
  ];

  const masteredCount = skills.filter((s) => s.mastered).length;
  const missing = skills.filter((s) => !s.mastered);
  const multiSolvedLevels = Object.values(completedTracks || {}).filter((arr) => Array.isArray(arr) && arr.length >= 2).length;

  let advice = t('sk_advice_all');
  if (missing.length > 0) {
    advice = t('sk_advice_next', { skill: missing[0].label });
  }
  return { skills, masteredCount, totalSkills: skills.length, diversityPct: Math.round((masteredCount / skills.length) * 100), multiSolvedLevels, advice };
}
