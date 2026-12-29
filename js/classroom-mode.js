/*****************************************************************
 * MODULE 7: وضع القسم الدراسي لأكاديمية العبقري (Genius Classroom Mode)
 * يسمح للأستاذ بإنشاء غرفة برمز قصير (GENIUS-XXXX) واختيار قائمة مراحل (3-15)،
 * ومراقبة تقدّم التلاميذ لحظياً عبر Firestore مع عرض الاسم والأفاتار والنجوم.
 *****************************************************************/
const CLASSROOM_ROOM_KEY = 'robot_coder_v46_classroom';
let activeClassroom = null; // { code, role: 'teacher'|'student', levels: [1,2,3], title }
let classroomUnsub = null;

function generateClassroomCode() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `GENIUS-${n}`;
}

function openClassroomModal() {
  ensureClassroomModal();
  refreshClassroomTranslations();
  renderClassroomModalBody('join');
  document.getElementById('classroom-modal').classList.remove('hidden');
  playSound('click');
}

function refreshClassroomTranslations() {
  const m = document.getElementById('classroom-modal');
  if (!m) return;
  [['class-lbl-title','class_title'],['class-lbl-sub','class_sub'],['class-tab-join','class_tab_join'],['class-tab-teacher','class_tab_teacher'],['class-tab-active','class_tab_dash']].forEach(([id,k]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(k);
  });
}

function closeClassroomModal() {
  const m = document.getElementById('classroom-modal');
  if (m) m.classList.add('hidden');
}

function ensureClassroomModal() {
  if (document.getElementById('classroom-modal')) return;
  const div = document.createElement('div');
  div.id = 'classroom-modal';
  div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  div.innerHTML = `
    <div class="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-l from-indigo-50 to-emerald-50 shrink-0">
        <div>
          <h3 id="class-lbl-title" class="text-base sm:text-lg font-black text-slate-900" data-i18n="class_title">${t('class_title')}</h3>
          <p id="class-lbl-sub" class="text-[11px] font-bold text-slate-500" data-i18n="class_sub">${t('class_sub')}</p>
        </div>
        <button type="button" onclick="closeClassroomModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 shrink-0">
        <button id="class-tab-join" type="button" onclick="renderClassroomModalBody('join')" class="flex-1 py-1.5 rounded-xl text-xs font-black bg-white border border-slate-200 hover:bg-emerald-50" data-i18n="class_tab_join">${t('class_tab_join')}</button>
        <button id="class-tab-teacher" type="button" onclick="renderClassroomModalBody('teacher')" class="flex-1 py-1.5 rounded-xl text-xs font-black bg-white border border-slate-200 hover:bg-indigo-50" data-i18n="class_tab_teacher">${t('class_tab_teacher')}</button>
        <button id="class-tab-active" type="button" onclick="renderClassroomModalBody('active')" class="flex-1 py-1.5 rounded-xl text-xs font-black bg-white border border-slate-200 hover:bg-sky-50" data-i18n="class_tab_dash">${t('class_tab_dash')}</button>
      </div>
      <div id="classroom-modal-body" class="p-4 overflow-y-auto space-y-3 text-xs custom-scroll flex-1"></div>
    </div>
  `;
  document.body.appendChild(div);
}

function renderClassroomModalBody(tab = 'join') {
  const body = document.getElementById('classroom-modal-body');
  if (!body) return;
  if (!activeClassroom) {
    const saved = safeGetStorage(CLASSROOM_ROOM_KEY, null);
    if (saved && saved.code) activeClassroom = saved;
  }

  if (tab === 'teacher') {
    body.innerHTML = `
      <div class="space-y-2.5">
        <label class="block font-extrabold text-slate-700 space-y-1">
          <span>${t('class_room_title')}</span>
          <input id="class-new-title" type="text" value="Genius Academy Coding Lab" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold" />
        </label>
        <label class="block font-extrabold text-slate-700 space-y-1">
          <span>${t('class_level_ids')}</span>
          <input id="class-new-levels" type="text" dir="ltr" value="1,2,3,6,7,11,16" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono" />
        </label>
        <button type="button" onclick="createClassroomRoom()" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow transition">✨ ${t('class_create_btn')}</button>
      </div>
    `;
  } else if (tab === 'active') {
    if (!activeClassroom) {
      body.innerHTML = `<div class="p-6 text-center text-slate-500 font-bold">${t('class_no_room')}</div>`;
      return;
    }
    const btns = (activeClassroom.levels || []).map((id) => `<button type="button" onclick="closeClassroomModal(); loadLevel(${Math.max(0, Math.min(LEVELS.length - 1, id - 1))});" class="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-black text-indigo-800">#${id} ${(progress && progress[id] > 0) ? '✅' : ''}</button>`).join('');
    body.innerHTML = `
      <div class="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-2">
        <div>
          <div class="font-black text-sm text-indigo-950">${escapeHtml(activeClassroom.title || activeClassroom.code)}</div>
          <div class="font-mono text-xs font-black text-indigo-700">${escapeHtml(activeClassroom.code)}</div>
        </div>
        <button type="button" onclick="leaveClassroomRoom()" class="px-3 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-black">${t('class_leave')}</button>
      </div>
      <div class="space-y-1.5">
        <div class="font-black text-slate-700">${t('class_assigned')}</div>
        <div class="flex flex-wrap gap-1.5">${btns}</div>
      </div>
      <div id="classroom-students-dash" class="space-y-1.5 pt-2 border-t border-slate-100">
        <div class="font-black text-slate-700">👥 ${t('class_live_dash')}</div>
        <div class="text-slate-400 font-bold">${t('class_connecting')}</div>
      </div>
    `;
    subscribeClassroomDashboard(activeClassroom.code);
  } else {
    body.innerHTML = `
      <div class="space-y-2.5">
        <p class="text-slate-600 font-bold">${t('class_join_desc')}</p>
        <input id="class-join-code" type="text" dir="ltr" placeholder="GENIUS-4821" class="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-center text-base font-black uppercase" />
        <button type="button" onclick="joinClassroomRoom()" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow transition">🚀 ${t('class_join_btn')}</button>
      </div>
    `;
  }
}

async function createClassroomRoom() {
  const title = (document.getElementById('class-new-title')?.value || 'Genius Class').trim();
  const rawIds = (document.getElementById('class-new-levels')?.value || '1,2,3').split(',').map((x) => parseInt(x.trim(), 10)).filter((n) => n >= 1 && n <= LEVELS.length);
  const levels = Array.from(new Set(rawIds)).slice(0, 15);
  if (levels.length === 0) { showToast(t('class_invalid_ids'), 2200); return; }
  const code = generateClassroomCode();
  activeClassroom = { code, title, levels, role: 'teacher' };
  safeSetStorage(CLASSROOM_ROOM_KEY, activeClassroom);

  if (typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled) {
    try {
      await fbDb.collection('classrooms').doc(code).set({
        code, title, levels,
        teacherName: studentName || 'Teacher',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
    } catch (_) {}
  }
  showToast(`${t('class_created_toast')} ${code}`, 3000);
  renderClassroomModalBody('active');
  playSound('win');
}

async function joinClassroomRoom() {
  const code = (document.getElementById('class-join-code')?.value || '').trim().toUpperCase();
  if (!code) return;
  let levels = [1, 2, 3, 6, 7];
  let title = code;
  if (typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled) {
    try {
      const doc = await fbDb.collection('classrooms').doc(code).get();
      if (!doc.exists) {
        showToast(t('class_not_found'), 2400);
        playSound('error');
        return;
      }
      const d = doc.data();
      if (Array.isArray(d.levels) && d.levels.length > 0) levels = d.levels;
      if (d.title) title = d.title;
    } catch (_) {
      showToast(t('class_joined_offline'), 2000);
    }
  }
  activeClassroom = { code, title, levels, role: 'student' };
  safeSetStorage(CLASSROOM_ROOM_KEY, activeClassroom);
  reportClassroomProgress();
  renderClassroomModalBody('active');
  playSound('gem');
}

function leaveClassroomRoom() {
  if (classroomUnsub) { try { classroomUnsub(); } catch (_) {} classroomUnsub = null; }
  activeClassroom = null;
  safeSetStorage(CLASSROOM_ROOM_KEY, null);
  renderClassroomModalBody('join');
}

function reportClassroomProgress() {
  if (!activeClassroom || !activeClassroom.code) return;
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) return;
  const uid = (typeof fbUser !== 'undefined' && fbUser && fbUser.uid) ? fbUser.uid : (`local_${activeUsername || 'guest'}_${(studentName || 'x').replace(/\W+/g, '')}`);
  const lvls = activeClassroom.levels || [];
  const doneCount = lvls.filter((id) => (progress && progress[id] > 0)).length;
  const starsSum = lvls.reduce((s, id) => s + (Number((progress && progress[id]) || 0)), 0);
  fbDb.collection('classrooms').doc(activeClassroom.code).collection('students').doc(uid).set({
    name: studentName || activeUsername || 'Student',
    avatar: playerAvatar || '',
    doneCount,
    totalAssigned: lvls.length,
    stars: starsSum,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  }, { merge: true }).catch(() => {});
}

function subscribeClassroomDashboard(code) {
  const dash = document.getElementById('classroom-students-dash');
  if (!dash) return;
  if (classroomUnsub) { try { classroomUnsub(); } catch (_) {} classroomUnsub = null; }
  if (!(typeof fbDb !== 'undefined' && fbDb && typeof fbEnabled !== 'undefined' && fbEnabled)) {
    dash.innerHTML = `<div class="font-black text-slate-700">👥 ${t('class_live_dash')}</div><div class="text-slate-400 font-bold">${t('class_offline_sync')}</div>`;
    return;
  }
  classroomUnsub = fbDb.collection('classrooms').doc(code).collection('students').onSnapshot((snap) => {
    const el = document.getElementById('classroom-students-dash');
    if (!el) return;
    if (snap.empty) {
      el.innerHTML = `<div class="font-black text-slate-700">👥 ${t('class_live_dash')}</div><div class="text-slate-400 font-bold">${t('class_wait_students')} (${escapeHtml(code)})...</div>`;
      return;
    }
    const rows = [];
    snap.forEach((doc) => {
      const d = doc.data();
      const av = typeof buildAvatarImgHtml === 'function' ? buildAvatarImgHtml(d.avatar, d.name, 'w-6 h-6') : '';
      rows.push(`<div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200"><div class="flex items-center gap-1.5 min-w-0">${av}<span class="font-extrabold truncate">${escapeHtml(d.name || 'Student')}</span></div><span class="font-mono text-[10px] font-black text-emerald-700 shrink-0">${d.doneCount || 0}/${d.totalAssigned || 0} • ⭐${d.stars || 0}</span></div>`);
    });
    el.innerHTML = `<div class="font-black text-slate-700">👥 ${t('class_live_dash')} (${rows.length})</div>${rows.join('')}`;
  }, () => {});
}
