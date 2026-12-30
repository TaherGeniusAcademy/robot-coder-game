/*****************************************************************
 * AlgoEditor — Interactive Algorithm Code Editor (AR / FR / EN)
 * + Smart Live Auto-Complete (Ctrl+Space / Typing / Tap-to-Insert)
 * + Dedicated Searchable Commands Guide Modal (ALL 7 Languages!)
 * - 100% safe zero-eval AST parser producing mainBlocks/f1Blocks/f2Blocks
 *****************************************************************/
(function (global) {
  'use strict';

  let algoSyntaxLang = 'auto'; // 'auto' | 'ar' | 'fr' | 'en'
  let acSelectedIdx = 0;
  let acItems = [];
  let guideSearchQuery = '';
  let guideCatFilter = 'all';

  // --- قاموس الأوامر الكامل للتحرير والإكمال التلقائي والدليل ---
  const ALGO_CMD_CATALOG = [
    // Structure
    { id: 'begin', cat: 'struct', blockType: null, ar: 'بداية', fr: 'DÉBUT', en: 'BEGIN', tpl: { ar: 'بداية\n    \nنهاية', fr: 'DÉBUT\n    \nFIN', en: 'BEGIN\n    \nEND' }, descKey: 'agd_begin' },
    { id: 'end', cat: 'struct', blockType: null, ar: 'نهاية', fr: 'FIN', en: 'END', tpl: null, descKey: 'agd_end' },
    { id: 'proc_f1', cat: 'struct', blockType: null, ar: 'إجراء f1()', fr: 'PROCÉDURE f1()', en: 'PROCEDURE f1()', tpl: { ar: 'إجراء f1()\nبداية\n    تقدم()\nنهاية_إجراء', fr: 'PROCÉDURE f1()\nDÉBUT\n    Avancer()\nFIN_PROCÉDURE', en: 'PROCEDURE f1()\nBEGIN\n    MoveForward()\nEND_PROCEDURE' }, descKey: 'agd_proc' },
    // Movement
    { id: 'move', cat: 'move', blockType: 'move_forward', ar: 'تقدم()', fr: 'Avancer()', en: 'MoveForward()', descKey: 'agd_move' },
    { id: 'left', cat: 'move', blockType: 'turn_left', ar: 'يسار()', fr: 'TournerGauche()', en: 'TurnLeft()', descKey: 'agd_left' },
    { id: 'right', cat: 'move', blockType: 'turn_right', ar: 'يمين()', fr: 'TournerDroite()', en: 'TurnRight()', descKey: 'agd_right' },
    { id: 'jump', cat: 'move', blockType: 'jump_forward', ar: 'اقفز()', fr: 'Sauter()', en: 'JumpForward()', descKey: 'agd_jump' },
    // Actions & Tools
    { id: 'wait', cat: 'act', blockType: 'wait', ar: 'انتظر()', fr: 'Attendre()', en: 'Wait()', descKey: 'agd_wait' },
    { id: 'wait_open', cat: 'act', blockType: 'wait_until_open', ar: 'انتظر_حتى_يفتح()', fr: 'AttendreOuvert()', en: 'WaitUntilOpen()', descKey: 'agd_wait_open' },
    { id: 'switch', cat: 'act', blockType: 'toggle_switch', ar: 'فعل_الزر()', fr: 'ActiverBouton()', en: 'ToggleSwitch()', descKey: 'agd_switch' },
    { id: 'laser', cat: 'act', blockType: 'fire_weapon', ar: 'اطلق_ليزر()', fr: 'TirerLaser()', en: 'ShootLaser()', descKey: 'agd_laser' },
    { id: 'jet', cat: 'act', blockType: 'fly_toggle', ar: 'طيران()', fr: 'Jetpack()', en: 'UseJetpack()', descKey: 'agd_jet' },
    // Smart Actions
    { id: 'move_if', cat: 'cond', blockType: 'move_if_possible', ar: 'تقدم_إن_أمكن()', fr: 'AvancerSiPossible()', en: 'MoveIfPossible()', descKey: 'agd_move_if' },
    { id: 'blk_r', cat: 'cond', blockType: 'if_blocked_right', ar: 'إذا_مسدود_يمين()', fr: 'SiBloqueDroite()', en: 'IfBlockedRight()', descKey: 'agd_blk_r' },
    { id: 'blk_l', cat: 'cond', blockType: 'if_blocked_left', ar: 'إذا_مسدود_يسار()', fr: 'SiBloqueGauche()', en: 'IfBlockedLeft()', descKey: 'agd_blk_l' },
    { id: 'pit_j', cat: 'cond', blockType: 'if_pit_jump', ar: 'إذا_فجوة_اقفز()', fr: 'SiFosseSauter()', en: 'IfPitJump()', descKey: 'agd_pit_j' },
    // Loops
    { id: 'repeat', cat: 'loop', blockType: 'repeat', ar: 'كرر 3 مرات', fr: 'RÉPÉTER 3 FOIS', en: 'REPEAT 3 TIMES', tpl: { ar: 'كرر 3 مرات\n    تقدم()\nنهاية_كرر', fr: 'RÉPÉTER 3 FOIS\n    Avancer()\nFIN_RÉPÉTER', en: 'REPEAT 3 TIMES\n    MoveForward()\nEND_REPEAT' }, descKey: 'agd_repeat' },
    { id: 'while', cat: 'loop', blockType: 'repeat_until_goal', ar: 'طالما ليس الهدف', fr: 'TANT_QUE NON EstAuBut() FAIRE', en: 'WHILE NOT AtGoal() DO', tpl: { ar: 'طالما ليس الهدف\n    تقدم()\nنهاية_طالما', fr: 'TANT_QUE NON EstAuBut() FAIRE\n    Avancer()\nFIN_TANT_QUE', en: 'WHILE NOT AtGoal() DO\n    MoveForward()\nEND_WHILE' }, descKey: 'agd_while' },
    // Conditions
    { id: 'if', cat: 'cond', blockType: 'if_cond', ar: 'إذا الطريق_مسدود فإن', fr: 'SI PathBlocked ALORS', en: 'IF PathBlocked THEN', tpl: { ar: 'إذا الطريق_مسدود فإن\n    يمين()\nنهاية_إذا', fr: 'SI PathBlocked ALORS\n    TournerDroite()\nFIN_SI', en: 'IF PathBlocked THEN\n    TurnRight()\nEND_IF' }, descKey: 'agd_if' },
    // Procedures
    { id: 'call_f1', cat: 'proc', blockType: 'call_f1', ar: 'f1()', fr: 'f1()', en: 'f1()', descKey: 'agd_call_f1' },
    { id: 'call_f2', cat: 'proc', blockType: 'call_f2', ar: 'f2()', fr: 'f2()', en: 'f2()', descKey: 'agd_call_f2' },
  ];

  // خريطة شاملة للمرادفات (المختصرة + الأكاديمية AR / FR / EN) -> نوع اللبنة الداخلي
  const CALL_ALIAS_MAP = {
    'تقدم': 'move_forward', 'avancer': 'move_forward', 'moveforward': 'move_forward', 'move_forward': 'move_forward',
    'يسار': 'turn_left', 'دوران_يسار': 'turn_left', 'tournergauche': 'turn_left', 'tourner_gauche': 'turn_left', 'turnleft': 'turn_left', 'turn_left': 'turn_left',
    'يمين': 'turn_right', 'دوران_يمين': 'turn_right', 'tournerdroite': 'turn_right', 'tourner_droite': 'turn_right', 'turnright': 'turn_right', 'turn_right': 'turn_right',
    'اقفز': 'jump_forward', 'sauter': 'jump_forward', 'jumpforward': 'jump_forward', 'jump_forward': 'jump_forward',
    'انتظر': 'wait', 'انتظار': 'wait', 'attendre': 'wait', 'wait': 'wait',
    'انتظر_حتى_يفتح': 'wait_until_open', 'انتظر_حتى_يُفتح': 'wait_until_open', 'attendreouvert': 'wait_until_open', 'attendre_ouverture': 'wait_until_open', 'waituntilopen': 'wait_until_open', 'wait_until_open': 'wait_until_open',
    'فعل_الزر': 'toggle_switch', 'فعّل_الزر': 'toggle_switch', 'activerbouton': 'toggle_switch', 'activer_bouton': 'toggle_switch', 'toggleswitch': 'toggle_switch', 'toggle_switch': 'toggle_switch',
    'اطلق_ليزر': 'fire_weapon', 'أطلق_ليزر': 'fire_weapon', 'tirerlaser': 'fire_weapon', 'tirer_laser': 'fire_weapon', 'shootlaser': 'fire_weapon', 'fire_weapon': 'fire_weapon',
    'طيران': 'fly_toggle', 'نفاث': 'fly_toggle', 'jetpack': 'fly_toggle', 'usejetpack': 'fly_toggle', 'fly_toggle': 'fly_toggle',
    'تقدم_إن_أمكن': 'move_if_possible', 'avancersipossible': 'move_if_possible', 'avancer_si_possible': 'move_if_possible', 'moveifpossible': 'move_if_possible', 'move_if_possible': 'move_if_possible',
    'إذا_مسدود_يمين': 'if_blocked_right', 'sibloquedroite': 'if_blocked_right', 'ifblockedright': 'if_blocked_right', 'if_blocked_right': 'if_blocked_right',
    'إذا_مسدود_يسار': 'if_blocked_left', 'sibloquegauche': 'if_blocked_left', 'ifblockedleft': 'if_blocked_left', 'if_blocked_left': 'if_blocked_left',
    'إذا_فجوة_اقفز': 'if_pit_jump', 'sifossesauter': 'if_pit_jump', 'ifpitjump': 'if_pit_jump', 'if_pit_jump': 'if_pit_jump',
    'f1': 'call_f1', 'f2': 'call_f2',
  };

  const COND_ALIAS_MAP = {
    'على_زر': 'on_switch', 'onswitch': 'on_switch', 'sur_bouton': 'on_switch', 'on_switch': 'on_switch',
    'فجوة': 'pit', 'أمامي_فجوة': 'pit', 'pitahead': 'pit', 'pit_ahead': 'pit', 'gouffre': 'pit', 'fosse_devant': 'pit', 'fossedevant': 'pit', 'pit': 'pit',
    'مسدود': 'blocked', 'الطريق_مسدود': 'blocked', 'pathblocked': 'blocked', 'chemin_bloque': 'blocked', 'cheminbloque': 'blocked', 'bloqué': 'blocked', 'bloque': 'blocked', 'blocked': 'blocked',
    'مفتوح': 'path_open', 'الطريق_مفتوح': 'path_open', 'pathopen': 'path_open', 'chemin_libre': 'path_open', 'cheminlibre': 'path_open', 'path_open': 'path_open',
    'قرص_دوار': 'on_spinner', 'على_قرص_دوار': 'on_spinner', 'على_قرص_دوّار': 'on_spinner', 'onspinner': 'on_spinner', 'on_spinner': 'on_spinner',
    'عدو': 'enemy_ahead', 'أمامي_عدو': 'enemy_ahead', 'enemyahead': 'enemy_ahead', 'enemy_ahead': 'enemy_ahead',
    'جوهرة': 'gem_ahead', 'أمامي_جوهرة': 'gem_ahead', 'gemahead': 'gem_ahead', 'gem_ahead': 'gem_ahead',
    'معي_مفتاح': 'has_key', 'haskey': 'has_key', 'has_key': 'has_key',
    'يمكن_القفز': 'can_jump', 'canjump': 'can_jump', 'can_jump': 'can_jump',
    'عند_الهدف': 'on_goal', 'atgoal': 'on_goal', 'au_but': 'on_goal', 'estaubut': 'on_goal', 'on_goal': 'on_goal',
    'أمامي_جدار': 'wall_ahead', 'wall_ahead': 'wall_ahead',
    'معي_نفاث': 'can_fly', 'can_fly': 'can_fly',
    'أطير_الآن': 'is_flying', 'is_flying': 'is_flying',
    'معي_سلاح': 'has_weapon', 'has_weapon': 'has_weapon',
    'منصة_هبوط': 'on_landing', 'on_landing': 'on_landing',
  };

  function getActiveSyntax() {
    if (algoSyntaxLang === 'ar' || algoSyntaxLang === 'fr' || algoSyntaxLang === 'en') return algoSyntaxLang;
    const lg = (typeof currentLang !== 'undefined' ? currentLang : 'ar');
    if (lg === 'ar') return 'ar';
    if (lg === 'fr') return 'fr';
    return 'en';
  }

  function setAlgoSyntaxLang(lang) {
    algoSyntaxLang = (lang === 'ar' || lang === 'fr' || lang === 'en') ? lang : 'auto';
    renderAlgoEditorToggleUI();
    renderQuickSnippets();
    const ta = document.getElementById('algo-code-textarea');
    const hlWrap = document.getElementById('algo-hl-shell');
    const preEl = document.getElementById('algo-hl-pre');
    if (ta) {
      const dir = getActiveSyntax() === 'ar' ? 'rtl' : 'ltr';
      ta.dir = dir;
      if (hlWrap) hlWrap.dir = dir;
      if (preEl) preEl.dir = dir;
      ta.value = serializeWorkspaceToAlgoCode(getActiveSyntax());
      ta._algoDirty = false;
      syncAlgoHighlight();
    }
    if (typeof playSound === 'function') playSound('click');
  }

  function serializeBlockList(list, syn, indent = 1, lineMap = null, linesAcc = null) {
    const sp = '    '.repeat(indent);
    const out = linesAcc || [];
    const pushLine = (txt, blkId = null) => {
      if (lineMap && blkId) lineMap[blkId] = out.length;
      out.push(txt);
    };
    (list || []).forEach((b) => {
      if (!b) return;
      if (b.type === 'repeat') {
        const n = Math.max(1, Math.min(20, Number(b.count) || 2));
        pushLine(`${sp}${syn === 'ar' ? `كرر ${n} مرات` : syn === 'fr' ? `RÉPÉTER ${n} FOIS` : `REPEAT ${n} TIMES`}`, b.id);
        serializeBlockList(b.children || [], syn, indent + 1, lineMap, out);
        pushLine(`${sp}${syn === 'ar' ? 'نهاية_كرر' : syn === 'fr' ? 'FIN_RÉPÉTER' : 'END_REPEAT'}`);
      } else if (b.type === 'repeat_until_goal') {
        pushLine(`${sp}${syn === 'ar' ? 'طالما ليس الهدف' : syn === 'fr' ? 'TANT_QUE NON EstAuBut() FAIRE' : 'WHILE NOT AtGoal() DO'}`, b.id);
        serializeBlockList(b.children || [], syn, indent + 1, lineMap, out);
        pushLine(`${sp}${syn === 'ar' ? 'نهاية_طالما' : syn === 'fr' ? 'FIN_TANT_QUE' : 'END_WHILE'}`);
      } else if (b.type === 'if_cond' || b.type === 'if_else') {
        const cKey = b.cond || 'blocked';
        pushLine(`${sp}${syn === 'ar' ? `إذا ${cKey} فإن` : syn === 'fr' ? `SI ${cKey} ALORS` : `IF ${cKey} THEN`}`, b.id);
        serializeBlockList(b.children || [], syn, indent + 1, lineMap, out);
        if (b.type === 'if_else') {
          pushLine(`${sp}${syn === 'ar' ? 'وإلا' : syn === 'fr' ? 'SINON' : 'ELSE'}`);
          serializeBlockList(b.elseChildren || [], syn, indent + 1, lineMap, out);
        }
        pushLine(`${sp}${syn === 'ar' ? 'نهاية_إذا' : syn === 'fr' ? 'FIN_SI' : 'END_IF'}`);
      } else {
        const cmd = ALGO_CMD_CATALOG.find((c) => c.blockType === b.type);
        const call = cmd ? cmd[syn] : `${b.type}()`;
        pushLine(`${sp}${call}`, b.id);
      }
    });
    return out;
  }

  function serializeWorkspaceWithMap(syn = getActiveSyntax()) {
    const f1 = (typeof f1Blocks !== 'undefined' && Array.isArray(f1Blocks)) ? f1Blocks : [];
    const f2 = (typeof f2Blocks !== 'undefined' && Array.isArray(f2Blocks)) ? f2Blocks : [];
    const main = (typeof mainBlocks !== 'undefined' && Array.isArray(mainBlocks)) ? mainBlocks : [];
    const lines = [];
    const lineMap = {};
    lines.push(syn === 'ar' ? 'خوارزمية مغامرة_الروبوت' : syn === 'fr' ? 'ALGORITHME Robot_Aventure' : 'ALGORITHM Robot_Adventure');
    if (f1.length > 0) {
      lines.push(syn === 'ar' ? 'إجراء f1()' : syn === 'fr' ? 'PROCÉDURE f1()' : 'PROCEDURE f1()');
      lines.push(syn === 'ar' ? 'بداية' : syn === 'fr' ? 'DÉBUT' : 'BEGIN');
      serializeBlockList(f1, syn, 1, lineMap, lines);
      lines.push(syn === 'ar' ? 'نهاية_إجراء' : syn === 'fr' ? 'FIN_PROCÉDURE' : 'END_PROCEDURE');
    }
    if (f2.length > 0) {
      lines.push(syn === 'ar' ? 'إجراء f2()' : syn === 'fr' ? 'PROCÉDURE f2()' : 'PROCEDURE f2()');
      lines.push(syn === 'ar' ? 'بداية' : syn === 'fr' ? 'DÉBUT' : 'BEGIN');
      serializeBlockList(f2, syn, 1, lineMap, lines);
      lines.push(syn === 'ar' ? 'نهاية_إجراء' : syn === 'fr' ? 'FIN_PROCÉDURE' : 'END_PROCEDURE');
    }
    lines.push(syn === 'ar' ? 'بداية' : syn === 'fr' ? 'DÉBUT' : 'BEGIN');
    serializeBlockList(main, syn, 1, lineMap, lines);
    lines.push(syn === 'ar' ? 'نهاية' : syn === 'fr' ? 'FIN' : 'END');
    return { text: lines.join('\n'), lineMap };
  }

  function serializeWorkspaceToAlgoCode(syn = getActiveSyntax()) {
    return serializeWorkspaceWithMap(syn).text;
  }

  // --- محلّل خوارزميات آمن تماماً (Zero eval / Zero Function) يدعم الصيغة الموحدة + الأكاديمية AR / FR / EN ---
  function parseAlgoCodeToBlocksSafe(src) {
    const rawLines = String(src || '').replace(/\r\n/g, '\n').split('\n');
    const mainOut = [];
    const f1Out = [];
    const f2Out = [];
    let hasF1 = false;
    let hasF2 = false;
    let curTarget = mainOut;
    const stack = [{ kind: 'root', list: mainOut }];
    const makeBlk = (type, extra = {}) => {
      const base = typeof createBlockInstance === 'function' ? createBlockInstance(type) : { id: 'alg_' + Date.now() + Math.random().toString(36).slice(2, 6), type };
      return { ...base, ...extra };
    };

    const tr = typeof t === 'function' ? t : (k) => k;
    for (let i = 0; i < rawLines.length; i++) {
      const lineNo = i + 1;
      const line = rawLines[i].trim();
      if (!line || line.startsWith('//') || line.startsWith('#')) continue;
      if (/^(?:خوارزمية|ALGORITHME|ALGORITHM)(?:\s|$)/i.test(line)) continue;
      if (/^(?:متغيرات|VARIABLES)(?:\s|$)/i.test(line) || /^i\s*:/i.test(line)) continue;
      if (/^(بداية|DÉBUT|DEBUT|BEGIN)$/i.test(line)) continue;

      const procM = line.match(/^(?:إجراء|PROCÉDURE|PROCEDURE)\s+(f1|f2)\s*\(\s*\)$/i);
      if (procM) {
        const pn = procM[1].toLowerCase();
        if (pn === 'f1') hasF1 = true;
        if (pn === 'f2') hasF2 = true;
        curTarget = pn === 'f1' ? f1Out : f2Out;
        stack.length = 0;
        stack.push({ kind: 'proc', list: curTarget });
        continue;
      }
      if (/^(نهاية_إجراء|FIN_PROCÉDURE|FIN_PROCEDURE|END_PROCEDURE)$/i.test(line)) {
        curTarget = mainOut;
        stack.length = 0;
        stack.push({ kind: 'root', list: mainOut });
        continue;
      }
      if (/^(نهاية|FIN|END)$/i.test(line)) continue;

      // REPEAT / RÉPÉTER / POUR / FOR / كرر / من أجل
      const repM = line.match(/^(?:كرر\s+(\d+)(?:\s*مرات?|\s*مرة)?|من\s+أجل\s+\w+\s+من\s+1\s+إلى\s+(\d+)\s+افعل|R[ÉE]P[ÉE]TER\s+(\d+)\s+FOIS|POUR\s+\w+\s+DE\s+1\s+[ÀA]\s+(\d+)\s+FAIRE|REPEAT\s+(\d+)\s+TIMES|FOR\s+\w+\s+(?:FROM|=)\s*1\s+TO\s+(\d+)\s+DO)$/i);
      if (repM) {
        const n = Math.max(1, Math.min(20, parseInt(repM[1] || repM[2] || repM[3] || repM[4] || repM[5] || repM[6], 10)));
        const blk = makeBlk('repeat', { count: n, children: [] });
        stack[stack.length - 1].list.push(blk);
        stack.push({ kind: 'repeat', list: blk.children, blk });
        continue;
      }
      if (/^(نهاية_كرر|نهاية_من_أجل|FIN_R[ÉE]P[ÉE]TER|FIN_POUR|END_REPEAT|END_FOR)$/i.test(line)) {
        if (stack.length > 1) stack.pop();
        continue;
      }

      // WHILE / TANT_QUE / طالما
      if (/^(?:طالما|TANT[\s_]?QUE|WHILE)(?:\s|$)/i.test(line)) {
        const blk = makeBlk('repeat_until_goal', { children: [] });
        stack[stack.length - 1].list.push(blk);
        stack.push({ kind: 'while', list: blk.children, blk });
        continue;
      }
      if (/^(نهاية_طالما|FIN_TANT[\s_]?QUE|END_WHILE)$/i.test(line)) {
        if (stack.length > 1) stack.pop();
        continue;
      }

      // IF / SI / إذا (يدعم optional robot. / الروبوت. و () حول الشرط)
      const ifM = line.match(/^(?:إذا|SI|IF)\s*\(?\s*(?:(?:الروبوت|robot)\.)?([^\s\)\(]+)\s*(?:\(\s*\))?\s*\)?\s*(?:فإن|ALORS|THEN)$/i);
      if (ifM) {
        const rawCond = ifM[1].toLowerCase().replace(/[^a-z0-9_\u0600-\u06ff]/g, '');
        const condKey = COND_ALIAS_MAP[rawCond] || COND_ALIAS_MAP[ifM[1].toLowerCase()] || 'blocked';
        const blk = makeBlk('if_cond', { cond: condKey, children: [], elseChildren: [] });
        stack[stack.length - 1].list.push(blk);
        stack.push({ kind: 'if', list: blk.children, blk });
        continue;
      }
      if (/^(وإلا|SINON|ELSE)$/i.test(line)) {
        const top = stack[stack.length - 1];
        if (!top || top.kind !== 'if' || !top.blk) {
          return { ok: false, error: `${tr('py_err_line')} ${lineNo}: ${tr('py_err_else')}` };
        }
        top.blk.type = 'if_else';
        top.list = top.blk.elseChildren;
        continue;
      }
      if (/^(نهاية_إذا|FIN_SI|END_IF)$/i.test(line)) {
        if (stack.length > 1) stack.pop();
        continue;
      }

      // Function / Action call (يدعم المختصر + الروبوت.أمر() + robot.cmd() + استدعاء f1() / APPELER f1())
      const callM = line.match(/^(?:(?:استدعاء|APPELER|CALL)\s+)?(?:(?:الروبوت|robot)\.)?([a-zA-Z0-9_\u0600-\u06ff\u064e-\u0652]+)\s*\(\s*\)$/i);
      if (callM) {
        const rawFn = callM[1];
        const key = rawFn.toLowerCase();
        const plainKey = key.replace(/[\u064b-\u0652]/g, '');
        const bType = CALL_ALIAS_MAP[key] || CALL_ALIAS_MAP[rawFn] || CALL_ALIAS_MAP[plainKey];
        if (!bType) {
          return { ok: false, error: `${tr('py_err_line')} ${lineNo}: ${tr('py_err_unknown')} '${rawFn}()'` };
        }
        stack[stack.length - 1].list.push(makeBlk(bType));
        continue;
      }

      return { ok: false, error: `${tr('py_err_line')} ${lineNo}: ${tr('py_err_syntax')} → "${line}"` };
    }

    return { ok: true, main: mainOut, f1: f1Out, f2: f2Out, hasF1, hasF2 };
  }

  function applyAlgoCodeToBlocks(opts = {}) {
    const ta = document.getElementById('algo-code-textarea');
    const errEl = document.getElementById('algo-editor-err');
    if (!ta) return true;
    const res = parseAlgoCodeToBlocksSafe(ta.value);
    if (!res.ok) {
      if (errEl) { errEl.textContent = `❌ ${res.error}`; errEl.classList.remove('hidden'); }
      if (typeof playSound === 'function') playSound('error');
      return false;
    }
    if (errEl) errEl.classList.add('hidden');
    if (typeof pushWorkspaceUndo === 'function' && !opts.silent) pushWorkspaceUndo();
    if (typeof mainBlocks !== 'undefined') mainBlocks = res.main;
    if ((res.hasF1 || res.f1.length > 0) && typeof f1Blocks !== 'undefined') f1Blocks = res.f1;
    if ((res.hasF2 || res.f2.length > 0) && typeof f2Blocks !== 'undefined') f2Blocks = res.f2;
    ta._algoDirty = false;
    if (typeof renderWorkspace === 'function') renderWorkspace();
    else {
      if (typeof renderLivePython === 'function') renderLivePython();
      if (typeof renderAlgoModeViews === 'function') renderAlgoModeViews();
      if (typeof scheduleAutoSave === 'function') scheduleAutoSave();
    }
    if (!opts.silent && typeof showToast === 'function') showToast(t('algo_synced_toast'), 1700);
    return true;
  }

  // --- واجهة محرر الخوارزمية + الإكمال التلقائي ---
  function renderAlgoEditorToggleUI() {
    const syn = getActiveSyntax();
    ['ar', 'fr', 'en'].forEach((k) => {
      const b = document.getElementById(`algo-syn-btn-${k}`);
      if (!b) return;
      b.className = k === syn
        ? 'px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black transition'
        : 'px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black transition';
    });
  }

  // --- تلوين نحوي فوري بأسلوب VS Code (Zero CDN / Zero eval) ---
  function escHl(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightAlgoLine(rawLine) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return `<span class="hl-cmt">${escHl(rawLine)}</span>`;
    }
    // توحيد فحص التعليق المضمّن في نهاية السطر
    let codePart = rawLine;
    let cmtPart = '';
    const cIdx = rawLine.indexOf('//');
    if (cIdx !== -1) {
      codePart = rawLine.slice(0, cIdx);
      cmtPart = `<span class="hl-cmt">${escHl(rawLine.slice(cIdx))}</span>`;
    }
    const tokenRe = /(\b(?:f1|f2|F1|F2)\s*\(\s*\)|(?:تقدم_إن_أمكن|إذا_مسدود_يمين|إذا_مسدود_يسار|إذا_فجوة_اقفز|انتظر_حتى_يفتح|فعل_الزر|اطلق_ليزر|دوران_يمين|دوران_يسار|نهاية_إجراء|نهاية_كرر|نهاية_من_أجل|نهاية_طالما|نهاية_إذا|الطريق_مسدود|الطريق_مفتوح|أمامي_فجوة|أمامي_عدو|على_زر|الروبوت|خوارزمية|متغيرات|استدعاء|إجراء|بداية|نهاية|طالما|مرات|كرر|ليس|الهدف|إذا|فإن|وإلا|تقدم|يسار|يمين|اقفز|انتظر|انتظار|طيران|نفاث|أجل|إلى|افعل|من)|[A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ0-9_]*|\d+|[():,.])/g;

    const KW_STRUCT = /^(ALGORITHM|BEGIN|END|PROCEDURE|END_PROCEDURE|DEF|VARIABLES|ALGORITHME|DÉBUT|DEBUT|FIN|PROCÉDURE|FIN_PROCÉDURE|FIN_PROCEDURE|استدعاء|APPELER|CALL|خوارزمية|متغيرات|إجراء|بداية|نهاية|نهاية_إجراء)$/i;
    const KW_LOOP = /^(REPEAT|TIMES|END_REPEAT|WHILE|DO|END_WHILE|FOR|FROM|TO|END_FOR|RÉPÉTER|REPETER|FOIS|FIN_RÉPÉTER|FIN_REPETER|POUR|DE|À|A|FAIRE|FIN_POUR|TANT_QUE|TANTQUE|FIN_TANT_QUE|كرر|مرات|نهاية_كرر|نهاية_من_أجل|من|أجل|إلى|افعل|طالما|نهاية_طالما)$/i;
    const KW_COND = /^(IF|THEN|ELSE|END_IF|NOT|AND|OR|SI|ALORS|SINON|FIN_SI|NON|ET|OU|إذا|فإن|وإلا|نهاية_إذا|ليس)$/i;
    const KW_PROC = /^(f1|f2|F1|F2)\s*\(\s*\)$/;
    const KW_CMD = /^(MoveForward|TurnLeft|TurnRight|JumpForward|Wait|WaitUntilOpen|ToggleSwitch|ShootLaser|UseJetpack|MoveIfPossible|IfBlockedRight|IfBlockedLeft|IfPitJump|move_forward|turn_left|turn_right|jump_forward|Avancer|TournerGauche|TournerDroite|Sauter|Attendre|AttendreOuvert|ActiverBouton|TirerLaser|Jetpack|AvancerSiPossible|SiBloqueDroite|SiBloqueGauche|SiFosseSauter|tourner_gauche|tourner_droite|تقدم|يسار|يمين|دوران_يسار|دوران_يمين|اقفز|انتظر|انتظار|انتظر_حتى_يفتح|فعل_الزر|اطلق_ليزر|طيران|نفاث|تقدم_إن_أمكن|إذا_مسدود_يمين|إذا_مسدود_يسار|إذا_فجوة_اقفز)$/i;
    const KW_SENS = /^(AtGoal|PathBlocked|PathOpen|PitAhead|OnSwitch|OnSpinner|EnemyAhead|GemAhead|HasKey|CanJump|pit_ahead|EstAuBut|CheminBloque|CheminLibre|FosseDevant|SurBouton|الطريق_مسدود|الطريق_مفتوح|أمامي_فجوة|أمامي_عدو|على_زر|الهدف|الروبوت|robot)$/i;

    let out = '';
    let lastIdx = 0;
    let m;
    while ((m = tokenRe.exec(codePart)) !== null) {
      if (m.index > lastIdx) out += escHl(codePart.slice(lastIdx, m.index));
      const tok = m[0];
      if (KW_PROC.test(tok)) out += `<span class="hl-proc">${escHl(tok)}</span>`;
      else if (KW_STRUCT.test(tok)) out += `<span class="hl-struct">${escHl(tok)}</span>`;
      else if (KW_LOOP.test(tok)) out += `<span class="hl-loop">${escHl(tok)}</span>`;
      else if (KW_COND.test(tok)) out += `<span class="hl-cond">${escHl(tok)}</span>`;
      else if (KW_CMD.test(tok)) out += `<span class="hl-cmd">${escHl(tok)}</span>`;
      else if (KW_SENS.test(tok)) out += `<span class="hl-sens">${escHl(tok)}</span>`;
      else if (/^\d+$/.test(tok)) out += `<span class="hl-num">${escHl(tok)}</span>`;
      else if (/^[():,]$/.test(tok)) out += `<span class="hl-punc">${escHl(tok)}</span>`;
      else out += escHl(tok);
      lastIdx = tokenRe.lastIndex;
    }
    if (lastIdx < codePart.length) out += escHl(codePart.slice(lastIdx));
    return out + cmtPart;
  }

  function syncAlgoScroll() {
    const ta = document.getElementById('algo-code-textarea');
    const gutterEl = document.getElementById('algo-line-gutter');
    const preEl = document.getElementById('algo-hl-pre');
    if (!ta) return;
    if (preEl) {
      preEl.scrollTop = ta.scrollTop;
      preEl.scrollLeft = ta.scrollLeft;
    }
    if (gutterEl) gutterEl.scrollTop = ta.scrollTop;
  }

  function syncAlgoHighlight() {
    const ta = document.getElementById('algo-code-textarea');
    const codeEl = document.getElementById('algo-hl-code');
    const gutterEl = document.getElementById('algo-line-gutter');
    const preEl = document.getElementById('algo-hl-pre');
    if (!ta || !codeEl) return;
    if (preEl && ta.dir) preEl.dir = ta.dir;
    const lines = String(ta.value || '').split('\n');
    codeEl.innerHTML = lines.map(highlightAlgoLine).join('\n') + (ta.value.endsWith('\n') ? '\n\u200b' : '');
    if (gutterEl) {
      const activeLine = String(ta.value.slice(0, ta.selectionStart || 0)).split('\n').length;
      gutterEl.innerHTML = lines.map((_, i) => `<div id="algo-editor-lnum-${i}" class="${i + 1 === activeLine ? 'algo-gutter-active' : ''}">${i + 1}</div>`).join('');
    }
    syncAlgoScroll();
  }

  function mountAlgoEditorInsidePanel() {
    const wrap = document.getElementById('algo-mode-wrap');
    if (!wrap || document.getElementById('algo-editor-container')) return;
    const box = document.createElement('div');
    box.id = 'algo-editor-container';
    box.className = 'space-y-1.5';
    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-lg border border-slate-200">
          <button id="algo-syn-btn-ar" type="button" onclick="AlgoEditor.setSyntax('ar')">AR</button>
          <button id="algo-syn-btn-fr" type="button" onclick="AlgoEditor.setSyntax('fr')">FR</button>
          <button id="algo-syn-btn-en" type="button" onclick="AlgoEditor.setSyntax('en')">EN</button>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" onclick="AlgoEditor.openGuide()" class="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] font-black transition" data-i18n="algo_guide_btn">${t('algo_guide_btn')}</button>
          <button type="button" onclick="AlgoEditor.syncToBlocks()" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black transition" data-i18n="algo_sync_btn">${t('algo_sync_btn')}</button>
        </div>
      </div>
      <div class="relative">
        <div id="algo-hl-shell" class="algo-hl-shell flex rounded-xl border border-slate-700 overflow-hidden bg-[#0b1220]">
          <div id="algo-line-gutter" class="algo-line-gutter select-none shrink-0" aria-hidden="true"></div>
          <div class="algo-hl-editor-wrap relative flex-1 min-w-0">
            <pre id="algo-hl-pre" class="algo-hl-pre" aria-hidden="true"><code id="algo-hl-code"></code></pre>
            <textarea id="algo-code-textarea" rows="8" spellcheck="false" autocomplete="off" autocapitalize="off" class="algo-hl-textarea"></textarea>
          </div>
        </div>
        <div id="algo-ac-popup" class="hidden absolute z-40 left-2 right-2 bottom-full mb-1 max-h-44 overflow-y-auto rounded-xl bg-slate-900 border border-amber-400/70 shadow-2xl p-1 space-y-0.5 text-[11px]"></div>
      </div>
      <div id="algo-editor-err" class="hidden rounded-xl bg-rose-50 border border-rose-300 text-rose-800 px-3 py-1.5 text-[11px] font-extrabold"></div>
      <div id="algo-quick-snippets" class="flex flex-wrap gap-1"></div>
    `;
    const mountTarget = document.getElementById('algo-editor-mount') || wrap;
    mountTarget.appendChild(box);
    renderAlgoEditorToggleUI();
    renderQuickSnippets();
    bindAlgoEditorEvents();
    const ta = document.getElementById('algo-code-textarea');
    const hlWrap = document.getElementById('algo-hl-shell');
    const preEl = document.getElementById('algo-hl-pre');
    if (ta) {
      const dir = getActiveSyntax() === 'ar' ? 'rtl' : 'ltr';
      ta.dir = dir;
      if (hlWrap) hlWrap.dir = dir;
      if (preEl) preEl.dir = dir;
      ta.value = serializeWorkspaceToAlgoCode(getActiveSyntax());
      syncAlgoHighlight();
    }
  }

  function renderQuickSnippets() {
    const bar = document.getElementById('algo-quick-snippets');
    if (!bar) return;
    const syn = getActiveSyntax();
    const chipsBySyn = {
      ar: [
        { id: 'move', lbl: 'تقدم()', dot: '#38bdf8' },
        { id: 'left', lbl: 'يسار()', dot: '#38bdf8' },
        { id: 'right', lbl: 'يمين()', dot: '#38bdf8' },
        { id: 'jump', lbl: 'اقفز()', dot: '#38bdf8' },
        { id: 'repeat', lbl: 'كرر 3 مرات', dot: '#fbbf24' },
        { id: 'if', lbl: 'إذا الطريق_مسدود فإن', dot: '#fb7185' },
        { id: 'while', lbl: 'طالما ليس الهدف', dot: '#fbbf24' },
        { id: 'call_f1', lbl: 'f1()', dot: '#f472b6' },
      ],
      fr: [
        { id: 'move', lbl: 'Avancer()', dot: '#38bdf8' },
        { id: 'left', lbl: 'TournerGauche()', dot: '#38bdf8' },
        { id: 'right', lbl: 'TournerDroite()', dot: '#38bdf8' },
        { id: 'jump', lbl: 'Sauter()', dot: '#38bdf8' },
        { id: 'repeat', lbl: 'RÉPÉTER 3 FOIS', dot: '#fbbf24' },
        { id: 'if', lbl: 'SI CheminBloque() ALORS', dot: '#fb7185' },
        { id: 'while', lbl: 'TANT_QUE NON EstAuBut() FAIRE', dot: '#fbbf24' },
        { id: 'call_f1', lbl: 'F1()', dot: '#f472b6' },
      ],
      en: [
        { id: 'move', lbl: 'MoveForward()', dot: '#38bdf8' },
        { id: 'left', lbl: 'TurnLeft()', dot: '#38bdf8' },
        { id: 'right', lbl: 'TurnRight()', dot: '#38bdf8' },
        { id: 'jump', lbl: 'JumpForward()', dot: '#38bdf8' },
        { id: 'repeat', lbl: 'REPEAT 3 TIMES', dot: '#fbbf24' },
        { id: 'if', lbl: 'IF PathBlocked() THEN', dot: '#fb7185' },
        { id: 'while', lbl: 'WHILE NOT AtGoal() DO', dot: '#fbbf24' },
        { id: 'call_f1', lbl: 'F1()', dot: '#f472b6' },
      ],
    };
    const list = chipsBySyn[syn] || chipsBySyn.en;
    bar.innerHTML = list.map((ch) =>
      `<button type="button" onclick="AlgoEditor.insertCmd('${ch.id}')" class="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-100 font-mono text-[10px] font-bold transition inline-flex items-center gap-1 border" style="border-color:${ch.dot}66"><span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${ch.dot}"></span><span>${ch.lbl}</span></button>`
    ).join('');
  }

  function getCurrentWordToken(ta) {
    const pos = ta.selectionStart || 0;
    const before = ta.value.slice(0, pos);
    const m = before.match(/([a-zA-Z0-9_\u0600-\u06ff]+)$/);
    return m ? { word: m[1], start: pos - m[1].length, end: pos } : { word: '', start: pos, end: pos };
  }

  function updateAutoComplete(force = false) {
    const ta = document.getElementById('algo-code-textarea');
    const pop = document.getElementById('algo-ac-popup');
    if (!ta || !pop) return;
    const tok = getCurrentWordToken(ta);
    if (!force && tok.word.length < 1) {
      pop.classList.add('hidden');
      acItems = [];
      return;
    }
    const q = tok.word.toLowerCase();
    const syn = getActiveSyntax();
    acItems = ALGO_CMD_CATALOG.filter((c) => {
      if (!q) return true;
      return c.ar.toLowerCase().includes(q) || c.fr.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.id.includes(q);
    }).slice(0, 7);

    if (acItems.length === 0) {
      pop.classList.add('hidden');
      return;
    }
    acSelectedIdx = 0;
    pop.innerHTML = acItems.map((c, idx) => `
      <button type="button" onmousedown="event.preventDefault(); AlgoEditor.pickAC(${idx})" class="w-full text-start px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 transition ${idx === acSelectedIdx ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40' : 'text-slate-200 hover:bg-slate-800'}">
        <span class="font-mono font-black truncate">${c[syn]}</span>
        <span class="text-[10px] text-slate-400 truncate max-w-[55%]">${typeof t === 'function' ? t(c.descKey) : ''}</span>
      </button>
    `).join('');
    pop.classList.remove('hidden');
  }

  function insertTextAtCursor(ta, text, replaceStart = null, replaceEnd = null) {
    const s = replaceStart !== null ? replaceStart : (ta.selectionStart || 0);
    const e = replaceEnd !== null ? replaceEnd : (ta.selectionEnd || s);
    ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
    ta.focus();
    ta.selectionStart = ta.selectionEnd = s + text.length;
    syncAlgoHighlight();
  }

  function pickAC(idx) {
    const ta = document.getElementById('algo-code-textarea');
    const pop = document.getElementById('algo-ac-popup');
    const item = acItems[idx];
    if (!ta || !item) return;
    const tok = getCurrentWordToken(ta);
    const syn = getActiveSyntax();
    const ins = (item.tpl && item.tpl[syn]) ? item.tpl[syn] : item[syn];
    insertTextAtCursor(ta, ins, tok.start, tok.end);
    if (pop) pop.classList.add('hidden');
    acItems = [];
  }

  function insertCmdById(id) {
    const ta = document.getElementById('algo-code-textarea');
    const item = ALGO_CMD_CATALOG.find((c) => c.id === id);
    if (!ta || !item) return;
    const syn = getActiveSyntax();
    const ins = (item.tpl && item.tpl[syn]) ? item.tpl[syn] : item[syn];
    const prefix = ta.value && !ta.value.endsWith('\n') ? '\n' : '';
    insertTextAtCursor(ta, prefix + ins);
    if (typeof closeAlgoGuideModal === 'function') closeAlgoGuideModal();
    if (typeof playSound === 'function') playSound('click');
  }

  function bindAlgoEditorEvents() {
    const ta = document.getElementById('algo-code-textarea');
    if (!ta || ta._acBound) return;
    ta._acBound = true;
    ta.addEventListener('input', () => { ta._algoDirty = true; syncAlgoHighlight(); updateAutoComplete(false); });
    ta.addEventListener('scroll', syncAlgoScroll);
    ta.addEventListener('click', () => syncAlgoHighlight());
    ta.addEventListener('keyup', () => syncAlgoHighlight());
    ta.addEventListener('keydown', (e) => {
      const pop = document.getElementById('algo-ac-popup');
      const open = pop && !pop.classList.contains('hidden') && acItems.length > 0;
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        updateAutoComplete(true);
        return;
      }
      if (!open) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        acSelectedIdx = (acSelectedIdx + 1) % acItems.length;
        Array.from(pop.children).forEach((el, i) => {
          el.classList.toggle('bg-amber-500/25', i === acSelectedIdx);
          el.classList.toggle('text-amber-200', i === acSelectedIdx);
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        acSelectedIdx = (acSelectedIdx - 1 + acItems.length) % acItems.length;
        Array.from(pop.children).forEach((el, i) => {
          el.classList.toggle('bg-amber-500/25', i === acSelectedIdx);
          el.classList.toggle('text-amber-200', i === acSelectedIdx);
        });
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        pickAC(acSelectedIdx);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        pop.classList.add('hidden');
      }
    });
  }

  // --- دليل أوامر الخوارزمية المترجم لجميع اللغات الـ 7 (#algo-guide-modal) ---
  function openAlgoGuideModal() {
    ensureAlgoGuideModal();
    refreshAlgoGuideTranslations();
    renderAlgoGuideList();
    document.getElementById('algo-guide-modal').classList.remove('hidden');
    if (typeof playSound === 'function') playSound('click');
  }

  function closeAlgoGuideModal() {
    const m = document.getElementById('algo-guide-modal');
    if (m) m.classList.add('hidden');
  }

  function ensureAlgoGuideModal() {
    if (document.getElementById('algo-guide-modal')) return;
    const div = document.createElement('div');
    div.id = 'algo-guide-modal';
    div.className = 'hidden fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
    div.innerHTML = `
      <div class="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2 bg-gradient-to-l from-indigo-50 to-amber-50 shrink-0">
          <div>
            <h3 id="agd-title" class="text-base sm:text-lg font-black text-slate-900"></h3>
            <p id="agd-sub" class="text-[11px] font-bold text-slate-500"></p>
          </div>
          <button type="button" onclick="AlgoEditor.closeGuide()" class="w-9 h-9 rounded-xl bg-white border border-slate-200 font-black">✕</button>
        </div>
        <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 space-y-2 shrink-0">
          <input id="agd-search-inp" type="search" oninput="AlgoEditor.setSearch(this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white" />
          <div id="agd-cats" class="flex flex-wrap gap-1"></div>
        </div>
        <div id="agd-list" class="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs custom-scroll flex-1"></div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function refreshAlgoGuideTranslations() {
    const tr = typeof t === 'function' ? t : (k) => k;
    const set = (id, k) => { const el = document.getElementById(id); if (el) el.textContent = tr(k); };
    set('agd-title', 'algo_guide_title');
    set('agd-sub', 'algo_guide_sub');
    const inp = document.getElementById('agd-search-inp');
    if (inp) inp.placeholder = tr('algo_guide_search_ph');
    const catsEl = document.getElementById('agd-cats');
    if (catsEl) {
      const cats = [
        ['all', 'agd_cat_all'], ['struct', 'agd_cat_struct'], ['move', 'agd_cat_move'],
        ['act', 'agd_cat_act'], ['loop', 'agd_cat_loop'], ['cond', 'agd_cat_cond'], ['proc', 'agd_cat_proc'],
      ];
      catsEl.innerHTML = cats.map(([k, lk]) => `<button type="button" onclick="AlgoEditor.setCat('${k}')" class="px-2.5 py-1 rounded-xl text-[11px] font-black border transition ${guideCatFilter === k ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'}">${tr(lk)}</button>`).join('');
    }
    renderAlgoEditorToggleUI();
    renderQuickSnippets();
    renderAlgoGuideList();
    syncAlgoHighlight();
  }

  function renderAlgoGuideList() {
    const listEl = document.getElementById('agd-list');
    if (!listEl) return;
    const tr = typeof t === 'function' ? t : (k) => k;
    const q = guideSearchQuery.trim().toLowerCase();
    const filtered = ALGO_CMD_CATALOG.filter((c) => {
      if (guideCatFilter !== 'all' && c.cat !== guideCatFilter) return false;
      if (!q) return true;
      return c.ar.toLowerCase().includes(q) || c.fr.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || tr(c.descKey).toLowerCase().includes(q);
    });
    listEl.innerHTML = filtered.map((c) => `
      <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2">
        <div class="space-y-1.5">
          <div class="flex flex-wrap gap-1 font-mono text-[10px] font-black">
            <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">AR: ${c.ar}</span>
            <span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900">FR: ${c.fr}</span>
            <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">EN: ${c.en}</span>
          </div>
          <p class="text-[11px] font-bold text-slate-700 leading-relaxed">${tr(c.descKey)}</p>
        </div>
        <button type="button" onclick="AlgoEditor.insertCmd('${c.id}')" class="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">${tr('algo_guide_insert')}</button>
      </div>
    `).join('');
  }

  global.AlgoEditor = {
    catalog: ALGO_CMD_CATALOG,
    setSyntax: setAlgoSyntaxLang,
    getActiveSyntax,
    serialize: serializeWorkspaceToAlgoCode,
    serializeWithMap: serializeWorkspaceWithMap,
    parseSafe: parseAlgoCodeToBlocksSafe,
    syncToBlocks: applyAlgoCodeToBlocks,
    syncHighlight: syncAlgoHighlight,
    mount: mountAlgoEditorInsidePanel,
    insertCmd: insertCmdById,
    pickAC,
    openGuide: openAlgoGuideModal,
    closeGuide: closeAlgoGuideModal,
    setSearch: (q) => { guideSearchQuery = String(q || ''); renderAlgoGuideList(); },
    setCat: (c) => { guideCatFilter = c; refreshAlgoGuideTranslations(); },
    refreshTranslations: refreshAlgoGuideTranslations,
  };
  global.openAlgoGuideModal = openAlgoGuideModal;
  global.closeAlgoGuideModal = closeAlgoGuideModal;
})(typeof window !== 'undefined' ? window : globalThis);
