/*****************************************************************
 * محرر المراحل المطوّر (تراجع/إعادة، مكتبة محلية، مشاركة برابط، BFS زمني)
 *****************************************************************/
const EDITOR_TOOLS = [
  { id: 0, label: '⬜ طريق' }, { id: 1, label: '🧱 جدار' }, { id: 2, label: '🌊 فجوة' },
  { id: 3, label: '🏁 هدف' }, { id: 4, label: '💎 جوهرة' }, { id: 5, label: '🔘 زر' },
  { id: 6, label: '⚡ ليزر' }, { id: 7, label: '🔑 مفتاح' }, { id: 8, label: '🔒 باب' },
  { id: 9, label: '🌀 بوابة' }, { id: 10, label: '❄️ جليد' }, { id: 11, label: '🟫 متصدع' },
  { id: 12, label: '🌉 جسر أفقي' }, { id: 13, label: '🌉 جسر عمودي' },
  { id: 14, label: '⚙️ قرص دوّار' }, { id: 15, label: '🔴 ليزر متقطع' },
  { id: 16, label: '🟢 ليزر عكسي' }, { id: 17, label: '🥾 حذاء قفز' },
  { id: 18, label: '🛗 مصعد منخفض' }, { id: 19, label: '🛗 مصعد مرتفع' },
  { id: 20, label: '⬆ منصة علوية' }, { id: 21, label: '🚀 محرك نفاث' },
  { id: 22, label: '🛬 منصة هبوط' }, { id: 23, label: '👾 حارس أفقي' },
  { id: 24, label: '👾 حارس عمودي' }, { id: 25, label: '🔫 سلاح ليزر' },
  { id: 26, label: '🤖 روبوت عدو' }, { id: 'R', label: '🤖 روبوت' },
];

function setMode(mode) {
  stopExecution();
  currentMode = mode;
  if (mode === 'editor') {
    document.getElementById('level-bar').classList.add('hidden');
    document.getElementById('editor-bar').classList.remove('hidden');
    const playBar = document.getElementById('play-controls-bar');
    if (playBar) playBar.classList.add('hidden');
    document.getElementById('btn-mode-editor').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition bg-white text-purple-700 shadow-sm';
    document.getElementById('btn-mode-play').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition text-slate-600';
    hideFeedback();
    renderSavedCustomLevelsList();
    renderGrid();
    updateUndoRedoButtons();
  } else {
    document.getElementById('editor-bar').classList.add('hidden');
    document.getElementById('level-bar').classList.remove('hidden');
    const playBar = document.getElementById('play-controls-bar');
    if (playBar) playBar.classList.remove('hidden');
    document.getElementById('btn-mode-play').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition bg-white text-indigo-700 shadow-sm';
    document.getElementById('btn-mode-editor').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition text-slate-600';
    if (isCustomLevelActive) resetBoardState();
    else loadLevel(currentLevelIndex);
  }
  playSound('click');
}

// --- التراجع والإعادة في المحرر ---
function captureEditorSnapshot() {
  return JSON.stringify({
    size: editorSize,
    robot: { ...editorRobot },
    grid: editorGrid.map((r) => [...r]),
  });
}

function restoreEditorSnapshot(snapStr) {
  const s = JSON.parse(snapStr);
  editorSize = s.size;
  editorRobot = { ...s.robot };
  editorGrid = s.grid.map((r) => [...r]);
  const sizeSel = document.getElementById('editor-grid-size');
  if (sizeSel) sizeSel.value = String(Math.max(5, Math.min(8, editorSize)));
  renderGrid();
}

function pushEditorUndo() {
  const snap = captureEditorSnapshot();
  if (editorUndoStack[editorUndoStack.length - 1] !== snap) {
    editorUndoStack.push(snap);
    if (editorUndoStack.length > 40) editorUndoStack.shift();
  }
  editorRedoStack = [];
  updateUndoRedoButtons();
}

function undoEditor() {
  if (currentMode !== 'editor' || editorUndoStack.length === 0) return;
  editorRedoStack.push(captureEditorSnapshot());
  restoreEditorSnapshot(editorUndoStack.pop());
  updateUndoRedoButtons();
  playSound('click');
}

function redoEditor() {
  if (currentMode !== 'editor' || editorRedoStack.length === 0) return;
  editorUndoStack.push(captureEditorSnapshot());
  restoreEditorSnapshot(editorRedoStack.pop());
  updateUndoRedoButtons();
  playSound('click');
}

function initEditorGrid(size) {
  editorSize = Number(size);
  editorGrid = Array.from({ length: editorSize }, () => Array(editorSize).fill(0));
  editorRobot = { r: editorSize - 1, c: 0, dir: 0 };
  editorGrid[0][editorSize - 1] = 3;
  editorUndoStack = [];
  editorRedoStack = [];
  updateUndoRedoButtons();
}

function resizeEditorGrid(size) {
  pushEditorUndo();
  editorSize = Number(size);
  editorGrid = Array.from({ length: editorSize }, () => Array(editorSize).fill(0));
  editorRobot = { r: editorSize - 1, c: 0, dir: 0 };
  editorGrid[0][editorSize - 1] = 3;
  renderGrid();
  playSound('click');
}

function clearEditorGrid() {
  pushEditorUndo();
  editorGrid = Array.from({ length: editorSize }, () => Array(editorSize).fill(0));
  editorRobot = { r: editorSize - 1, c: 0, dir: 0 };
  editorGrid[0][editorSize - 1] = 3;
  renderGrid();
  playSound('click');
}

function renderEditorTools() {
  const wrap = document.getElementById('editor-tools');
  wrap.innerHTML = '';
  EDITOR_TOOLS.forEach((tool) => {
    const btn = document.createElement('button');
    btn.className = `px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
      selectedEditorTool === tool.id
        ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
    }`;
    btn.textContent = getEditorToolLabel(tool.id, tool.label);
    btn.onclick = () => {
      selectedEditorTool = tool.id;
      renderEditorTools();
      playSound('click');
    };
    wrap.appendChild(btn);
  });
}

function onEditorCellClick(r, c) {
  pushEditorUndo();
  if (selectedEditorTool === 'R') {
    if (editorRobot.r === r && editorRobot.c === c) {
      editorRobot.dir = (editorRobot.dir + 1) % 4;
    } else {
      editorRobot.r = r;
      editorRobot.c = c;
      if (editorGrid[r][c] === 1 || editorGrid[r][c] === 2) editorGrid[r][c] = 0;
    }
  } else {
    if (selectedEditorTool === 3) {
      for (let i = 0; i < editorGrid.length; i++) {
        for (let j = 0; j < editorGrid[0].length; j++) {
          if (editorGrid[i][j] === 3) editorGrid[i][j] = 0;
        }
      }
    }
    editorGrid[r][c] = selectedEditorTool;
  }
  playSound('click');
  renderGrid();
}

// --- حفظ/تحميل/حذف/تصدير/استيراد "مراحلي المصممة" ---
function saveCurrentCustomLevel() {
  if (!editorGrid.some((row) => row.includes(3))) {
    showFeedback('ضع العلم 🏁 على الخريطة قبل الحفظ!', 'warn');
    playSound('error');
    return;
  }
  const nameInp = document.getElementById('custom-level-name');
  const title = ((nameInp && nameInp.value) || '').trim() || `مرحلة مخصصة ${savedCustomLevels.length + 1}`;
  const entry = {
    id: 'cl_' + Date.now(),
    title,
    createdBy: studentName || activeUsername || '',
    savedAt: new Date().toISOString(),
    start: { ...editorRobot },
    grid: editorGrid.map((r) => [...r]),
  };
  savedCustomLevels.unshift(entry);
  if (savedCustomLevels.length > 100) savedCustomLevels = savedCustomLevels.slice(0, 100);
  awardBadge('editor_creator');
  flushAutoSave({ includeDraft: false });
  if (nameInp) nameInp.value = '';
  renderSavedCustomLevelsList();
  playSound('gem');
  showFeedback(`💾 تم حفظ «${title}» في مكتبة مراحلك المصممة!`, 'ok');
}

function loadSavedCustomLevel(id) {
  const found = savedCustomLevels.find((l) => l.id === id);
  if (!found) return;
  pushEditorUndo();
  editorSize = found.grid.length;
  editorGrid = found.grid.map((r) => [...r]);
  editorRobot = { ...found.start };
  const nameInp = document.getElementById('custom-level-name');
  if (nameInp) nameInp.value = found.title || '';
  const sizeSel = document.getElementById('editor-grid-size');
  if (sizeSel) sizeSel.value = String(Math.max(5, Math.min(8, editorSize)));
  renderGrid();
  playSound('click');
  showFeedback(`📂 تم تحميل المرحلة «${found.title}».`, 'info');
}

function deleteSavedCustomLevel(id) {
  savedCustomLevels = savedCustomLevels.filter((l) => l.id !== id);
  flushAutoSave({ includeDraft: false });
  renderSavedCustomLevelsList();
  playSound('click');
}

function mergeCustomLevelsIntoLibrary(incomingLevels) {
  let addedCount = 0;
  let skippedCount = 0;
  const existingSignatures = new Set(
    (savedCustomLevels || []).map((l) => JSON.stringify({ start: l.start, grid: l.grid, title: l.title }))
  );

  for (const raw of incomingLevels) {
    const clean = sanitizeCustomLevel(raw);
    if (!clean) continue;
    const sig = JSON.stringify({ start: clean.start, grid: clean.grid, title: clean.title });
    if (existingSignatures.has(sig)) {
      skippedCount++;
      continue;
    }
    if (savedCustomLevels.some((l) => l.id === clean.id)) {
      clean.id = 'cl_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    }
    existingSignatures.add(sig);
    savedCustomLevels.unshift(clean);
    addedCount++;
  }
  if (savedCustomLevels.length > 100) savedCustomLevels = savedCustomLevels.slice(0, 100);
  return { addedCount, skippedCount };
}

function exportSingleCustomLevelFile(id) {
  const lvl = savedCustomLevels.find((l) => l.id === id);
  if (!lvl) return;
  const payload = {
    format: 'ROBOT_CUSTOM_LEVEL',
    version: 1,
    app: 'مغامرة الروبوت المبرمج',
    exportedAt: new Date().toISOString(),
    ...lvl,
  };
  const fileName = `مرحلة_${sanitizeFileName(lvl.title, 'custom_level')}.json`;
  downloadBlobFile(JSON.stringify(payload, null, 2), fileName, 'application/json');
  playSound('win');
  showFeedback(`📤 تم تصدير المرحلة «${lvl.title}» إلى الملف: ${fileName}`, 'ok');
}

function exportCurrentEditorLevelFile() {
  if (!editorGrid.some((row) => row.includes(3))) {
    showFeedback('ضع العلم 🏁 على الخريطة قبل التصدير!', 'warn');
    playSound('error');
    return;
  }
  const nameInp = document.getElementById('custom-level-name');
  const title = ((nameInp && nameInp.value) || '').trim() || 'مرحلة مخصصة';
  const payload = {
    format: 'ROBOT_CUSTOM_LEVEL',
    version: 1,
    app: 'مغامرة الروبوت المبرمج',
    exportedAt: new Date().toISOString(),
    title,
    createdBy: studentName || activeUsername || '',
    start: { ...editorRobot },
    grid: editorGrid.map((r) => [...r]),
  };
  const fileName = `مرحلة_${sanitizeFileName(title, 'custom_level')}.json`;
  downloadBlobFile(JSON.stringify(payload, null, 2), fileName, 'application/json');
  playSound('win');
  showFeedback(`📤 تم تنزيل ملف المرحلة: ${fileName}`, 'ok');
}

function exportAllCustomLevelsFile() {
  if (!savedCustomLevels || savedCustomLevels.length === 0) {
    showFeedback('لا توجد مراحل محفوظة بعد — احفظ مرحلة واحدة على الأقل ثم صدّرها.', 'warn');
    playSound('error');
    return;
  }
  const author = studentName || activeUsername || '';
  const payload = {
    format: 'ROBOT_CUSTOM_LEVELS_PACK',
    version: 1,
    app: 'مغامرة الروبوت المبرمج',
    exportedBy: author || 'غير محدد',
    exportedAt: new Date().toISOString(),
    levels: savedCustomLevels,
  };
  const namePart = author ? sanitizeFileName(author, 'player') : 'all';
  const fileName = `مراحل_${namePart}_${savedCustomLevels.length}.json`;
  downloadBlobFile(JSON.stringify(payload, null, 2), fileName, 'application/json');
  playSound('win');
  showFeedback(`📤 تم تصدير ${savedCustomLevels.length} مرحلة مصممة إلى الملف: ${fileName}`, 'ok');
}

function extractCustomLevelsFromParsedJson(parsed) {
  if (!parsed) return [];
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed.levels)) return parsed.levels;
  if (Array.isArray(parsed.customLevels)) return parsed.customLevels;
  if (parsed.grid && parsed.start) return [parsed];
  return [];
}

function handleCustomLevelsFileInput(event) {
  const file = event.target && event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const rawLevels = extractCustomLevelsFromParsedJson(parsed);
      const validLevels = rawLevels
        .map((item, idx) => sanitizeCustomLevel(item, `مرحلة مستوردة ${idx + 1}`))
        .filter(Boolean);

      if (validLevels.length === 0) {
        throw new Error('لم يُعثر على مراحل صالحة داخل الملف');
      }

      const { addedCount, skippedCount } = mergeCustomLevelsIntoLibrary(validLevels);
      flushAutoSave({ includeDraft: false });
      renderSavedCustomLevelsList();

      // تحميل المرحلة الأولى تلقائياً في المحرر لتسهيل تجربتها فوراً
      const first = validLevels[0];
      pushEditorUndo();
      editorSize = first.grid.length;
      editorGrid = first.grid.map((r) => [...r]);
      editorRobot = { ...first.start };
      const nameInp = document.getElementById('custom-level-name');
      if (nameInp) nameInp.value = first.title || '';
      const sizeSel = document.getElementById('editor-grid-size');
      if (sizeSel) sizeSel.value = String(Math.max(5, Math.min(8, editorSize)));
      renderGrid();

      playSound('win');
      const skipNote = skippedCount > 0 ? ` (تُخطّيت ${skippedCount} مكررة)` : '';
      showFeedback(`📥 تم استيراد ${addedCount} مرحلة من «${file.name}»${skipNote}!`, 'ok');
    } catch (err) {
      playSound('error');
      showFeedback('❌ تعذر استيراد ملف المراحل — تأكد أنه ملف JSON صالح تم تصديره من المحرر.', 'error');
    }
  };
  reader.onerror = () => {
    playSound('error');
    showFeedback('❌ حدث خطأ أثناء قراءة الملف من الجهاز.', 'error');
  };
  reader.readAsText(file, 'utf-8');
}

function renderSavedCustomLevelsList() {
  const list = document.getElementById('saved-custom-levels-list');
  if (!list) return;
  if (savedCustomLevels.length === 0) {
    list.innerHTML = `<div class="text-[11px] font-bold text-slate-400 py-2">${t('ed_empty_lib')}</div>`;
    return;
  }
  list.innerHTML = '';
  savedCustomLevels.forEach((lvl) => {
    const chip = document.createElement('div');
    chip.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200 text-xs font-extrabold text-purple-900';
    const authorTag = lvl.createdBy ? `<span class="text-[10px] text-purple-600/80 font-bold">• ${escapeHtml(lvl.createdBy)}</span>` : '';
    chip.innerHTML = `
      <button class="hover:underline" title="فتح في المحرر">${escapeHtml(lvl.title)} (${lvl.grid.length}×${lvl.grid[0].length}) ${authorTag}</button>
      <button class="text-emerald-600 hover:text-emerald-800 font-black" title="تشغيل المرحلة مباشرة">▶️</button>
      <button class="text-sky-600 hover:text-sky-800 font-black" title="تصدير هذه المرحلة كملف JSON">📤</button>
      <button class="text-rose-500 hover:text-rose-700 font-black" title="حذف">✕</button>
    `;
    const btns = chip.querySelectorAll('button');
    btns[0].onclick = () => loadSavedCustomLevel(lvl.id);
    btns[1].onclick = () => playCustomLevel(lvl);
    btns[2].onclick = () => exportSingleCustomLevelFile(lvl.id);
    btns[3].onclick = () => deleteSavedCustomLevel(lvl.id);
    list.appendChild(chip);
  });
}

// --- مشاركة المرحلة برابط URL ---
async function shareCustomLevelLink() {
  if (!editorGrid.some((row) => row.includes(3))) {
    showFeedback('ضع العلم 🏁 على الخريطة قبل إنشاء رابط المشاركة!', 'warn');
    return;
  }
  try {
    const nameInp = document.getElementById('custom-level-name');
    const title = ((nameInp && nameInp.value) || '').trim() || 'مرحلة مشتركة';
    const encoded = encodeSharePayload({ title, start: editorRobot, grid: editorGrid });
    const base = window.location.href.split('#')[0];
    const url = `${base}#share=${encoded}`;
    const ok = await copyTextSafe(url);
    const box = document.getElementById('json-io-box');
    const txt = document.getElementById('json-io-text');
    const applyBtn = document.getElementById('btn-json-apply');
    const dlBtn = document.getElementById('btn-json-download');
    box.classList.remove('hidden');
    applyBtn.classList.add('hidden');
    if (dlBtn) dlBtn.classList.add('hidden');
    txt.value = url;
    txt.select();
    showFeedback(ok ? '🔗 تم نسخ رابط مشاركة المرحلة بنجاح!' : '🔗 تم توليد رابط المشاركة بالأسفل — انسخه لمشاركته.', 'ok');
    playSound('click');
  } catch (e) {
    showFeedback('تعذر إنشاء رابط المشاركة لهذه المرحلة.', 'error');
  }
}

function openJsonIO(mode) {
  const box = document.getElementById('json-io-box');
  const txt = document.getElementById('json-io-text');
  const applyBtn = document.getElementById('btn-json-apply');
  const dlBtn = document.getElementById('btn-json-download');
  box.classList.remove('hidden');
  if (mode === 'export') {
    const nameInp = document.getElementById('custom-level-name');
    const title = ((nameInp && nameInp.value) || '').trim() || 'مرحلة مخصصة';
    txt.value = JSON.stringify({
      format: 'ROBOT_CUSTOM_LEVEL',
      version: 1,
      title,
      createdBy: studentName || activeUsername || '',
      start: editorRobot,
      grid: editorGrid,
    }, null, 2);
    applyBtn.classList.add('hidden');
    if (dlBtn) dlBtn.classList.remove('hidden');
    txt.select();
  } else {
    txt.value = '';
    txt.placeholder = '{"start":{"r":0,"c":0,"dir":0},"grid":[[0,0,3],...]}';
    applyBtn.classList.remove('hidden');
    if (dlBtn) dlBtn.classList.add('hidden');
  }
}

async function copyEditorJsonText() {
  const txt = document.getElementById('json-io-text');
  if (!txt || !txt.value.trim()) return;
  const ok = await copyTextSafe(txt.value);
  showToast(ok ? '✅ تم نسخ النص بنجاح!' : '⚠️ تعذر النسخ التلقائي', 1600);
  playSound('click');
}

function applyImportedJson() {
  try {
    const parsed = JSON.parse(document.getElementById('json-io-text').value);
    const rawLevels = extractCustomLevelsFromParsedJson(parsed);
    const validLevels = rawLevels
      .map((item, idx) => sanitizeCustomLevel(item, `مرحلة مستوردة ${idx + 1}`))
      .filter(Boolean);
    if (validLevels.length === 0) {
      throw new Error('صيغة JSON غير صالحة');
    }

    const first = validLevels[0];
    pushEditorUndo();
    editorSize = first.grid.length;
    editorGrid = first.grid.map((r) => [...r]);
    editorRobot = { ...first.start };
    const nameInp = document.getElementById('custom-level-name');
    if (nameInp && first.title) nameInp.value = first.title;
    document.getElementById('editor-grid-size').value = String(Math.max(5, Math.min(8, editorSize)));
    document.getElementById('json-io-box').classList.add('hidden');

    if (validLevels.length > 1) {
      const { addedCount } = mergeCustomLevelsIntoLibrary(validLevels);
      flushAutoSave({ includeDraft: false });
      renderSavedCustomLevelsList();
      showFeedback(`تم استيراد ${addedCount} مرحلة إلى مكتبة مراحلك وتحميل الأولى! ✅`, 'ok');
    } else {
      showFeedback('تم استيراد المرحلة بنجاح! ✅', 'ok');
    }
    renderGrid();
    playSound('gem');
  } catch (e) {
    showFeedback('تعذر استيراد JSON — تأكد من صحة النص المدخل ووجود علم 🏁.', 'error');
    playSound('error');
  }
}

// --- محلل BFS المطوّر (يدعم البوابات، الجليد، المتصدع، التوقيت، الأقراص، القفز) ---
function solveCustomLevelBFS(grid, start) {
  try {
    const rows = grid.length, cols = grid[0].length;
    const gems = [];
    const cracked = [];
    const portals = [];
    const enemies = [];
    let hasBoots = false;
    let hasTimed = false;
    let hasGoal = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c];
        if (t === 3) hasGoal = true;
        if (t === 4) gems.push(`${r},${c}`);
        if (t === 11) cracked.push(`${r},${c}`);
        if (t === 9) portals.push({ r, c });
        if (t === 26) enemies.push(`${r},${c}`);
        if (t === 17) hasBoots = true;
        if (t === 12 || t === 13 || t === 15 || t === 16 || t === 18 || t === 19 || t === 23 || t === 24) hasTimed = true;
      }
    }
    if (!hasGoal) return { solvable: false, reason: 'لا يوجد علم هدف 🏁 في المرحلة.', par: 8 };

    const targetGemMask = (1 << Math.min(gems.length, 10)) - 1;
    const gemIndex = {};
    gems.slice(0, 10).forEach((k, i) => { gemIndex[k] = i; });
    const crackIndex = {};
    cracked.slice(0, 8).forEach((k, i) => { crackIndex[k] = i; });
    const enemyIndex = {};
    enemies.slice(0, 8).forEach((k, i) => { enemyIndex[k] = i; });

    const tileAt = (r, c, cm, em = 0) => {
      const t = grid[r][c];
      if (t === 11) {
        const idx = crackIndex[`${r},${c}`];
        if (idx !== undefined && (cm & (1 << idx))) return 2;
      }
      if (t === 26) {
        const eIdx = enemyIndex[`${r},${c}`];
        if (eIdx !== undefined && (em & (1 << eIdx))) return 0;
      }
      return t;
    };

    const blockedAt = (r, c, dir, las, key, tick, cm, em = 0) => {
      if (r < 0 || r >= rows || c < 0 || c >= cols) return true;
      const t = tileAt(r, c, cm, em);
      if (t === 1 || t === 26) return true;
      if (t === 6 && !las) return true;
      if (t === 8 && !key) return true;
      if (t === 12 || t === 13) {
        const horiz = isBridgeHorizontal(t, tick);
        const movingHoriz = (dir === 0 || dir === 2);
        if (horiz !== movingHoriz) return true;
      }
      if (t === 15 || t === 16) {
        if (!isIntermittentLaserOpen(t, tick)) return true;
      }
      return false;
    };

    const startState = {
      r: start.r, c: start.c, dir: start.dir,
      key: 0, las: 0, jmp: hasBoots ? 0 : 1, jet: 0, fly: 0, wep: 0,
      gm: 0, cm: 0, em: 0, tp: 0, ops: '',
    };
    const sigOf = (s) => `${s.r},${s.c},${s.dir},${s.key},${s.las},${s.jmp},${s.jet},${s.fly},${s.wep},${s.gm},${s.cm},${s.em},${hasTimed ? s.tp : 0}`;
    const q = [startState];
    const visited = new Set([sigOf(startState)]);
    let explored = 0;

    while (q.length > 0 && explored < 18000) {
      explored++;
      const st = q.shift();
      if (!st.fly && grid[st.r][st.c] === 3 && st.gm === targetGemMask) {
        const runs = st.ops.match(/(.)\1*/g) || [];
        let est = 0;
        for (const run of runs) est += run.length >= 3 ? 2 : run.length;
        return {
          solvable: true,
          par: Math.max(2, Math.min(est, 16)),
          steps: st.ops.length,
        };
      }

      const d = DIR_DELTAS[st.dir];
      const actions = ['M', 'L', 'R', 'J', 'S', 'F'];
      if (st.wep && enemies.length > 0) actions.push('X');
      if (hasTimed || grid[st.r][st.c] === 14) actions.push('W');

      for (const act of actions) {
        let nr = st.r, nc = st.c, nd = st.dir, nk = st.key, nl = st.las, nj = st.jmp, njet = st.jet, nfly = st.fly, nwep = st.wep, ng = st.gm, ncm = st.cm, nem = st.em;
        const ntp = (st.tp + 1) % 2;

        if (act === 'L') {
          nd = (st.dir + 3) % 4;
        } else if (act === 'R') {
          nd = (st.dir + 1) % 4;
        } else if (act === 'W') {
          if (!nfly && tileAt(st.r, st.c, st.cm, st.em) === 14) nd = (nd + 1) % 4;
        } else if (act === 'X') {
          if (!nwep) continue;
          let sr = st.r + d.dr, sc = st.c + d.dc;
          let hit = false;
          while (sr >= 0 && sr < rows && sc >= 0 && sc < cols) {
            const tt = tileAt(sr, sc, ncm, nem);
            if (tt === 26) {
              const eIdx = enemyIndex[`${sr},${sc}`];
              if (eIdx !== undefined) { nem |= (1 << eIdx); hit = true; }
              break;
            }
            if (tt === 1 || (tt === 8 && !nk)) break;
            sr += d.dr; sc += d.dc;
          }
          if (!hit) continue;
        } else if (act === 'F') {
          if (!nfly) {
            if (!njet) continue;
            nfly = 1;
          } else {
            if (tileAt(st.r, st.c, st.cm, st.em) !== 22) continue;
            nfly = 0;
          }
        } else if (act === 'S') {
          if (nfly || tileAt(st.r, st.c, st.cm, st.em) !== 5) continue;
          nl = st.las ? 0 : 1;
        } else {
          if (act === 'M') {
            nr = st.r + d.dr; nc = st.c + d.dc;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (!nfly) {
              if (blockedAt(nr, nc, st.dir, nl, nk, st.tp, st.cm, st.em)) continue;
              if (tileAt(nr, nc, st.cm, st.em) === 2) continue;
              const curElev = getTileElevation(tileAt(st.r, st.c, st.cm, st.em), st.tp);
              const nextElev = getTileElevation(tileAt(nr, nc, st.cm, st.em), st.tp);
              if (curElev !== nextElev) continue;
            }
          } else if (act === 'J') {
            if (nfly || !nj) continue;
            const curT = tileAt(st.r, st.c, st.cm, st.em);
            if ([12, 13, 14, 18, 19, 20].includes(curT)) continue;
            const mr = st.r + d.dr, mc = st.c + d.dc;
            nr = st.r + d.dr * 2; nc = st.c + d.dc * 2;
            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            const midT = tileAt(mr, mc, st.cm, st.em);
            const landT = tileAt(nr, nc, st.cm, st.em);
            if (midT !== 2) continue;
            if ([2, 12, 13, 14, 18, 19, 20, 26].includes(landT) || blockedAt(nr, nc, st.dir, nl, nk, st.tp, st.cm, st.em)) continue;
          }

          // انهيار البلاط المتصدع خلف الروبوت
          if (!nfly && grid[st.r][st.c] === 11 && crackIndex[`${st.r},${st.c}`] !== undefined) {
            ncm |= (1 << crackIndex[`${st.r},${st.c}`]);
          }

          // التقاط العناصر
          const applyTilePickups = (rr, cc) => {
            const tt = tileAt(rr, cc, ncm, nem);
            if (!nfly && tt === 7) nk = 1;
            if (!nfly && tt === 17) nj = 1;
            if (!nfly && tt === 21) njet = 1;
            if (!nfly && tt === 25) nwep = 1;
            if (tt === 4 && gemIndex[`${rr},${cc}`] !== undefined) ng |= (1 << gemIndex[`${rr},${cc}`]);
          };
          applyTilePickups(nr, nc);

          // الانزلاق على الجليد (10)
          if (!nfly && tileAt(nr, nc, ncm, nem) === 10) {
            let fell = false;
            let guard = 0;
            while (tileAt(nr, nc, ncm, nem) === 10 && guard < 16) {
              guard++;
              const sr = nr + d.dr, sc = nc + d.dc;
              if (blockedAt(sr, sc, st.dir, nl, nk, st.tp, ncm, nem)) break;
              nr = sr; nc = sc;
              if (tileAt(nr, nc, ncm, nem) === 2) { fell = true; break; }
              applyTilePickups(nr, nc);
              const sTile = tileAt(nr, nc, ncm, nem);
              if (sTile === 9 || sTile === 3 || sTile === 14) break;
            }
            if (fell) continue;
          }

          // بوابة النقل الفوري (9)
          if (!nfly && tileAt(nr, nc, ncm, nem) === 9 && portals.length >= 2) {
            const other = portals.find((p) => p.r !== nr || p.c !== nc);
            if (other) { nr = other.r; nc = other.c; }
          }

          // القرص الدوّار (14)
          if (!nfly && tileAt(nr, nc, ncm, nem) === 14) nd = (nd + 1) % 4;
        }

        const nextState = { r: nr, c: nc, dir: nd, key: nk, las: nl, jmp: nj, jet: njet, fly: nfly, wep: nwep, gm: ng, cm: ncm, em: nem, tp: ntp, ops: st.ops + act };
        const sig = sigOf(nextState);
        if (!visited.has(sig)) {
          visited.add(sig);
          q.push(nextState);
        }
      }
    }

    return { solvable: false, reason: 'لم يُعثر على مسار صالح للهدف (تحقق من الجدران والمفاتيح والتوقيت).', par: 8 };
  } catch (e) {
    return { solvable: false, reason: 'تعذر التحقق من المرحلة.', par: 8 };
  }
}

function estimateCustomPar(grid, start) {
  return solveCustomLevelBFS(grid, start).par;
}

function checkCustomLevelSolvable() {
  const res = solveCustomLevelBFS(editorGrid, editorRobot);
  if (res.solvable) {
    showFeedback(t('msg_solvable', { s: res.steps, p: res.par }), 'ok');
    playSound('gem');
  } else {
    showFeedback(`⚠️ ${res.reason}`, 'warn');
    playSound('error');
  }
}

function playCustomLevel(customObj = null) {
  const srcGrid = customObj ? customObj.grid : editorGrid;
  const srcStart = customObj ? customObj.start : editorRobot;
  const srcTitle = (customObj && customObj.title) || 'مرحلتي المصممة';

  if (!srcGrid.some((row) => row.includes(3))) {
    showFeedback('ضع العلم 🏁 على الخريطة أولاً!', 'warn');
    playSound('error');
    return;
  }
  currentMode = 'play';
  isCustomLevelActive = true;
  if (typeof resetSolutionViewedState === 'function') resetSolutionViewedState();
  else if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = false;
  document.getElementById('editor-bar').classList.add('hidden');
  document.getElementById('level-bar').classList.remove('hidden');
  const playBar = document.getElementById('play-controls-bar');
  if (playBar) playBar.classList.remove('hidden');
  document.getElementById('custom-level-indicator').classList.remove('hidden');
  document.getElementById('custom-level-indicator').classList.add('flex');
  document.getElementById('btn-mode-play').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition bg-white text-indigo-700 shadow-sm';
  document.getElementById('btn-mode-editor').className = 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-sm font-bold transition text-slate-600';

  const solveRes = solveCustomLevelBFS(srcGrid, srcStart);
  const estPar = solveRes.par;
  activeLevelData = {
    id: 'custom', world: 1, title: srcTitle,
    desc: 'برمج الروبوت لحل اللغز الذي صممته بنفسك!',
    par: estPar, start: { ...srcStart }, grid: srcGrid.map((r) => [...r]),
  };
  document.getElementById('world-badge').textContent = t('custom_world_badge');
  document.getElementById('level-badge').textContent = t('custom_level_badge');
  document.getElementById('level-title').textContent = activeLevelData.title;
  document.getElementById('level-desc').textContent = t('custom_level_desc');
  document.getElementById('status-optimal').textContent = `0/${estPar}`;
  document.getElementById('btn-hint').classList.add('hidden');
  document.getElementById('hint-box').classList.add('hidden');
  document.getElementById('btn-load-saved-solution').classList.add('hidden');

  if (!customObj) awardBadge('editor_creator');

  mainBlocks = [];
  f1Blocks = [];
  f2Blocks = [];
  activeTab = 'main';
  activeContainerId = null;
  activeBranch = 'children';
  resetWorkspaceHistory();
  resetBoardState();
  renderPalette();
  renderWorkspace();
  if (!solveRes.solvable) {
    showFeedback('تنبيه: لم يتمكن الفاحص من إيجاد حل تلقائي لهذه المرحلة — تأكد من المسار.', 'warn');
  }
  playSound('click');
}
