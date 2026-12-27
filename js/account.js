/*****************************************************************
 * نظام حسابات اللاعبين (اسم المستخدم + كلمة السر) والحفظ الآلي
 *****************************************************************/
const ACCOUNTS_STORAGE_KEY = 'robot_coder_v5_accounts';
const ACTIVE_USER_STORAGE_KEY = 'robot_coder_v5_active_user';
const GUEST_DRAFTS_KEY = 'robot_coder_v5_guest_drafts';
const GUEST_LAST_LEVEL_KEY = 'robot_coder_v5_guest_last_level';
const GUEST_ACK_SESSION_KEY = 'robot_coder_v5_guest_ack';

let autoSaveTimer = null;
let isLoadingAccountOrLevel = false;
let currentAccountTab = 'login';
let pendingDeleteAccountConfirm = false;

// --- تجزئة SHA-256 آمنة تعمل على HTTP/HTTPS و file:// ---
function generateSaltHex(len = 16) {
  try {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint8Array(len);
      window.crypto.getRandomValues(arr);
      return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  let out = '';
  for (let i = 0; i < len * 2; i++) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

// تنفيذ SHA-256 مدمج لضمان التطابق في جميع البيئات بما فيها file://
function sha256FallbackHex(asciiInput) {
  const bytes = new TextEncoder().encode(String(asciiInput));
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const ror = (n, x) => (x >>> n) | (x << (32 - n));

  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) & ~63);
  const padded = new Uint8Array(padLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let i = 0; i < padLen; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = ror(7, w[t - 15]) ^ ror(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = ror(17, w[t - 2]) ^ ror(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let t = 0; t < 64; t++) {
      const S1 = ror(6, e) ^ ror(11, e) ^ ror(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = ror(2, a) ^ ror(13, a) ^ ror(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

async function hashPassword(password, salt) {
  const material = `${salt}:${password}`;
  try {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const data = new TextEncoder().encode(material);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  return sha256FallbackHex(material);
}

// --- إدارة تخزين الحسابات ---
function normalizeUsername(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function loadAccountsMap() {
  const map = safeGetStorage(ACCOUNTS_STORAGE_KEY, {});
  return (map && typeof map === 'object' && !Array.isArray(map)) ? map : {};
}

function saveAccountsMap(map) {
  safeSetStorage(ACCOUNTS_STORAGE_KEY, map);
}

function getActiveAccount() {
  if (!activeUsername) return null;
  const accounts = loadAccountsMap();
  return accounts[activeUsername] || null;
}

function createEmptyPlayerData() {
  return {
    progress: {},
    fastRecords: {},
    earnedBadges: [],
    savedSolutions: {},
    savedCustomLevels: [],
    savedDrafts: {},
    lastLevelIndex: 0,
    unlockAllBlocks: true,
    lastSavedAt: new Date().toISOString(),
  };
}

function snapshotCurrentPlayerData() {
  return {
    progress: { ...(progress || {}) },
    fastRecords: JSON.parse(JSON.stringify(fastRecords || {})),
    earnedBadges: Array.isArray(earnedBadges) ? [...earnedBadges] : [],
    savedSolutions: JSON.parse(JSON.stringify(savedSolutions || {})),
    savedCustomLevels: Array.isArray(savedCustomLevels) ? JSON.parse(JSON.stringify(savedCustomLevels)) : [],
    savedDrafts: JSON.parse(JSON.stringify(savedDrafts || {})),
    lastLevelIndex: isCustomLevelActive ? (Number(lastSavedLevelIndex) || 0) : Math.max(0, Math.min(LEVELS.length - 1, Number(currentLevelIndex) || 0)),
    unlockAllBlocks: !!unlockAllBlocks,
    lastSavedAt: new Date().toISOString(),
  };
}

function applyPlayerDataToGlobals(data) {
  const src = data || createEmptyPlayerData();
  progress = (src.progress && typeof src.progress === 'object') ? { ...src.progress } : {};
  fastRecords = (src.fastRecords && typeof src.fastRecords === 'object') ? JSON.parse(JSON.stringify(src.fastRecords)) : {};
  earnedBadges = Array.isArray(src.earnedBadges) ? [...src.earnedBadges] : [];
  savedSolutions = (src.savedSolutions && typeof src.savedSolutions === 'object') ? JSON.parse(JSON.stringify(src.savedSolutions)) : {};
  savedCustomLevels = Array.isArray(src.savedCustomLevels) ? JSON.parse(JSON.stringify(src.savedCustomLevels)) : [];
  savedDrafts = (src.savedDrafts && typeof src.savedDrafts === 'object') ? JSON.parse(JSON.stringify(src.savedDrafts)) : {};
  lastSavedLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, Number(src.lastLevelIndex) || 0));
  unlockAllBlocks = src.unlockAllBlocks !== undefined ? !!src.unlockAllBlocks : true;
  lastAutoSaveTime = src.lastSavedAt || null;
}

function loadGuestDataIntoGlobals() {
  activeUsername = '';
  const gProgress = safeGetStorage('robot_coder_v4_progress', {});
  const gFast = safeGetStorage('robot_coder_v4_fast', {});
  const gBadges = safeGetStorage('robot_coder_v4_badges', []);
  const gSolutions = safeGetStorage('robot_coder_v4_solutions', {});
  const gCustom = safeGetStorage('robot_coder_v4_custom_levels', []);
  const gName = safeGetStorage('robot_coder_v4_student_name', '');
  const gUnlock = safeGetStorage('robot_coder_v4_unlock_all', true);
  const gDrafts = safeGetStorage(GUEST_DRAFTS_KEY, {});
  const gLastLvl = safeGetStorage(GUEST_LAST_LEVEL_KEY, 0);

  studentName = String(gName || '').trim();
  applyPlayerDataToGlobals({
    progress: gProgress,
    fastRecords: gFast,
    earnedBadges: gBadges,
    savedSolutions: gSolutions,
    savedCustomLevels: gCustom,
    savedDrafts: gDrafts,
    lastLevelIndex: gLastLvl,
    unlockAllBlocks: gUnlock,
    lastSavedAt: null,
  });
}

function hasAnyGuestProgress() {
  const gp = safeGetStorage('robot_coder_v4_progress', {});
  const gs = safeGetStorage('robot_coder_v4_solutions', {});
  const gc = safeGetStorage('robot_coder_v4_custom_levels', []);
  return Object.keys(gp || {}).length > 0 || Object.keys(gs || {}).length > 0 || (Array.isArray(gc) && gc.length > 0);
}

// --- محرك الحفظ الآلي (Auto-Save) ---
function syncCurrentDraftIntoMemory() {
  if (isCustomLevelActive || !activeLevelData || activeLevelData.id === 'custom') return;
  const lvlId = activeLevelData.id;
  if (!lvlId) return;
  const total = countBlocksRecursive(mainBlocks) + countBlocksRecursive(f1Blocks) + countBlocksRecursive(f2Blocks);
  if (total > 0) {
    savedDrafts[lvlId] = {
      mainBlocks: serializeBlocks(mainBlocks),
      f1Blocks: serializeBlocks(f1Blocks),
      f2Blocks: serializeBlocks(f2Blocks),
      updatedAt: new Date().toISOString(),
    };
  } else {
    delete savedDrafts[lvlId];
  }
}

function saveActiveStateToStorage(options = {}) {
  if (options.includeDraft !== false) {
    syncCurrentDraftIntoMemory();
  }
  const nowIso = new Date().toISOString();
  lastAutoSaveTime = nowIso;

  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    const label = studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud';
    nameEl.textContent = label;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white border border-sky-700 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1 max-w-[140px] sm:max-w-[180px]';
    btn.title = `${label} (Firebase Cloud)`;
  } else if (activeUsername) {
    const accounts = loadAccountsMap();
    if (accounts[activeUsername]) {
      const snap = snapshotCurrentPlayerData();
      snap.lastSavedAt = nowIso;
      accounts[activeUsername].data = snap;
      if (studentName && studentName.trim()) {
        accounts[activeUsername].displayName = studentName.trim();
      }
      saveAccountsMap(accounts);
    }
  } else {
    // وضع الضيف: تحديث مفاتيح التوافق القديمة + المسودات وآخر مرحلة
    safeSetStorage('robot_coder_v4_progress', progress);
    safeSetStorage('robot_coder_v4_fast', fastRecords);
    safeSetStorage('robot_coder_v4_badges', earnedBadges);
    safeSetStorage('robot_coder_v4_solutions', savedSolutions);
    safeSetStorage('robot_coder_v4_custom_levels', savedCustomLevels);
    safeSetStorage('robot_coder_v4_student_name', studentName);
    safeSetStorage('robot_coder_v4_unlock_all', unlockAllBlocks);
    safeSetStorage(GUEST_DRAFTS_KEY, savedDrafts);
    const saveLvlIdx = isCustomLevelActive ? (Number(lastSavedLevelIndex) || 0) : currentLevelIndex;
    lastSavedLevelIndex = saveLvlIdx;
    safeSetStorage(GUEST_LAST_LEVEL_KEY, saveLvlIdx);
  }

  updateAutoSaveBadge('saved', nowIso);
  if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
}

function scheduleAutoSave(options = {}) {
  if (isLoadingAccountOrLevel) return;
  updateAutoSaveBadge('saving');
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    saveActiveStateToStorage(options);
  }, 260);
}

function flushAutoSave(options = {}) {
  clearTimeout(autoSaveTimer);
  if (isLoadingAccountOrLevel) return;
  saveActiveStateToStorage(options);
}

function formatAutoSaveClock(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

function updateAutoSaveBadge(state = 'saved', isoStr = lastAutoSaveTime) {
  const el = document.getElementById('autosave-indicator');
  if (!el) return;
  if (state === 'saving') {
    el.textContent = t('autosave_saving');
    el.className = 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold';
  } else {
    const timeStr = formatAutoSaveClock(isoStr);
    el.textContent = timeStr ? `${t('autosave_ok')} ${timeStr}` : t('autosave_ok');
    el.title = activeUsername
      ? `يتم حفظ تقدم الحساب «${studentName || activeUsername}» تلقائياً في المتصفح.`
      : 'يتم حفظ تقدمك تلقائياً في المتصفح (سجّل الدخول لحساب مستقل لكل لاعب).';
    el.className = 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold';
  }
}

function updatePlayerHeaderUI() {
  const btn = document.getElementById('btn-account');
  const nameEl = document.getElementById('header-player-name');
  if (!btn || !nameEl) return;
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    const label = studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud';
    nameEl.textContent = label;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white border border-sky-700 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1 max-w-[140px] sm:max-w-[180px]';
    btn.title = `${label} (Firebase Cloud)`;
  } else if (activeUsername) {
    const acct = getActiveAccount();
    const label = (acct && acct.displayName) || studentName || activeUsername;
    nameEl.textContent = label;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1 max-w-[140px] sm:max-w-[180px]';
    btn.title = `حساب اللاعب: ${label} (انقر لإدارة الحساب أو التبديل)`;
  } else {
    nameEl.textContent = studentName ? `${studentName} ${t('guest_suffix')}` : t('header_login');
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1 max-w-[140px] sm:max-w-[180px]';
    btn.title = 'تسجيل الدخول أو إنشاء حساب لاعب بالاسم وكلمة السر';
  }
  updateAutoSaveBadge('saved');
}

// --- تهيئة الحساب عند فتح اللعبة ---
function initAccountSession() {
  const savedActiveKey = safeGetStorage(ACTIVE_USER_STORAGE_KEY, '');
  const accounts = loadAccountsMap();

  if (savedActiveKey && accounts[savedActiveKey]) {
    const acct = accounts[savedActiveKey];
    activeUsername = savedActiveKey;
    studentName = acct.displayName || acct.username;
    applyPlayerDataToGlobals(acct.data || createEmptyPlayerData());
    updatePlayerHeaderUI();
    return { isLoggedIn: true, resumeLevelIndex: lastSavedLevelIndex };
  }

  // لا يوجد حساب نشط: تحميل بيانات الضيف
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
  loadGuestDataIntoGlobals();
  updatePlayerHeaderUI();
  return { isLoggedIn: false, resumeLevelIndex: lastSavedLevelIndex };
}

function shouldPromptAccountOnStart() {
  try {
    if (window.location.hash && window.location.hash.startsWith('#share=')) return false;
    if (activeUsername) return false;
    if (window.sessionStorage && window.sessionStorage.getItem(GUEST_ACK_SESSION_KEY) === '1') return false;
    return true;
  } catch (e) {
    return !activeUsername;
  }
}

// --- واجهة نافذة حساب اللاعب ---
function openAccountModal(preferredTab = null) {
  pendingDeleteAccountConfirm = false;
  clearAccountStatus();
  if (!activeUsername) {
    currentAccountTab = preferredTab || (Object.keys(loadAccountsMap()).length > 0 ? 'login' : 'register');
  }
  renderAccountModalContent();
  document.getElementById('account-modal').classList.remove('hidden');
  playSound('click');
}

function closeAccountModal() {
  pendingDeleteAccountConfirm = false;
  document.getElementById('account-modal').classList.add('hidden');
}

function switchAccountTab(tab) {
  currentAccountTab = tab;
  clearAccountStatus();
  renderAccountModalContent();
  playSound('click');
}

function showAccountStatus(msg, type = 'error') {
  const box = document.getElementById('account-status-msg');
  if (!box) return;
  box.classList.remove(
    'hidden',
    'bg-rose-50', 'text-rose-800', 'border-rose-200',
    'bg-emerald-50', 'text-emerald-800', 'border-emerald-200',
    'bg-amber-50', 'text-amber-800', 'border-amber-200'
  );
  if (type === 'ok') box.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
  else if (type === 'warn') box.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
  else box.classList.add('bg-rose-50', 'text-rose-800', 'border-rose-200');
  box.textContent = msg;
}

function clearAccountStatus() {
  const box = document.getElementById('account-status-msg');
  if (box) box.classList.add('hidden');
}

function togglePasswordVisibility(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  if (btn) btn.textContent = isPass ? '🙈' : '👁️';
}

function renderAccountModalContent() {
  const authView = document.getElementById('account-auth-view');
  const profileView = document.getElementById('account-profile-view');
  if (!authView || !profileView) return;

  if (activeUsername && getActiveAccount()) {
    authView.classList.add('hidden');
    profileView.classList.remove('hidden');

    const acct = getActiveAccount();
    const completed = Object.keys(progress || {}).filter((k) => (progress[k] || 0) > 0).length;
    const totalStars = Object.values(progress || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const totalFast = Object.values(fastRecords || {}).filter((r) => r && r.achieved).length;
    const customCount = (savedCustomLevels || []).length;

    document.getElementById('profile-display-name').textContent = acct.displayName || acct.username;
    document.getElementById('profile-username').textContent = `@${acct.username}`;
    const localeMap = { ar: 'ar', fr: 'fr-FR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', tr: 'tr-TR' };
    document.getElementById('profile-last-save').textContent = lastAutoSaveTime
      ? t('profile_last_save', { dt: new Date(lastAutoSaveTime).toLocaleString(localeMap[currentLang] || 'en-US') })
      : t('profile_autosave_on');
    document.getElementById('profile-name-input').value = acct.displayName || acct.username;
    document.getElementById('profile-stats').innerHTML = `
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_levels')}</div>
        <div class="text-sm font-black text-indigo-700">${completed}/${LEVELS.length}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_stars')}</div>
        <div class="text-sm font-black text-amber-600">⭐ ${totalStars}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_fast')}</div>
        <div class="text-sm font-black text-orange-600">⚡ ${totalFast}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_custom')}</div>
        <div class="text-sm font-black text-purple-700">🛠️ ${customCount}</div>
      </div>
    `;

    const delConfirmBox = document.getElementById('account-delete-confirm-box');
    if (delConfirmBox) delConfirmBox.classList.toggle('hidden', !pendingDeleteAccountConfirm);
    return;
  }

  // عرض الدخول / إنشاء حساب
  profileView.classList.add('hidden');
  authView.classList.remove('hidden');

  const loginTabBtn = document.getElementById('acc-tab-login');
  const regTabBtn = document.getElementById('acc-tab-register');
  const loginForm = document.getElementById('account-login-form');
  const regForm = document.getElementById('account-register-form');

  const isLogin = currentAccountTab === 'login';
  loginTabBtn.className = isLogin
    ? 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-indigo-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black text-slate-600 hover:text-slate-900 transition';
  regTabBtn.className = !isLogin
    ? 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-emerald-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black text-slate-600 hover:text-slate-900 transition';
  loginForm.classList.toggle('hidden', !isLogin);
  regForm.classList.toggle('hidden', isLogin);

  // إظهار قائمة الحسابات المحفوظة على هذا الجهاز لسهولة الاختيار
  const accountsListWrap = document.getElementById('saved-accounts-wrap');
  const accountsList = document.getElementById('saved-accounts-list');
  const allAccounts = Object.values(loadAccountsMap());
  if (accountsListWrap && accountsList) {
    if (isLogin && allAccounts.length > 0) {
      accountsListWrap.classList.remove('hidden');
      accountsList.innerHTML = '';
      allAccounts.forEach((a) => {
        const stars = Object.values((a.data && a.data.progress) || {}).reduce((s, v) => s + (Number(v) || 0), 0);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-extrabold transition';
        chip.innerHTML = `<span>👤 ${escapeHtml(a.displayName || a.username)}</span><span class="text-[10px] text-amber-600">⭐ ${stars}</span>`;
        chip.onclick = () => {
          document.getElementById('login-username').value = a.username;
          document.getElementById('login-password').focus();
        };
        accountsList.appendChild(chip);
      });
    } else {
      accountsListWrap.classList.add('hidden');
    }
  }

  // خيار نقل تقدم الضيف عند إنشاء حساب جديد
  const migrateWrap = document.getElementById('register-migrate-wrap');
  if (migrateWrap) {
    migrateWrap.classList.toggle('hidden', !hasAnyGuestProgress());
  }
}

async function handleAccountRegisterSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('reg-username').value || '').trim();
  const pass = String(document.getElementById('reg-password').value || '');
  const passConfirm = String(document.getElementById('reg-password-confirm').value || '');
  const migrateCheckbox = document.getElementById('reg-migrate-guest');
  const shouldMigrate = !!(migrateCheckbox && migrateCheckbox.checked && hasAnyGuestProgress());

  if (rawUser.length < 2) {
    showAccountStatus('⚠️ يرجى إدخال اسم لاعب من حرفين على الأقل.', 'warn');
    return;
  }
  if (pass.length < 4) {
    showAccountStatus('⚠️ يجب أن تتكون كلمة السر من 4 أحرف أو أرقام على الأقل.', 'warn');
    return;
  }
  if (pass !== passConfirm) {
    showAccountStatus('⚠️ كلمتا السر غير متطابقتين.', 'error');
    return;
  }

  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  if (accounts[key]) {
    showAccountStatus('⚠️ اسم اللاعب مسجّل مسبقاً — جرّب تسجيل الدخول أو اختر اسماً آخر.', 'warn');
    return;
  }

  // حفظ حالة الضيف الحالية قبل التبديل
  flushAutoSave();

  const salt = generateSaltHex(16);
  const passwordHash = await hashPassword(pass, salt);
  const nowIso = new Date().toISOString();
  const initialData = shouldMigrate ? snapshotCurrentPlayerData() : createEmptyPlayerData();
  initialData.lastSavedAt = nowIso;

  accounts[key] = {
    username: rawUser,
    displayName: rawUser,
    salt,
    passwordHash,
    createdAt: nowIso,
    lastLoginAt: nowIso,
    data: initialData,
  };
  saveAccountsMap(accounts);

  // تسجيل الدخول تلقائياً للحساب الجديد
  isLoadingAccountOrLevel = true;
  activeUsername = key;
  studentName = rawUser;
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, key);
  applyPlayerDataToGlobals(initialData);
  isLoadingAccountOrLevel = false;

  document.getElementById('reg-password').value = '';
  document.getElementById('reg-password-confirm').value = '';

  refreshAppAfterAccountChange(lastSavedLevelIndex || 0, `🎉 أهلاً بك يا ${rawUser}! تم إنشاء حسابك وتفعيل الحفظ الآلي بنجاح.`);
  closeAccountModal();
  playSound('win');
}

async function handleAccountLoginSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('login-username').value || '').trim();
  const pass = String(document.getElementById('login-password').value || '');

  if (!rawUser || !pass) {
    showAccountStatus('⚠️ يرجى إدخال اسم اللاعب وكلمة السر.', 'warn');
    return;
  }

  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  const acct = accounts[key];
  if (!acct) {
    showAccountStatus('❌ لم يُعثر على حساب بهذا الاسم. تأكد من الاسم أو أنشئ حساباً جديداً.', 'error');
    playSound('error');
    return;
  }

  const computedHash = await hashPassword(pass, acct.salt || '');
  if (computedHash !== acct.passwordHash) {
    showAccountStatus('❌ كلمة السر غير صحيحة، حاول مرة أخرى.', 'error');
    playSound('error');
    return;
  }

  // حفظ تقدم الحساب السابق قبل التحويل
  flushAutoSave();

  acct.lastLoginAt = new Date().toISOString();
  saveAccountsMap(accounts);

  isLoadingAccountOrLevel = true;
  activeUsername = key;
  studentName = acct.displayName || acct.username;
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, key);
  applyPlayerDataToGlobals(acct.data || createEmptyPlayerData());
  isLoadingAccountOrLevel = false;

  document.getElementById('login-password').value = '';

  const resumeIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(lastSavedLevelIndex) || 0));
  refreshAppAfterAccountChange(resumeIdx, `👋 مرحباً بعودتك يا ${studentName}! تم استرجاع تقدمك المحفوظ آلياً.`);
  closeAccountModal();
  playSound('win');
}

function continueAsGuest() {
  try {
    if (window.sessionStorage) window.sessionStorage.setItem(GUEST_ACK_SESSION_KEY, '1');
  } catch (e) {}
  closeAccountModal();
  showToast('يمكنك إنشاء حساب لاحقاً من زر «دخول اللاعب» في الأعلى.', 2400);
}

async function handleLogoutClick() {
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    try { await firebaseSignOut(); } catch (e) {}
  }
  if (!activeUsername) {
    openAccountModal('login');
    return;
  }
  flushAutoSave();
  isLoadingAccountOrLevel = true;
  activeUsername = '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
  loadGuestDataIntoGlobals();
  isLoadingAccountOrLevel = false;

  try {
    if (window.sessionStorage) window.sessionStorage.setItem(GUEST_ACK_SESSION_KEY, '1');
  } catch (e) {}

  refreshAppAfterAccountChange(lastSavedLevelIndex || 0, '🚪 تم تسجيل الخروج — تم حفظ تقدم حسابك بأمان.');
  closeAccountModal();
  playSound('click');
}

function handleUpdateDisplayName() {
  if (!activeUsername) return;
  const newName = (document.getElementById('profile-name-input').value || '').trim();
  if (newName.length < 2) {
    showAccountStatus('⚠️ يرجى إدخال اسم من حرفين على الأقل.', 'warn');
    return;
  }
  studentName = newName;
  const accounts = loadAccountsMap();
  if (accounts[activeUsername]) {
    accounts[activeUsername].displayName = newName;
    saveAccountsMap(accounts);
  }
  updatePlayerHeaderUI();
  renderAccountModalContent();
  showAccountStatus('✅ تم تحديث اسم اللاعب الظاهر بنجاح.', 'ok');
  playSound('click');
}

async function handleChangePasswordSubmit(event) {
  event.preventDefault();
  if (!activeUsername) return;
  const oldPass = String(document.getElementById('change-old-pass').value || '');
  const newPass = String(document.getElementById('change-new-pass').value || '');
  const confirmPass = String(document.getElementById('change-confirm-pass').value || '');

  if (newPass.length < 4) {
    showAccountStatus('⚠️ كلمة السر الجديدة يجب أن تكون 4 أحرف على الأقل.', 'warn');
    return;
  }
  if (newPass !== confirmPass) {
    showAccountStatus('⚠️ كلمتا السر الجديدتان غير متطابقتين.', 'error');
    return;
  }

  const accounts = loadAccountsMap();
  const acct = accounts[activeUsername];
  if (!acct) return;

  const oldHash = await hashPassword(oldPass, acct.salt || '');
  if (oldHash !== acct.passwordHash) {
    showAccountStatus('❌ كلمة السر الحالية غير صحيحة.', 'error');
    playSound('error');
    return;
  }

  const newSalt = generateSaltHex(16);
  acct.salt = newSalt;
  acct.passwordHash = await hashPassword(newPass, newSalt);
  saveAccountsMap(accounts);

  document.getElementById('change-old-pass').value = '';
  document.getElementById('change-new-pass').value = '';
  document.getElementById('change-confirm-pass').value = '';
  showAccountStatus('✅ تم تغيير كلمة السر بنجاح!', 'ok');
  playSound('gem');
}

function toggleDeleteAccountConfirm(show) {
  pendingDeleteAccountConfirm = !!show;
  renderAccountModalContent();
}

function executeDeleteCurrentAccount() {
  if (!activeUsername) return;
  const key = activeUsername;
  const accounts = loadAccountsMap();
  delete accounts[key];
  saveAccountsMap(accounts);

  isLoadingAccountOrLevel = true;
  activeUsername = '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
  loadGuestDataIntoGlobals();
  isLoadingAccountOrLevel = false;

  pendingDeleteAccountConfirm = false;
  refreshAppAfterAccountChange(lastSavedLevelIndex || 0, '🗑️ تم حذف الحساب من هذا المتصفح.');
  closeAccountModal();
  playSound('click');
}

function refreshAppAfterAccountChange(targetLevelIndex, feedbackMsg = '') {
  isLoadingAccountOrLevel = true;
  setMode('play');
  renderSavedCustomLevelsList();
  updateHeaderCounters();
  updatePlayerHeaderUI();
  const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(targetLevelIndex) || 0));
  loadLevel(safeIdx, { feedbackMsg, feedbackType: 'ok' });
  isLoadingAccountOrLevel = false;
}
