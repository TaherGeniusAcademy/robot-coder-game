/*****************************************************************
 * مزامنة السحابة عبر Firebase (Auth + Firestore)
 * - تسجيل الدخول بالبريد/كلمة السر أو بحساب Google من أي جهاز
 * - حفظ ومزامنة التقدم، النجوم، الحلول، المسودات، الأوسمة، والمراحل
 * - عدّاد بلدان الزوار العالمي الحقيقي (stats/visitedCountries)
 *
 * للتفعيل: الصق إعدادات مشروعك من Firebase Console داخل FIREBASE_CONFIG أدناه
 * أو احفظها مؤقتاً من لوحة «إعدادات السحابة» داخل نافذة الحساب.
 *****************************************************************/
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyC0fsn0nTrlL-Eb86A49dUGznVlZ__nnrc',
  authDomain: 'robotgeniusacademy.firebaseapp.com',
  projectId: 'robotgeniusacademy',
  storageBucket: 'robotgeniusacademy.firebasestorage.app',
  messagingSenderId: '1080405334246',
  appId: '1:1080405334246:web:53129eb44c6d17514b0327',
};

const FIREBASE_CUSTOM_CFG_KEY = 'robot_coder_v5_firebase_config';
const CLOUD_CACHE_STORAGE_KEY = 'robot_coder_v5_cloud_cache';
const CLOUD_EMPTY_TTL_DAYS = 30;
const CLOUD_ACTIVE_TTL_DAYS = 90;
const DAY_MS = 86400000;

function saveCloudLocalCache(uid, displayName, avatar, gameData) {
  try {
    if (!uid || !gameData) return;
    safeSetStorage(CLOUD_CACHE_STORAGE_KEY, {
      uid: String(uid),
      displayName: String(displayName || ''),
      avatar: String(avatar || ''),
      gameData,
      cachedAt: Date.now(),
    });
  } catch (_) {}
}

function getCloudLocalCache() {
  try {
    const c = safeGetStorage(CLOUD_CACHE_STORAGE_KEY, null);
    return (c && c.uid && c.gameData && typeof c.gameData === 'object') ? c : null;
  } catch (_) {
    return null;
  }
}

function clearCloudLocalCache() {
  try { safeSetStorage(CLOUD_CACHE_STORAGE_KEY, null); } catch (_) {}
}

function computeCloudAccountExpiry(userData) {
  const src = userData || {};
  const gd = (src.gameData && typeof src.gameData === 'object') ? src.gameData : {};
  // Prioritize nested gameData.progress so active Cloud documents are never misclassified as empty
  const prog = (gd.progress && Object.keys(gd.progress).length > 0)
    ? gd.progress
    : (src.progress && Object.keys(src.progress).length > 0)
      ? src.progress
      : (gd.progress || src.progress || {});
  const completedLevels = Object.values(prog).filter((v) => Number(v) > 0).length;
  const starSum = Object.values(prog).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const totalStars = Math.max(Number(src.totalStars) || 0, Number(gd.totalStars) || 0, starSum);
  const hasSolutions = gd.savedSolutions && Object.keys(gd.savedSolutions).length > 0;
  const draftsObj = gd.savedDrafts || src.savedDrafts || {};
  const hasDrafts = Object.keys(draftsObj).length > 0;
  const boardCoinsObj = gd.collectedBoardCoinsMap || src.collectedBoardCoinsMap || {};
  const hasBoardCoins = Object.values(boardCoinsObj).some((arr) => Array.isArray(arr) && arr.length > 0);
  const hasProgress = completedLevels > 0 || totalStars > 0 || hasSolutions || hasDrafts || hasBoardCoins;
  const ttlDays = hasProgress ? CLOUD_ACTIVE_TTL_DAYS : CLOUD_EMPTY_TTL_DAYS;
  return {
    isEmpty: !hasProgress,
    accountStatus: hasProgress ? 'active' : 'empty',
    ttlDays,
    expiresAtMs: Date.now() + ttlDays * DAY_MS,
  };
}

function buildCloudMetaFields(userData) {
  try {
    const exp = computeCloudAccountExpiry(userData);
    let expiresAtVal = new Date(exp.expiresAtMs);
    try {
      if (
        typeof firebase !== 'undefined' &&
        firebase.firestore &&
        firebase.firestore.Timestamp &&
        typeof firebase.firestore.Timestamp.fromMillis === 'function'
      ) {
        expiresAtVal = firebase.firestore.Timestamp.fromMillis(exp.expiresAtMs);
      }
    } catch (tsErr) {
      console.warn('Expiry Timestamp fallback to Date:', tsErr);
    }
    return {
      lastActiveAt: Date.now(),
      accountStatus: exp.accountStatus,
      expiresAt: expiresAtVal,
    };
  } catch (e) {
    console.warn('Expiry metadata skipped:', e);
    return null;
  }
}

let cloudProfileLoadedUid = null;
let cloudKnownHasProgress = false;

function hasAnyMeaningfulProgress(gameData) {
  if (!gameData || typeof gameData !== 'object') return false;
  const prog = gameData.progress || {};
  const completed = Object.values(prog).filter((v) => Number(v) > 0).length;
  const stars = Object.values(prog).reduce((acc, v) => acc + (Number(v) || 0), 0);
  const sols = gameData.savedSolutions ? Object.keys(gameData.savedSolutions).length : 0;
  const drafts = gameData.savedDrafts ? Object.keys(gameData.savedDrafts).length : 0;
  const coinLevels = gameData.collectedBoardCoinsMap
    ? Object.values(gameData.collectedBoardCoinsMap).filter((arr) => Array.isArray(arr) && arr.length > 0).length
    : 0;
  return completed > 0 || stars > 0 || sols > 0 || drafts > 0 || coinLevels > 0;
}

/**
 * One-time safe recovery helper:
 * Restores missing progress entries strictly from savedDrafts, collectedBoardCoinsMap,
 * and savedSolutions without ever overwriting existing progress[levelId] > 0.
 * Callable from DevTools console: await window.recoverProgressFromDrafts()
 */
async function recoverProgressFromDrafts() {
  const maxLvl = (typeof LEVELS !== 'undefined' && Array.isArray(LEVELS) && LEVELS.length > 0) ? LEVELS.length : 90;
  const curProg = (typeof progress !== 'undefined' && progress && typeof progress === 'object') ? { ...progress } : {};
  const drafts = (typeof savedDrafts !== 'undefined' && savedDrafts && typeof savedDrafts === 'object') ? savedDrafts : {};
  const coinMap = (typeof collectedBoardCoinsMap !== 'undefined' && collectedBoardCoinsMap && typeof collectedBoardCoinsMap === 'object') ? collectedBoardCoinsMap : {};
  const sols = (typeof savedSolutions !== 'undefined' && savedSolutions && typeof savedSolutions === 'object') ? savedSolutions : {};

  // Also check live Firestore doc if signed in so we don't miss anything still remote
  let docRef = null;
  let remoteGd = null;
  if (isCloudSignedIn() && fbDb && fbUser) {
    docRef = fbDb.collection('users').doc(fbUser.uid);
    try {
      const snap = await docRef.get();
      if (snap && snap.exists) {
        const d = snap.data() || {};
        remoteGd = d.gameData || null;
        if (remoteGd && remoteGd.progress) {
          Object.entries(remoteGd.progress).forEach(([k, v]) => {
            if ((Number(v) || 0) > (Number(curProg[k]) || 0)) curProg[k] = Number(v);
          });
        }
      }
    } catch (e) {
      console.warn('Recovery remote read skipped:', e);
    }
  }

  const allDrafts = { ...((remoteGd && remoteGd.savedDrafts) || {}), ...drafts };
  const allCoins = { ...((remoteGd && remoteGd.collectedBoardCoinsMap) || {}), ...coinMap };
  const allSols = { ...((remoteGd && remoteGd.savedSolutions) || {}), ...sols };

  const candidateIds = new Set([
    ...Object.keys(allDrafts),
    ...Object.keys(allCoins).filter((k) => Array.isArray(allCoins[k]) && allCoins[k].length > 0),
    ...Object.keys(allSols),
  ]);

  const restored = {};
  candidateIds.forEach((rawId) => {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1 || id > maxLvl) return;
    // Never overwrite existing progress entries
    if ((Number(curProg[id]) || 0) > 0) return;

    const solStars = allSols[id] ? Number(allSols[id].stars) || 0 : 0;
    const hasDraft = !!allDrafts[id];
    const hasCoins = Array.isArray(allCoins[id]) && allCoins[id].length > 0;
    if (!solStars && !hasDraft && !hasCoins) return;

    const stars = solStars > 0
      ? Math.max(1, Math.min(3, solStars))
      : (hasDraft && hasCoins ? 2 : 1);

    curProg[id] = stars;
    restored[id] = stars;
  });

  const restoredKeys = Object.keys(restored).map(Number).sort((a, b) => a - b);
  if (typeof progress !== 'undefined' && progress && typeof progress === 'object') {
    Object.entries(curProg).forEach(([k, v]) => {
      if ((Number(v) || 0) > (Number(progress[k]) || 0)) progress[k] = Number(v);
    });
  }
  cloudKnownHasProgress = hasAnyMeaningfulProgress({ progress: curProg, savedDrafts: allDrafts, collectedBoardCoinsMap: allCoins, savedSolutions: allSols });

  let savedCloud = false;
  if (docRef && cloudProfileLoadedUid === fbUser.uid) {
    try {
      const snap = snapshotCurrentPlayerData();
      snap.progress = { ...(snap.progress || {}), ...curProg };
      await docRef.set({
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        gameData: snap,
      }, { merge: true });
      await updateCloudExpiryHeartbeat(docRef, { gameData: snap, progress: snap.progress });
      savedCloud = true;
    } catch (e) {
      console.warn('Recovery cloud save error:', e);
    }
  }

  if (typeof updateHeaderCounters === 'function') updateHeaderCounters();
  if (typeof updatePlayerHeaderUI === 'function') updatePlayerHeaderUI();
  if (typeof renderWorldMap === 'function') renderWorldMap();
  if (typeof saveCurrentAccountNow === 'function') saveCurrentAccountNow();
  if (restoredKeys.length > 0 && typeof showToast === 'function') {
    showToast(`✅ Restored ${restoredKeys.length} levels!`, 4000);
  }
  return { restoredCount: restoredKeys.length, restoredLevels: restoredKeys, restored, savedCloud };
}

if (typeof window !== 'undefined') {
  window.recoverProgressFromDrafts = recoverProgressFromDrafts;
}

async function updateCloudExpiryHeartbeat(docRef, userData) {
  if (!docRef) return;
  try {
    const meta = buildCloudMetaFields(userData);
    if (!meta) return;
    // Never downgrade an account known to have progress to "empty"
    if (cloudKnownHasProgress && meta.accountStatus === 'empty') {
      meta.accountStatus = 'active';
      const activeMs = Date.now() + CLOUD_ACTIVE_TTL_DAYS * DAY_MS;
      meta.expiresAt = (typeof firebase !== 'undefined' && firebase.firestore && firebase.firestore.Timestamp && typeof firebase.firestore.Timestamp.fromMillis === 'function')
        ? firebase.firestore.Timestamp.fromMillis(activeMs)
        : new Date(activeMs);
    }
    if (typeof docRef.update === 'function') {
      await docRef.update({
        lastActiveAt: meta.lastActiveAt,
        accountStatus: meta.accountStatus,
        expiresAt: meta.expiresAt,
      });
    } else {
      await docRef.set(meta, { merge: true });
    }
  } catch (e) {
    console.warn('Expiry update skipped:', e);
  }
}

if (typeof window !== 'undefined') {
  window.computeCloudAccountExpiry = computeCloudAccountExpiry;
  window.cloudProfileLoaded = false;
}

let fbApp = null;
let fbAuth = null;
let fbDb = null;
let fbEnabled = false;
let fbUser = null;
let fbPrevUid = null;
let fbSigningOut = false;
let fbSyncTimer = null;
let fbIsPulling = false;
let fbCountriesUnsub = null;
let fbGlobalCountries = null;

function getEffectiveFirebaseConfig() {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId) {
    return FIREBASE_CONFIG;
  }
  const saved = safeGetStorage(FIREBASE_CUSTOM_CFG_KEY, null);
  if (saved && saved.apiKey && saved.projectId && saved.appId) {
    return saved;
  }
  return null;
}

function isFirebaseConfigured() {
  return !!getEffectiveFirebaseConfig();
}

function isCloudSignedIn() {
  return !!(fbEnabled && fbUser);
}

function isCloudPasswordProvider() {
  if (!isCloudSignedIn() || !fbUser || !Array.isArray(fbUser.providerData)) return false;
  return fbUser.providerData.some((p) => p && p.providerId === 'password');
}

function updateCloudStatusBadge(state = 'local') {
  const el = document.getElementById('cloud-sync-badge');
  if (!el) return;
  const labels = {
    ar: { synced: 'سحابي متزامن', syncing: 'جاري المزامنة...', error: 'خطأ مزامنة', local: 'حفظ محلي' },
    fr: { synced: 'Cloud synchro', syncing: 'Synchro...', error: 'Erreur cloud', local: 'Local' },
    en: { synced: 'Cloud Synced', syncing: 'Syncing...', error: 'Sync Error', local: 'Local Save' },
    zh: { synced: '云端已同步', syncing: '同步中...', error: '同步失败', local: '本地保存' },
    ja: { synced: 'クラウド同期済', syncing: '同期中...', error: '同期エラー', local: 'ローカル' },
    tr: { synced: 'Bulut Senkron', syncing: 'Senkron...', error: 'Hata', local: 'Yerel Kayıt' },
  };
  const l = labels[currentLang] || labels.en;

  if (state === 'synced') {
    el.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold';
    el.innerHTML = `<i data-lucide="cloud" class="w-3.5 h-3.5"></i><span>${l.synced}</span>`;
  } else if (state === 'syncing') {
    el.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold';
    el.innerHTML = `<i data-lucide="refresh-cw" class="w-3.5 h-3.5 animate-spin"></i><span>${l.syncing}</span>`;
  } else if (state === 'error') {
    el.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-extrabold';
    el.innerHTML = `<i data-lucide="cloud-off" class="w-3.5 h-3.5"></i><span>${l.error}</span>`;
  } else {
    el.className = 'hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-extrabold';
    el.innerHTML = `<i data-lucide="hard-drive" class="w-3.5 h-3.5"></i><span>${l.local}</span>`;
  }
  refreshLucideIcons();
}

function initFirebaseSync() {
  const cfg = getEffectiveFirebaseConfig();
  if (!cfg || typeof window.firebase === 'undefined' || !window.firebase.initializeApp) {
    fbEnabled = false;
    updateCloudStatusBadge('local');
    updateFirebaseUIState();
    return false;
  }

  try {
    fbApp = (firebase.apps && firebase.apps.length > 0) ? firebase.apps[0] : firebase.initializeApp(cfg);
    fbAuth = firebase.auth();
    fbDb = firebase.firestore();
    fbEnabled = true;

    subscribeGlobalCountries();

    fbAuth.onAuthStateChanged(async (user) => {
      const nextUid = user ? user.uid : null;
      fbUser = user || null;
      if (fbUser) {
        if (typeof isTempGuestSession !== 'undefined') isTempGuestSession = false;
        if (typeof updateGuestWarningBanner === 'function') updateGuestWarningBanner();
        // تثبيت جلسة Cookie فوراً لتفادي ظهور نافذة الدخول/الحساب عند تحديث الصفحة
        if (typeof setSessionCookie === 'function') {
          setSessionCookie('rc_active_session', 'cloud');
          if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
        }
        // إغلاق أي نافذة دخول أو حساب مفتوحة تلقائياً عند استعادة الجلسة السحابية
        document.body.classList.remove('auth-gate-active');
  if (typeof maybeShowDailyChallengeToast === 'function') maybeShowDailyChallengeToast(1200);
        document.body.style.overflow = '';
        const wScr = document.getElementById('welcome-screen');
        if (wScr && !wScr.classList.contains('hidden')) {
          wScr.classList.add('hidden');
        }
        const aMod = document.getElementById('account-modal');
        if (aMod && !aMod.classList.contains('hidden')) {
          aMod.classList.add('hidden');
        }
        if (nextUid !== fbPrevUid) {
          fbPrevUid = nextUid;
          updateCloudStatusBadge('syncing');
          await pullAndMergeCloudUserData(fbUser);
        }
      } else {
        const wasSignedIn = !!fbPrevUid;
        fbPrevUid = null;
        cloudProfileLoadedUid = null;
        cloudKnownHasProgress = false;
        if (typeof window !== 'undefined') window.cloudProfileLoaded = false;
        if (wasSignedIn && !fbSigningOut && !activeUsername) {
          isLoadingAccountOrLevel = true;
          loadGuestDataIntoGlobals();
          isLoadingAccountOrLevel = false;
          if (typeof refreshAppAfterAccountChange === 'function') {
            refreshAppAfterAccountChange(0);
          }
          if (typeof openWelcomeScreen === 'function') {
            openWelcomeScreen();
          }
        }
        updateCloudStatusBadge('local');
      }
      updateFirebaseUIState();
      if (typeof updatePlayerHeaderUI === 'function') updatePlayerHeaderUI();
      if (typeof renderAccountModalContent === 'function' && !document.getElementById('account-modal')?.classList.contains('hidden')) {
        renderAccountModalContent();
      }
    });

    updateCloudStatusBadge(fbUser ? 'synced' : 'local');
    updateFirebaseUIState();
    return true;
  } catch (err) {
    console.warn('Firebase init error:', err);
    fbEnabled = false;
    updateCloudStatusBadge('error');
    updateFirebaseUIState();
    return false;
  }
}

function updateFirebaseUIState() {
  const configured = isFirebaseConfigured() && fbEnabled;
  document.querySelectorAll('.fb-cloud-only').forEach((el) => el.classList.toggle('hidden', !configured));
  document.querySelectorAll('.fb-setup-banner').forEach((el) => el.classList.toggle('hidden', configured));

  const userEmailEl = document.getElementById('cloud-user-email');
  const cloudProfileBox = document.getElementById('cloud-profile-box');
  if (cloudProfileBox) cloudProfileBox.classList.toggle('hidden', !isCloudSignedIn());
  if (userEmailEl && fbUser) userEmailEl.textContent = fbUser.email || fbUser.displayName || '';
}

function mergeTwoPlayerData(localData, cloudData) {
  const a = localData || createEmptyPlayerData();
  const b = cloudData || createEmptyPlayerData();
  const mergedProgress = { ...(a.progress || {}) };
  Object.entries(b.progress || {}).forEach(([k, v]) => {
    const num = Number(v) || 0;
    if (num > (Number(mergedProgress[k]) || 0)) mergedProgress[k] = num;
  });

  const mergedFast = JSON.parse(JSON.stringify(a.fastRecords || {}));
  Object.entries(b.fastRecords || {}).forEach(([k, rec]) => {
    const cur = mergedFast[k];
    if (!cur || (rec && rec.achieved && !cur.achieved) || (rec && rec.ops > 0 && rec.ops < cur.ops)) {
      mergedFast[k] = rec;
    }
  });

  const mergedSolutions = JSON.parse(JSON.stringify(a.savedSolutions || {}));
  Object.entries(b.savedSolutions || {}).forEach(([k, sol]) => {
    const cur = mergedSolutions[k];
    if (!cur || sol.stars > cur.stars || (sol.stars === cur.stars && sol.blocksUsed < cur.blocksUsed)) {
      mergedSolutions[k] = sol;
    }
  });

  const mergedBadges = Array.from(new Set([...(a.earnedBadges || []), ...(b.earnedBadges || [])]));

  // دمج المراحل المصممة بدون تكرار
  const sigs = new Set();
  const mergedCustom = [];
  [...(a.savedCustomLevels || []), ...(b.savedCustomLevels || [])].forEach((lvl) => {
    if (!lvl || !lvl.grid || !lvl.start) return;
    const sig = JSON.stringify({ t: lvl.title, s: lvl.start, g: lvl.grid });
    if (!sigs.has(sig)) {
      sigs.add(sig);
      mergedCustom.push(lvl);
    }
  });

  // المسودات: نحتفظ بالأحدث زمنياً لكل مرحلة
  const mergedDrafts = { ...(a.savedDrafts || {}) };
  Object.entries(b.savedDrafts || {}).forEach(([k, dr]) => {
    const cur = mergedDrafts[k];
    if (!cur || String(dr.updatedAt || '') >= String(cur.updatedAt || '')) {
      mergedDrafts[k] = dr;
    }
  });

  const mergedBlockRecs = JSON.parse(JSON.stringify(a.blockRecords || {}));
  Object.entries(b.blockRecords || {}).forEach(([k, rec]) => {
    const cur = mergedBlockRecs[k];
    if (!cur || (rec && rec.stars > cur.stars) || (rec && rec.used < cur.used)) mergedBlockRecs[k] = rec;
  });
  const mergedTracks = JSON.parse(JSON.stringify(a.completedTracks || {}));
  Object.entries(b.completedTracks || {}).forEach(([k, arr]) => {
    if (Array.isArray(arr)) mergedTracks[k] = Array.from(new Set([...(mergedTracks[k] || []), ...arr]));
  });
  const mergedUsedTypes = Array.from(new Set([...(a.usedBlockTypes || []), ...(b.usedBlockTypes || [])]));
  const mergedCoins = Math.max(Number(a.coins) || 0, Number(b.coins) || 0);
  const mergedRewards = { ...(a.levelCoinRewards || {}), ...(b.levelCoinRewards || {}) };
  const mergedBoardCoins = { ...(a.collectedBoardCoinsMap || {}) };
  Object.entries(b.collectedBoardCoinsMap || {}).forEach(([k, arr]) => {
    mergedBoardCoins[k] = Array.from(new Set([...(mergedBoardCoins[k] || []), ...(Array.isArray(arr) ? arr : [])]));
  });
  const mergedOwned = Array.from(new Set([...(a.ownedItems || []), ...(b.ownedItems || [])]));
  const mergedEquipped = { ...(a.equippedCosmetics || {}), ...(b.equippedCosmetics || {}) };
  const mergedCustomRobotsMap = new Map();
  [...(Array.isArray(a.myCustomRobots) ? a.myCustomRobots : []), ...(Array.isArray(b.myCustomRobots) ? b.myCustomRobots : [])].forEach((r) => {
    if (r && r.id) mergedCustomRobotsMap.set(r.id, r);
  });
  const mergedCustomRobots = Array.from(mergedCustomRobotsMap.values()).slice(0, 60);
  const mergedEquippedCustomId = (b.equippedCustomRobotId && mergedCustomRobotsMap.has(b.equippedCustomRobotId))
    ? b.equippedCustomRobotId
    : ((a.equippedCustomRobotId && mergedCustomRobotsMap.has(a.equippedCustomRobotId)) ? a.equippedCustomRobotId : null);
  const lastIdx = Math.max(Number(a.lastLevelIndex) || 0, Number(b.lastLevelIndex) || 0);
  return {
    progress: mergedProgress,
    fastRecords: mergedFast,
    earnedBadges: mergedBadges,
    savedSolutions: mergedSolutions,
    savedCustomLevels: mergedCustom.slice(0, 100),
    savedDrafts: mergedDrafts,
    blockRecords: mergedBlockRecs,
    completedTracks: mergedTracks,
    usedBlockTypes: mergedUsedTypes,
    coins: mergedCoins,
    levelCoinRewards: mergedRewards,
    collectedBoardCoinsMap: mergedBoardCoins,
    ownedItems: mergedOwned,
    equippedCosmetics: mergedEquipped,
    myCustomRobots: mergedCustomRobots,
    equippedCustomRobotId: mergedEquippedCustomId,
    lastLevelIndex: Math.max(0, Math.min(LEVELS.length - 1, lastIdx)),
    unlockAllBlocks: a.unlockAllBlocks !== undefined ? !!a.unlockAllBlocks : !!b.unlockAllBlocks,
    lastSavedAt: new Date().toISOString(),
  };
}

async function pullAndMergeCloudUserData(user) {
  if (!fbDb || !user) return;
  fbIsPulling = true;
  // Block any gameData upload until the existing Firestore profile has finished loading
  cloudProfileLoadedUid = null;
  cloudKnownHasProgress = false;
  if (typeof window !== 'undefined') window.cloudProfileLoaded = false;
  try {
    const hadActiveLocal = !!activeUsername;
    if (hadActiveLocal) {
      flushAutoSave();
      activeUsername = '';
      safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
    }

    const docRef = fbDb.collection('users').doc(user.uid);
    const snap = await docRef.get();
    let finalData = createEmptyPlayerData();
    let nextName = user.displayName || user.email || 'Player';
    let nextAvatar = '';
    let shouldWriteInitialGameData = false;

    if (snap.exists) {
      const cloudDoc = snap.data() || {};
      let lastActiveMs = Date.now();
      const rawLast = Number(cloudDoc.lastActiveAt);
      if (Number.isFinite(rawLast) && rawLast > 0) {
        lastActiveMs = rawLast;
      } else if (cloudDoc.updatedAt && typeof cloudDoc.updatedAt.toMillis === 'function') {
        const um = Number(cloudDoc.updatedAt.toMillis());
        if (Number.isFinite(um) && um > 0) lastActiveMs = um;
      } else if (cloudDoc.gameData && cloudDoc.gameData.lastSavedAt) {
        const pm = Date.parse(cloudDoc.gameData.lastSavedAt);
        if (Number.isFinite(pm) && pm > 0) lastActiveMs = pm;
      }
      const expCheck = computeCloudAccountExpiry(cloudDoc);
      if (Number.isFinite(lastActiveMs) && lastActiveMs > 0 && (Date.now() - lastActiveMs) > expCheck.ttlDays * DAY_MS) {
        try { await docRef.delete(); } catch (delErr) { console.warn('Expired doc cleanup skipped:', delErr); }
        finalData = createEmptyPlayerData();
        nextAvatar = '';
        shouldWriteInitialGameData = true;
        if (typeof showToast === 'function' && typeof t === 'function') {
          showToast(t('fb_expired_cleared'), 5000);
        }
      } else {
        finalData = cloudDoc.gameData || createEmptyPlayerData();
        if (cloudDoc.displayName) nextName = cloudDoc.displayName;
        if (cloudDoc.avatar !== undefined) nextAvatar = String(cloudDoc.avatar || '');
        cloudKnownHasProgress = !expCheck.isEmpty;
      }
    } else if (!hadActiveLocal && typeof hasAnyGuestProgress === 'function' && hasAnyGuestProgress()) {
      finalData = snapshotCurrentPlayerData();
      nextName = studentName || user.displayName || user.email || 'Player';
      nextAvatar = playerAvatar || '';
      shouldWriteInitialGameData = true;
      cloudKnownHasProgress = hasAnyMeaningfulProgress(finalData);
    } else {
      shouldWriteInitialGameData = true;
    }

    isLoadingAccountOrLevel = true;
    if (typeof isTempGuestSession !== 'undefined') isTempGuestSession = false;
    activeUsername = '';
    safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
    studentName = nextName;
    playerAvatar = nextAvatar;
    applyPlayerDataToGlobals(finalData);
    isLoadingAccountOrLevel = false;

    // Mark profile loaded for this UID ONLY after successfully fetching & applying remote data
    cloudProfileLoadedUid = user.uid;
    if (typeof window !== 'undefined') window.cloudProfileLoaded = true;
    saveCloudLocalCache(user.uid, studentName, playerAvatar, finalData);

    if (shouldWriteInitialGameData) {
      // Only write gameData when creating a brand-new Cloud profile (or after verified TTL cleanup)
      try {
        await docRef.set({
          displayName: studentName,
          email: user.email || '',
          avatar: playerAvatar || '',
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          gameData: finalData,
        }, { merge: true });
      } catch (saveErr) {
        console.warn('Cloud profile save skipped:', saveErr);
      }
    }

    // Separate metadata heartbeat — NEVER touches or overwrites gameData!
    await updateCloudExpiryHeartbeat(docRef, { gameData: finalData, progress: finalData.progress });

    const targetIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(finalData.lastLevelIndex) || 0));
    if (typeof setSessionCookie === 'function') {
      setSessionCookie('rc_active_session', 'cloud');
      if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
    }
    document.body.classList.remove('auth-gate-active');
    if (typeof maybeShowDailyChallengeToast === 'function') maybeShowDailyChallengeToast(1200);
    document.body.style.overflow = '';
    const wScr2 = document.getElementById('welcome-screen');
    if (wScr2 && !wScr2.classList.contains('hidden')) {
      wScr2.classList.add('hidden');
    }
    const aMod2 = document.getElementById('account-modal');
    if (aMod2 && !aMod2.classList.contains('hidden')) {
      aMod2.classList.add('hidden');
    }
    if (typeof refreshAppAfterAccountChange === 'function') {
      refreshAppAfterAccountChange(targetIdx);
    } else {
      renderSavedCustomLevelsList();
      updateHeaderCounters();
      updatePlayerHeaderUI();
      loadLevel(targetIdx);
    }
    updateCloudStatusBadge('synced');
  } catch (err) {
    console.error('Cloud auth error:', err);
    // Keep the valid Firebase Auth user signed in to their Cloud profile — never fall back to Guest
    if (typeof isTempGuestSession !== 'undefined') isTempGuestSession = false;
    activeUsername = '';
    studentName = user.displayName || user.email || studentName || 'Player';
    document.body.classList.remove('auth-gate-active');
    document.body.style.overflow = '';
    if (typeof updatePlayerHeaderUI === 'function') updatePlayerHeaderUI();
    updateCloudStatusBadge('error');
  } finally {
    fbIsPulling = false;
  }
}

function scheduleCloudSync() {
  if (!isCloudSignedIn() || !fbDb || fbIsPulling || isLoadingAccountOrLevel || fbSigningOut || cloudProfileLoadedUid !== fbUser.uid) return;
  updateCloudStatusBadge('syncing');
  clearTimeout(fbSyncTimer);
  fbSyncTimer = setTimeout(() => {
    flushCloudSync();
  }, 650);
}

async function flushCloudSync() {
  clearTimeout(fbSyncTimer);
  if (!isCloudSignedIn() || !fbDb || fbIsPulling || fbSigningOut) return;
  // HARD GUARD: never upload gameData until initial remote profile load completed for this UID
  if (cloudProfileLoadedUid !== fbUser.uid) {
    console.warn('Cloud sync skipped: profile not yet loaded for UID', fbUser.uid);
    return;
  }
  try {
    const snap = snapshotCurrentPlayerData();
    const docRef = fbDb.collection('users').doc(fbUser.uid);
    const snapHasProgress = hasAnyMeaningfulProgress(snap);
    // HARD GUARD: never overwrite an active Cloud account's gameData with an empty snapshot
    if (cloudKnownHasProgress && !snapHasProgress) {
      console.warn('Blocked empty gameData overwrite for active Cloud account');
      await updateCloudExpiryHeartbeat(docRef, { gameData: snap, progress: snap.progress });
      return;
    }
    if (snapHasProgress) cloudKnownHasProgress = true;
    await docRef.set({
      displayName: studentName || fbUser.displayName || fbUser.email || 'Player',
      email: fbUser.email || '',
      avatar: playerAvatar || '',
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
      gameData: snap,
    }, { merge: true });
    await updateCloudExpiryHeartbeat(docRef, { gameData: snap, progress: snap.progress });
    saveCloudLocalCache(fbUser.uid, studentName || fbUser.displayName || fbUser.email || 'Player', playerAvatar || '', snap);
    updateCloudStatusBadge('synced');
  } catch (err) {
    console.error('Cloud sync error:', err);
    updateCloudStatusBadge('error');
  }
}

// --- تسجيل الدخول / إنشاء حساب / Google / إعادة تعيين كلمة السر ---
async function firebaseSignInEmail(email, password) {
  if (!fbEnabled || !fbAuth) throw new Error('Firebase is not configured');
  const cred = await fbAuth.signInWithEmailAndPassword(String(email).trim(), String(password));
  return cred.user;
}

async function firebaseSignUpEmail(displayName, email, password) {
  if (!fbEnabled || !fbAuth) throw new Error('Firebase is not configured');
  const cred = await fbAuth.createUserWithEmailAndPassword(String(email).trim(), String(password));
  if (displayName && cred.user && cred.user.updateProfile) {
    await cred.user.updateProfile({ displayName: String(displayName).trim() });
  }
  studentName = String(displayName || '').trim() || studentName;
  return cred.user;
}

async function firebaseSignInGoogle() {
  if (!fbEnabled || !fbAuth) throw new Error('Firebase is not configured');
  const provider = new firebase.auth.GoogleAuthProvider();
  const cred = await fbAuth.signInWithPopup(provider);
  return cred.user;
}

async function firebaseResetPassword(email) {
  if (!fbEnabled || !fbAuth) throw new Error('Firebase is not configured');
  await fbAuth.sendPasswordResetEmail(String(email).trim());
}

async function firebaseSignOut() {
  clearTimeout(fbSyncTimer);
  fbSigningOut = true;
  try {
    if (isCloudSignedIn() && fbDb && !fbIsPulling && cloudProfileLoadedUid === fbUser.uid) {
      const snap = snapshotCurrentPlayerData();
      if (!cloudKnownHasProgress || hasAnyMeaningfulProgress(snap)) {
        await fbDb.collection('users').doc(fbUser.uid).set({
          displayName: studentName || fbUser.displayName || fbUser.email || 'Player',
          email: fbUser.email || '',
          avatar: playerAvatar || '',
          updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
          gameData: snap,
        }, { merge: true });
      }
    }
    if (fbAuth) await fbAuth.signOut();
  } finally {
    fbUser = null;
    fbPrevUid = null;
    cloudProfileLoadedUid = null;
    cloudKnownHasProgress = false;
    clearCloudLocalCache();
    if (typeof window !== 'undefined') window.cloudProfileLoaded = false;
    fbSigningOut = false;
    updateCloudStatusBadge('local');
    updateFirebaseUIState();
    if (typeof updatePlayerHeaderUI === 'function') updatePlayerHeaderUI();
  }
}

// --- حفظ إعدادات Firebase من الواجهة (اختياري للمالك للاختبار السريع) ---
function saveFirebaseConfigFromInput(rawText) {
  try {
    let txt = String(rawText || '').trim();
    if (!txt) {
      safeSetStorage(FIREBASE_CUSTOM_CFG_KEY, null);
      showToast('Firebase config cleared', 1600);
      return false;
    }
    // يسمح بلصق كائن JSON أو نص JS مباشرة من Firebase Console
    const jsonMatch = txt.match(/\{[\s\S]*\}/);
    if (jsonMatch) txt = jsonMatch[0];
    const normalized = txt
      .replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2":')
      .replace(/'/g, '"')
      .replace(/,\s*}/g, '}');
    const parsed = JSON.parse(normalized);
    if (!parsed.apiKey || !parsed.projectId || !parsed.appId) {
      throw new Error('Missing required fields');
    }
    safeSetStorage(FIREBASE_CUSTOM_CFG_KEY, parsed);
    initFirebaseSync();
    showToast('✅ Firebase connected!', 2000);
    return true;
  } catch (e) {
    showToast('⚠️ Invalid Firebase config format', 2200);
    return false;
  }
}

// --- عدّاد البلدان العالمي الحقيقي في Firestore ---
function subscribeGlobalCountries() {
  if (!fbDb || fbCountriesUnsub) return;
  try {
    fbCountriesUnsub = fbDb.collection('stats').doc('visitedCountries').onSnapshot((doc) => {
      if (doc && doc.exists) {
        fbGlobalCountries = doc.data() || {};
        if (typeof renderVisitedCountriesPanels === 'function') renderVisitedCountriesPanels();
      }
    }, (err) => {
      console.warn('Global countries listener warning:', err);
    });
  } catch (e) {}
}

async function recordCountryVisitCloud(countryCode, countryName = '') {
  if (!fbEnabled || !fbDb) return false;
  const code = String(countryCode || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return false;
  try {
    const ref = fbDb.collection('stats').doc('visitedCountries');
    await ref.set({
      [code]: {
        code,
        name: countryName || code,
        visits: firebase.firestore.FieldValue.increment(1),
        lastAt: new Date().toISOString(),
      },
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn('recordCountryVisitCloud warning:', err);
    return false;
  }
}

// --- معالجات واجهة تسجيل الدخول السحابي داخل نافذة الترحيب ونافذة الحساب ---
async function handleCloudGoogleLogin() {
  if (!fbEnabled) {
    showToast('⚠️ Paste your Firebase config first in Account → Cloud Settings.', 2600);
    return;
  }
  try {
    if (activeUsername) {
      flushAutoSave();
      activeUsername = '';
      safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
    }
    await firebaseSignInGoogle();
    if (typeof closeWelcomeScreen === 'function') closeWelcomeScreen();
    if (typeof closeAccountModal === 'function') closeAccountModal();
    playSound('win');
  } catch (err) {
    console.error('Cloud auth error:', err);
    showToast(`⚠️ ${err.message || 'Google sign-in failed'}`, 2600);
    playSound('error');
  }
}

async function handleCloudEmailSubmit(mode, emailId, passId, nameId, statusFn) {
  const email = (document.getElementById(emailId)?.value || '').trim();
  const pass = String(document.getElementById(passId)?.value || '');
  const name = nameId ? (document.getElementById(nameId)?.value || '').trim() : '';
  if (!email || !pass) {
    statusFn('⚠️ Please enter email and password.', 'warn');
    return;
  }
  try {
    if (activeUsername) {
      flushAutoSave();
      activeUsername = '';
      safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
    }
    if (mode === 'register') {
      await firebaseSignUpEmail(name || email.split('@')[0], email, pass);
    } else {
      await firebaseSignInEmail(email, pass);
    }
    if (typeof closeWelcomeScreen === 'function') closeWelcomeScreen();
    if (typeof closeAccountModal === 'function') closeAccountModal();
    playSound('win');
  } catch (err) {
    console.error('Cloud auth error:', err);
    statusFn(`❌ ${err.message || 'Authentication error'}`, 'error');
    playSound('error');
  }
}

async function handleCloudResetPassword(emailId, statusFn) {
  const email = (document.getElementById(emailId)?.value || '').trim();
  if (!email) {
    statusFn('⚠️ Enter your email first.', 'warn');
    return;
  }
  try {
    await firebaseResetPassword(email);
    statusFn('✅ Password reset email sent!', 'ok');
  } catch (err) {
    statusFn(`❌ ${err.message || 'Could not send reset email'}`, 'error');
  }
}

function toggleCloudConfigPanel() {
  const box = document.getElementById('fb-config-box');
  if (box) box.classList.toggle('hidden');
}

function applyCloudConfigFromModal() {
  const txt = document.getElementById('fb-config-textarea')?.value || '';
  if (saveFirebaseConfigFromInput(txt)) {
    const box = document.getElementById('fb-config-box');
    if (box) box.classList.add('hidden');
  }
}

// --- إعادة تفعيل أيقونات Lucide بعد أي تحديث ديناميكي ---
function refreshLucideIcons() {
  try {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  } catch (e) {}
}
