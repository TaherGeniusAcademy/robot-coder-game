/*****************************************************************
 * MODULE 4: مركز مراحل المجتمع (Community Levels Hub - v48)
 * يسمح بنشر المراحل المصمّمة بعد اجتياز التحقق الإلزامي بالـ BFS (Anti-Troll Gate)،
 * وتصفّح المراحل بالأحدث أو الأكثر إعجاباً أو الأصعب مع ترجمة كاملة لجميع اللغات الـ 7.
 *****************************************************************/
const COMMUNITY_LOCAL_LIKES_KEY = 'robot_coder_v46_comm_likes';
const COMMUNITY_ROBOT_LIKES_KEY = 'robot_coder_v61_comm_robot_likes';
const MAX_COMMUNITY_LEVELS_PER_USER = 10;
const MAX_COMMUNITY_ROBOTS_PER_USER = 10;
let myPublishedLevelsCount = null;
let myPublishedRobotsCount = null;
let communityHubSection = 'levels'; // 'levels' | 'robots'
let communityFilter = 'newest'; // 'newest' | 'liked' | 'hard'
let communityRobotsFilter = 'newest'; // 'newest' | 'liked'
let communityCache = [];
let communityRobotsCache = [];

function detectMechanicsTags(grid) {
  const s = new Set();
  (grid || []).forEach((row) => row.forEach((v) => {
    if (v === 4) s.add('💎');
    if (v === 2 || v === 17) s.add('🌊');
    if (v === 5 || v === 6) s.add('⚡');
    if (v === 7 || v === 8) s.add('🔑');
    if (v === 9) s.add('🌀');
    if (v === 10) s.add('❄️');
    if (v === 11) s.add('🟫');
    if (v === 12 || v === 13 || v === 15 || v === 16) s.add('⏳');
    if (v === 14) s.add('⚙️');
    if (v === 18 || v === 19 || v === 20) s.add('🛗');
    if (v === 21 || v === 22) s.add('🚀');
    if (v === 23 || v === 24) s.add('🚁');
    if (v === 25 || v === 26) s.add('🔫');
  }));
  return Array.from(s);
}

function getAutoDifficultyLabel(plays, clears) {
  if (!plays || plays < 2) return { label: t('comm_diff_new') || 'New', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
  const rate = clears / Math.max(1, plays);
  if (rate >= 0.72) return { label: t('comm_diff_easy') || 'Easy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  if (rate >= 0.38) return { label: t('comm_diff_medium') || 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { label: t('comm_diff_hard') || 'Hard', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
}

async function publishEditorLevelToCommunity() {
  if (typeof editorGrid === 'undefined' || !editorGrid || !editorGrid.length) {
    showToast('⚠️ Open the Level Editor first!', 2200);
    return;
  }
  const titleEl = document.getElementById('custom-level-name') || document.getElementById('editor-level-title');
  const title = (titleEl && titleEl.value.trim()) || `Level by ${studentName || 'Coder'}`;
  const candidate = {
    title,
    grid: editorGrid.map((r) => [...r]),
    start: { ...editorRobot },
  };

  // بوابة التحقق الإلزامي (Anti-Troll Gate): يُمنع النشر إذا لم تكن المرحلة قابلة للحل!
  const solBundle = (typeof findPossibleSolutions === 'function')
    ? findPossibleSolutions(candidate)
    : (typeof solveLevelBFS === 'function' ? (() => { const c = solveLevelBFS(candidate); return { solvable: c.solvable, par: c.actions.length, optOps: c.optOps || c.ops || c.actions.length }; })() : { solvable: false });

  if (!solBundle.solvable) {
    showToast(t('comm_pub_fail_bfs') || '🚫 Cannot publish: level is NOT solvable (BFS check failed)!', 3400);
    playSound('error');
    return;
  }

  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    showToast(t('comm_pub_offline') || '⚠️ Connect online (Firebase) to publish to Community.', 2800);
    return;
  }

  const authorName = studentName || (typeof fbUser !== 'undefined' && fbUser && fbUser.displayName) || activeUsername || 'Coder';
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (curUid) {
    try {
      const existingCount = await fetchUserPublishedCount('community_levels', curUid);
      myPublishedLevelsCount = existingCount;
      updateCommunityQuotaBadgesUI();
      if (existingCount >= MAX_COMMUNITY_LEVELS_PER_USER) {
        showToast(t('comm_limit_levels'), 3800);
        playSound('error');
        return;
      }
    } catch (_) {}
  }
  const tags = detectMechanicsTags(candidate.grid);
  try {
    await fbDb.collection('community_levels').add({
      title,
      authorName,
      authorAvatar: playerAvatar || '',
      authorUid: curUid,
      gridJson: JSON.stringify(candidate.grid),
      start: candidate.start,
      par: Math.max(2, solBundle.par || 4),
      optOps: Math.max(1, solBundle.optOps || 4),
      mechanicsTags: tags,
      likes: 0,
      plays: 0,
      clears: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    if (typeof myPublishedLevelsCount === 'number') myPublishedLevelsCount += 1;
    updateCommunityQuotaBadgesUI();
    showToast(t('comm_pub_ok') || '🌐 Published to Community Hub!', 2600);
    playSound('win');
  } catch (err) {
    showToast(`⚠️ Publish failed: ${err.message || 'Offline'}`, 2800);
    playSound('error');
  }
}

function openCommunityHubModal(section = null) {
  ensureCommunityHubModal();
  if (section === 'robots' || section === 'levels') communityHubSection = section;
  refreshCommunityHubTranslations();
  document.getElementById('community-hub-modal').classList.remove('hidden');
  switchCommunitySection(communityHubSection);
  playSound('click');
}

function switchCommunitySection(sec) {
  communityHubSection = sec === 'robots' ? 'robots' : 'levels';
  const lvlTab = document.getElementById('comm-sec-levels');
  const botTab = document.getElementById('comm-sec-robots');
  const lvlFilters = document.getElementById('comm-levels-filters');
  const botFilters = document.getElementById('comm-robots-filters');
  const lvlList = document.getElementById('community-levels-list');
  const botList = document.getElementById('community-robots-list');

  if (lvlTab) lvlTab.className = communityHubSection === 'levels' ? 'flex-1 py-2 rounded-xl text-xs font-black bg-indigo-600 text-white shadow-sm transition' : 'flex-1 py-2 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition';
  if (botTab) botTab.className = communityHubSection === 'robots' ? 'flex-1 py-2 rounded-xl text-xs font-black bg-purple-600 text-white shadow-sm transition' : 'flex-1 py-2 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition';

  if (lvlFilters) lvlFilters.classList.toggle('hidden', communityHubSection !== 'levels');
  if (botFilters) botFilters.classList.toggle('hidden', communityHubSection !== 'robots');
  if (lvlList) lvlList.classList.toggle('hidden', communityHubSection !== 'levels');
  if (botList) botList.classList.toggle('hidden', communityHubSection !== 'robots');

  if (communityHubSection === 'robots') {
    loadAndRenderCommunityRobots(communityRobotsFilter);
  } else {
    loadAndRenderCommunityLevels(communityFilter);
  }
}

function closeCommunityHubModal() {
  const m = document.getElementById('community-hub-modal');
  if (m) m.classList.add('hidden');
}

function ensureCommunityHubModal() {
  if (document.getElementById('community-hub-modal')) return;
  const div = document.createElement('div');
  div.id = 'community-hub-modal';
  div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  div.innerHTML = `
    <div class="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-l from-sky-50 to-indigo-50 shrink-0">
        <div>
          <h3 id="comm-modal-title" class="text-base sm:text-lg font-black text-slate-900" data-i18n="comm_title">${t('comm_title')}</h3>
          <p id="comm-modal-sub" class="text-[11px] font-bold text-slate-500" data-i18n="comm_sub">${t('comm_sub')}</p>
        </div>
        <button type="button" onclick="closeCommunityHubModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="px-4 pt-2.5 pb-1.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 shrink-0">
        <button id="comm-sec-levels" type="button" onclick="switchCommunitySection('levels')" class="flex-1 py-2 rounded-xl text-xs font-black bg-indigo-600 text-white shadow-sm transition">${t('comm_sec_levels')}</button>
        <button id="comm-sec-robots" type="button" onclick="switchCommunitySection('robots')" class="flex-1 py-2 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition">${t('comm_sec_robots')}</button>
      </div>
      <div id="comm-levels-filters" class="px-4 py-2 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
        <button id="comm-tab-newest" type="button" onclick="loadAndRenderCommunityLevels('newest')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-indigo-50" data-i18n="comm_newest">${t('comm_newest')}</button>
        <button id="comm-tab-liked" type="button" onclick="loadAndRenderCommunityLevels('liked')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-rose-50" data-i18n="comm_liked">${t('comm_liked')}</button>
        <button id="comm-tab-hard" type="button" onclick="loadAndRenderCommunityLevels('hard')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-amber-50" data-i18n="comm_hard">${t('comm_hard')}</button>
        <span id="comm-levels-quota-badge" class="hidden ms-auto px-2.5 py-1 rounded-full text-[10px] font-black border bg-indigo-50 text-indigo-800 border-indigo-200"></span>
      </div>
      <div id="comm-robots-filters" class="hidden px-4 py-2 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center gap-1.5 shrink-0">
        <button id="comm-rtab-newest" type="button" onclick="loadAndRenderCommunityRobots('newest')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-purple-50">${t('comm_newest')}</button>
        <button id="comm-rtab-liked" type="button" onclick="loadAndRenderCommunityRobots('liked')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-rose-50">${t('comm_liked')}</button>
        <span id="comm-robots-quota-badge" class="hidden ms-auto px-2.5 py-1 rounded-full text-[10px] font-black border bg-purple-50 text-purple-800 border-purple-200"></span>
      </div>
      <div id="community-levels-list" class="p-4 overflow-y-auto space-y-2.5 text-xs custom-scroll flex-1"></div>
      <div id="community-robots-list" class="hidden p-4 overflow-y-auto custom-scroll flex-1"></div>
    </div>
  `;
  document.body.appendChild(div);
}

function refreshCommunityHubTranslations() {
  const set = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = t(key); };
  set('comm-modal-title', 'comm_title');
  set('comm-modal-sub', 'comm_sub');
  set('comm-sec-levels', 'comm_sec_levels');
  set('comm-sec-robots', 'comm_sec_robots');
  set('comm-tab-newest', 'comm_newest');
  set('comm-tab-liked', 'comm_liked');
  set('comm-tab-hard', 'comm_hard');
  set('comm-rtab-newest', 'comm_newest');
  set('comm-rtab-liked', 'comm_liked');
  updateCommunityQuotaBadgesUI();
}

async function fetchUserPublishedCount(collectionName, uid) {
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled) || !uid) return 0;
  const snap = await fbDb.collection(collectionName).where('authorUid', '==', uid).get();
  return snap ? snap.size : 0;
}

function updateCommunityQuotaBadgesUI() {
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  const lvlBadge = document.getElementById('comm-levels-quota-badge');
  if (lvlBadge) {
    if (curUid && typeof myPublishedLevelsCount === 'number') {
      const full = myPublishedLevelsCount >= MAX_COMMUNITY_LEVELS_PER_USER;
      lvlBadge.textContent = t('comm_my_levels_count', { n: myPublishedLevelsCount, max: MAX_COMMUNITY_LEVELS_PER_USER });
      lvlBadge.className = `ms-auto px-2.5 py-1 rounded-full text-[10px] font-black border ${full ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-indigo-50 text-indigo-800 border-indigo-200'}`;
    } else {
      lvlBadge.classList.add('hidden');
    }
  }
  const botBadge = document.getElementById('comm-robots-quota-badge');
  if (botBadge) {
    if (curUid && typeof myPublishedRobotsCount === 'number') {
      const full = myPublishedRobotsCount >= MAX_COMMUNITY_ROBOTS_PER_USER;
      botBadge.textContent = t('comm_my_robots_count', { n: myPublishedRobotsCount, max: MAX_COMMUNITY_ROBOTS_PER_USER });
      botBadge.className = `ms-auto px-2.5 py-1 rounded-full text-[10px] font-black border ${full ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-purple-50 text-purple-800 border-purple-200'}`;
    } else {
      botBadge.classList.add('hidden');
    }
  }
}

function highlightCommunityFilterTab(filter) {
  const map = { newest: 'comm-tab-newest', liked: 'comm-tab-liked', hard: 'comm-tab-hard' };
  Object.entries(map).forEach(([k, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (k === filter) {
      btn.className = 'px-3 py-1.5 rounded-xl text-[11px] font-black bg-indigo-600 text-white border border-indigo-700 shadow-sm';
    } else {
      btn.className = 'px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-slate-100 text-slate-700';
    }
  });
}

async function loadAndRenderCommunityLevels(filter = 'newest') {
  communityFilter = filter;
  highlightCommunityFilterTab(filter);
  const list = document.getElementById('community-levels-list');
  if (!list) return;
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold">${t('comm_offline')}</div>`;
    return;
  }
  list.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold">${t('comm_loading')}</div>`;
  try {
    const ref = fbDb.collection('community_levels');
    const q = filter === 'liked' ? ref.orderBy('likes', 'desc').limit(30) : ref.orderBy('createdAt', 'desc').limit(30);
    const snap = await q.get();
    communityCache = [];
    snap.forEach((doc) => {
      const d = doc.data();
      let grid = [];
      try { grid = typeof d.gridJson === 'string' ? JSON.parse(d.gridJson) : (d.grid || []); } catch (_) {}
      communityCache.push({ id: doc.id, ...d, grid });
    });
    if (filter === 'hard') {
      communityCache.sort((a, b) => ((a.clears || 0) / Math.max(1, a.plays || 1)) - ((b.clears || 0) / Math.max(1, b.plays || 1)));
    }
    renderCommunityListCards();
    const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
    if (curUid) {
      fetchUserPublishedCount('community_levels', curUid)
        .then((cnt) => { myPublishedLevelsCount = cnt; updateCommunityQuotaBadgesUI(); })
        .catch(() => {});
    }
  } catch (err) {
    list.innerHTML = `<div class="p-6 text-center text-rose-600 font-bold">${t('comm_err_load')}</div>`;
  }
}

function renderCommunityListCards() {
  const list = document.getElementById('community-levels-list');
  if (!list) return;
  if (communityCache.length === 0) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold">${t('comm_empty')}</div>`;
    return;
  }
  const likedMap = safeGetStorage(COMMUNITY_LOCAL_LIKES_KEY, {});
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  list.innerHTML = communityCache.map((lvl, idx) => {
    const diff = getAutoDifficultyLabel(lvl.plays || 0, lvl.clears || 0);
    const av = typeof buildAvatarImgHtml === 'function' ? buildAvatarImgHtml(lvl.authorAvatar, lvl.authorName, 'w-6 h-6') : '';
    const isLiked = !!likedMap[lvl.id];
    const isOwner = Boolean(curUid && lvl.authorUid && lvl.authorUid === curUid);
    const tags = (lvl.mechanicsTags || []).join(' ');
    const delBtn = isOwner
      ? `<button type="button" onclick="deleteCommunityLevel(${idx})" title="${escapeHtml(t('comm_delete'))}" aria-label="${escapeHtml(t('comm_delete'))}" class="px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-black transition">🗑️</button>`
      : '';
    return `
      <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-black text-sm text-slate-900 truncate">${escapeHtml(lvl.title || 'Community Level')}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black border ${diff.cls}">${escapeHtml(diff.label)}</span>
          </div>
          <div class="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
            ${av}<span>${escapeHtml(lvl.authorName || 'Coder')}</span>
            <span>• 🧩${lvl.par || '?'} ⚡${lvl.optOps || '?'}</span>
            <span>${tags}</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          ${delBtn}
          <button type="button" onclick="likeCommunityLevel(${idx})" class="px-2.5 py-1.5 rounded-xl border text-[11px] font-black transition ${isLiked ? 'bg-rose-500 text-white border-rose-600' : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'}">❤️ ${lvl.likes || 0}</button>
          <button type="button" onclick="playCommunityLevel(${idx})" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">${t('comm_play')}</button>
        </div>
      </div>
    `;
  }).join('');
}

async function deleteCommunityLevel(idx) {
  const lvl = communityCache[idx];
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (!lvl || !curUid || !lvl.authorUid || lvl.authorUid !== curUid) {
    showToast(t('comm_delete_err'), 2800);
    if (typeof playSound === 'function') playSound('error');
    return;
  }
  const okConfirm = typeof window !== 'undefined' && typeof window.confirm === 'function'
    ? window.confirm(t('comm_delete_confirm'))
    : false;
  if (!okConfirm) return;
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    showToast(t('comm_delete_err'), 2800);
    if (typeof playSound === 'function') playSound('error');
    return;
  }
  try {
    await fbDb.collection('community_levels').doc(lvl.id).delete();
    communityCache.splice(idx, 1);
    const likedMap = safeGetStorage(COMMUNITY_LOCAL_LIKES_KEY, {});
    if (likedMap && likedMap[lvl.id]) {
      delete likedMap[lvl.id];
      safeSetStorage(COMMUNITY_LOCAL_LIKES_KEY, likedMap);
    }
    if (typeof myPublishedLevelsCount === 'number') myPublishedLevelsCount = Math.max(0, myPublishedLevelsCount - 1);
    updateCommunityQuotaBadgesUI();
    renderCommunityListCards();
    showToast(t('comm_delete_ok'), 2600);
    if (typeof playSound === 'function') playSound('click');
  } catch (err) {
    showToast(t('comm_delete_err'), 3000);
    if (typeof playSound === 'function') playSound('error');
  }
}

async function likeCommunityLevel(idx) {
  const lvl = communityCache[idx];
  if (!lvl || !fbDb) return;
  const likedMap = safeGetStorage(COMMUNITY_LOCAL_LIKES_KEY, {});
  if (likedMap[lvl.id]) return;
  likedMap[lvl.id] = true;
  safeSetStorage(COMMUNITY_LOCAL_LIKES_KEY, likedMap);
  lvl.likes = (lvl.likes || 0) + 1;
  renderCommunityListCards();
  try {
    await fbDb.collection('community_levels').doc(lvl.id).update({ likes: firebase.firestore.FieldValue.increment(1) });
  } catch (_) {}
  playSound('gem');
}

function playCommunityLevel(idx) {
  const lvl = communityCache[idx];
  if (!lvl || !lvl.grid || !lvl.grid.length) return;
  if (fbDb) {
    fbDb.collection('community_levels').doc(lvl.id).update({ plays: firebase.firestore.FieldValue.increment(1) }).catch(() => {});
  }
  closeCommunityHubModal();
  isCustomLevelActive = true;
  activeLevelData = {
    id: `comm_${lvl.id}`,
    communityDocId: lvl.id,
    world: 5,
    title: lvl.title || 'Community Level',
    desc: `By ${lvl.authorName || 'Coder'}`,
    grid: lvl.grid.map((r) => [...r]),
    start: { ...(lvl.start || { r: 0, c: 0, dir: 0 }) },
    par: lvl.par || 6,
    optOps: lvl.optOps || 10,
  };
  setMode('play');
  if (typeof resetSolutionViewedState === 'function') resetSolutionViewedState();
  if (typeof clearCodingWorkspaceForNewLevel === 'function') clearCodingWorkspaceForNewLevel();
  else { mainBlocks = []; f1Blocks = []; f2Blocks = []; renderWorkspace(); }
  resetBoardState();
  renderGrid();
  renderWorkspace();
  sync3DBoard(true);
  playSound('click');
}

// ================================================================
// معرض نماذج الروبوتات في المجتمع (community_robots في Firestore)
// ================================================================
async function shareCustomRobotToCommunity(robotId) {
  if (typeof ensureCustomRobotsInitialized === 'function') ensureCustomRobotsInitialized();
  const list = (typeof myCustomRobots !== 'undefined' && Array.isArray(myCustomRobots)) ? myCustomRobots : [];
  const item = list.find((r) => r && r.id === robotId);
  if (!item) return;

  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    showToast(t('comm_robot_offline'), 2800);
    if (typeof playSound === 'function') playSound('error');
    return;
  }
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (!curUid) {
    showToast(t('comm_robot_login_req'), 3000);
    if (typeof playSound === 'function') playSound('error');
    return;
  }
  try {
    const existingCount = await fetchUserPublishedCount('community_robots', curUid);
    myPublishedRobotsCount = existingCount;
    updateCommunityQuotaBadgesUI();
    if (existingCount >= MAX_COMMUNITY_ROBOTS_PER_USER) {
      showToast(t('comm_limit_robots'), 3800);
      if (typeof playSound === 'function') playSound('error');
      return;
    }
  } catch (_) {}
  const authorName = studentName || (fbUser && fbUser.displayName) || activeUsername || 'Coder';
  const avatarUrl = item.avatarDataUrl || (typeof getCustomRobotDataUrl === 'function' ? getCustomRobotDataUrl(item.config) : '');
  try {
    await fbDb.collection('community_robots').add({
      name: item.name || 'Custom Bot',
      authorUid: curUid,
      authorName,
      authorAvatar: playerAvatar || '',
      config: { ...(item.config || {}) },
      avatarDataUrl: avatarUrl,
      likes: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    if (typeof myPublishedRobotsCount === 'number') myPublishedRobotsCount += 1;
    updateCommunityQuotaBadgesUI();
    showToast(t('comm_robot_shared_ok'), 2600);
    if (typeof playSound === 'function') playSound('win');
  } catch (err) {
    showToast(`${t('comm_robot_share_err')} ${err.message || ''}`, 3000);
    if (typeof playSound === 'function') playSound('error');
  }
}

function highlightCommunityRobotFilterTab(filter) {
  [['newest', 'comm-rtab-newest'], ['liked', 'comm-rtab-liked']].forEach(([k, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.className = k === filter
      ? 'px-3 py-1.5 rounded-xl text-[11px] font-black bg-purple-600 text-white border border-purple-700 shadow-sm'
      : 'px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-slate-100 text-slate-700';
  });
}

async function loadAndRenderCommunityRobots(filter = 'newest') {
  communityRobotsFilter = filter;
  highlightCommunityRobotFilterTab(filter);
  const list = document.getElementById('community-robots-list');
  if (!list) return;
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold text-xs">${t('comm_offline')}</div>`;
    return;
  }
  list.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold text-xs">${t('comm_loading')}</div>`;
  try {
    const ref = fbDb.collection('community_robots');
    const q = filter === 'liked' ? ref.orderBy('likes', 'desc').limit(40) : ref.orderBy('createdAt', 'desc').limit(40);
    const snap = await q.get();
    communityRobotsCache = [];
    snap.forEach((doc) => {
      communityRobotsCache.push({ id: doc.id, ...doc.data() });
    });
    renderCommunityRobotsGrid();
    const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
    if (curUid) {
      fetchUserPublishedCount('community_robots', curUid)
        .then((cnt) => { myPublishedRobotsCount = cnt; updateCommunityQuotaBadgesUI(); })
        .catch(() => {});
    }
  } catch (err) {
    list.innerHTML = `<div class="p-6 text-center text-rose-600 font-bold text-xs">${t('comm_err_load')}</div>`;
  }
}

function renderCommunityRobotsGrid() {
  const list = document.getElementById('community-robots-list');
  if (!list) return;
  if (communityRobotsCache.length === 0) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold text-xs">${t('comm_robots_empty')}</div>`;
    return;
  }
  const likedMap = safeGetStorage(COMMUNITY_ROBOT_LIKES_KEY, {});
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  list.innerHTML = `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">${communityRobotsCache.map((bot, idx) => {
    const imgSrc = bot.avatarDataUrl || (typeof getCustomRobotDataUrl === 'function' && bot.config ? getCustomRobotDataUrl(bot.config) : '');
    const av = typeof buildAvatarImgHtml === 'function' ? buildAvatarImgHtml(bot.authorAvatar, bot.authorName, 'w-5 h-5') : '';
    const isLiked = !!likedMap[bot.id];
    const isOwner = Boolean(curUid && bot.authorUid && bot.authorUid === curUid);
    const delBtn = isOwner
      ? `<button type="button" onclick="deleteCommunityRobot(${idx})" title="${escapeHtml(t('comm_robot_del'))}" class="px-2 py-1 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-black transition">🗑️</button>`
      : '';
    return `
      <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center gap-2">
        <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(bot.name || 'Bot')}" class="w-16 h-16 rounded-2xl border-2 border-indigo-200 shadow bg-slate-900" />
        <div class="text-xs font-black text-slate-900 truncate w-full">${escapeHtml(bot.name || 'Community Bot')}</div>
        <div class="flex items-center justify-center gap-1 text-[10px] font-bold text-slate-500 truncate w-full">${av}<span class="truncate">${escapeHtml(bot.authorName || 'Coder')}</span></div>
        <button type="button" onclick="importCommunityRobot(${idx})" class="w-full py-1.5 px-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black transition">${t('comm_robot_import_btn')}</button>
        <div class="w-full flex items-center justify-center gap-1">
          <button type="button" onclick="likeCommunityRobot(${idx})" class="flex-1 py-1 px-2 rounded-lg border text-[10px] font-black transition ${isLiked ? 'bg-rose-500 text-white border-rose-600' : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'}">❤️ ${bot.likes || 0}</button>
          ${delBtn}
        </div>
      </div>
    `;
  }).join('')}</div>`;
}

async function likeCommunityRobot(idx) {
  const bot = communityRobotsCache[idx];
  if (!bot || !fbDb) return;
  const likedMap = safeGetStorage(COMMUNITY_ROBOT_LIKES_KEY, {});
  if (likedMap[bot.id]) return;
  likedMap[bot.id] = true;
  safeSetStorage(COMMUNITY_ROBOT_LIKES_KEY, likedMap);
  bot.likes = (bot.likes || 0) + 1;
  renderCommunityRobotsGrid();
  try {
    await fbDb.collection('community_robots').doc(bot.id).update({ likes: firebase.firestore.FieldValue.increment(1) });
  } catch (_) {}
  if (typeof playSound === 'function') playSound('gem');
}

function importCommunityRobot(idx) {
  const bot = communityRobotsCache[idx];
  if (!bot || typeof importCustomRobotFromCommunity !== 'function') return;
  importCustomRobotFromCommunity(bot);
}

async function deleteCommunityRobot(idx) {
  const bot = communityRobotsCache[idx];
  const curUid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : '';
  if (!bot || !curUid || !bot.authorUid || bot.authorUid !== curUid) {
    showToast(t('comm_robot_del_err'), 2800);
    if (typeof playSound === 'function') playSound('error');
    return;
  }
  const okConfirm = typeof window !== 'undefined' && typeof window.confirm === 'function'
    ? window.confirm(t('comm_robot_del_confirm'))
    : false;
  if (!okConfirm) return;
  try {
    await fbDb.collection('community_robots').doc(bot.id).delete();
    communityRobotsCache.splice(idx, 1);
    if (typeof myPublishedRobotsCount === 'number') myPublishedRobotsCount = Math.max(0, myPublishedRobotsCount - 1);
    updateCommunityQuotaBadgesUI();
    renderCommunityRobotsGrid();
    showToast(t('comm_robot_del_ok'), 2500);
    if (typeof playSound === 'function') playSound('click');
  } catch (err) {
    showToast(t('comm_robot_del_err'), 2800);
    if (typeof playSound === 'function') playSound('error');
  }
}

window.shareCustomRobotToCommunity = shareCustomRobotToCommunity;
window.switchCommunitySection = switchCommunitySection;
window.loadAndRenderCommunityRobots = loadAndRenderCommunityRobots;
window.likeCommunityRobot = likeCommunityRobot;
window.importCommunityRobot = importCommunityRobot;
window.deleteCommunityRobot = deleteCommunityRobot;
