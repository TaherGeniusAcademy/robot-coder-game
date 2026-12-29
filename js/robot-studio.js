/*****************************************************************
 * MODULE 1: استوديو الروبوت والأفاتار المخصّص (Custom Robot & Avatar Studio)
 * يبني روبوتاً معيارياً متجهياً (SVG) قابل للتخصيص الكامل ويصدّره كصورة حساب
 * عالية الدقة (128×128 Data URL تعمل بلا إنترنت وداخل بطاقة المشاركة)
 * مع مزامنة الألوان والتفاصيل داخل العرض ثلاثي وثنائي الأبعاد.
 *****************************************************************/
const CUSTOM_ROBOT_DEFAULT = {
  enabledInGame: true,
  head: 'round',
  eyes: 'dots',
  body: 'armor',
  antenna: 'bulb',
  arms: 'classic',
  legs: 'feet',
  primary: '#4f46e5',
  secondary: '#38bdf8',
  accent: '#facc15',
  bgAura: '#0f172a',
};

const DEFAULT_ROBOT_2D_SVG = `<svg viewBox="0 0 64 64" class="w-full h-full"><rect x="10" y="12" width="40" height="40" rx="12" fill="#4f46e5" stroke="#ffffff" stroke-width="3" /><rect x="18" y="20" width="24" height="24" rx="7" fill="#0f172a" /><circle cx="33" cy="27" r="3.5" fill="#38bdf8" /><circle cx="33" cy="37" r="3.5" fill="#38bdf8" /><polygon points="52,24 62,32 52,40" fill="#facc15" stroke="#ffffff" stroke-width="2" stroke-linejoin="round" /><rect x="4" y="27" width="6" height="10" rx="3" fill="#818cf8" /></svg>`;

const STUDIO_PARTS = {
  head: [
    { id: 'cube',  label: 'Cube' },
    { id: 'round', label: 'Cute' },
    { id: 'visor', label: 'Cyber' },
    { id: 'ninja', label: 'Ninja' },
    { id: 'mecha', label: 'Mecha' },
    { id: 'dome',  label: 'Astro' },
  ],
  eyes: [
    { id: 'dots',   label: 'Dots' },
    { id: 'happy',  label: 'Happy' },
    { id: 'shades', label: 'Shades' },
    { id: 'laser',  label: 'Laser' },
    { id: 'big',    label: 'Big' },
    { id: 'stars',  label: 'Stars' },
  ],
  body: [
    { id: 'armor',   label: 'Armor' },
    { id: 'jetcore', label: 'JetCore' },
    { id: 'heart',   label: 'Energy' },
    { id: 'tank',    label: 'Tank' },
    { id: 'slim',    label: 'Slim' },
  ],
  antenna: [
    { id: 'bulb',  label: 'Bulb' },
    { id: 'twin',  label: 'Twin' },
    { id: 'crown', label: 'Crown' },
    { id: 'cat',   label: 'Cat' },
    { id: 'bolt',  label: 'Bolt' },
    { id: 'none',  label: 'None' },
  ],
  arms: [
    { id: 'classic', label: 'Classic' },
    { id: 'claws',   label: 'Claws' },
    { id: 'blaster', label: 'Blaster' },
    { id: 'wings',   label: 'Wings' },
    { id: 'shields', label: 'Shields' },
  ],
  legs: [
    { id: 'feet',      label: 'Feet' },
    { id: 'thrusters', label: 'Hover' },
    { id: 'treads',    label: 'Treads' },
    { id: 'wheels',    label: 'Wheels' },
  ],
};

const STUDIO_SWATCHES = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#a855f7', '#0f172a', '#e2e8f0'];

let customRobotConfig = { ...CUSTOM_ROBOT_DEFAULT };
let studioDraftConfig = { ...CUSTOM_ROBOT_DEFAULT };
let editingCustomRobotId = null;
let studioDraftName = '';

function normalizeCustomRobot(cfg) {
  const merged = { ...CUSTOM_ROBOT_DEFAULT, ...(cfg && typeof cfg === 'object' ? cfg : {}) };
  if (cfg && typeof cfg === 'object' && cfg.useInGame !== undefined && cfg.enabledInGame === undefined) {
    merged.enabledInGame = !!cfg.useInGame;
  }
  merged.useInGame = !!merged.enabledInGame;
  return merged;
}

function getSavedCustomRobotsArray() {
  if (typeof myCustomRobots === 'undefined' || !Array.isArray(myCustomRobots)) {
    if (typeof window !== 'undefined') window.myCustomRobots = [];
    return [];
  }
  return myCustomRobots;
}

function ensureCustomRobotsInitialized() {
  if (typeof myCustomRobots !== 'undefined' && !Array.isArray(myCustomRobots)) myCustomRobots = [];
  if (typeof equippedCustomRobotId === 'undefined') return;
  const list = getSavedCustomRobotsArray();
  // ترحيل لمرة واحدة فقط للحسابات القديمة التي عدّلت الروبوت قبل v61 بدون إدخاله في myCustomRobots
  if (list.length === 0 && customRobotConfig && typeof customRobotConfig === 'object') {
    const keys = ['head', 'eyes', 'body', 'antenna', 'arms', 'legs', 'primary', 'secondary', 'accent', 'bgAura'];
    const isCustomized = keys.some((k) => customRobotConfig[k] && customRobotConfig[k] !== CUSTOM_ROBOT_DEFAULT[k]);
    if (isCustomized) {
      const migratedId = 'cr_legacy_1';
      const cleanCfg = normalizeCustomRobot({ ...customRobotConfig, enabledInGame: true, useInGame: true });
      list.push({
        id: migratedId,
        name: (typeof t === 'function' ? t('studio_default_name') : 'My Robot') + ' #1',
        config: cleanCfg,
        avatarDataUrl: getCustomRobotDataUrl(cleanCfg),
        createdAt: new Date().toISOString(),
        authorUid: (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '',
        authorName: (typeof studentName !== 'undefined' && studentName) || (typeof activeUsername !== 'undefined' && activeUsername) || 'Coder',
      });
      if (customRobotConfig.enabledInGame || customRobotConfig.useInGame) {
        equippedCustomRobotId = migratedId;
      }
    }
  }
  if (equippedCustomRobotId && !list.some((r) => r && r.id === equippedCustomRobotId)) {
    equippedCustomRobotId = null;
  }
}

function getActiveCustomRobotConfig() {
  ensureCustomRobotsInitialized();
  if (typeof equippedCustomRobotId !== 'undefined' && equippedCustomRobotId) {
    const found = getSavedCustomRobotsArray().find((r) => r && r.id === equippedCustomRobotId);
    if (found && found.config) {
      return normalizeCustomRobot({ ...found.config, enabledInGame: true, useInGame: true });
    }
  }
  return null;
}

function equipCustomRobotById(robotId, opts = {}) {
  ensureCustomRobotsInitialized();
  const found = getSavedCustomRobotsArray().find((r) => r && r.id === robotId);
  if (!found) return false;
  if (typeof equippedCustomRobotId !== 'undefined') equippedCustomRobotId = found.id;
  customRobotConfig = normalizeCustomRobot({ ...found.config, enabledInGame: true, useInGame: true });
  if (opts.updateAvatar !== false) {
    playerAvatar = found.avatarDataUrl || getCustomRobotDataUrl(customRobotConfig);
    if (typeof persistAvatarChange === 'function') persistAvatarChange();
  }
  if (typeof flushAutoSave === 'function') flushAutoSave({ includeDraft: false });
  if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();
  if (typeof sync3DBoard === 'function') sync3DBoard(true);
  if (typeof renderGrid === 'function') renderGrid();
  const sm = document.getElementById('shop-modal');
  if (sm && !sm.classList.contains('hidden') && typeof renderShopModal === 'function') renderShopModal();
  if (!opts.silent) {
    showToast(`${t('studio_equipped_toast') || '✅ Equipped:'} ${found.name}`, 2000);
    if (typeof playSound === 'function') playSound('click');
  }
  return true;
}

function clearCustomRobotOverride(opts = {}) {
  if (typeof equippedCustomRobotId !== 'undefined') equippedCustomRobotId = null;
  if (customRobotConfig && typeof customRobotConfig === 'object') {
    customRobotConfig.enabledInGame = false;
    customRobotConfig.useInGame = false;
  }
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();
  if (!opts.skip3D && typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
}

function deleteCustomRobot(robotId) {
  ensureCustomRobotsInitialized();
  const list = getSavedCustomRobotsArray();
  const idx = list.findIndex((r) => r && r.id === robotId);
  if (idx === -1) return;
  const okConfirm = typeof window !== 'undefined' && typeof window.confirm === 'function'
    ? window.confirm(t('studio_del_confirm'))
    : true;
  if (!okConfirm) return;
  const wasEquipped = typeof equippedCustomRobotId !== 'undefined' && equippedCustomRobotId === robotId;
  list.splice(idx, 1);
  if (wasEquipped) {
    clearCustomRobotOverride({ skip3D: true });
    if (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && !equippedCosmetics.model) {
      equippedCosmetics.model = 'classic';
    }
    if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
    if (typeof sync3DBoard === 'function') sync3DBoard(true);
    if (typeof renderGrid === 'function') renderGrid();
  }
  if (typeof flushAutoSave === 'function') flushAutoSave({ includeDraft: false });
  if (typeof renderShopModal === 'function') {
    const sm = document.getElementById('shop-modal');
    if (sm && !sm.classList.contains('hidden')) renderShopModal();
  }
  showToast(t('studio_del_ok'), 2000);
  if (typeof playSound === 'function') playSound('click');
}

function importCustomRobotFromCommunity(entry) {
  ensureCustomRobotsInitialized();
  if (!entry || !entry.config) return null;
  const list = getSavedCustomRobotsArray();
  const cleanCfg = normalizeCustomRobot({ ...entry.config, enabledInGame: true, useInGame: true });
  const newId = 'cr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const item = {
    id: newId,
    name: String(entry.name || (t('studio_default_name') + ' #' + (list.length + 1))).slice(0, 40),
    config: cleanCfg,
    avatarDataUrl: entry.avatarDataUrl || getCustomRobotDataUrl(cleanCfg),
    createdAt: new Date().toISOString(),
    authorUid: entry.authorUid || '',
    authorName: entry.authorName || 'Coder',
  };
  list.unshift(item);
  equipCustomRobotById(newId, { silent: true });
  showToast(t('comm_robot_imported'), 2400);
  if (typeof playSound === 'function') playSound('win');
  return item;
}

window.ensureCustomRobotsInitialized = ensureCustomRobotsInitialized;
window.getActiveCustomRobotConfig = getActiveCustomRobotConfig;
window.equipCustomRobotById = equipCustomRobotById;
window.clearCustomRobotOverride = clearCustomRobotOverride;
window.deleteCustomRobot = deleteCustomRobot;
window.importCustomRobotFromCommunity = importCustomRobotFromCommunity;

function buildCustomRobotSVG(cfg, size = 160, includeBg = true) {
  const c = normalizeCustomRobot(cfg);
  const p = c.primary, s = c.secondary, a = c.accent, bg = c.bgAura;

  // Background aura
  const bgSvg = includeBg
    ? `<defs><radialGradient id="rg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="${s}" stop-opacity="0.45"/><stop offset="100%" stop-color="${bg}"/></radialGradient></defs><rect width="128" height="128" rx="64" fill="url(#rg)"/><circle cx="64" cy="64" r="59" fill="none" stroke="${s}" stroke-opacity="0.45" stroke-width="2.5"/>`
    : '';

  // Legs / Base
  let legsSvg = '';
  if (c.legs === 'thrusters') {
    legsSvg = `<polygon points="46,104 54,104 50,119" fill="${a}"/><polygon points="74,104 82,104 78,119" fill="${a}"/><rect x="44" y="98" width="12" height="7" rx="3" fill="${s}"/><rect x="72" y="98" width="12" height="7" rx="3" fill="${s}"/>`;
  } else if (c.legs === 'treads') {
    legsSvg = `<rect x="34" y="96" width="60" height="16" rx="8" fill="#1e293b" stroke="${s}" stroke-width="2"/><circle cx="44" cy="104" r="4" fill="${a}"/><circle cx="64" cy="104" r="4" fill="${a}"/><circle cx="84" cy="104" r="4" fill="${a}"/>`;
  } else if (c.legs === 'wheels') {
    legsSvg = `<circle cx="44" cy="106" r="10" fill="#0f172a" stroke="${s}" stroke-width="3"/><circle cx="84" cy="106" r="10" fill="#0f172a" stroke="${s}" stroke-width="3"/><circle cx="44" cy="106" r="3" fill="${a}"/><circle cx="84" cy="106" r="3" fill="${a}"/>`;
  } else {
    legsSvg = `<rect x="42" y="98" width="16" height="13" rx="5" fill="#1e293b" stroke="${s}" stroke-width="1.5"/><rect x="70" y="98" width="16" height="13" rx="5" fill="#1e293b" stroke="${s}" stroke-width="1.5"/>`;
  }

  // Arms / Side Add-ons
  let armsSvg = '';
  if (c.arms === 'wings') {
    armsSvg = `<path d="M36 74 L12 60 L20 84 Z" fill="${s}" opacity="0.92"/><path d="M92 74 L116 60 L108 84 Z" fill="${s}" opacity="0.92"/>`;
  } else if (c.arms === 'claws') {
    armsSvg = `<path d="M34 74 L18 74 L14 66 M18 74 L14 82" stroke="${s}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M94 74 L110 74 L114 66 M110 74 L114 82" stroke="${s}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  } else if (c.arms === 'blaster') {
    armsSvg = `<rect x="18" y="68" width="18" height="12" rx="4" fill="#334155"/><rect x="92" y="66" width="22" height="14" rx="4" fill="#334155"/><circle cx="114" cy="73" r="4.5" fill="${a}"/>`;
  } else if (c.arms === 'shields') {
    armsSvg = `<path d="M22 60 L34 64 L32 84 L22 89 L14 84 L12 64 Z" fill="${s}" stroke="${a}" stroke-width="2"/><path d="M106 60 L94 64 L96 84 L106 89 L114 84 L116 64 Z" fill="${s}" stroke="${a}" stroke-width="2"/>`;
  } else {
    armsSvg = `<rect x="20" y="69" width="16" height="10" rx="5" fill="${s}"/><rect x="92" y="69" width="16" height="10" rx="5" fill="${s}"/>`;
  }

  // Body / Torso
  let bodySvg = '';
  if (c.body === 'tank') {
    bodySvg = `<rect x="34" y="64" width="60" height="36" rx="10" fill="${p}" stroke="${s}" stroke-width="2.5"/><rect x="46" y="72" width="36" height="18" rx="5" fill="#0f172a"/><rect x="52" y="77" width="24" height="8" rx="3" fill="${a}"/>`;
  } else if (c.body === 'slim') {
    bodySvg = `<path d="M44 65 L84 65 L78 99 L50 99 Z" fill="${p}" stroke="${s}" stroke-width="2"/><circle cx="64" cy="80" r="7" fill="${a}"/>`;
  } else if (c.body === 'jetcore') {
    bodySvg = `<rect x="38" y="65" width="52" height="34" rx="12" fill="${p}" stroke="${s}" stroke-width="2"/><circle cx="64" cy="82" r="9" fill="#0f172a" stroke="${s}" stroke-width="2.5"/><circle cx="64" cy="82" r="4.5" fill="${a}"/>`;
  } else if (c.body === 'heart') {
    bodySvg = `<rect x="38" y="65" width="52" height="34" rx="12" fill="${p}"/><path d="M64 90 C50 82 50 71 58 71 C61 71 64 74 64 76 C64 74 67 71 70 71 C78 71 78 82 64 90 Z" fill="${a}"/>`;
  } else {
    bodySvg = `<rect x="36" y="65" width="56" height="34" rx="11" fill="${p}" stroke="${s}" stroke-width="2"/><rect x="48" y="74" width="32" height="14" rx="5" fill="#0f172a"/><circle cx="57" cy="81" r="3" fill="${s}"/><circle cx="64" cy="81" r="3" fill="${a}"/><circle cx="71" cy="81" r="3" fill="#10b981"/>`;
  }

  // Head
  let headSvg = '';
  if (c.head === 'cube') {
    headSvg = `<rect x="32" y="28" width="64" height="40" rx="8" fill="${p}" stroke="${s}" stroke-width="2.5"/>`;
  } else if (c.head === 'visor') {
    headSvg = `<path d="M30 34 Q64 18 98 34 L94 64 Q64 72 34 64 Z" fill="${p}" stroke="${s}" stroke-width="2.5"/>`;
  } else if (c.head === 'ninja') {
    headSvg = `<rect x="32" y="26" width="64" height="42" rx="16" fill="#0f172a" stroke="${p}" stroke-width="3"/><rect x="32" y="34" width="64" height="7" fill="${a}"/>`;
  } else if (c.head === 'mecha') {
    headSvg = `<polygon points="64,22 96,34 92,66 36,66 32,34" fill="${p}" stroke="${s}" stroke-width="2.5"/>`;
  } else if (c.head === 'dome') {
    headSvg = `<path d="M32 62 C32 22 96 22 96 62 Z" fill="${p}" stroke="${s}" stroke-width="2.5"/><rect x="32" y="54" width="64" height="12" rx="6" fill="${s}"/>`;
  } else {
    headSvg = `<rect x="31" y="27" width="66" height="42" rx="20" fill="${p}" stroke="${s}" stroke-width="2.5"/>`;
  }

  // Face visor plate
  const facePlate = `<rect x="40" y="38" width="48" height="22" rx="9" fill="#0f172a"/>`;

  // Eyes / Expressions
  let eyesSvg = '';
  if (c.eyes === 'happy') {
    eyesSvg = `<path d="M48 51 Q54 43 60 51" stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 51 Q74 43 80 51" stroke="${a}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else if (c.eyes === 'shades') {
    eyesSvg = `<rect x="42" y="42" width="20" height="13" rx="4" fill="#020617" stroke="${s}" stroke-width="2"/><rect x="66" y="42" width="20" height="13" rx="4" fill="#020617" stroke="${s}" stroke-width="2"/><line x1="62" y1="47" x2="66" y2="47" stroke="${s}" stroke-width="2.5"/>`;
  } else if (c.eyes === 'laser') {
    eyesSvg = `<rect x="44" y="46" width="40" height="7" rx="3.5" fill="#ef4444"/><rect x="48" y="48" width="32" height="3" rx="1.5" fill="#fef08a"/>`;
  } else if (c.eyes === 'big') {
    eyesSvg = `<circle cx="53" cy="49" r="7.5" fill="${s}"/><circle cx="75" cy="49" r="7.5" fill="${s}"/><circle cx="55" cy="47" r="2.5" fill="#fff"/><circle cx="77" cy="47" r="2.5" fill="#fff"/>`;
  } else if (c.eyes === 'stars') {
    eyesSvg = `<text x="53" y="54" text-anchor="middle" font-size="16" fill="${a}">★</text><text x="75" y="54" text-anchor="middle" font-size="16" fill="${a}">★</text>`;
  } else {
    eyesSvg = `<circle cx="53" cy="49" r="5.5" fill="${a}"/><circle cx="75" cy="49" r="5.5" fill="${a}"/>`;
  }

  // Antenna / Top Gear
  let antSvg = '';
  if (c.antenna === 'twin') {
    antSvg = `<line x1="48" y1="28" x2="40" y2="12" stroke="${s}" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="11" r="4.5" fill="${a}"/><line x1="80" y1="28" x2="88" y2="12" stroke="${s}" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="11" r="4.5" fill="${a}"/>`;
  } else if (c.antenna === 'crown') {
    antSvg = `<polygon points="46,28 48,14 58,22 64,10 70,22 80,14 82,28" fill="${a}" stroke="#b45309" stroke-width="1.5" stroke-linejoin="round"/>`;
  } else if (c.antenna === 'cat') {
    antSvg = `<polygon points="38,30 44,12 56,26" fill="${p}" stroke="${s}" stroke-width="2"/><polygon points="90,30 84,12 72,26" fill="${p}" stroke="${s}" stroke-width="2"/>`;
  } else if (c.antenna === 'bolt') {
    antSvg = `<polygon points="68,6 56,21 65,21 59,32 74,17 65,17" fill="${a}"/>`;
  } else if (c.antenna === 'bulb') {
    antSvg = `<line x1="64" y1="28" x2="64" y2="14" stroke="${s}" stroke-width="4" stroke-linecap="round"/><circle cx="64" cy="12" r="6" fill="${a}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">${bgSvg}${legsSvg}${armsSvg}${bodySvg}${antSvg}${headSvg}${facePlate}${eyesSvg}</svg>`;
}

function getCustomRobotDataUrl(cfg = customRobotConfig) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildCustomRobotSVG(cfg, 128, true))}`;
}

function openRobotStudioModal(editRobotId = null) {
  ensureCustomRobotsInitialized();
  ensureRobotStudioModal();
  refreshRobotStudioTranslations();
  const list = getSavedCustomRobotsArray();
  const existing = editRobotId ? list.find((r) => r && r.id === editRobotId) : null;
  if (existing) {
    editingCustomRobotId = existing.id;
    studioDraftName = existing.name || '';
    studioDraftConfig = normalizeCustomRobot({ ...existing.config, enabledInGame: equippedCustomRobotId === existing.id });
  } else {
    editingCustomRobotId = null;
    studioDraftName = `${t('studio_default_name') || 'My Robot'} #${list.length + 1}`;
    studioDraftConfig = normalizeCustomRobot({ ...CUSTOM_ROBOT_DEFAULT, enabledInGame: true, useInGame: true });
  }
  const nameInp = document.getElementById('studio-robot-name');
  if (nameInp) nameInp.value = studioDraftName;
  renderRobotStudioUI();
  const modal = document.getElementById('robot-studio-modal');
  if (modal) modal.classList.remove('hidden');
  playSound('click');
}

function refreshRobotStudioTranslations() {
  const m = document.getElementById('robot-studio-modal');
  if (!m) return;
  [['studio-lbl-title','studio_title'],['studio-lbl-sub','studio_sub'],['studio-lbl-use','studio_use_ingame'],['studio-btn-rand','studio_random'],['studio-btn-reset','studio_reset'],['studio-btn-save','studio_save'],['studio-lbl-name','studio_name_label']].forEach(([id,k]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(k);
  });
  const nameInp = document.getElementById('studio-robot-name');
  if (nameInp) nameInp.placeholder = t('studio_name_ph');
  if (!m.classList.contains('hidden')) renderRobotStudioUI();
}

function closeRobotStudioModal() {
  const modal = document.getElementById('robot-studio-modal');
  if (modal) modal.classList.add('hidden');
}

function ensureRobotStudioModal() {
  if (document.getElementById('robot-studio-modal')) return;
  const div = document.createElement('div');
  div.id = 'robot-studio-modal';
  div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  div.innerHTML = `
    <div class="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-l from-indigo-50 to-purple-50 shrink-0">
        <div>
          <h3 id="studio-lbl-title" class="text-base sm:text-lg font-black text-slate-900" data-i18n="studio_title">${t('studio_title')}</h3>
          <p id="studio-lbl-sub" class="text-[11px] font-bold text-slate-500" data-i18n="studio_sub">${t('studio_sub')}</p>
        </div>
        <button type="button" onclick="closeRobotStudioModal()" class="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 font-black text-slate-700">✕</button>
      </div>
      <div class="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-12 gap-4 custom-scroll">
        <div class="md:col-span-5 flex flex-col items-center gap-3">
          <div id="studio-preview-stage" class="w-48 h-48 sm:w-56 sm:h-56 rounded-3xl bg-slate-900 border-4 border-indigo-200 shadow-xl flex items-center justify-center p-2"></div>
          <div class="w-full space-y-1">
            <label id="studio-lbl-name" for="studio-robot-name" class="text-[11px] font-black text-slate-600 block">${t('studio_name_label')}</label>
            <input id="studio-robot-name" type="text" maxlength="36" placeholder="${t('studio_name_ph')}" oninput="studioDraftName = this.value" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
          </div>
          <label class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-extrabold text-indigo-900 cursor-pointer">
            <span id="studio-lbl-use" data-i18n="studio_use_ingame">${t('studio_use_ingame')}</span>
            <input id="studio-use-ingame-chk" type="checkbox" class="w-4 h-4 accent-indigo-600" onchange="studioDraftConfig.enabledInGame = this.checked; studioDraftConfig.useInGame = this.checked;" />
          </label>
          <div class="grid grid-cols-2 gap-2 w-full">
            <button id="studio-btn-rand" type="button" onclick="randomizeRobotStudio()" class="py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-black transition" data-i18n="studio_random">${t('studio_random')}</button>
            <button id="studio-btn-reset" type="button" onclick="resetRobotStudio()" class="py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-black transition" data-i18n="studio_reset">${t('studio_reset')}</button>
          </div>
          <button id="studio-btn-save" type="button" onclick="saveRobotStudio()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow transition" data-i18n="studio_save">${t('studio_save')}</button>
        </div>
        <div id="studio-controls" class="md:col-span-7 space-y-3 text-xs"></div>
      </div>
    </div>
  `;
  document.body.appendChild(div);
}

function setStudioPart(cat, val) {
  studioDraftConfig[cat] = val;
  renderRobotStudioUI();
  playSound('click');
}

function setStudioColor(key, val) {
  studioDraftConfig[key] = val;
  renderRobotStudioUI();
}

function randomizeRobotStudio() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const colPick = () => STUDIO_SWATCHES[Math.floor(Math.random() * STUDIO_SWATCHES.length)];
  studioDraftConfig = {
    ...studioDraftConfig,
    head: pick(STUDIO_PARTS.head).id,
    eyes: pick(STUDIO_PARTS.eyes).id,
    body: pick(STUDIO_PARTS.body).id,
    antenna: pick(STUDIO_PARTS.antenna).id,
    arms: pick(STUDIO_PARTS.arms).id,
    legs: pick(STUDIO_PARTS.legs).id,
    primary: colPick(),
    secondary: colPick(),
    accent: colPick(),
    bgAura: pick(['#0f172a', '#1e1b4b', '#064e3b', '#4c0519', '#0c4a6e', '#2e1065']),
  };
  renderRobotStudioUI();
  playSound('gem');
}

function resetRobotStudio() {
  studioDraftConfig = { ...CUSTOM_ROBOT_DEFAULT, enabledInGame: studioDraftConfig.enabledInGame };
  renderRobotStudioUI();
  playSound('click');
}

function renderRobotStudioUI() {
  const stage = document.getElementById('studio-preview-stage');
  if (stage) stage.innerHTML = buildCustomRobotSVG(studioDraftConfig, 196, true);
  const chk = document.getElementById('studio-use-ingame-chk');
  if (chk) chk.checked = !!studioDraftConfig.enabledInGame;

  const ctrl = document.getElementById('studio-controls');
  if (!ctrl) return;
  const catTitles = {
    head: t('studio_cat_head'), eyes: t('studio_cat_eyes'), body: t('studio_cat_body'),
    antenna: t('studio_cat_antenna'), arms: t('studio_cat_arms'), legs: t('studio_cat_legs'),
  };
  const partsHtml = Object.entries(STUDIO_PARTS).map(([cat, list]) => {
    const btns = list.map((it) => {
      const act = studioDraftConfig[cat] === it.id;
      const pLbl = t(`studio_p_${it.id}`);
      return `<button type="button" onclick="setStudioPart('${cat}','${it.id}')" class="px-2 py-1.5 rounded-xl border text-[11px] font-extrabold transition ${act ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}">${pLbl !== `studio_p_${it.id}` ? pLbl : it.label}</button>`;
    }).join('');
    return `<div class="space-y-1"><div class="text-[11px] font-black text-slate-600">${catTitles[cat]}</div><div class="grid grid-cols-3 sm:grid-cols-6 gap-1">${btns}</div></div>`;
  }).join('');

  const colorRows = [
    ['primary', t('studio_col_primary')],
    ['secondary', t('studio_col_secondary')],
    ['accent', t('studio_col_accent')],
    ['bgAura', t('studio_col_bg')],
  ].map(([key, lbl]) => {
    const swatches = STUDIO_SWATCHES.map((hex) => `<button type="button" onclick="setStudioColor('${key}','${hex}')" class="w-6 h-6 rounded-full border-2 ${studioDraftConfig[key] === hex ? 'border-slate-900 scale-110' : 'border-white shadow-sm'}" style="background:${hex}" aria-label="${hex}"></button>`).join('');
    return `<div class="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
      <span class="font-extrabold text-[11px] text-slate-700">${lbl}</span>
      <div class="flex items-center gap-1">${swatches}<input type="color" value="${studioDraftConfig[key]}" onchange="setStudioColor('${key}',this.value)" class="w-7 h-6 rounded cursor-pointer border-0 bg-transparent" /></div>
    </div>`;
  }).join('');

  ctrl.innerHTML = partsHtml + `<div class="pt-2 border-t border-slate-200 space-y-1.5">${colorRows}</div>`;
}

function saveRobotStudio() {
  ensureCustomRobotsInitialized();
  const chk = document.getElementById('studio-use-ingame-chk');
  const shouldEquip = chk ? !!chk.checked : true;
  studioDraftConfig.enabledInGame = shouldEquip;
  studioDraftConfig.useInGame = shouldEquip;

  const list = getSavedCustomRobotsArray();
  const nameInp = document.getElementById('studio-robot-name');
  const rawName = (nameInp ? nameInp.value : studioDraftName || '').trim();
  const finalName = rawName.slice(0, 36) || `${t('studio_default_name') || 'My Robot'} #${list.length + 1}`;
  const savedCfg = normalizeCustomRobot(studioDraftConfig);
  const dataUrl = getCustomRobotDataUrl(savedCfg);
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  const curAuthor = (typeof studentName !== 'undefined' && studentName) || (typeof activeUsername !== 'undefined' && activeUsername) || 'Coder';

  let savedId = editingCustomRobotId;
  const existingIdx = savedId ? list.findIndex((r) => r && r.id === savedId) : -1;
  if (existingIdx !== -1) {
    list[existingIdx] = {
      ...list[existingIdx],
      name: finalName,
      config: savedCfg,
      avatarDataUrl: dataUrl,
    };
  } else {
    savedId = 'cr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    list.unshift({
      id: savedId,
      name: finalName,
      config: savedCfg,
      avatarDataUrl: dataUrl,
      createdAt: new Date().toISOString(),
      authorUid: curUid,
      authorName: curAuthor,
    });
  }

  customRobotConfig = savedCfg;
  playerAvatar = dataUrl;
  if (typeof persistAvatarChange === 'function') persistAvatarChange();

  if (shouldEquip) {
    equipCustomRobotById(savedId, { silent: true, updateAvatar: true });
  } else {
    if (typeof equippedCustomRobotId !== 'undefined' && equippedCustomRobotId === savedId) {
      clearCustomRobotOverride();
    }
    if (typeof flushAutoSave === 'function') flushAutoSave({ includeDraft: false });
  }

  editingCustomRobotId = null;
  const sm = document.getElementById('shop-modal');
  if (sm && !sm.classList.contains('hidden') && typeof renderShopModal === 'function') renderShopModal();
  closeRobotStudioModal();
  showToast(t('studio_saved_toast') || '✅ Robot saved!', 2400);
  playSound('win');
}

function applyCustomRobotTo2D() {
  const inner = document.getElementById('robot-inner');
  if (!inner) return;
  const active = getActiveCustomRobotConfig();
  if (active) {
    inner.innerHTML = buildCustomRobotSVG(active, 44, false);
  } else {
    inner.innerHTML = DEFAULT_ROBOT_2D_SVG;
  }
}

function getCustomRobotHexColor(fallbackHex) {
  const active = getActiveCustomRobotConfig();
  if (active && active.primary) {
    const n = parseInt(String(active.primary).replace('#', ''), 16);
    if (!Number.isNaN(n)) return n;
  }
  return fallbackHex;
}

function parseHexToInt(hexStr, fallbackHex) {
  if (!hexStr) return fallbackHex;
  const n = parseInt(String(hexStr).replace('#', ''), 16);
  return Number.isNaN(n) ? fallbackHex : n;
}
window.applyCustomRobotTo2D = applyCustomRobotTo2D;
window.parseHexToInt = parseHexToInt;
