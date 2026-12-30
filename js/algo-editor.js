/**
 * ============================================================================
 *  Programmer Robot Adventure — Pro IDE Algorithm Editor (js/algo-editor.js)
 *  Zero-CDN | Pixel-Perfect Selection | BiDi RTL/LTR | Undo/Redo Stack
 *  Live Diagnostics | Auto-Indent | Smart Auto-Complete | Two-Way Block Sync
 *  + Full 7-Language Searchable 21-Command Guide Modal
 * ============================================================================
 */
(function (globalScope) {
  'use strict';

  const LINE_HEIGHT_PX = 24;
  const PADDING_TOP_PX = 12;

  // Helpers reading/writing live top-level lexical bindings from state.js/i18n.js
  function getMainBlocks() {
    return typeof mainBlocks !== 'undefined' ? mainBlocks : (globalScope.mainBlocks || []);
  }
  function getF1Blocks() {
    return typeof f1Blocks !== 'undefined' ? f1Blocks : (globalScope.f1Blocks || []);
  }
  function getF2Blocks() {
    return typeof f2Blocks !== 'undefined' ? f2Blocks : (globalScope.f2Blocks || []);
  }
  function getUiLang() {
    return typeof currentLang !== 'undefined' ? currentLang : (globalScope.currentLang || 'ar');
  }
  function tr(key) {
    return typeof t === 'function' ? t(key) : key;
  }
  function nextBlockId() {
    if (typeof blockIdCounter !== 'undefined') return 'blk_' + (blockIdCounter++);
    if (typeof globalScope.blockIdCounter === 'number') return 'blk_' + (globalScope.blockIdCounter++);
    return 'blk_ide_' + Math.random().toString(36).slice(2, 9);
  }

  /****************************************************************************
   * 1. Undo / Redo Command History Manager (Never wiped by programmatic edits!)
   ****************************************************************************/
  class UndoHistory {
    constructor(maxSize = 150) {
      this.maxSize = maxSize;
      this.stack = [];
      this.index = -1;
      this.lastPushTime = 0;
    }

    reset(value, selStart = 0, selEnd = 0) {
      this.stack = [{ value: String(value || ''), selStart, selEnd }];
      this.index = 0;
      this.lastPushTime = Date.now();
    }

    current() {
      return this.index >= 0 ? this.stack[this.index] : null;
    }

    push(value, selStart, selEnd, forceNewEntry = false) {
      const strVal = String(value || '');
      const cur = this.current();
      if (cur && cur.value === strVal) {
        cur.selStart = selStart;
        cur.selEnd = selEnd;
        return;
      }

      const now = Date.now();
      if (this.index < this.stack.length - 1) {
        this.stack = this.stack.slice(0, this.index + 1);
      }

      const canCoalesce =
        !forceNewEntry &&
        cur &&
        now - this.lastPushTime < 450 &&
        Math.abs(strVal.length - cur.value.length) === 1 &&
        !strVal.endsWith('\n') &&
        !strVal.endsWith(' ');

      if (canCoalesce && this.index > 0) {
        this.stack[this.index] = { value: strVal, selStart, selEnd };
      } else {
        this.stack.push({ value: strVal, selStart, selEnd });
        if (this.stack.length > this.maxSize) {
          this.stack.shift();
        } else {
          this.index++;
        }
      }
      this.lastPushTime = now;
    }

    canUndo() {
      return this.index > 0;
    }

    canRedo() {
      return this.index >= 0 && this.index < this.stack.length - 1;
    }

    undo() {
      if (!this.canUndo()) return null;
      this.index--;
      return this.stack[this.index];
    }

    redo() {
      if (!this.canRedo()) return null;
      this.index++;
      return this.stack[this.index];
    }
  }

  /****************************************************************************
   * 2. Multi-Language Syntax Dictionaries (AR | FR | EN) & 21-Cmd Guide Catalog
   ****************************************************************************/
  const TOKENS = {
    decl: new Set([
      'ALGORITHM', 'BEGIN', 'END', 'PROCEDURE', 'DEF', 'VARS', 'VAR',
      'ALGORITHME', 'DÉBUT', 'DEBUT', 'FIN', 'PROCÉDURE', 'VARIABLES',
      'خوارزمية', 'بداية', 'نهاية', 'إجراء', 'دالة', 'متغيرات', 'نهاية_إجراء', 'نهاية_دالة',
    ]),
    loop: new Set([
      'REPEAT', 'TIMES', 'END_REPEAT', 'WHILE', 'DO', 'END_WHILE', 'FOR', 'FROM', 'TO', 'END_FOR',
      'RÉPÉTER', 'REPETER', 'FOIS', 'FIN_RÉPÉTER', 'FIN_REPETER', 'POUR', 'DE', 'À', 'A', 'FAIRE',
      'FIN_POUR', 'TANT_QUE', 'FIN_TANT_QUE',
      'كرر', 'مرات', 'مرة', 'نهاية_كرر', 'طالما', 'نهاية_طالما', 'من', 'أجل', 'إلى', 'افعل', 'نهاية_من_أجل',
    ]),
    cond: new Set([
      'IF', 'THEN', 'ELSE', 'END_IF', 'NOT', 'AND', 'OR',
      'SI', 'ALORS', 'SINON', 'FIN_SI', 'NON', 'ET', 'OU',
      'إذا', 'اذا', 'فإن', 'فان', 'وإلا', 'والا', 'نهاية_إذا', 'نهاية_اذا', 'ليس', 'و', 'أو',
    ]),
    cmd: new Set([
      'MoveForward', 'TurnLeft', 'TurnRight', 'JumpForward', 'Wait', 'WaitUntilOpen',
      'ToggleSwitch', 'ShootLaser', 'UseJetpack', 'MoveIfPossible',
      'Avancer', 'TournerGauche', 'TournerDroite', 'Sauter', 'Attendre', 'AttendreOuvert',
      'ActiverBouton', 'TirerLaser', 'UtiliserJetpack', 'AvancerSiPossible',
      'تقدم', 'يسار', 'دوران_يسار', 'يمين', 'دوران_يمين', 'اقفز', 'انتظر', 'انتظر_حتى_يفتح',
      'فعل_الزر', 'تبديل_الزر', 'أطلق_ليزر', 'اطلق_ليزر', 'تشغيل_النفاث', 'نفاث', 'تقدم_إن_أمكن', 'الروبوت', 'robot',
    ]),
    sensor: new Set([
      'AtGoal', 'PathBlocked', 'PathOpen', 'PitAhead', 'OnSwitch', 'OnSpinner', 'EnemyAhead',
      'EstAuBut', 'CheminBloque', 'CheminOuvert', 'FosseDevant', 'SurBouton', 'SurPivot', 'EnnemiDevant',
      'الهدف', 'عند_الهدف', 'الطريق_مسدود', 'الطريق_مفتوح', 'أمامي_فجوة', 'فوق_زر', 'على_زر', 'فوق_قرص', 'أمامي_عدو',
    ]),
    func: new Set(['F1', 'F2', 'f1', 'f2', 'الدالة1', 'الدالة2']),
  };

  const TOKEN_SETS_LOWER = {};
  Object.keys(TOKENS).forEach((cat) => {
    TOKEN_SETS_LOWER[cat] = new Set(Array.from(TOKENS[cat]).map((w) => w.toLowerCase()));
  });

  const ALGO_CMD_CATALOG = [
    { id: 'begin', cat: 'struct', blockType: null, ar: 'بداية', fr: 'DÉBUT', en: 'BEGIN', tpl: { ar: 'بداية\n  \nنهاية', fr: 'DÉBUT\n  \nFIN', en: 'BEGIN\n  \nEND' }, descKey: 'agd_begin' },
    { id: 'end', cat: 'struct', blockType: null, ar: 'نهاية', fr: 'FIN', en: 'END', tpl: null, descKey: 'agd_end' },
    { id: 'proc_f1', cat: 'struct', blockType: null, ar: 'إجراء f1()', fr: 'PROCÉDURE F1()', en: 'PROCEDURE F1()', tpl: { ar: 'إجراء f1()\n  تقدم()\nنهاية_إجراء', fr: 'PROCÉDURE F1()\n  Avancer()\nFIN_PROCÉDURE', en: 'PROCEDURE F1()\n  MoveForward()\nEND_PROCEDURE' }, descKey: 'agd_proc' },
    { id: 'move', cat: 'move', blockType: 'move_forward', ar: 'تقدم()', fr: 'Avancer()', en: 'MoveForward()', descKey: 'agd_move' },
    { id: 'left', cat: 'move', blockType: 'turn_left', ar: 'يسار()', fr: 'TournerGauche()', en: 'TurnLeft()', descKey: 'agd_left' },
    { id: 'right', cat: 'move', blockType: 'turn_right', ar: 'يمين()', fr: 'TournerDroite()', en: 'TurnRight()', descKey: 'agd_right' },
    { id: 'jump', cat: 'move', blockType: 'jump_forward', ar: 'اقفز()', fr: 'Sauter()', en: 'JumpForward()', descKey: 'agd_jump' },
    { id: 'wait', cat: 'act', blockType: 'wait', ar: 'انتظر()', fr: 'Attendre()', en: 'Wait()', descKey: 'agd_wait' },
    { id: 'wait_open', cat: 'act', blockType: 'wait_until_open', ar: 'انتظر_حتى_يفتح()', fr: 'AttendreOuvert()', en: 'WaitUntilOpen()', descKey: 'agd_wait_open' },
    { id: 'switch', cat: 'act', blockType: 'toggle_switch', ar: 'فعل_الزر()', fr: 'ActiverBouton()', en: 'ToggleSwitch()', descKey: 'agd_switch' },
    { id: 'laser', cat: 'act', blockType: 'fire_weapon', ar: 'أطلق_ليزر()', fr: 'TirerLaser()', en: 'ShootLaser()', descKey: 'agd_laser' },
    { id: 'jet', cat: 'act', blockType: 'fly_toggle', ar: 'نفاث()', fr: 'UtiliserJetpack()', en: 'UseJetpack()', descKey: 'agd_jet' },
    { id: 'move_if', cat: 'cond', blockType: 'move_if_possible', ar: 'تقدم_إن_أمكن()', fr: 'AvancerSiPossible()', en: 'MoveIfPossible()', descKey: 'agd_move_if' },
    { id: 'blk_r', cat: 'cond', blockType: 'if_blocked_right', ar: 'إذا الطريق_مسدود فإن\n  يمين()\nنهاية_إذا', fr: 'SI CheminBloque() ALORS\n  TournerDroite()\nFIN_SI', en: 'IF PathBlocked() THEN\n  TurnRight()\nEND_IF', descKey: 'agd_blk_r' },
    { id: 'blk_l', cat: 'cond', blockType: 'if_blocked_left', ar: 'إذا الطريق_مسدود فإن\n  يسار()\nنهاية_إذا', fr: 'SI CheminBloque() ALORS\n  TournerGauche()\nFIN_SI', en: 'IF PathBlocked() THEN\n  TurnLeft()\nEND_IF', descKey: 'agd_blk_l' },
    { id: 'pit_j', cat: 'cond', blockType: 'if_pit_jump', ar: 'إذا أمامي_فجوة فإن\n  اقفز()\nنهاية_إذا', fr: 'SI FosseDevant() ALORS\n  Sauter()\nFIN_SI', en: 'IF PitAhead() THEN\n  JumpForward()\nEND_IF', descKey: 'agd_pit_j' },
    { id: 'repeat', cat: 'loop', blockType: 'repeat', ar: 'كرر 3 مرات', fr: 'RÉPÉTER 3 FOIS', en: 'REPEAT 3 TIMES', tpl: { ar: 'كرر 3 مرات\n  تقدم()\nنهاية_كرر', fr: 'RÉPÉTER 3 FOIS\n  Avancer()\nFIN_RÉPÉTER', en: 'REPEAT 3 TIMES\n  MoveForward()\nEND_REPEAT' }, descKey: 'agd_repeat' },
    { id: 'while', cat: 'loop', blockType: 'repeat_until_goal', ar: 'طالما ليس الهدف', fr: 'TANT_QUE NON EstAuBut() FAIRE', en: 'WHILE NOT AtGoal() DO', tpl: { ar: 'طالما ليس الهدف\n  تقدم()\nنهاية_طالما', fr: 'TANT_QUE NON EstAuBut() FAIRE\n  Avancer()\nFIN_TANT_QUE', en: 'WHILE NOT AtGoal() DO\n  MoveForward()\nEND_WHILE' }, descKey: 'agd_while' },
    { id: 'if', cat: 'cond', blockType: 'if_cond', ar: 'إذا الطريق_مسدود فإن', fr: 'SI CheminBloque() ALORS', en: 'IF PathBlocked() THEN', tpl: { ar: 'إذا الطريق_مسدود فإن\n  يمين()\nنهاية_إذا', fr: 'SI CheminBloque() ALORS\n  TournerDroite()\nFIN_SI', en: 'IF PathBlocked() THEN\n  TurnRight()\nEND_IF' }, descKey: 'agd_if' },
    { id: 'call_f1', cat: 'proc', blockType: 'call_f1', ar: 'f1()', fr: 'F1()', en: 'F1()', descKey: 'agd_call_f1' },
    { id: 'call_f2', cat: 'proc', blockType: 'call_f2', ar: 'f2()', fr: 'F2()', en: 'F2()', descKey: 'agd_call_f2' },
  ];

  const SNIPPETS_BY_LANG = {
    ar: [
      { label: 'تقدم()', code: 'تقدم()', cat: 'cmd' },
      { label: 'يسار()', code: 'يسار()', cat: 'cmd' },
      { label: 'يمين()', code: 'يمين()', cat: 'cmd' },
      { label: 'اقفز()', code: 'اقفز()', cat: 'cmd' },
      { label: 'فعل_الزر()', code: 'فعل_الزر()', cat: 'cmd' },
      { label: 'انتظر()', code: 'انتظر()', cat: 'cmd' },
      { label: 'كرر 3 مرات', code: 'كرر 3 مرات\n  تقدم()\nنهاية_كرر', cat: 'loop' },
      { label: 'طالما ليس الهدف', code: 'طالما ليس الهدف\n  تقدم()\nنهاية_طالما', cat: 'loop' },
      { label: 'إذا الطريق_مسدود فإن', code: 'إذا الطريق_مسدود فإن\n  يمين()\nنهاية_إذا', cat: 'cond' },
      { label: 'f1()', code: 'f1()', cat: 'func' },
    ],
    fr: [
      { label: 'Avancer()', code: 'Avancer()', cat: 'cmd' },
      { label: 'TournerGauche()', code: 'TournerGauche()', cat: 'cmd' },
      { label: 'TournerDroite()', code: 'TournerDroite()', cat: 'cmd' },
      { label: 'Sauter()', code: 'Sauter()', cat: 'cmd' },
      { label: 'ActiverBouton()', code: 'ActiverBouton()', cat: 'cmd' },
      { label: 'Attendre()', code: 'Attendre()', cat: 'cmd' },
      { label: 'RÉPÉTER 3 FOIS', code: 'RÉPÉTER 3 FOIS\n  Avancer()\nFIN_RÉPÉTER', cat: 'loop' },
      { label: 'TANT_QUE NON EstAuBut()', code: 'TANT_QUE NON EstAuBut() FAIRE\n  Avancer()\nFIN_TANT_QUE', cat: 'loop' },
      { label: 'SI CheminBloque() ALORS', code: 'SI CheminBloque() ALORS\n  TournerDroite()\nFIN_SI', cat: 'cond' },
      { label: 'F1()', code: 'F1()', cat: 'func' },
    ],
    en: [
      { label: 'MoveForward()', code: 'MoveForward()', cat: 'cmd' },
      { label: 'TurnLeft()', code: 'TurnLeft()', cat: 'cmd' },
      { label: 'TurnRight()', code: 'TurnRight()', cat: 'cmd' },
      { label: 'JumpForward()', code: 'JumpForward()', cat: 'cmd' },
      { label: 'ToggleSwitch()', code: 'ToggleSwitch()', cat: 'cmd' },
      { label: 'Wait()', code: 'Wait()', cat: 'cmd' },
      { label: 'REPEAT 3 TIMES', code: 'REPEAT 3 TIMES\n  MoveForward()\nEND_REPEAT', cat: 'loop' },
      { label: 'WHILE NOT AtGoal() DO', code: 'WHILE NOT AtGoal() DO\n  MoveForward()\nEND_WHILE', cat: 'loop' },
      { label: 'IF PathBlocked() THEN', code: 'IF PathBlocked() THEN\n  TurnRight()\nEND_IF', cat: 'cond' },
      { label: 'F1()', code: 'F1()', cat: 'func' },
    ],
  };

  const AUTOCOMPLETE_CATALOG = {
    ar: [
      { code: 'تقدم()', cat: 'cmd', desc: 'حركة خطوة للأمام' },
      { code: 'يسار()', cat: 'cmd', desc: 'دوران 90° لليسار' },
      { code: 'يمين()', cat: 'cmd', desc: 'دوران 90° لليمين' },
      { code: 'اقفز()', cat: 'cmd', desc: 'قفز فوق فجوة مائية' },
      { code: 'فعل_الزر()', cat: 'cmd', desc: 'تفعيل الزر الكهربائي' },
      { code: 'انتظر()', cat: 'cmd', desc: 'انتظار نبضة زمنية' },
      { code: 'انتظر_حتى_يفتح()', cat: 'cmd', desc: 'انتظار فتح الجسر/الليزر' },
      { code: 'أطلق_ليزر()', cat: 'cmd', desc: 'إطلاق شعاع ليزر' },
      { code: 'نفاث()', cat: 'cmd', desc: 'إقلاع أو هبوط بالمحرك النفاث' },
      { code: 'تقدم_إن_أمكن()', cat: 'cmd', desc: 'تقدم إذا كان الطريق مفتوحاً' },
      { code: 'كرر 3 مرات\n  \nنهاية_كرر', cat: 'loop', desc: 'تكرار بعدد محدد' },
      { code: 'طالما ليس الهدف\n  \nنهاية_طالما', cat: 'loop', desc: 'تكرار حتى الوصول للعلم' },
      { code: 'إذا الطريق_مسدود فإن\n  \nنهاية_إذا', cat: 'cond', desc: 'شرط إذا كان الطريق مسدوداً' },
      { code: 'إذا أمامي_فجوة فإن\n  اقفز()\nنهاية_إذا', cat: 'cond', desc: 'شرط القفز فوق فجوة' },
      { code: 'إذا فوق_زر فإن\n  فعل_الزر()\nنهاية_إذا', cat: 'cond', desc: 'شرط الوقوف فوق زر' },
      { code: 'f1()', cat: 'func', desc: 'استدعاء الدالة f1' },
      { code: 'f2()', cat: 'func', desc: 'استدعاء الدالة f2' },
      { code: 'نهاية', cat: 'decl', desc: 'نهاية الخوارزمية' },
      { code: 'نهاية_كرر', cat: 'loop', desc: 'إغلاق حلقة كرر' },
      { code: 'نهاية_إذا', cat: 'cond', desc: 'إغلاق جملة إذا' },
      { code: 'نهاية_طالما', cat: 'loop', desc: 'إغلاق حلقة طالما' },
      { code: 'نهاية_إجراء', cat: 'decl', desc: 'إغلاق إجراء' },
      { code: 'بداية', cat: 'decl', desc: 'بداية البرنامج الرئيسي' },
      { code: 'خوارزمية', cat: 'decl', desc: 'ترويسة الخوارزمية' },
      { code: 'إجراء', cat: 'decl', desc: 'تعريف إجراء فرعي' },
    ],
    fr: [
      { code: 'Avancer()', cat: 'cmd', desc: 'Avancer d’une case' },
      { code: 'TournerGauche()', cat: 'cmd', desc: 'Pivoter à gauche 90°' },
      { code: 'TournerDroite()', cat: 'cmd', desc: 'Pivoter à droite 90°' },
      { code: 'Sauter()', cat: 'cmd', desc: 'Sauter par-dessus une fosse' },
      { code: 'ActiverBouton()', cat: 'cmd', desc: 'Activer l’interrupteur' },
      { code: 'Attendre()', cat: 'cmd', desc: 'Attendre 1 cycle' },
      { code: 'AttendreOuvert()', cat: 'cmd', desc: 'Attendre que la voie s’ouvre' },
      { code: 'TirerLaser()', cat: 'cmd', desc: 'Tirer un laser' },
      { code: 'UtiliserJetpack()', cat: 'cmd', desc: 'Décoller / atterrir (Jetpack)' },
      { code: 'AvancerSiPossible()', cat: 'cmd', desc: 'Avancer si la voie est libre' },
      { code: 'RÉPÉTER 3 FOIS\n  \nFIN_RÉPÉTER', cat: 'loop', desc: 'Boucle de répétition' },
      { code: 'TANT_QUE NON EstAuBut() FAIRE\n  \nFIN_TANT_QUE', cat: 'loop', desc: 'Répéter jusqu’au drapeau' },
      { code: 'SI CheminBloque() ALORS\n  \nFIN_SI', cat: 'cond', desc: 'Condition voie bloquée' },
      { code: 'SI FosseDevant() ALORS\n  Sauter()\nFIN_SI', cat: 'cond', desc: 'Condition fosse devant' },
      { code: 'SI SurBouton() ALORS\n  ActiverBouton()\nFIN_SI', cat: 'cond', desc: 'Condition sur interrupteur' },
      { code: 'F1()', cat: 'func', desc: 'Appeler la procédure F1' },
      { code: 'F2()', cat: 'func', desc: 'Appeler la procédure F2' },
      { code: 'FIN', cat: 'decl', desc: 'Fin de l’algorithme' },
      { code: 'FIN_SI', cat: 'cond', desc: 'Fermer un bloc SI' },
      { code: 'FIN_RÉPÉTER', cat: 'loop', desc: 'Fermer une boucle RÉPÉTER' },
      { code: 'FIN_TANT_QUE', cat: 'loop', desc: 'Fermer une boucle TANT_QUE' },
      { code: 'FIN_POUR', cat: 'loop', desc: 'Fermer une boucle POUR' },
      { code: 'FIN_PROCÉDURE', cat: 'decl', desc: 'Fermer une procédure' },
      { code: 'DÉBUT', cat: 'decl', desc: 'Début du programme principal' },
      { code: 'ALGORITHME', cat: 'decl', desc: 'En-tête de l’algorithme' },
      { code: 'PROCÉDURE', cat: 'decl', desc: 'Déclarer une procédure' },
    ],
    en: [
      { code: 'MoveForward()', cat: 'cmd', desc: 'Step 1 tile forward' },
      { code: 'TurnLeft()', cat: 'cmd', desc: 'Rotate 90° left' },
      { code: 'TurnRight()', cat: 'cmd', desc: 'Rotate 90° right' },
      { code: 'JumpForward()', cat: 'cmd', desc: 'Jump over a water pit' },
      { code: 'ToggleSwitch()', cat: 'cmd', desc: 'Toggle laser switch' },
      { code: 'Wait()', cat: 'cmd', desc: 'Wait 1 tick' },
      { code: 'WaitUntilOpen()', cat: 'cmd', desc: 'Wait until bridge/laser opens' },
      { code: 'ShootLaser()', cat: 'cmd', desc: 'Fire laser beam' },
      { code: 'UseJetpack()', cat: 'cmd', desc: 'Take off or land jetpack' },
      { code: 'MoveIfPossible()', cat: 'cmd', desc: 'Move forward if path is clear' },
      { code: 'REPEAT 3 TIMES\n  \nEND_REPEAT', cat: 'loop', desc: 'Fixed count loop' },
      { code: 'WHILE NOT AtGoal() DO\n  \nEND_WHILE', cat: 'loop', desc: 'Loop until goal flag' },
      { code: 'IF PathBlocked() THEN\n  \nEND_IF', cat: 'cond', desc: 'Check if front is blocked' },
      { code: 'IF PitAhead() THEN\n  JumpForward()\nEND_IF', cat: 'cond', desc: 'Check water pit ahead' },
      { code: 'IF OnSwitch() THEN\n  ToggleSwitch()\nEND_IF', cat: 'cond', desc: 'Check standing on switch' },
      { code: 'F1()', cat: 'func', desc: 'Call procedure F1' },
      { code: 'F2()', cat: 'func', desc: 'Call procedure F2' },
      { code: 'END', cat: 'decl', desc: 'End of algorithm' },
      { code: 'END_IF', cat: 'cond', desc: 'Close IF block' },
      { code: 'END_REPEAT', cat: 'loop', desc: 'Close REPEAT loop' },
      { code: 'END_WHILE', cat: 'loop', desc: 'Close WHILE loop' },
      { code: 'END_FOR', cat: 'loop', desc: 'Close FOR loop' },
      { code: 'END_PROCEDURE', cat: 'decl', desc: 'Close procedure' },
      { code: 'BEGIN', cat: 'decl', desc: 'Start main program' },
      { code: 'ALGORITHM', cat: 'decl', desc: 'Algorithm header' },
      { code: 'PROCEDURE', cat: 'decl', desc: 'Declare a procedure' },
    ],
  };

  /****************************************************************************
   * 3. Single-Pass Zero-Corruption Syntax Highlighter
   ****************************************************************************/
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function classifyWord(word) {
    const low = word.toLowerCase();
    if (TOKEN_SETS_LOWER.decl.has(low)) return 'ide-tok-decl';
    if (TOKEN_SETS_LOWER.loop.has(low)) return 'ide-tok-loop';
    if (TOKEN_SETS_LOWER.cond.has(low)) return 'ide-tok-cond';
    if (TOKEN_SETS_LOWER.func.has(low)) return 'ide-tok-func';
    if (TOKEN_SETS_LOWER.cmd.has(low)) return 'ide-tok-cmd';
    if (TOKEN_SETS_LOWER.sensor.has(low)) return 'ide-tok-sensor';
    return 'ide-tok-plain';
  }

  const TOKEN_REGEX = /(\/\/[^\n]*|#[^\n]*)|(\d+)|([\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ_][\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ0-9_]*)|([():,.\[\]])|([^\s\d\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ_():,.\[\]\/#]+|\s+|\/|#)/g;

  function highlightCodeToHtml(rawText) {
    const safeText = String(rawText || '');
    let out = '';
    let match;
    TOKEN_REGEX.lastIndex = 0;

    while ((match = TOKEN_REGEX.exec(safeText)) !== null) {
      if (match[1]) {
        out += `<span class="ide-tok-comm">${escapeHtml(match[1])}</span>`;
      } else if (match[2]) {
        out += `<span class="ide-tok-num">${escapeHtml(match[2])}</span>`;
      } else if (match[3]) {
        const cls = classifyWord(match[3]);
        out += `<span class="${cls}">${escapeHtml(match[3])}</span>`;
      } else if (match[4]) {
        out += `<span class="ide-tok-punc">${escapeHtml(match[4])}</span>`;
      } else {
        out += escapeHtml(match[5]);
      }
    }

    if (safeText.endsWith('\n') || safeText.length === 0) {
      out += ' ';
    }
    return out;
  }

  /****************************************************************************
   * 4. Unified Code Generator (Blocks → Algorithm Code in AR | FR | EN)
   ****************************************************************************/
  const BLOCK_TO_CMD = {
    ar: {
      move_forward: 'تقدم()',
      turn_left: 'يسار()',
      turn_right: 'يمين()',
      jump_forward: 'اقفز()',
      toggle_switch: 'فعل_الزر()',
      wait: 'انتظر()',
      wait_until_open: 'انتظر_حتى_يفتح()',
      fire_weapon: 'أطلق_ليزر()',
      shoot_laser: 'أطلق_ليزر()',
      shoot: 'أطلق_ليزر()',
      fly_toggle: 'نفاث()',
      use_jetpack: 'نفاث()',
      move_if_possible: 'تقدم_إن_أمكن()',
      call_f1: 'f1()',
      call_f2: 'f2()',
    },
    fr: {
      move_forward: 'Avancer()',
      turn_left: 'TournerGauche()',
      turn_right: 'TournerDroite()',
      jump_forward: 'Sauter()',
      toggle_switch: 'ActiverBouton()',
      wait: 'Attendre()',
      wait_until_open: 'AttendreOuvert()',
      fire_weapon: 'TirerLaser()',
      shoot_laser: 'TirerLaser()',
      shoot: 'TirerLaser()',
      fly_toggle: 'UtiliserJetpack()',
      use_jetpack: 'UtiliserJetpack()',
      move_if_possible: 'AvancerSiPossible()',
      call_f1: 'F1()',
      call_f2: 'F2()',
    },
    en: {
      move_forward: 'MoveForward()',
      turn_left: 'TurnLeft()',
      turn_right: 'TurnRight()',
      jump_forward: 'JumpForward()',
      toggle_switch: 'ToggleSwitch()',
      wait: 'Wait()',
      wait_until_open: 'WaitUntilOpen()',
      fire_weapon: 'ShootLaser()',
      shoot_laser: 'ShootLaser()',
      shoot: 'ShootLaser()',
      fly_toggle: 'UseJetpack()',
      use_jetpack: 'UseJetpack()',
      move_if_possible: 'MoveIfPossible()',
      call_f1: 'F1()',
      call_f2: 'F2()',
    },
  };

  const COND_TO_TEXT = {
    ar: {
      blocked: 'الطريق_مسدود',
      path_open: 'الطريق_مفتوح',
      pit: 'أمامي_فجوة',
      on_switch: 'فوق_زر',
      on_spinner: 'فوق_قرص',
      enemy_ahead: 'أمامي_عدو',
    },
    fr: {
      blocked: 'CheminBloque()',
      path_open: 'CheminOuvert()',
      pit: 'FosseDevant()',
      on_switch: 'SurBouton()',
      on_spinner: 'SurPivot()',
      enemy_ahead: 'EnnemiDevant()',
    },
    en: {
      blocked: 'PathBlocked()',
      path_open: 'PathOpen()',
      pit: 'PitAhead()',
      on_switch: 'OnSwitch()',
      on_spinner: 'OnSpinner()',
      enemy_ahead: 'EnemyAhead()',
    },
  };

  function serializeBlockList(blocks, lang, indent, lineMap, linesAcc) {
    const pad = '  '.repeat(indent);
    const cmds = BLOCK_TO_CMD[lang] || BLOCK_TO_CMD.en;
    const conds = COND_TO_TEXT[lang] || COND_TO_TEXT.en;
    const lines = linesAcc || [];
    const pushLine = (txt, blkId = null) => {
      if (lineMap && blkId) lineMap[blkId] = lines.length;
      lines.push(txt);
    };

    (blocks || []).forEach((b) => {
      if (!b || !b.type) return;
      if (b.type === 'repeat') {
        const n = Math.max(1, Math.min(20, Number(b.count) || 3));
        if (lang === 'ar') {
          pushLine(`${pad}كرر ${n} مرات`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}نهاية_كرر`);
        } else if (lang === 'fr') {
          pushLine(`${pad}RÉPÉTER ${n} FOIS`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}FIN_RÉPÉTER`);
        } else {
          pushLine(`${pad}REPEAT ${n} TIMES`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}END_REPEAT`);
        }
      } else if (b.type === 'repeat_until_goal') {
        if (lang === 'ar') {
          pushLine(`${pad}طالما ليس الهدف`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}نهاية_طالما`);
        } else if (lang === 'fr') {
          pushLine(`${pad}TANT_QUE NON EstAuBut() FAIRE`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}FIN_TANT_QUE`);
        } else {
          pushLine(`${pad}WHILE NOT AtGoal() DO`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          pushLine(`${pad}END_WHILE`);
        }
      } else if (b.type === 'if_cond' || b.type === 'if_else') {
        const cKey = b.condition || b.cond || 'blocked';
        const cTxt = conds[cKey] || conds.blocked;
        if (lang === 'ar') {
          pushLine(`${pad}إذا ${cTxt} فإن`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          if (b.type === 'if_else') {
            pushLine(`${pad}وإلا`);
            serializeBlockList(b.elseChildren, lang, indent + 1, lineMap, lines);
          }
          pushLine(`${pad}نهاية_إذا`);
        } else if (lang === 'fr') {
          pushLine(`${pad}SI ${cTxt} ALORS`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          if (b.type === 'if_else') {
            pushLine(`${pad}SINON`);
            serializeBlockList(b.elseChildren, lang, indent + 1, lineMap, lines);
          }
          pushLine(`${pad}FIN_SI`);
        } else {
          pushLine(`${pad}IF ${cTxt} THEN`, b.id);
          serializeBlockList(b.children, lang, indent + 1, lineMap, lines);
          if (b.type === 'if_else') {
            pushLine(`${pad}ELSE`);
            serializeBlockList(b.elseChildren, lang, indent + 1, lineMap, lines);
          }
          pushLine(`${pad}END_IF`);
        }
      } else if (b.type === 'if_blocked_right') {
        serializeBlockList([{ id: b.id, type: 'if_cond', condition: 'blocked', children: [{ type: 'turn_right' }] }], lang, indent, lineMap, lines);
      } else if (b.type === 'if_blocked_left') {
        serializeBlockList([{ id: b.id, type: 'if_cond', condition: 'blocked', children: [{ type: 'turn_left' }] }], lang, indent, lineMap, lines);
      } else if (b.type === 'if_pit_jump') {
        serializeBlockList([{ id: b.id, type: 'if_cond', condition: 'pit', children: [{ type: 'jump_forward' }] }], lang, indent, lineMap, lines);
      } else if (cmds[b.type]) {
        pushLine(`${pad}${cmds[b.type]}`, b.id);
      }
    });

    return lines;
  }

  function generateCodeWithMap(mBlocks, f1B, lang = 'en', f2B = []) {
    const L = lang === 'ar' || lang === 'fr' ? lang : 'en';
    const lines = [];
    const lineMap = {};

    if (L === 'ar') lines.push('خوارزمية مغامرة_الروبوت');
    else if (L === 'fr') lines.push('ALGORITHME Robot_Aventure');
    else lines.push('ALGORITHM Robot_Adventure');

    if (Array.isArray(f1B) && f1B.length > 0) {
      lines.push('');
      if (L === 'ar') {
        lines.push('إجراء f1()');
        serializeBlockList(f1B, L, 1, lineMap, lines);
        lines.push('نهاية_إجراء');
      } else if (L === 'fr') {
        lines.push('PROCÉDURE F1()');
        serializeBlockList(f1B, L, 1, lineMap, lines);
        lines.push('FIN_PROCÉDURE');
      } else {
        lines.push('PROCEDURE F1()');
        serializeBlockList(f1B, L, 1, lineMap, lines);
        lines.push('END_PROCEDURE');
      }
    }

    if (Array.isArray(f2B) && f2B.length > 0) {
      lines.push('');
      if (L === 'ar') {
        lines.push('إجراء f2()');
        serializeBlockList(f2B, L, 1, lineMap, lines);
        lines.push('نهاية_إجراء');
      } else if (L === 'fr') {
        lines.push('PROCÉDURE F2()');
        serializeBlockList(f2B, L, 1, lineMap, lines);
        lines.push('FIN_PROCÉDURE');
      } else {
        lines.push('PROCEDURE F2()');
        serializeBlockList(f2B, L, 1, lineMap, lines);
        lines.push('END_PROCEDURE');
      }
    }

    lines.push('');
    lines.push(L === 'ar' ? 'بداية' : L === 'fr' ? 'DÉBUT' : 'BEGIN');
    const bodyStart = lines.length;
    serializeBlockList(mBlocks, L, 1, lineMap, lines);
    if (lines.length === bodyStart) {
      lines.push('  ' + (L === 'ar' ? '// اكتب أوامرك هنا' : L === 'fr' ? '// Écrivez vos instructions ici' : '// Write your commands here'));
    }
    lines.push(L === 'ar' ? 'نهاية' : L === 'fr' ? 'FIN' : 'END');

    return { text: lines.join('\n'), lineMap };
  }

  function generateCodeFromBlocks(mBlocks, f1B, lang = 'en', f2B = []) {
    return generateCodeWithMap(mBlocks, f1B, lang, f2B).text;
  }

  /****************************************************************************
   * 5. Zero-eval Multi-Language Parser (Simplified + Academic AR/FR/EN)
   ****************************************************************************/
  function parseConditionName(raw) {
    const s = raw.trim()
      .replace(/^\(([\s\S]*)\)$/, '$1')
      .trim()
      .replace(/^(?:الروبوت|robot)\s*\.\s*/i, '')
      .replace(/\s*\(\s*\)\s*$/, '')
      .toLowerCase();
    if (/^(pathblocked|cheminbloque|الطريق_مسدود|مسدود)$/.test(s)) return 'blocked';
    if (/^(pathopen|cheminouvert|cheminlibre|الطريق_مفتوح|مفتوح)$/.test(s)) return 'path_open';
    if (/^(pitahead|pit_ahead|fossedevant|أمامي_فجوة|امامي_فجوة|فجوة)$/.test(s)) return 'pit';
    if (/^(onswitch|on_switch|surbouton|فوق_زر|على_زر)$/.test(s)) return 'on_switch';
    if (/^(onspinner|on_spinner|surpivot|فوق_قرص|على_قرص_دوار)$/.test(s)) return 'on_spinner';
    if (/^(enemyahead|enemy_ahead|ennemidevant|أمامي_عدو|امامي_عدو)$/.test(s)) return 'enemy_ahead';
    return null;
  }

  function resolveJetpackBlockType() {
    if (typeof BLOCK_META !== 'undefined' && BLOCK_META && BLOCK_META.use_jetpack) return 'use_jetpack';
    if (globalScope.BLOCK_META && globalScope.BLOCK_META.use_jetpack) return 'use_jetpack';
    return 'fly_toggle';
  }

  function resolveShootBlockType() {
    if (typeof BLOCK_META !== 'undefined' && BLOCK_META && BLOCK_META.shoot_laser) return 'shoot_laser';
    if (globalScope.BLOCK_META && globalScope.BLOCK_META.shoot_laser) return 'shoot_laser';
    return 'fire_weapon';
  }

  function parseSingleCommand(cleanLine) {
    const stripped = cleanLine
      .replace(/^(?:استدعاء|APPELER|CALL)\s+/i, '')
      .replace(/^(?:الروبوت|robot)\s*\.\s*/i, '')
      .replace(/;\s*$/, '')
      .trim();

    const m = stripped.match(/^([\u0600-\u06FFA-Za-z_][\u0600-\u06FFA-Za-z0-9_]*)\s*(?:\(\s*\))?$/);
    if (!m) return null;
    const w = m[1].toLowerCase().replace(/[\u064b-\u0652]/g, '');

    if (/^(moveforward|move_forward|avancer|تقدم|تقدم_للأمام)$/.test(w)) return { type: 'move_forward' };
    if (/^(turnleft|turn_left|tournergauche|tourner_gauche|يسار|دوران_يسار)$/.test(w)) return { type: 'turn_left' };
    if (/^(turnright|turn_right|tournerdroite|tourner_droite|يمين|دوران_يمين)$/.test(w)) return { type: 'turn_right' };
    if (/^(jumpforward|jump_forward|sauter|اقفز|قفز)$/.test(w)) return { type: 'jump_forward' };
    if (/^(toggleswitch|toggle_switch|activerbouton|activer_bouton|فعل_الزر|تبديل_الزر)$/.test(w)) return { type: 'toggle_switch' };
    if (/^(wait|attendre|انتظر|انتظار)$/.test(w)) return { type: 'wait' };
    if (/^(waituntilopen|wait_until_open|attendreouvert|attendre_ouverture|انتظر_حتى_يفتح)$/.test(w)) return { type: 'wait_until_open' };
    if (/^(shootlaser|shoot|fire_weapon|tirerlaser|tirer_laser|أطلق_ليزر|اطلق_ليزر)$/.test(w)) return { type: resolveShootBlockType() };
    if (/^(usejetpack|flytoggle|fly_toggle|utiliserjetpack|jetpack|نفاث|تشغيل_النفاث|طيران)$/.test(w)) return { type: resolveJetpackBlockType() };
    if (/^(moveifpossible|move_if_possible|avancersipossible|avancer_si_possible|تقدم_إن_أمكن|تقدم_ان_امكن)$/.test(w)) return { type: 'move_if_possible' };
    if (/^(f1|الدالة1)$/.test(w)) return { type: 'call_f1' };
    if (/^(f2|الدالة2)$/.test(w)) return { type: 'call_f2' };
    return null;
  }

  function parseAlgorithmCode(codeText) {
    const lines = String(codeText || '').split(/\r?\n/);
    const outMain = [];
    const outF1 = [];
    const outF2 = [];

    const stack = [{ kind: 'root', list: outMain, line: 0 }];
    let inVarsSection = false;
    const errors = [];

    const currentList = () => stack[stack.length - 1].list;

    for (let i = 0; i < lines.length; i++) {
      const lineNo = i + 1;
      const withoutComment = lines[i].replace(/(\/\/.*|#.*)$/, '').trim();
      if (!withoutComment) continue;

      if (/^(ALGORITHM|ALGORITHME|خوارزمية)(?:\s|$|:)/i.test(withoutComment)) continue;
      if (/^(VARS|VAR|VARIABLES|متغيرات)\s*:?$/i.test(withoutComment)) {
        inVarsSection = true;
        continue;
      }
      if (/^(BEGIN|DÉBUT|DEBUT|بداية)\s*:?$/i.test(withoutComment)) {
        inVarsSection = false;
        continue;
      }
      if (inVarsSection && /^[\u0600-\u06FFA-Za-z_]\w*\s*:/.test(withoutComment)) {
        continue;
      }
      if (/^(END|FIN|نهاية)\s*\.?$/i.test(withoutComment)) {
        if (stack.length > 1 && stack[stack.length - 1].kind === 'proc') {
          stack.pop();
        }
        continue;
      }

      // Procedure F1 / F2 opener
      const procMatch = withoutComment.match(/^(?:PROCEDURE|PROCÉDURE|DEF|إجراء|دالة)\s+(f1|f2|الدالة1|الدالة2)\s*(?:\(\s*\))?\s*:?$/i);
      if (procMatch) {
        inVarsSection = false;
        const target = /2/.test(procMatch[1]) ? outF2 : outF1;
        stack.push({ kind: 'proc', list: target, line: lineNo });
        continue;
      }
      if (/^(END_PROCEDURE|FIN_PROCÉDURE|FIN_PROCEDURE|نهاية_إجراء|نهاية_دالة)$/i.test(withoutComment)) {
        if (stack.length > 1 && stack[stack.length - 1].kind === 'proc') {
          stack.pop();
        } else {
          errors.push({ line: lineNo, msg: `Unexpected procedure end at line ${lineNo}` });
        }
        continue;
      }

      // REPEAT N TIMES / RÉPÉTER N FOIS / كرر N مرات / FOR / POUR / من أجل
      const repMatch =
        withoutComment.match(/^(?:REPEAT|RÉPÉTER|REPETER)\s+(\d+)\s*(?:TIMES|FOIS)?\s*:?$/i) ||
        withoutComment.match(/^كرر\s+(\d+)\s*(?:مرات|مرة)?\s*:?$/) ||
        withoutComment.match(/^(?:FOR|POUR)\s+\w+\s+(?:FROM|DE|=)\s*1\s+(?:TO|À|A)\s+(\d+)\s*(?:DO|FAIRE)?\s*:?$/i) ||
        withoutComment.match(/^من\s+أجل\s+\S+\s+من\s+1\s+إلى\s+(\d+)\s*(?:افعل)?\s*:?$/);
      if (repMatch) {
        const count = Math.max(1, Math.min(20, parseInt(repMatch[1], 10) || 1));
        const block = { type: 'repeat', count, children: [] };
        currentList().push(block);
        stack.push({ kind: 'repeat', list: block.children, line: lineNo });
        continue;
      }
      if (/^(END_REPEAT|FIN_RÉPÉTER|FIN_REPETER|END_FOR|FIN_POUR|نهاية_كرر|نهاية_من_أجل)$/i.test(withoutComment)) {
        if (stack.length > 1 && stack[stack.length - 1].kind === 'repeat') {
          stack.pop();
        } else {
          errors.push({ line: lineNo, msg: `Unmatched END_REPEAT at line ${lineNo}` });
        }
        continue;
      }

      // WHILE NOT AtGoal() DO / TANT_QUE NON EstAuBut() FAIRE / طالما ليس الهدف
      if (
        /^(?:WHILE|TANT_QUE)\s+(?:NOT|NON)\s+(?:AtGoal|EstAuBut)\s*(?:\(\s*\))?\s*(?:DO|FAIRE)?\s*:?$/i.test(withoutComment) ||
        /^طالما\s+ليس\s+(?:الهدف|عند_الهدف)\s*(?:افعل)?\s*:?$/.test(withoutComment)
      ) {
        const block = { type: 'repeat_until_goal', children: [] };
        currentList().push(block);
        stack.push({ kind: 'while', list: block.children, line: lineNo });
        continue;
      }
      if (/^(END_WHILE|FIN_TANT_QUE|نهاية_طالما)$/i.test(withoutComment)) {
        if (stack.length > 1 && stack[stack.length - 1].kind === 'while') {
          stack.pop();
        } else {
          errors.push({ line: lineNo, msg: `Unmatched END_WHILE at line ${lineNo}` });
        }
        continue;
      }

      // IF <cond> THEN / SI <cond> ALORS / إذا <cond> فإن
      const ifMatch =
        withoutComment.match(/^(?:IF|SI)\s+\(?\s*([^\s:()]+(?:\(\s*\))?)\s*\)?\s*(?:THEN|ALORS)?\s*:?$/i) ||
        withoutComment.match(/^(?:إذا|اذا)\s+\(?\s*([^\s:()]+(?:\(\s*\))?)\s*\)?\s*(?:فإن|فان)?\s*:?$/);
      if (ifMatch) {
        const cond = parseConditionName(ifMatch[1]);
        if (!cond) {
          errors.push({ line: lineNo, msg: `Unknown condition "${ifMatch[1]}" at line ${lineNo}` });
          continue;
        }
        const block = { type: 'if_cond', condition: cond, children: [], elseChildren: [] };
        currentList().push(block);
        stack.push({ kind: 'if', list: block.children, blk: block, line: lineNo });
        continue;
      }
      if (/^(ELSE|SINON|وإلا|والا)\s*:?$/i.test(withoutComment)) {
        const top = stack[stack.length - 1];
        if (top && top.kind === 'if' && top.blk) {
          top.blk.type = 'if_else';
          top.list = top.blk.elseChildren;
        } else {
          errors.push({ line: lineNo, msg: `Unexpected ELSE at line ${lineNo}` });
        }
        continue;
      }
      if (/^(END_IF|FIN_SI|نهاية_إذا|نهاية_اذا)$/i.test(withoutComment)) {
        if (stack.length > 1 && stack[stack.length - 1].kind === 'if') {
          stack.pop();
        } else {
          errors.push({ line: lineNo, msg: `Unmatched END_IF at line ${lineNo}` });
        }
        continue;
      }

      // Single Robot Action Command
      const cmd = parseSingleCommand(withoutComment);
      if (cmd) {
        currentList().push(cmd);
        continue;
      }

      errors.push({ line: lineNo, msg: `Unknown instruction "${withoutComment}" at line ${lineNo}` });
    }

    while (stack.length > 1) {
      const unclosed = stack.pop();
      errors.push({
        line: unclosed.line,
        msg: `Unclosed "${unclosed.kind}" block opened at line ${unclosed.line}`,
      });
    }

    return { ok: errors.length === 0, mainBlocks: outMain, f1Blocks: outF1, f2Blocks: outF2, errors };
  }

  /****************************************************************************
   * 6. Auto-Indent & Formatter Helpers
   ****************************************************************************/
  function isBlockOpenerLine(line) {
    const tStr = line.replace(/(\/\/.*|#.*)$/, '').trim();
    return (
      /^(BEGIN|DÉBUT|DEBUT|بداية)$/i.test(tStr) ||
      /^(PROCEDURE|PROCÉDURE|DEF|إجراء|دالة)(?:\s|$|:)/i.test(tStr) ||
      /^(REPEAT|RÉPÉTER|REPETER|FOR|POUR|WHILE|TANT_QUE|IF|SI)(?:\s|$|:)/i.test(tStr) ||
      /^(كرر|من\s+أجل|طالما|إذا|اذا)(?:\s|$|:)/.test(tStr)
    );
  }

  function isBlockCloserLine(line) {
    const tStr = line.replace(/(\/\/.*|#.*)$/, '').trim();
    return (
      /^(END|FIN|نهاية|END_REPEAT|FIN_RÉPÉTER|FIN_REPETER|END_FOR|FIN_POUR|END_WHILE|FIN_TANT_QUE|END_IF|FIN_SI|END_PROCEDURE|FIN_PROCÉDURE)$/i.test(tStr) ||
      /^(نهاية_كرر|نهاية_من_أجل|نهاية_طالما|نهاية_إذا|نهاية_اذا|نهاية_إجراء|نهاية_دالة)$/.test(tStr)
    );
  }

  function formatAlgorithmCode(text) {
    const lines = String(text || '').split(/\r?\n/);
    let depth = 0;
    return lines
      .map((raw) => {
        const trimmed = raw.trim();
        if (!trimmed) return '';
        if (isBlockCloserLine(trimmed)) {
          depth = Math.max(0, depth - 1);
        }
        const indented = '  '.repeat(depth) + trimmed;
        if (isBlockOpenerLine(trimmed) && !isBlockCloserLine(trimmed)) {
          depth++;
        }
        return indented;
      })
      .join('\n');
  }

  /****************************************************************************
   * 7. Main ProAlgoIDE Controller
   ****************************************************************************/
  let guideSearchQuery = '';
  let guideCatFilter = 'all';

  const ProAlgoIDE = {
    catalog: ALGO_CMD_CATALOG,
    mountEl: null,
    ta: null,
    codeEl: null,
    preEl: null,
    gutterEl: null,
    bodyEl: null,
    activeLineBar: null,
    statusEl: null,
    snippetsEl: null,
    acEl: null,
    btnUndo: null,
    btnRedo: null,
    syntaxLang: 'ar',
    history: new UndoHistory(150),
    acItems: [],
    acIndex: 0,
    lastErrors: [],
    lastLineMap: {},
    execLineIdx: null,
    diagTimer: null,
    isFocused: false,
    isDirty: false,

    getDir() {
      return this.syntaxLang === 'ar' ? 'rtl' : 'ltr';
    },

    getActiveSyntax() {
      return this.syntaxLang;
    },

    init(containerId = 'algo-editor-container') {
      const host = document.getElementById(containerId);
      if (!host) return false;
      this.mountEl = host;

      const uiLang = getUiLang();
      this.syntaxLang = uiLang === 'ar' ? 'ar' : uiLang === 'fr' ? 'fr' : 'en';

      this.renderShell();
      this.bindEvents();
      this.syncFromBlocks(true);
      return true;
    },

    mount() {
      return this.init('algo-editor-container');
    },

    renderShell() {
      const guideLbl = tr('algo_guide_btn') === 'algo_guide_btn' ? 'دليل الأوامر' : tr('algo_guide_btn');
      const syncLbl = tr('algo_sync_btn') === 'algo_sync_btn' ? 'مزامنة ← لبنات' : tr('algo_sync_btn');

      this.mountEl.innerHTML = `
        <div class="pro-ide-shell" id="pro-ide-shell">
          <div class="pro-ide-toolbar">
            <div class="pro-ide-tool-group">
              <div class="pro-ide-lang-tabs" role="tablist">
                <button type="button" class="pro-ide-lang-btn" data-lang="ar">AR</button>
                <button type="button" class="pro-ide-lang-btn" data-lang="fr">FR</button>
                <button type="button" class="pro-ide-lang-btn" data-lang="en">EN</button>
              </div>
              <button type="button" class="pro-ide-btn" id="pro-ide-undo" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button>
              <button type="button" class="pro-ide-btn" id="pro-ide-redo" title="Redo (Ctrl+Y)" aria-label="Redo">↷</button>
              <button type="button" class="pro-ide-btn" id="pro-ide-format" title="Auto Format">✨</button>
            </div>
            <div class="pro-ide-tool-group">
              <button type="button" class="pro-ide-btn" id="pro-ide-guide"><span id="pro-ide-guide-lbl" data-i18n="algo_guide_btn">${escapeHtml(guideLbl)}</span></button>
              <button type="button" class="pro-ide-btn pro-ide-btn-sync" id="pro-ide-sync"><span id="pro-ide-sync-lbl" data-i18n="algo_sync_btn">${escapeHtml(syncLbl)}</span></button>
            </div>
          </div>

          <div class="pro-ide-body" id="pro-ide-body" dir="${this.getDir()}">
            <div class="pro-ide-gutter" id="pro-ide-gutter" aria-hidden="true"></div>
            <div class="pro-ide-stage">
              <div class="pro-ide-active-line-bar" id="pro-ide-active-line-bar"></div>
              <pre class="pro-ide-highlight" id="pro-ide-pre" aria-hidden="true"><code id="pro-ide-code"></code></pre>
              <textarea
                id="algo-code-editor"
                class="pro-ide-ta"
                spellcheck="false"
                autocapitalize="off"
                autocomplete="off"
                autocorrect="off"
                wrap="off"
                aria-label="Algorithm Code Editor"
              ></textarea>
              <div class="pro-ide-ac" id="pro-ide-ac" role="listbox"></div>
            </div>
          </div>

          <div class="pro-ide-status is-ok" id="pro-ide-status">
            <span id="pro-ide-status-msg">✓ Ready</span>
            <span id="pro-ide-cursor-pos">Ln 1, Col 1</span>
          </div>

          <div class="pro-ide-snippets" id="pro-ide-snippets"></div>
        </div>
      `;

      this.bodyEl = this.mountEl.querySelector('#pro-ide-body');
      this.gutterEl = this.mountEl.querySelector('#pro-ide-gutter');
      this.activeLineBar = this.mountEl.querySelector('#pro-ide-active-line-bar');
      this.preEl = this.mountEl.querySelector('#pro-ide-pre');
      this.codeEl = this.mountEl.querySelector('#pro-ide-code');
      this.ta = this.mountEl.querySelector('#algo-code-editor');
      this.acEl = this.mountEl.querySelector('#pro-ide-ac');
      this.statusEl = this.mountEl.querySelector('#pro-ide-status');
      this.snippetsEl = this.mountEl.querySelector('#pro-ide-snippets');
      this.btnUndo = this.mountEl.querySelector('#pro-ide-undo');
      this.btnRedo = this.mountEl.querySelector('#pro-ide-redo');

      this.updateLangTabsUI();
      this.renderSnippets();
    },

    bindEvents() {
      this.mountEl.querySelectorAll('.pro-ide-lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.setSyntaxLang(btn.getAttribute('data-lang'));
        });
      });

      this.btnUndo.addEventListener('click', () => this.undo());
      this.btnRedo.addEventListener('click', () => this.redo());
      this.mountEl.querySelector('#pro-ide-format').addEventListener('click', () => this.formatCode());
      this.mountEl.querySelector('#pro-ide-sync').addEventListener('click', () => this.syncToBlocks(true));
      this.mountEl.querySelector('#pro-ide-guide').addEventListener('click', () => openAlgoGuideModal());

      this.statusEl.addEventListener('click', () => {
        if (this.lastErrors.length > 0) {
          this.jumpToLine(this.lastErrors[0].line);
        }
      });

      this.ta.addEventListener('input', () => {
        this.isDirty = true;
        this.history.push(this.ta.value, this.ta.selectionStart, this.ta.selectionEnd, false);
        this.refreshView();
        this.updateAutoComplete();
        this.scheduleDiagnostics();
      });

      this.ta.addEventListener('scroll', () => this.syncScroll());
      this.ta.addEventListener('click', () => {
        this.updateActiveLineUI();
        this.closeAutoComplete();
      });
      this.ta.addEventListener('keyup', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
          this.updateActiveLineUI();
        }
      });
      this.ta.addEventListener('focus', () => {
        this.isFocused = true;
        this.updateActiveLineUI();
      });
      this.ta.addEventListener('blur', () => {
        this.isFocused = false;
        setTimeout(() => this.closeAutoComplete(), 160);
      });

      this.ta.addEventListener('keydown', (e) => this.handleKeyDown(e));
    },

    handleKeyDown(e) {
      const mod = e.ctrlKey || e.metaKey;

      if (mod && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        this.undo();
        return;
      }

      if ((mod && e.key.toLowerCase() === 'y') || (mod && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        this.redo();
        return;
      }

      if (mod && e.code === 'Space') {
        e.preventDefault();
        this.updateAutoComplete(true);
        return;
      }

      if (this.acEl.classList.contains('open')) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.acIndex = (this.acIndex + 1) % this.acItems.length;
          this.renderAutoCompleteList();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.acIndex = (this.acIndex - 1 + this.acItems.length) % this.acItems.length;
          this.renderAutoCompleteList();
          return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
          e.preventDefault();
          this.applyAutoCompleteItem(this.acItems[this.acIndex]);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          this.closeAutoComplete();
          return;
        }
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        this.handleTabIndent(e.shiftKey);
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        this.handleSmartEnter();
        return;
      }

      if (e.key === '(' && !mod) {
        e.preventDefault();
        this.insertWithUndo('()', 1);
        return;
      }
      if (e.key === ')' && !mod) {
        const pos = this.ta.selectionStart;
        if (pos === this.ta.selectionEnd && this.ta.value[pos] === ')') {
          e.preventDefault();
          this.ta.setSelectionRange(pos + 1, pos + 1);
          this.updateActiveLineUI();
        }
      }
    },

    handleSmartEnter() {
      const val = this.ta.value;
      const start = this.ta.selectionStart;
      const end = this.ta.selectionEnd;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const curLineText = val.slice(lineStart, start);
      const indentMatch = curLineText.match(/^(\s*)/);
      let nextIndent = indentMatch ? indentMatch[1] : '';
      if (isBlockOpenerLine(curLineText)) {
        nextIndent += '  ';
      }

      this.isDirty = true;
      this.history.push(val, start, end, true);
      const insertion = '\n' + nextIndent;
      const nextVal = val.slice(0, start) + insertion + val.slice(end);
      const nextPos = start + insertion.length;
      this.applyValue(nextVal, nextPos, nextPos, true);
    },

    handleTabIndent(isOutdent) {
      const val = this.ta.value;
      const start = this.ta.selectionStart;
      const end = this.ta.selectionEnd;
      this.isDirty = true;
      this.history.push(val, start, end, true);

      if (start === end && !isOutdent) {
        const nextVal = val.slice(0, start) + '  ' + val.slice(end);
        this.applyValue(nextVal, start + 2, start + 2, true);
        return;
      }

      const blockStart = val.lastIndexOf('\n', start - 1) + 1;
      const blockEndIdx = val.indexOf('\n', end);
      const blockEnd = blockEndIdx === -1 ? val.length : blockEndIdx;
      const selectedLines = val.slice(blockStart, blockEnd).split('\n');

      let deltaStart = 0;
      let deltaTotal = 0;

      const updated = selectedLines.map((line, idx) => {
        if (!isOutdent) {
          if (idx === 0) deltaStart = 2;
          deltaTotal += 2;
          return '  ' + line;
        }
        const m = line.match(/^( {1,2}|\t)/);
        if (m) {
          const rm = m[1].length;
          if (idx === 0) deltaStart = -rm;
          deltaTotal -= rm;
          return line.slice(rm);
        }
        return line;
      });

      const nextVal = val.slice(0, blockStart) + updated.join('\n') + val.slice(blockEnd);
      const newStart = Math.max(blockStart, start + deltaStart);
      const newEnd = Math.max(newStart, end + deltaTotal);
      this.applyValue(nextVal, newStart, newEnd, true);
    },

    insertWithUndo(text, cursorOffset = null) {
      if (!this.ta) return;
      const val = this.ta.value;
      const start = this.ta.selectionStart;
      const end = this.ta.selectionEnd;
      this.isDirty = true;
      this.history.push(val, start, end, true);
      const nextVal = val.slice(0, start) + text + val.slice(end);
      const pos = cursorOffset !== null ? start + cursorOffset : start + text.length;
      this.applyValue(nextVal, pos, pos, true);
    },

    insertSnippet(snippetCode) {
      if (!this.ta) return;
      const val = this.ta.value;
      const start = this.ta.selectionStart;
      const lineStart = val.lastIndexOf('\n', start - 1) + 1;
      const indentMatch = val.slice(lineStart, start).match(/^(\s*)/);
      const baseIndent = indentMatch ? indentMatch[1] : '  ';

      const formattedSnippet = String(snippetCode || '')
        .split('\n')
        .map((l, idx) => (idx === 0 ? l : baseIndent + l))
        .join('\n');

      const needLeadingNewline = start > lineStart && val.slice(lineStart, start).trim().length > 0;
      const toInsert = (needLeadingNewline ? '\n' + baseIndent : '') + formattedSnippet;

      this.insertWithUndo(toInsert);
      this.ta.focus();
      this.scheduleDiagnostics();
    },

    insertCmd(id) {
      const item = ALGO_CMD_CATALOG.find((c) => c.id === id);
      if (!item) return;
      const syn = this.syntaxLang;
      const ins = (item.tpl && item.tpl[syn]) ? item.tpl[syn] : item[syn];
      this.insertSnippet(ins);
      closeAlgoGuideModal();
      if (typeof playSound === 'function') playSound('click');
    },

    applyValue(nextVal, selStart, selEnd, recordHistory = false) {
      this.ta.value = nextVal;
      this.ta.setSelectionRange(selStart, selEnd);
      if (recordHistory) {
        this.history.push(nextVal, selStart, selEnd, true);
      }
      this.refreshView();
      this.scheduleDiagnostics();
    },

    undo() {
      const snap = this.history.undo();
      if (!snap || !this.ta) return;
      this.isDirty = true;
      this.ta.value = snap.value;
      this.ta.focus();
      this.ta.setSelectionRange(snap.selStart, snap.selEnd);
      this.refreshView();
      this.scheduleDiagnostics();
    },

    redo() {
      const snap = this.history.redo();
      if (!snap || !this.ta) return;
      this.isDirty = true;
      this.ta.value = snap.value;
      this.ta.focus();
      this.ta.setSelectionRange(snap.selStart, snap.selEnd);
      this.refreshView();
      this.scheduleDiagnostics();
    },

    formatCode() {
      if (!this.ta) return;
      this.isDirty = true;
      const formatted = formatAlgorithmCode(this.ta.value);
      this.applyValue(formatted, 0, 0, true);
      this.ta.focus();
    },

    setSyntaxLang(lang) {
      const next = lang === 'ar' || lang === 'fr' ? lang : 'en';
      this.syntaxLang = next;
      if (this.bodyEl) {
        this.bodyEl.setAttribute('dir', this.getDir());
      }
      this.updateLangTabsUI();
      this.renderSnippets();
      const parsed = parseAlgorithmCode(this.ta ? this.ta.value : '');
      if (parsed.ok && (parsed.mainBlocks.length > 0 || parsed.f1Blocks.length > 0 || parsed.f2Blocks.length > 0)) {
        const built = generateCodeWithMap(parsed.mainBlocks, parsed.f1Blocks, next, parsed.f2Blocks);
        this.lastLineMap = built.lineMap;
        this.applyValue(built.text, 0, 0, true);
      } else {
        this.syncFromBlocks(false);
      }
    },

    setSyntax(lang) {
      return this.setSyntaxLang(lang);
    },

    updateLangTabsUI() {
      if (!this.mountEl) return;
      this.mountEl.querySelectorAll('.pro-ide-lang-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === this.syntaxLang);
      });
    },

    renderSnippets() {
      if (!this.snippetsEl) return;
      const list = SNIPPETS_BY_LANG[this.syntaxLang] || SNIPPETS_BY_LANG.en;
      this.snippetsEl.setAttribute('dir', this.getDir());
      this.snippetsEl.innerHTML = '';
      list.forEach((item) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'pro-ide-chip';
        chip.setAttribute('data-cat', item.cat);
        chip.textContent = item.label;
        chip.addEventListener('click', () => this.insertSnippet(item.code));
        this.snippetsEl.appendChild(chip);
      });
    },

    refreshView() {
      if (!this.ta || !this.codeEl) return;
      this.codeEl.innerHTML = highlightCodeToHtml(this.ta.value);
      this.renderGutter();
      this.updateActiveLineUI();
      this.syncScroll();
      this.updateUndoButtons();
    },

    syncHighlight() {
      this.refreshView();
    },

    updateUndoButtons() {
      if (this.btnUndo) this.btnUndo.disabled = !this.history.canUndo();
      if (this.btnRedo) this.btnRedo.disabled = !this.history.canRedo();
    },

    syncScroll() {
      if (!this.ta || !this.preEl || !this.gutterEl) return;
      this.preEl.scrollTop = this.ta.scrollTop;
      if (this.preEl.scrollLeft !== this.ta.scrollLeft) {
        this.preEl.scrollLeft = this.ta.scrollLeft;
      }
      this.gutterEl.scrollTop = this.ta.scrollTop;
      this.updateActiveLineUI();
    },

    getCursorLineCol() {
      const pos = this.ta ? this.ta.selectionStart : 0;
      const before = (this.ta ? this.ta.value : '').slice(0, pos);
      const lines = before.split('\n');
      return { line: lines.length, col: lines[lines.length - 1].length + 1 };
    },

    renderGutter() {
      if (!this.gutterEl || !this.ta) return;
      const totalLines = Math.max(1, this.ta.value.split('\n').length);
      const errSet = new Set(this.lastErrors.map((e) => e.line));
      const { line: activeLine } = this.getCursorLineCol();

      let html = '';
      for (let i = 1; i <= totalLines; i++) {
        const cls =
          'pro-ide-gutter-line' +
          (i === activeLine ? ' active' : '') +
          (this.execLineIdx === i - 1 ? ' exec' : '') +
          (errSet.has(i) ? ' has-error' : '');
        html += `<div id="pro-ide-lnum-${i - 1}" class="${cls}">${i}</div>`;
      }
      this.gutterEl.innerHTML = html;
    },

    setExecLine(lineIdx) {
      this.execLineIdx = typeof lineIdx === 'number' ? lineIdx : null;
      if (!this.gutterEl) return;
      this.gutterEl.querySelectorAll('.pro-ide-gutter-line.exec').forEach((el) => el.classList.remove('exec'));
      if (this.execLineIdx !== null) {
        const el = this.gutterEl.children[this.execLineIdx];
        if (el) el.classList.add('exec');
      }
    },

    updateActiveLineUI() {
      if (!this.ta || !this.activeLineBar) return;
      const { line, col } = this.getCursorLineCol();
      const offsetY = (line - 1) * LINE_HEIGHT_PX - this.ta.scrollTop;
      this.activeLineBar.style.transform = `translateY(${offsetY}px)`;

      const posEl = this.mountEl ? this.mountEl.querySelector('#pro-ide-cursor-pos') : null;
      if (posEl) posEl.textContent = `Ln ${line}, Col ${col}`;

      if (this.gutterEl) {
        const prev = this.gutterEl.querySelector('.pro-ide-gutter-line.active');
        if (prev) prev.classList.remove('active');
        const cur = this.gutterEl.children[line - 1];
        if (cur) cur.classList.add('active');
      }
    },

    jumpToLine(lineNo) {
      if (!this.ta) return;
      const lines = this.ta.value.split('\n');
      const idx = Math.max(0, Math.min(lines.length - 1, lineNo - 1));
      let pos = 0;
      for (let i = 0; i < idx; i++) pos += lines[i].length + 1;
      this.ta.focus();
      this.ta.setSelectionRange(pos, pos + lines[idx].length);
      this.ta.scrollTop = Math.max(0, idx * LINE_HEIGHT_PX - 60);
      this.syncScroll();
    },

    scheduleDiagnostics() {
      clearTimeout(this.diagTimer);
      this.diagTimer = setTimeout(() => {
        const parsed = parseAlgorithmCode(this.ta ? this.ta.value : '');
        this.lastErrors = parsed.errors || [];
        this.renderGutter();
        this.updateStatusBar(parsed);
      }, 180);
    },

    updateStatusBar(parsed) {
      if (!this.statusEl) return;
      const msgEl = this.statusEl.querySelector('#pro-ide-status-msg');
      if (!parsed.ok && parsed.errors.length > 0) {
        this.statusEl.className = 'pro-ide-status is-error';
        if (msgEl) msgEl.textContent = `⚠️ ${parsed.errors[0].msg}`;
      } else {
        this.statusEl.className = 'pro-ide-status is-ok';
        const total = (parsed.mainBlocks ? parsed.mainBlocks.length : 0) + (parsed.f1Blocks ? parsed.f1Blocks.length : 0);
        if (msgEl) msgEl.textContent = `✓ Syntax OK (${total})`;
      }
    },

    updateAutoComplete(forceOpen = false) {
      if (!this.ta || !this.acEl) return;
      const pos = this.ta.selectionStart;
      if (pos !== this.ta.selectionEnd) {
        this.closeAutoComplete();
        return;
      }
      const before = this.ta.value.slice(0, pos);
      const wordMatch = before.match(/([\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ_][\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ0-9_]*)$/);
      const prefix = wordMatch ? wordMatch[1] : '';

      if (!forceOpen && prefix.length < 1) {
        this.closeAutoComplete();
        return;
      }

      const catalog = AUTOCOMPLETE_CATALOG[this.syntaxLang] || AUTOCOMPLETE_CATALOG.en;
      const lowPrefix = prefix.toLowerCase();
      const startsWithMatches = catalog.filter((item) =>
        item.code.split('\n')[0].trim().toLowerCase().startsWith(lowPrefix)
      );
      this.acItems = startsWithMatches.slice(0, 7);

      if (this.acItems.length === 0) {
        this.closeAutoComplete();
        return;
      }

      this.acIndex = 0;
      this.renderAutoCompleteList();
      const { line } = this.getCursorLineCol();
      const topPx = Math.min(
        Math.max(PADDING_TOP_PX + LINE_HEIGHT_PX, PADDING_TOP_PX + line * LINE_HEIGHT_PX - this.ta.scrollTop + 4),
        Math.max(40, this.ta.clientHeight - 170)
      );
      this.acEl.style.top = `${topPx}px`;
      if (this.getDir() === 'rtl') {
        this.acEl.style.right = '16px';
        this.acEl.style.left = 'auto';
      } else {
        this.acEl.style.left = '16px';
        this.acEl.style.right = 'auto';
      }
      this.acEl.classList.add('open');
    },

    renderAutoCompleteList() {
      if (!this.acEl) return;
      this.acEl.innerHTML = '';
      this.acItems.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'pro-ide-ac-item' + (idx === this.acIndex ? ' active' : '');
        row.innerHTML = `
          <span class="pro-ide-ac-code ide-tok-${item.cat}">${escapeHtml(item.code.split('\n')[0])}</span>
          <span class="pro-ide-ac-desc">${escapeHtml(item.desc)}</span>
        `;
        row.addEventListener('mousedown', (e) => {
          e.preventDefault();
          this.applyAutoCompleteItem(item);
        });
        this.acEl.appendChild(row);
      });
    },

    applyAutoCompleteItem(item) {
      if (!item || !this.ta) return;
      const val = this.ta.value;
      const pos = this.ta.selectionStart;
      const before = val.slice(0, pos);
      const wordMatch = before.match(/([\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ_][\u0600-\u06FFA-Za-zÀ-ÖØ-öø-ÿ0-9_]*)$/);
      const replaceStart = wordMatch ? pos - wordMatch[1].length : pos;

      this.isDirty = true;
      this.history.push(val, pos, pos, true);
      const nextVal = val.slice(0, replaceStart) + item.code + val.slice(pos);
      const nextPos = replaceStart + item.code.length;
      this.closeAutoComplete();
      this.applyValue(nextVal, nextPos, nextPos, true);
      this.ta.focus();
    },

    closeAutoComplete() {
      if (this.acEl) this.acEl.classList.remove('open');
    },

    serialize(lang = this.syntaxLang) {
      return generateCodeFromBlocks(getMainBlocks(), getF1Blocks(), lang, getF2Blocks());
    },

    serializeWithMap(lang = this.syntaxLang) {
      return generateCodeWithMap(getMainBlocks(), getF1Blocks(), lang, getF2Blocks());
    },

    parseSafe(src) {
      return parseAlgorithmCode(src);
    },

    syncFromBlocks(forceResetHistory = false) {
      if (!this.ta) return;
      if (document.activeElement === this.ta && !forceResetHistory) return;
      const built = generateCodeWithMap(getMainBlocks(), getF1Blocks(), this.syntaxLang, getF2Blocks());
      this.lastLineMap = built.lineMap;
      if (this.ta.value === built.text && !forceResetHistory) return;

      this.isDirty = false;
      this.ta.value = built.text;
      if (forceResetHistory) {
        this.history.reset(built.text, 0, 0);
        this.ta.scrollTop = 0;
        this.ta.scrollLeft = 0;
        if (this.preEl) {
          this.preEl.scrollTop = 0;
          this.preEl.scrollLeft = 0;
        }
        if (this.gutterEl) this.gutterEl.scrollTop = 0;
      } else {
        this.history.push(built.text, 0, 0, true);
      }
      this.refreshView();
      this.scheduleDiagnostics();
    },

    syncToBlocks(showToast = false) {
      if (!this.ta) return false;
      const parsed = parseAlgorithmCode(this.ta.value);
      this.lastErrors = parsed.errors || [];
      this.renderGutter();
      this.updateStatusBar(parsed);

      if (!parsed.ok) {
        if (parsed.errors.length > 0) this.jumpToLine(parsed.errors[0].line);
        if (showToast && typeof showFeedback === 'function') {
          showFeedback(`⚠️ ${parsed.errors[0].msg}`, 'error');
        }
        return false;
      }

      const assignIds = (arr) =>
        (arr || []).map((b) => {
          const node = { id: nextBlockId(), type: b.type };
          if (b.type === 'repeat') node.count = b.count;
          if (b.type === 'if_cond' || b.type === 'if_else') node.condition = b.condition || 'blocked';
          if (Array.isArray(b.children)) node.children = assignIds(b.children);
          if (Array.isArray(b.elseChildren) && b.type === 'if_else') node.elseChildren = assignIds(b.elseChildren);
          return node;
        });

      const mArr = getMainBlocks();
      const f1Arr = getF1Blocks();
      const f2Arr = getF2Blocks();

      if (Array.isArray(mArr)) {
        mArr.length = 0;
        mArr.push(...assignIds(parsed.mainBlocks));
      }
      if (Array.isArray(f1Arr)) {
        f1Arr.length = 0;
        f1Arr.push(...assignIds(parsed.f1Blocks));
      }
      if (Array.isArray(f2Arr) && parsed.f2Blocks.length > 0) {
        f2Arr.length = 0;
        f2Arr.push(...assignIds(parsed.f2Blocks));
      }

      this.isDirty = false;
      if (typeof renderWorkspace === 'function') {
        renderWorkspace();
      }
      if (showToast && typeof showFeedback === 'function') {
        const msg = tr('algo_synced_toast');
        showFeedback(msg && msg !== 'algo_synced_toast' ? msg : '✅ Synced!', 'ok');
      }
      return true;
    },

    refreshTranslations() {
      refreshAlgoGuideTranslations();
      const gLbl = document.getElementById('pro-ide-guide-lbl');
      const sLbl = document.getElementById('pro-ide-sync-lbl');
      if (gLbl) { const v = tr('algo_guide_btn'); if (v !== 'algo_guide_btn') gLbl.textContent = v; }
      if (sLbl) { const v = tr('algo_sync_btn'); if (v !== 'algo_sync_btn') sLbl.textContent = v; }
      this.updateLangTabsUI();
      this.renderSnippets();
      this.refreshView();
    },

    openGuide: openAlgoGuideModal,
    closeGuide: closeAlgoGuideModal,
    setSearch: (q) => { guideSearchQuery = String(q || ''); renderAlgoGuideList(); },
    setCat: (c) => { guideCatFilter = c; refreshAlgoGuideTranslations(); },
  };

  /****************************************************************************
   * 8. Preserved 7-Language Searchable 21-Command Guide Modal
   ****************************************************************************/
  function openAlgoGuideModal() {
    ensureAlgoGuideModal();
    refreshAlgoGuideTranslations();
    renderAlgoGuideList();
    const modal = document.getElementById('algo-guide-modal');
    if (modal) modal.classList.remove('hidden');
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
    renderAlgoGuideList();
  }

  function renderAlgoGuideList() {
    const listEl = document.getElementById('agd-list');
    if (!listEl) return;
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
            <span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">AR: ${escapeHtml(c.ar.replace(/\n/g, ' '))}</span>
            <span class="px-2 py-0.5 rounded-md bg-sky-100 text-sky-900">FR: ${escapeHtml(c.fr.replace(/\n/g, ' '))}</span>
            <span class="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">EN: ${escapeHtml(c.en.replace(/\n/g, ' '))}</span>
          </div>
          <p class="text-[11px] font-bold text-slate-700 leading-relaxed">${tr(c.descKey)}</p>
        </div>
        <button type="button" onclick="AlgoEditor.insertCmd('${c.id}')" class="w-full py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black transition">${tr('algo_guide_insert')}</button>
      </div>
    `).join('');
  }

  // Export clean global API
  globalScope.AlgoEditor = ProAlgoIDE;
  globalScope.parseAlgorithmCode = parseAlgorithmCode;
  globalScope.generateCodeFromBlocks = generateCodeFromBlocks;
  globalScope.openAlgoGuideModal = openAlgoGuideModal;
  globalScope.closeAlgoGuideModal = closeAlgoGuideModal;
})(typeof window !== 'undefined' ? window : globalThis);
