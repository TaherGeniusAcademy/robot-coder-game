/*****************************************************************
 * MODULE 4: مركز مراحل المجتمع (Community Levels Hub)
 * يسمح بنشر المراحل المصمّمة بعد اجتياز التحقق الإلزامي بالـ BFS (Anti-Troll Gate)،
 * وتصفّح المراحل بالأحدث أو الأكثر إعجاباً مع تقييم الصعوبة تلقائياً ودعم Offline.
 *****************************************************************/
const COMMUNITY_LOCAL_LIKES_KEY = 'robot_coder_v46_comm_likes';
let communityFilter = 'newest'; // 'newest' | 'liked' | 'hard'
let communityCache = [];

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
  if (!plays || plays < 2) return { label: 'New', cls: 'bg-sky-50 text-sky-700 border-sky-200' };
  const rate = clears / Math.max(1, plays);
  if (rate >= 0.72) return { label: 'Easy', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  if (rate >= 0.38) return { label: 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  return { label: 'Hard', cls: 'bg-rose-50 text-rose-700 border-rose-200' };
}

async function publishEditorLevelToCommunity() {
  if (typeof editorGrid === 'undefined' || !editorGrid || !editorGrid.length) {
    showToast('⚠️ Open the Level Editor first!', 2200);
    return;
  }
  const titleEl = document.getElementById('editor-level-title');
  const title = (titleEl && titleEl.value.trim()) || `Level by ${studentName || 'Coder'}`;
  const candidate = {
    title,
    grid: editorGrid.map((r) => [...r]),
    start: { ...editorRobot },
  };

  // بوابة التحقق الإلزامي (Anti-Troll Gate): يُمنع النشر إذا لم تكن المرحلة قابلة للحل!
  const check = typeof solveLevelBFS === 'function' ? solveLevelBFS(candidate) : { solvable: false };
  if (!check.solvable) {
    showToast('🚫 Cannot publish: level is NOT solvable (BFS check failed)!', 3400);
    playSound('error');
    return;
  }

  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    showToast('⚠️ Connect online (Firebase) to publish to Community.', 2800);
    return;
  }

  const authorName = studentName || (typeof fbUser !== 'undefined' && fbUser && fbUser.displayName) || activeUsername || 'Coder';
  const tags = detectMechanicsTags(candidate.grid);
  try {
    await fbDb.collection('community_levels').add({
      title,
      authorName,
      authorAvatar: playerAvatar || '',
      authorUid: (typeof fbUser !== 'undefined' && fbUser) ? fbUser.uid : '',
      gridJson: JSON.stringify(candidate.grid),
      start: candidate.start,
      par: Math.max(2, typeof compressActionsToBlocks === 'function' ? countCompressedBlocks(compressActionsToBlocks(check.actions)) : check.actions.length),
      optOps: Math.max(1, check.ops),
      mechanicsTags: tags,
      likes: 0,
      plays: 0,
      clears: 0,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });
    showToast('🌐 Published to Community Hub!', 2600);
    playSound('win');
  } catch (err) {
    showToast(`⚠️ Publish failed: ${err.message || 'Offline'}`, 2800);
    playSound('error');
  }
}

function openCommunityHubModal() {
  ensureCommunityHubModal();
  document.getElementById('community-hub-modal').classList.remove('hidden');
  loadAndRenderCommunityLevels(communityFilter);
  playSound('click');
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
          <h3 class="text-base sm:text-lg font-black text-slate-900" data-i18n="comm_title">🌐 مركز مراحل المجتمع</h3>
          <p class="text-[11px] font-bold text-slate-500">BFS-verified community puzzles worldwide!</p>
        </div>
        <button type="button" onclick="closeCommunityHubModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="loadAndRenderCommunityLevels('newest')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-indigo-50">🕒 Newest</button>
        <button type="button" onclick="loadAndRenderCommunityLevels('liked')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-rose-50">❤️ Most Liked</button>
        <button type="button" onclick="loadAndRenderCommunityLevels('hard')" class="px-3 py-1.5 rounded-xl text-[11px] font-black bg-white border border-slate-200 hover:bg-amber-50">🔥 Hardest</button>
      </div>
      <div id="community-levels-list" class="p-4 overflow-y-auto space-y-2.5 text-xs custom-scroll flex-1"></div>
    </div>
  `;
  document.body.appendChild(div);
}

async function loadAndRenderCommunityLevels(filter = 'newest') {
  communityFilter = filter;
  const list = document.getElementById('community-levels-list');
  if (!list) return;
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold">📡 Offline — connect to the internet to browse Community Levels.</div>`;
    return;
  }
  list.innerHTML = `<div class="p-6 text-center text-slate-400 font-bold">Loading community puzzles...</div>`;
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
  } catch (err) {
    list.innerHTML = `<div class="p-6 text-center text-rose-600 font-bold">⚠️ Could not load community levels (offline or permissions).</div>`;
  }
}

function renderCommunityListCards() {
  const list = document.getElementById('community-levels-list');
  if (!list) return;
  if (communityCache.length === 0) {
    list.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold">No community levels yet — publish the first one from the Level Editor! 🛠️</div>`;
    return;
  }
  const likedMap = safeGetStorage(COMMUNITY_LOCAL_LIKES_KEY, {});
  list.innerHTML = communityCache.map((lvl, idx) => {
    const diff = getAutoDifficultyLabel(lvl.plays || 0, lvl.clears || 0);
    const av = typeof buildAvatarImgHtml === 'function' ? buildAvatarImgHtml(lvl.authorAvatar, lvl.authorName, 'w-6 h-6') : '';
    const isLiked = !!likedMap[lvl.id];
    const tags = (lvl.mechanicsTags || []).join(' ');
    return `
      <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-black text-sm text-slate-900 truncate">${escapeHtml(lvl.title || 'Community Level')}</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-black border ${diff.cls}">${diff.label}</span>
          </div>
          <div class="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
            ${av}<span>${escapeHtml(lvl.authorName || 'Coder')}</span>
            <span>• 🧩${lvl.par || '?'} ⚡${lvl.optOps || '?'}</span>
            <span>${tags}</span>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="likeCommunityLevel(${idx})" class="px-2.5 py-1.5 rounded-xl border text-[11px] font-black transition ${isLiked ? 'bg-rose-500 text-white border-rose-600' : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'}">❤️ ${lvl.likes || 0}</button>
          <button type="button" onclick="playCommunityLevel(${idx})" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">▶️ Play</button>
        </div>
      </div>
    `;
  }).join('');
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
  if (typeof clearCodingWorkspaceForNewLevel === 'function') clearCodingWorkspaceForNewLevel();
  else { mainBlocks = []; f1Blocks = []; f2Blocks = []; renderWorkspace(); }
  resetBoardState();
  renderGrid();
  renderWorkspace();
  sync3DBoard(true);
  playSound('click');
}
