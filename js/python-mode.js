/*****************************************************************
 * MODULE 6: وضع برمجة Python التفاعلي ثنائي الاتجاه (Zero-eval!)
 * يحوّل اللبنات ↔ كود Python حقيقي بأمان تام بدون eval() أو Function()،
 * مع رسائل أخطاء برقم السطر وأزرار إدخال سريعة للهاتف والأجهزة اللوحية.
 *****************************************************************/
let workspaceInputMode = 'blocks'; // 'blocks' | 'python'

const PY_CALL_TO_BLOCK = {
  'robot.move_forward': 'move_forward',
  'move_forward': 'move_forward',
  'robot.turn_left': 'turn_left',
  'turn_left': 'turn_left',
  'robot.turn_right': 'turn_right',
  'turn_right': 'turn_right',
  'robot.jump_forward': 'jump_forward',
  'jump_forward': 'jump_forward',
  'robot.move_if_possible': 'move_if_possible',
  'robot.if_blocked_right': 'if_blocked_right',
  'robot.if_blocked_left': 'if_blocked_left',
  'robot.if_pit_jump': 'if_pit_jump',
  'robot.toggle_switch': 'toggle_switch',
  'toggle_switch': 'toggle_switch',
  'robot.wait': 'wait',
  'wait': 'wait',
  'robot.wait_until_open': 'wait_until_open',
  'wait_until_open': 'wait_until_open',
  'robot.use_jetpack': 'fly_toggle',
  'robot.fly_toggle': 'fly_toggle',
  'robot.shoot': 'fire_weapon',
  'robot.fire_weapon': 'fire_weapon',
  'fire_weapon': 'fire_weapon',
  'f1': 'call_f1',
  'f2': 'call_f2',
};

const BLOCK_TO_PY_CALL = {
  move_forward: 'robot.move_forward()',
  turn_left: 'robot.turn_left()',
  turn_right: 'robot.turn_right()',
  jump_forward: 'robot.jump_forward()',
  move_if_possible: 'robot.move_if_possible()',
  if_blocked_right: 'robot.if_blocked_right()',
  if_blocked_left: 'robot.if_blocked_left()',
  if_pit_jump: 'robot.if_pit_jump()',
  toggle_switch: 'robot.toggle_switch()',
  wait: 'robot.wait()',
  wait_until_open: 'robot.wait_until_open()',
  fly_toggle: 'robot.use_jetpack()',
  fire_weapon: 'robot.shoot()',
  call_f1: 'f1()',
  call_f2: 'f2()',
};

function serializeBlocksToPython(blocks, indent = 0) {
  const sp = '    '.repeat(indent);
  const lines = [];
  (blocks || []).forEach((b) => {
    if (b.type === 'repeat') {
      lines.push(`${sp}for _ in range(${b.count || 2}):`);
      const inner = serializeBlocksToPython(b.children || [], indent + 1);
      lines.push(inner || `${sp}    robot.wait()`);
    } else if (b.type === 'repeat_until_goal') {
      lines.push(`${sp}while not robot.at_goal():`);
      const inner = serializeBlocksToPython(b.children || [], indent + 1);
      lines.push(inner || `${sp}    robot.move_forward()`);
    } else if (b.type === 'if_cond' || b.type === 'if_else') {
      const cond = b.cond || 'blocked';
      lines.push(`${sp}if robot.${cond}():`);
      const inner = serializeBlocksToPython(b.children || [], indent + 1);
      lines.push(inner || `${sp}    robot.wait()`);
      if (b.type === 'if_else') {
        lines.push(`${sp}else:`);
        const elInner = serializeBlocksToPython(b.elseChildren || [], indent + 1);
        lines.push(elInner || `${sp}    robot.wait()`);
      }
    } else if (BLOCK_TO_PY_CALL[b.type]) {
      lines.push(`${sp}${BLOCK_TO_PY_CALL[b.type]}`);
    }
  });
  return lines.join('\n');
}

function buildFullEditablePython() {
  const parts = [];
  if (Array.isArray(f1Blocks) && f1Blocks.length > 0) {
    parts.push('def f1():');
    parts.push(serializeBlocksToPython(f1Blocks, 1));
    parts.push('');
  }
  if (Array.isArray(f2Blocks) && f2Blocks.length > 0) {
    parts.push('def f2():');
    parts.push(serializeBlocksToPython(f2Blocks, 1));
    parts.push('');
  }
  parts.push(serializeBlocksToPython(mainBlocks, 0));
  return parts.join('\n').trim();
}

// --- محلّل Python آمن تماماً (Safe AST subset parser, ZERO eval/Function) ---
function parsePythonToBlocksSafe(srcText) {
  const rawLines = String(srcText || '').replace(/\r\n/g, '\n').split('\n');
  const mainOut = [];
  const f1Out = [];
  const f2Out = [];
  const stack = [{ indent: -1, list: mainOut, isElseAllowed: false }];

  const makeBlk = (type, extra = {}) => {
    const inst = typeof createBlockInstance === 'function' ? createBlockInstance(type) : { id: 'py_' + Date.now() + Math.random(), type };
    return { ...inst, ...extra };
  };

  for (let i = 0; i < rawLines.length; i++) {
    const lineNo = i + 1;
    const raw = rawLines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed === 'pass') continue;

    // حساب المسافة البادئة (Tabs = 4 spaces)
    const expanded = raw.replace(/\t/g, '    ');
    const indent = expanded.length - expanded.trimStart().length;

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const curFrame = stack[stack.length - 1];

    // def f1(): / def f2():
    const defM = trimmed.match(/^def\s+(f1|f2)\s*\(\s*\)\s*:$/);
    if (defM) {
      const target = defM[1] === 'f1' ? f1Out : f2Out;
      stack.push({ indent, list: target });
      continue;
    }

    // for _ in range(N):
    const forM = trimmed.match(/^for\s+\w+\s+in\s+range\s*\(\s*(\d+)\s*\)\s*:$/);
    if (forM) {
      const cnt = Math.max(1, Math.min(20, parseInt(forM[1], 10)));
      const blk = makeBlk('repeat', { count: cnt, children: [] });
      curFrame.list.push(blk);
      stack.push({ indent, list: blk.children });
      continue;
    }

    // while not robot.at_goal():
    if (/^while\s+not\s+robot\.at_goal\s*\(\s*\)\s*:$/.test(trimmed)) {
      const blk = makeBlk('repeat_until_goal', { children: [] });
      curFrame.list.push(blk);
      stack.push({ indent, list: blk.children });
      continue;
    }

    // if robot.<cond>():
    const ifM = trimmed.match(/^if\s+robot\.([a-z_]+)\s*\(\s*\)\s*:$/);
    if (ifM) {
      const blk = makeBlk('if_cond', { cond: ifM[1], children: [], elseChildren: [] });
      curFrame.list.push(blk);
      stack.push({ indent, list: blk.children, ifBlock: blk });
      continue;
    }

    // else:
    if (trimmed === 'else:') {
      const lastBlk = curFrame.list[curFrame.list.length - 1];
      if (!lastBlk || (lastBlk.type !== 'if_cond' && lastBlk.type !== 'if_else')) {
        return { ok: false, error: `${t('py_err_line')} ${lineNo}: ${t('py_err_else')}` };
      }
      lastBlk.type = 'if_else';
      if (!Array.isArray(lastBlk.elseChildren)) lastBlk.elseChildren = [];
      stack.push({ indent, list: lastBlk.elseChildren });
      continue;
    }

    // Function / method call
    const callM = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_\.]*)\s*\(\s*\)$/);
    if (callM) {
      const bType = PY_CALL_TO_BLOCK[callM[1]];
      if (!bType) {
        return { ok: false, error: `${t('py_err_line')} ${lineNo}: ${t('py_err_unknown')} '${callM[1]}()'` };
      }
      curFrame.list.push(makeBlk(bType));
      continue;
    }

    return { ok: false, error: `${t('py_err_line')} ${lineNo}: ${t('py_err_syntax')} → "${trimmed}"` };
  }

  return { ok: true, main: mainOut, f1: f1Out, f2: f2Out };
}

function setWorkspaceInputMode(mode) {
  const next = mode === 'python' ? 'python' : (mode === 'algo' ? 'algo' : 'blocks');
  if (next !== 'python' && workspaceInputMode === 'python') {
    const ok = applyEditablePythonToBlocks();
    if (!ok) return;
  }
  if (next !== 'algo' && workspaceInputMode === 'algo') {
    const algTa = document.getElementById('algo-code-textarea');
    if (algTa && algTa._algoDirty && typeof AlgoEditor !== 'undefined' && typeof AlgoEditor.syncToBlocks === 'function') {
      if (!AlgoEditor.syncToBlocks({ silent: true })) return;
    }
  }
  workspaceInputMode = next;
  ensurePythonModePanel();
  if (typeof ensureAlgoModePanel === 'function') ensureAlgoModePanel();

  const bBtn = document.getElementById('ws-mode-blocks-btn');
  const pBtn = document.getElementById('ws-mode-python-btn');
  const aBtn = document.getElementById('ws-mode-algo-btn');
  const wsList = document.getElementById('workspace-list');
  const pyBox = document.getElementById('interactive-python-wrap');
  const algoBox = document.getElementById('algo-mode-wrap');

  const idleCls = 'px-2 py-1 rounded-md text-[10px] font-black text-slate-600 hover:text-slate-900 transition';
  if (bBtn) bBtn.className = next === 'blocks' ? 'px-2 py-1 rounded-md text-[10px] font-black bg-indigo-600 text-white shadow-sm transition' : idleCls;
  if (pBtn) pBtn.className = next === 'python' ? 'px-2 py-1 rounded-md text-[10px] font-black bg-emerald-600 text-white shadow-sm transition' : idleCls;
  if (aBtn) aBtn.className = next === 'algo' ? 'px-2 py-1 rounded-md text-[10px] font-black bg-amber-500 text-white shadow-sm transition' : idleCls;

  if (wsList) wsList.classList.toggle('hidden', next !== 'blocks');
  if (pyBox) pyBox.classList.toggle('hidden', next !== 'python');
  if (algoBox) algoBox.classList.toggle('hidden', next !== 'algo');

  if (next === 'python') {
    const ta = document.getElementById('interactive-python-editor');
    if (ta) ta.value = buildFullEditablePython();
    const err = document.getElementById('interactive-python-err');
    if (err) err.classList.add('hidden');
  } else if (next === 'algo') {
    if (typeof renderAlgoModeViews === 'function') renderAlgoModeViews();
    if (typeof resetAlgoFlowchartView === 'function') requestAnimationFrame(resetAlgoFlowchartView);
  } else if (typeof renderWorkspace === 'function') {
    renderWorkspace();
  }
  playSound('click');
}

function ensurePythonModePanel() {
  if (document.getElementById('interactive-python-wrap')) return;
  const wsPanel = document.getElementById('workspace-panel');
  const wsList = document.getElementById('workspace-list');
  if (!wsPanel || !wsList) return;

  const box = document.createElement('div');
  box.id = 'interactive-python-wrap';
  box.className = 'hidden flex flex-col gap-2';
  box.innerHTML = `
    <textarea id="interactive-python-editor" dir="ltr" rows="10" spellcheck="false" placeholder="robot.move_forward()&#10;robot.turn_right()&#10;for _ in range(3):&#10;    robot.move_forward()" class="w-full rounded-xl bg-slate-950 text-emerald-300 border border-slate-700 p-3 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-400"></textarea>
    <div id="interactive-python-err" class="hidden rounded-xl bg-rose-50 border border-rose-300 text-rose-800 px-3 py-2 text-[11px] font-extrabold"></div>
    <div class="flex flex-wrap gap-1" dir="ltr">
      ${['robot.move_forward()','robot.turn_left()','robot.turn_right()','robot.jump_forward()','robot.wait()','for _ in range(3):','if robot.pit_ahead():','    '].map((s) => `<button type="button" onclick="insertPythonSnippet('${s.replace(/'/g, "\\'")}')" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-[10px] font-bold transition">${s === '    ' ? '⇥ Tab' : s}</button>`).join('')}
    </div>
    <button type="button" onclick="applyEditablePythonToBlocks()" class="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition" data-i18n="py_sync_btn">${t('py_sync_btn')}</button>
  `;
  wsList.parentNode.insertBefore(box, wsList.nextSibling);
}

function insertPythonSnippet(snippet) {
  const ta = document.getElementById('interactive-python-editor');
  if (!ta) return;
  const start = ta.selectionStart || 0;
  const end = ta.selectionEnd || start;
  const ins = snippet === '    ' ? '    ' : (start > 0 && ta.value[start - 1] !== '\n' ? '\n' + snippet : snippet);
  ta.value = ta.value.slice(0, start) + ins + ta.value.slice(end);
  ta.focus();
  ta.selectionStart = ta.selectionEnd = start + ins.length;
}

function applyEditablePythonToBlocks() {
  const ta = document.getElementById('interactive-python-editor');
  const errEl = document.getElementById('interactive-python-err');
  if (!ta) return true;
  const res = parsePythonToBlocksSafe(ta.value);
  if (!res.ok) {
    if (errEl) { errEl.textContent = `❌ ${res.error}`; errEl.classList.remove('hidden'); }
    playSound('error');
    return false;
  }
  if (errEl) errEl.classList.add('hidden');
  mainBlocks = res.main;
  if (res.f1.length > 0) f1Blocks = res.f1;
  if (res.f2.length > 0) f2Blocks = res.f2;
  if (typeof renderLivePython === 'function') renderLivePython();
  if (typeof scheduleAutoSave === 'function') scheduleAutoSave();
  showToast(t('py_synced_toast'), 1600);
  return true;
}
