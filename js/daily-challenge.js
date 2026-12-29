/*****************************************************************
 * MODULE 3: التحدّي اليومي العالمي (Global Daily Challenge + Streak)
 * يولّد نفس المرحلة المضمونة الحل لكل اللاعبين عالمياً حسب تاريخ YYYY-MM-DD،
 * ويحفظ سلسلة الأيام المتتالية (Streak)، ويزامن المتصدرين عبر Firestore،
 * ويوفر مشاركة Wordle-style خالية من الحرق!
 *****************************************************************/
const DAILY_STATE_KEY = 'robot_coder_v46_daily';

function getTodayDateStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadDailyState() {
  const st = safeGetStorage(DAILY_STATE_KEY, { completedDates: {}, streak: 0, lastDate: '' });
  return (st && typeof st === 'object') ? st : { completedDates: {}, streak: 0, lastDate: '' };
}

function saveDailyState(st) {
  safeSetStorage(DAILY_STATE_KEY, st);
}

function getDailyChallengeLevel(dateStr = getTodayDateStr()) {
  if (typeof generateProceduralLevel !== 'function') return null;
  const lvl = generateProceduralLevel({
    seed: `DAILY-${dateStr}`,
    size: 6,
    difficulty: 'medium',
    mechanics: {
      gems: true,
      pits: true,
      switchLaser: true,
      keyDoor: false,
      portals: false,
      ice: true,
      cracked: false,
      spinner: false,
      jetpack: false,
      timed: false,
    },
  });
  lvl.id = `daily_${dateStr}`;
  lvl.isDailyChallenge = true;
  lvl.dailyDate = dateStr;
  lvl.title = `🔥 Daily Challenge ${dateStr}`;
  lvl.desc = 'Same verified puzzle for every player worldwide today!';
  return lvl;
}

function dailyChallengeCompletedToday() {
  const st = loadDailyState();
  return Boolean(st && st.completedDates && st.completedDates[getTodayDateStr()]);
}

let dailyToastTimer = null;
let _dailyCloudSyncPromise = null;
let _dailyCloudSyncedFor = ''; // `${uid}:${dateStr}`

function applyCloudDailyRecord(dateStr, d) {
  if (!d || typeof d !== 'object') return null;
  const st = loadDailyState();
  const prev = st.completedDates && st.completedDates[dateStr];
  const stars = Math.max(1, Number(d.stars) || 0);
  const blocks = Number(d.blocks) || 0;
  const ops = Number(d.ops) || 0;
  if (!prev || stars > prev.stars || (stars === prev.stars && blocks > 0 && (prev.blocks === 0 || blocks < prev.blocks))) {
    if (!st.completedDates) st.completedDates = {};
    st.completedDates[dateStr] = {
      stars,
      blocks,
      ops,
      at: new Date().toISOString(),
    };
  }
  const cloudStreak = Number(d.streak) || 1;
  if ((Number(st.streak) || 0) < cloudStreak) st.streak = cloudStreak;
  if (!st.lastDate || st.lastDate < dateStr) st.lastDate = dateStr;
  saveDailyState(st);
  if (dateStr === getTodayDateStr()) {
    dismissDailyChallengeToast(false);
  }
  return st.completedDates[dateStr];
}

async function syncDailyCompletionFromCloud(dateStr = getTodayDateStr()) {
  const uid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (!uid || !(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    return { synced: false, completed: dailyChallengeCompletedToday() };
  }
  const key = `${uid}:${dateStr}`;
  if (_dailyCloudSyncedFor === key && dailyChallengeCompletedToday()) {
    return { synced: true, completed: true };
  }
  if (_dailyCloudSyncPromise) return _dailyCloudSyncPromise;

  _dailyCloudSyncPromise = (async () => {
    try {
      const doc = await fbDb.collection('daily_challenges').doc(dateStr).collection('scores').doc(uid).get();
      _dailyCloudSyncedFor = key;
      if (doc && doc.exists) {
        const rec = applyCloudDailyRecord(dateStr, doc.data());
        return { synced: true, completed: true, rec };
      }
      return { synced: true, completed: dailyChallengeCompletedToday() };
    } catch (_) {
      return { synced: false, completed: dailyChallengeCompletedToday() };
    } finally {
      _dailyCloudSyncPromise = null;
    }
  })();
  return _dailyCloudSyncPromise;
}
window.syncDailyCompletionFromCloud = syncDailyCompletionFromCloud;

function getDailyToastDismissKey() {
  return `robot_coder_daily_toast_dismissed_${getTodayDateStr()}`;
}

function repositionDailyChallengeToast() {
  if (typeof document === 'undefined') return;
  const toast = document.getElementById('daily-challenge-toast');
  if (!toast || toast.classList.contains('hidden')) return;
  const swBanner = document.getElementById('sw-update-banner');
  const swVisible = Boolean(swBanner && !swBanner.classList.contains('hidden'));
  toast.classList.toggle('bottom-20', swVisible);
  toast.classList.toggle('bottom-4', !swVisible);
}

function refreshDailyToastTranslations() {
  if (typeof document === 'undefined') return;
  const msg = document.getElementById('daily-toast-msg');
  if (msg) msg.textContent = (typeof t === 'function' ? t('daily_toast_msg') : '') || "🔥 Today's Daily Challenge is ready! Can you beat it?";
  const playBtn = document.getElementById('daily-toast-play-btn');
  if (playBtn) playBtn.textContent = (typeof t === 'function' ? t('daily_toast_play') : '') || 'Play Now';
  const laterBtn = document.getElementById('daily-toast-later-btn');
  if (laterBtn) laterBtn.textContent = (typeof t === 'function' ? t('daily_toast_later') : '') || 'Later';
}

function showDailyChallengeToast() {
  if (typeof document === 'undefined') return;
  if (dailyChallengeCompletedToday()) return;
  if (document.body && document.body.classList.contains('auth-gate-active')) return;
  try {
    if (window.sessionStorage && window.sessionStorage.getItem(getDailyToastDismissKey()) === '1') return;
  } catch (_) {}

  let toast = document.getElementById('daily-challenge-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'daily-challenge-toast';
    toast.className = 'fixed bottom-4 left-1/2 -translate-x-1/2 z-[88] w-[calc(100%-24px)] max-w-md rounded-2xl bg-slate-900/95 text-white border border-amber-400/60 shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 backdrop-blur-md transition-all duration-200';
    toast.innerHTML = `
      <span id="daily-toast-msg" class="text-xs sm:text-sm font-extrabold leading-snug"></span>
      <div class="flex items-center gap-1.5 shrink-0">
        <button id="daily-toast-play-btn" type="button" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition shadow-sm"></button>
        <button id="daily-toast-later-btn" type="button" class="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/20 transition"></button>
      </div>
    `;
    document.body.appendChild(toast);
    document.getElementById('daily-toast-play-btn').onclick = () => {
      dismissDailyChallengeToast(false);
      openDailyChallengeModal();
    };
    document.getElementById('daily-toast-later-btn').onclick = () => dismissDailyChallengeToast(true);
  }
  refreshDailyToastTranslations();
  toast.classList.remove('hidden');
  repositionDailyChallengeToast();
}

function dismissDailyChallengeToast(rememberForSession = true) {
  if (dailyToastTimer) { clearTimeout(dailyToastTimer); dailyToastTimer = null; }
  if (rememberForSession) {
    try { if (window.sessionStorage) window.sessionStorage.setItem(getDailyToastDismissKey(), '1'); } catch (_) {}
  }
  const toast = document.getElementById('daily-challenge-toast');
  if (toast) toast.classList.add('hidden');
}

function maybeShowDailyChallengeToast(delayMs = 1200) {
  if (dailyToastTimer) { clearTimeout(dailyToastTimer); dailyToastTimer = null; }
  if (dailyChallengeCompletedToday()) return;
  try {
    if (window.sessionStorage && window.sessionStorage.getItem(getDailyToastDismissKey()) === '1') return;
  } catch (_) {}
  dailyToastTimer = setTimeout(async () => {
    dailyToastTimer = null;
    // نتحقق أولاً من Firestore حتى لا يظهر الإشعار للاعب أنجز تحدّي اليوم من جهاز آخر أو بعد إعادة التحميل
    if (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) {
      await syncDailyCompletionFromCloud();
    }
    if (dailyChallengeCompletedToday()) {
      dismissDailyChallengeToast(false);
      return;
    }
    showDailyChallengeToast();
  }, Math.max(0, Number(delayMs) || 0));
}

function startDailyChallenge() {
  dismissDailyChallengeToast(false);
  const lvl = getDailyChallengeLevel();
  if (!lvl) return;
  closeDailyChallengeModal();
  isCustomLevelActive = true;
  activeLevelData = lvl;
  setMode('play');
  if (typeof resetSolutionViewedState === 'function') resetSolutionViewedState();
  if (typeof clearCodingWorkspaceForNewLevel === 'function') clearCodingWorkspaceForNewLevel();
  else { mainBlocks = []; f1Blocks = []; f2Blocks = []; renderWorkspace(); }
  resetBoardState();
  renderGrid();
  renderWorkspace();
  sync3DBoard(true);
  if (typeof updateHeaderCounters === 'function') updateHeaderCounters();
  showToast(`🔥 Daily #${lvl.dailyDate}`, 2200);
  playSound('gem');
}

function recordDailyChallengeWin(dateStr, stars, blocksUsed, opsUsed) {
  dismissDailyChallengeToast(false);
  const st = loadDailyState();
  const already = !!st.completedDates[dateStr];
  const prev = st.completedDates[dateStr];
  if (!prev || stars > prev.stars || (stars === prev.stars && blocksUsed < prev.blocks)) {
    st.completedDates[dateStr] = { stars, blocks: blocksUsed, ops: opsUsed, at: new Date().toISOString() };
  }

  if (!already) {
    const yesterday = new Date(Date.now() - 86400000);
    const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
    st.streak = (st.lastDate === yStr) ? (Number(st.streak || 0) + 1) : 1;
    st.lastDate = dateStr;
    // مكافأة عملات أول فوز يومي
    if (typeof coins !== 'undefined') {
      coins = (Number(coins) || 0) + 25;
      if (typeof updateCoinsHeaderUI === 'function') updateCoinsHeaderUI();
    }
    if (typeof scheduleAutoSave === 'function') scheduleAutoSave();
  }
  saveDailyState(st);

  // مزامنة النتيجة عبر Firestore عند توفر الاتصال
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn() && typeof fbDb !== 'undefined' && fbDb) {
    fbDb.collection('daily_challenges').doc(dateStr).collection('scores').doc(fbUser.uid).set({
      name: studentName || fbUser.displayName || 'Coder',
      avatar: playerAvatar || '',
      stars,
      blocks: blocksUsed,
      ops: opsUsed,
      streak: st.streak,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }, { merge: true }).catch(() => {});
  }
}

function buildDailyShareText() {
  const today = getTodayDateStr();
  const st = loadDailyState();
  const rec = st.completedDates[today] || { stars: 0, blocks: 0, ops: 0 };
  const starRow = '⭐'.repeat(rec.stars) + '☆'.repeat(Math.max(0, 3 - rec.stars));
  const gridArt = rec.stars >= 3 ? '🟩🟩🟩\n🟩⭐🟩\n🏁🟦🟦' : (rec.stars > 0 ? '🟩🟩🟨\n🟩🟦⬜\n🏁⬜⬜' : '⬜⬜⬜');
  return `🤖 Robot Coder Daily #${today}\n${gridArt}\n${starRow} (${rec.stars}/3) | 🧩 ${rec.blocks} blocks | ⚡ ${rec.ops} ops | 🔥 ${st.streak || 0}-day streak\nhttps://tahergeniusacademy.github.io/robot-coder-game/ #GeniusAcademy`;
}

async function shareDailyResult() {
  const text = buildDailyShareText();
  if (navigator.share) {
    try { await navigator.share({ title: 'Robot Coder Daily', text }); return; } catch (_) {}
  }
  const ok = typeof copyTextSafe === 'function' ? await copyTextSafe(text) : false;
  showToast(ok ? t('daily_copied') : text.slice(0, 60), 2600);
  playSound('click');
}

function openDailyChallengeModal() {
  ensureDailyChallengeModal();
  renderDailyChallengeModal();
  document.getElementById('daily-challenge-modal').classList.remove('hidden');
  playSound('click');
}

function closeDailyChallengeModal() {
  const m = document.getElementById('daily-challenge-modal');
  if (m) m.classList.add('hidden');
}

function ensureDailyChallengeModal() {
  if (document.getElementById('daily-challenge-modal')) return;
  const div = document.createElement('div');
  div.id = 'daily-challenge-modal';
  div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  div.innerHTML = `
    <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-l from-orange-50 to-amber-50">
        <div>
          <h3 id="daily-modal-title" class="text-base sm:text-lg font-black text-slate-900" data-i18n="daily_title">${t('daily_title')}</h3>
          <p id="daily-date-lbl" class="text-[11px] font-bold text-amber-700 font-mono"></p>
        </div>
        <button type="button" onclick="closeDailyChallengeModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div id="daily-modal-body" class="p-4 space-y-3 text-xs"></div>
    </div>
  `;
  document.body.appendChild(div);
}

function buildDailyModalSummaryHtml(st, rec) {
  return `
    ${rec ? `<div class="px-3 py-2 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 font-black text-center text-xs">${t('daily_completed_badge')}</div>` : ''}
    <div class="grid grid-cols-2 gap-2 text-center">
      <div class="p-3 rounded-2xl bg-orange-50 border border-orange-200">
        <div class="text-2xl font-black text-orange-600">🔥 ${st.streak || 0}</div>
        <div class="text-[10px] font-extrabold text-orange-900">${t('daily_day_streak')}</div>
      </div>
      <div class="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
        <div class="text-2xl font-black text-emerald-700">${rec ? '⭐'.repeat(rec.stars) : '—'}</div>
        <div class="text-[10px] font-extrabold text-emerald-900">${rec ? `🧩 ${rec.blocks} • ⚡ ${rec.ops}` : t('daily_not_played')}</div>
      </div>
    </div>
    <button type="button" onclick="startDailyChallenge()" class="w-full py-2.5 rounded-xl ${rec ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-sm font-black shadow transition">${rec ? `🔄 ${t('daily_improve_btn')}` : `▶️ ${t('daily_play_btn')}`}</button>
    <button type="button" onclick="shareDailyResult()" class="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-black transition">📋 ${t('daily_share_btn')}</button>
  `;
}

async function renderDailyChallengeModal() {
  const today = getTodayDateStr();
  let st = loadDailyState();
  let rec = st.completedDates && st.completedDates[today];
  const dateEl = document.getElementById('daily-date-lbl');
  if (dateEl) dateEl.textContent = today;
  const body = document.getElementById('daily-modal-body');
  if (!body) return;

  const titleEl = document.getElementById('daily-modal-title');
  if (titleEl) titleEl.textContent = t('daily_title');
  body.innerHTML = `
    <div id="daily-modal-summary">${buildDailyModalSummaryHtml(st, rec)}</div>
    <div id="daily-leaderboard" class="space-y-1.5 pt-2 border-t border-slate-100">
      <div class="text-[11px] font-black text-slate-600">🏆 ${t('daily_top_scores')}</div>
      <div class="text-[11px] text-slate-400 font-bold">${t('daily_loading')}</div>
    </div>
  `;

  // مزامنة حالة إكمال اللاعب مباشرةً من Firestore (مصدر الحقيقة الوحيد للحسابات السحابية)
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (curUid) {
    const syncRes = await syncDailyCompletionFromCloud(today);
    if (syncRes && syncRes.completed) {
      st = loadDailyState();
      rec = st.completedDates && st.completedDates[today];
      const sumEl = document.getElementById('daily-modal-summary');
      if (sumEl) sumEl.innerHTML = buildDailyModalSummaryHtml(st, rec);
    }
  }

  const lb = document.getElementById('daily-leaderboard');
  if (typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled) {
    try {
      const snap = await fbDb.collection('daily_challenges').doc(today).collection('scores').orderBy('ops', 'asc').limit(8).get();
      if (snap.empty) {
        lb.innerHTML = `<div class="text-[11px] font-black text-slate-600">🏆 ${t('daily_top_scores')}</div><div class="text-[11px] text-slate-400 font-bold">${t('daily_first_clear')}</div>`;
      } else {
        const rows = [];
        let rank = 1;
        let foundSelf = false;
        snap.forEach((doc) => {
          const d = doc.data();
          if (curUid && doc.id === curUid) {
            foundSelf = true;
            applyCloudDailyRecord(today, d);
          }
          const isMe = Boolean(curUid && doc.id === curUid);
          const av = typeof buildAvatarImgHtml === 'function' ? buildAvatarImgHtml(d.avatar, d.name, 'w-5 h-5') : '';
          rows.push(`<div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border ${isMe ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}"><div class="flex items-center gap-1.5 min-w-0"><span class="font-black text-indigo-700">#${rank++}</span>${av}<span class="font-extrabold truncate">${escapeHtml(d.name || 'Coder')}</span></div><span class="font-mono text-[10px] font-black text-slate-700 shrink-0">🧩${d.blocks} ⚡${d.ops}</span></div>`);
        });
        if (foundSelf) {
          st = loadDailyState();
          rec = st.completedDates && st.completedDates[today];
          const sumEl = document.getElementById('daily-modal-summary');
          if (sumEl) sumEl.innerHTML = buildDailyModalSummaryHtml(st, rec);
        }
        lb.innerHTML = `<div class="text-[11px] font-black text-slate-600">🏆 ${t('daily_top_scores')}</div>${rows.join('')}`;
      }
    } catch (_) {
      lb.innerHTML = `<div class="text-[11px] font-black text-slate-600">🏆 ${t('daily_top_scores')}</div><div class="text-[11px] text-slate-400 font-bold">${t('daily_offline_local')}</div>`;
    }
  } else if (lb) {
    lb.innerHTML = `<div class="text-[11px] font-black text-slate-600">🏆 ${t('daily_top_scores')}</div><div class="text-[11px] text-slate-400 font-bold">${t('daily_offline_fb')}</div>`;
  }
}
