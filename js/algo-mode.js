/*****************************************************************
 * وضع الخوارزمية والمخطط الانسيابي (Algorithmic / Pseudocode & Flowchart Mode)
 * مستوحى من AlgoBox / AlgoFX / LARP والمخططات الانسيابية القياسية (ISO Organigramme)
 * - مزامنة حيّة مع اللبنات ووضع Python (Zero eval / Zero external libs)
 * - تظليل السطر/العقدة النشطة أثناء التنفيذ (▶️ تشغيل / ⏭️ خطوة)
 * - دعم 7 لغات، 6 ثيمات، RTL/LTR، نسخ الخوارزمية، تصدير SVG/PNG، وتكبير/تحريك باللمس
 *****************************************************************/
(function (globalScope) {
  'use strict';

  let algoSubView = 'pseudo'; // 'pseudo' | 'flowchart'
  let currentAlgoLineMap = {};
  let currentAlgoPlainText = '';
  let lastAlgoFlowSvgStandalone = '';
  let algoFlowWidth = 420;
  let algoFlowHeight = 320;
  let algoFlowZoom = 1;
  let algoFlowPanX = 0;
  let algoFlowPanY = 0;
  let algoDragState = null;

  // --- قواميس الكلمات المفتاحية للخوارزمية حسب كل لغة (7 لغات) ---
  const ALGO_SYNTAX = {
    ar: {
      algoHeader: 'خوارزمية',
      algoName: 'مغامرة_الروبوت',
      vars: 'متغيرات',
      varCounter: 'i : عدد_صحيح',
      begin: 'بداية',
      end: 'نهاية',
      proc: 'إجراء',
      endProc: 'نهاية_إجراء',
      forFmt: (n) => `من أجل i من 1 إلى ${n} افعل`,
      endFor: 'نهاية_من_أجل',
      whileFmt: 'طالما ليس الروبوت.عند_الهدف() افعل',
      endWhile: 'نهاية_طالما',
      ifFmt: (c) => `إذا (${c}) فإن`,
      elseKw: 'وإلا',
      endIf: 'نهاية_إذا',
      fcStart: 'بداية',
      fcEnd: 'نهاية',
      fcTrue: 'نعم',
      fcFalse: 'لا',
      fcGoalCond: 'عند الهدف؟',
      fcForCond: (n) => `i ≤ ${n} ؟`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'البرنامج الرئيسي',
      empty: '// أضف لبنات لبناء الخوارزمية...',
      actions: {
        move_forward: 'الروبوت.تقدم()',
        turn_left: 'الروبوت.دوران_يسار()',
        turn_right: 'الروبوت.دوران_يمين()',
        jump_forward: 'الروبوت.اقفز()',
        move_if_possible: 'الروبوت.تقدم_إن_أمكن()',
        toggle_switch: 'الروبوت.فعّل_الزر()',
        wait: 'الروبوت.انتظار()',
        wait_until_open: 'الروبوت.انتظر_حتى_يُفتح()',
        fly_toggle: 'الروبوت.نفاث()',
        fire_weapon: 'الروبوت.أطلق_ليزر()',
        call_f1: 'استدعاء f1()',
        call_f2: 'استدعاء f2()',
      },
      shortActions: {
        move_forward: 'تقدم للأمام',
        turn_left: 'دوران يسار',
        turn_right: 'دوران يمين',
        jump_forward: 'اقفز للأمام',
        move_if_possible: 'تقدم إن أمكن',
        toggle_switch: 'فعّل الزر',
        wait: 'انتظار',
        wait_until_open: 'انتظر الفتح',
        fly_toggle: 'نفاث طيران/هبوط',
        fire_weapon: 'إطلاق ليزر',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'على_زر',
        on_spinner: 'على_قرص_دوّار',
        blocked: 'الطريق_مسدود',
        wall_ahead: 'أمامي_جدار',
        pit: 'أمامي_فجوة',
        path_open: 'الطريق_مفتوح',
        gem_ahead: 'أمامي_جوهرة',
        has_key: 'معي_مفتاح',
        can_jump: 'يمكن_القفز',
        on_landing: 'منصة_هبوط',
        can_fly: 'معي_نفاث',
        is_flying: 'أطير_الآن',
        has_weapon: 'معي_سلاح',
        enemy_ahead: 'أمامي_عدو',
        on_goal: 'عند_الهدف',
      },
    },
    fr: {
      algoHeader: 'ALGORITHME',
      algoName: 'Aventure_Robot',
      vars: 'VARIABLES',
      varCounter: 'i : ENTIER',
      begin: 'DÉBUT',
      end: 'FIN',
      proc: 'PROCÉDURE',
      endProc: 'FIN_PROCÉDURE',
      forFmt: (n) => `POUR i DE 1 À ${n} FAIRE`,
      endFor: 'FIN_POUR',
      whileFmt: 'TANT QUE NON robot.au_but() FAIRE',
      endWhile: 'FIN_TANT_QUE',
      ifFmt: (c) => `SI (${c}) ALORS`,
      elseKw: 'SINON',
      endIf: 'FIN_SI',
      fcStart: 'DÉBUT',
      fcEnd: 'FIN',
      fcTrue: 'Oui',
      fcFalse: 'Non',
      fcGoalCond: 'Au but ?',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'Programme Principal',
      empty: '// Ajoutez des blocs pour construire l\'algorithme...',
      actions: {
        move_forward: 'robot.avancer()',
        turn_left: 'robot.tourner_gauche()',
        turn_right: 'robot.tourner_droite()',
        jump_forward: 'robot.sauter()',
        move_if_possible: 'robot.avancer_si_possible()',
        toggle_switch: 'robot.activer_bouton()',
        wait: 'robot.attendre()',
        wait_until_open: 'robot.attendre_ouverture()',
        fly_toggle: 'robot.jetpack()',
        fire_weapon: 'robot.tirer_laser()',
        call_f1: 'APPELER f1()',
        call_f2: 'APPELER f2()',
      },
      shortActions: {
        move_forward: 'Avancer',
        turn_left: 'Tourner gauche',
        turn_right: 'Tourner droite',
        jump_forward: 'Sauter',
        move_if_possible: 'Avancer si libre',
        toggle_switch: 'Activer bouton',
        wait: 'Attendre',
        wait_until_open: 'Attendre ouv.',
        fly_toggle: 'Jetpack',
        fire_weapon: 'Tirer laser',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'sur_bouton',
        on_spinner: 'sur_engrenage',
        blocked: 'bloqué',
        wall_ahead: 'mur_devant',
        pit: 'gouffre_devant',
        path_open: 'chemin_libre',
        gem_ahead: 'gemme_devant',
        has_key: 'a_clé',
        can_jump: 'peut_sauter',
        on_landing: 'sur_plateforme_H',
        can_fly: 'a_jetpack',
        is_flying: 'en_vol',
        has_weapon: 'a_arme',
        enemy_ahead: 'ennemi_devant',
        on_goal: 'au_but',
      },
    },
    en: {
      algoHeader: 'ALGORITHM',
      algoName: 'Robot_Adventure',
      vars: 'VARIABLES',
      varCounter: 'i : INTEGER',
      begin: 'BEGIN',
      end: 'END',
      proc: 'PROCEDURE',
      endProc: 'END_PROCEDURE',
      forFmt: (n) => `FOR i = 1 TO ${n} DO`,
      endFor: 'END_FOR',
      whileFmt: 'WHILE NOT robot.at_goal() DO',
      endWhile: 'END_WHILE',
      ifFmt: (c) => `IF (${c}) THEN`,
      elseKw: 'ELSE',
      endIf: 'END_IF',
      fcStart: 'START',
      fcEnd: 'END',
      fcTrue: 'True',
      fcFalse: 'False',
      fcGoalCond: 'At goal?',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'Main Program',
      empty: '// Add blocks to build your algorithm...',
      actions: {
        move_forward: 'robot.move_forward()',
        turn_left: 'robot.turn_left()',
        turn_right: 'robot.turn_right()',
        jump_forward: 'robot.jump_forward()',
        move_if_possible: 'robot.move_if_possible()',
        toggle_switch: 'robot.toggle_switch()',
        wait: 'robot.wait()',
        wait_until_open: 'robot.wait_until_open()',
        fly_toggle: 'robot.use_jetpack()',
        fire_weapon: 'robot.fire_laser()',
        call_f1: 'CALL f1()',
        call_f2: 'CALL f2()',
      },
      shortActions: {
        move_forward: 'Move forward',
        turn_left: 'Turn left',
        turn_right: 'Turn right',
        jump_forward: 'Jump forward',
        move_if_possible: 'Move if open',
        toggle_switch: 'Toggle switch',
        wait: 'Wait',
        wait_until_open: 'Wait until open',
        fly_toggle: 'Jetpack',
        fire_weapon: 'Fire laser',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'on_switch',
        on_spinner: 'on_spinner',
        blocked: 'blocked',
        wall_ahead: 'wall_ahead',
        pit: 'pit_ahead',
        path_open: 'path_open',
        gem_ahead: 'gem_ahead',
        has_key: 'has_key',
        can_jump: 'can_jump',
        on_landing: 'on_landing',
        can_fly: 'can_fly',
        is_flying: 'is_flying',
        has_weapon: 'has_weapon',
        enemy_ahead: 'enemy_ahead',
        on_goal: 'at_goal',
      },
    },
    de: {
      algoHeader: 'ALGORITHMUS',
      algoName: 'Roboter_Abenteuer',
      vars: 'VARIABLEN',
      varCounter: 'i : GANZZAHL',
      begin: 'ANFANG',
      end: 'ENDE',
      proc: 'PROZEDUR',
      endProc: 'ENDE_PROZEDUR',
      forFmt: (n) => `FÜR i = 1 BIS ${n} TUE`,
      endFor: 'ENDE_FÜR',
      whileFmt: 'SOLANGE NICHT robot.am_ziel() TUE',
      endWhile: 'ENDE_SOLANGE',
      ifFmt: (c) => `WENN (${c}) DANN`,
      elseKw: 'SONST',
      endIf: 'ENDE_WENN',
      fcStart: 'START',
      fcEnd: 'ENDE',
      fcTrue: 'Ja',
      fcFalse: 'Nein',
      fcGoalCond: 'Am Ziel?',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'Hauptprogramm',
      empty: '// Blöcke hinzufügen, um den Algorithmus zu bauen...',
      actions: {
        move_forward: 'robot.vorwärts()',
        turn_left: 'robot.links_drehen()',
        turn_right: 'robot.rechts_drehen()',
        jump_forward: 'robot.springen()',
        move_if_possible: 'robot.vorwärts_wenn_frei()',
        toggle_switch: 'robot.schalter()',
        wait: 'robot.warten()',
        wait_until_open: 'robot.warten_bis_frei()',
        fly_toggle: 'robot.jetpack()',
        fire_weapon: 'robot.laser_feuern()',
        call_f1: 'AUFRUF f1()',
        call_f2: 'AUFRUF f2()',
      },
      shortActions: {
        move_forward: 'Vorwärts',
        turn_left: 'Links drehen',
        turn_right: 'Rechts drehen',
        jump_forward: 'Springen',
        move_if_possible: 'Vorwärts frei',
        toggle_switch: 'Schalter',
        wait: 'Warten',
        wait_until_open: 'Warten frei',
        fly_toggle: 'Jetpack',
        fire_weapon: 'Laser feuern',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'auf_schalter',
        on_spinner: 'auf_zahnrad',
        blocked: 'blockiert',
        wall_ahead: 'wand_vorne',
        pit: 'wasser_vorne',
        path_open: 'weg_frei',
        gem_ahead: 'juwel_vorne',
        has_key: 'hat_schlüssel',
        can_jump: 'kann_springen',
        on_landing: 'landeplatz',
        can_fly: 'hat_jetpack',
        is_flying: 'fliegt',
        has_weapon: 'hat_waffe',
        enemy_ahead: 'feind_vorne',
        on_goal: 'am_ziel',
      },
    },
    ja: {
      algoHeader: 'アルゴリズム',
      algoName: 'ロボットの冒険',
      vars: '変数',
      varCounter: 'i : 整数',
      begin: '開始',
      end: '終了',
      proc: '手順',
      endProc: '手順終了',
      forFmt: (n) => `繰り返し i = 1 から ${n} まで`,
      endFor: '繰り返し終了',
      whileFmt: 'ロボット.ゴール() でない間 実行',
      endWhile: '間終了',
      ifFmt: (c) => `もし (${c}) なら`,
      elseKw: 'そうでなければ',
      endIf: 'もし終了',
      fcStart: '開始',
      fcEnd: '終了',
      fcTrue: 'はい',
      fcFalse: 'いいえ',
      fcGoalCond: 'ゴール？',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'メイン手順',
      empty: '// ブロックを追加してアルゴリズムを作成...',
      actions: {
        move_forward: 'ロボット.前へ()',
        turn_left: 'ロボット.左回転()',
        turn_right: 'ロボット.右回転()',
        jump_forward: 'ロボット.ジャンプ()',
        move_if_possible: 'ロボット.可能なら前進()',
        toggle_switch: 'ロボット.スイッチ()',
        wait: 'ロボット.待機()',
        wait_until_open: 'ロボット.開くまで待機()',
        fly_toggle: 'ロボット.ジェットパック()',
        fire_weapon: 'ロボット.レーザー()',
        call_f1: '呼出 f1()',
        call_f2: '呼出 f2()',
      },
      shortActions: {
        move_forward: '前進',
        turn_left: '左回転',
        turn_right: '右回転',
        jump_forward: 'ジャンプ',
        move_if_possible: '可能なら前進',
        toggle_switch: 'スイッチ',
        wait: '待機',
        wait_until_open: '開放待機',
        fly_toggle: 'ジェット',
        fire_weapon: 'レーザー',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'スイッチ上',
        on_spinner: '回転台上',
        blocked: '行き止まり',
        wall_ahead: '前に壁',
        pit: '前に穴',
        path_open: '道が開放',
        gem_ahead: '前に宝石',
        has_key: '鍵あり',
        can_jump: 'ジャンプ可',
        on_landing: '着陸地点',
        can_fly: '飛行可',
        is_flying: '飛行中',
        has_weapon: '武器あり',
        enemy_ahead: '前に敵',
        on_goal: 'ゴール',
      },
    },
    zh: {
      algoHeader: '算法',
      algoName: '机器人冒险',
      vars: '变量',
      varCounter: 'i : 整数',
      begin: '开始',
      end: '结束',
      proc: '过程',
      endProc: '结束_过程',
      forFmt: (n) => `对于 i 从 1 到 ${n} 执行`,
      endFor: '结束_对于',
      whileFmt: '当 非 机器人.到达目标() 执行',
      endWhile: '结束_当',
      ifFmt: (c) => `如果 (${c}) 则`,
      elseKw: '否则',
      endIf: '结束_如果',
      fcStart: '开始',
      fcEnd: '结束',
      fcTrue: '是',
      fcFalse: '否',
      fcGoalCond: '到终点？',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: '主程序',
      empty: '// 添加积木以生成算法...',
      actions: {
        move_forward: '机器人.前进()',
        turn_left: '机器人.左转()',
        turn_right: '机器人.右转()',
        jump_forward: '机器人.跳跃()',
        move_if_possible: '机器人.可行则前进()',
        toggle_switch: '机器人.开关()',
        wait: '机器人.等待()',
        wait_until_open: '机器人.等待通行()',
        fly_toggle: '机器人.喷气背包()',
        fire_weapon: '机器人.发射激光()',
        call_f1: '调用 f1()',
        call_f2: '调用 f2()',
      },
      shortActions: {
        move_forward: '前进',
        turn_left: '左转',
        turn_right: '右转',
        jump_forward: '跳跃',
        move_if_possible: '可行前进',
        toggle_switch: '开关',
        wait: '等待',
        wait_until_open: '等待通行',
        fly_toggle: '喷气背包',
        fire_weapon: '发射激光',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: '在开关上',
        on_spinner: '在转盘上',
        blocked: '前方受阻',
        wall_ahead: '前方有墙',
        pit: '前方有坑',
        path_open: '前方畅通',
        gem_ahead: '前方宝石',
        has_key: '持有钥匙',
        can_jump: '可跳跃',
        on_landing: '着陆点',
        can_fly: '可飞行',
        is_flying: '飞行中',
        has_weapon: '持有武器',
        enemy_ahead: '前方敌人',
        on_goal: '在终点',
      },
    },
    tr: {
      algoHeader: 'ALGORİTMA',
      algoName: 'Robot_Macerasi',
      vars: 'DEĞİŞKENLER',
      varCounter: 'i : TAM_SAYI',
      begin: 'BAŞLA',
      end: 'BİTİR',
      proc: 'YORDAM',
      endProc: 'YORDAM_SONU',
      forFmt: (n) => `DÖNGÜ i = 1 .. ${n} YAP`,
      endFor: 'DÖNGÜ_SONU',
      whileFmt: 'İKEN DEĞİL robot.hedefte() YAP',
      endWhile: 'İKEN_SONU',
      ifFmt: (c) => `EĞER (${c}) İSE`,
      elseKw: 'DEĞİLSE',
      endIf: 'EĞER_SONU',
      fcStart: 'BAŞLA',
      fcEnd: 'BİTİR',
      fcTrue: 'Evet',
      fcFalse: 'Hayır',
      fcGoalCond: 'Hedefte mi?',
      fcForCond: (n) => `i ≤ ${n} ?`,
      fcInit: 'i ← 1',
      fcInc: 'i ← i + 1',
      fcMainTitle: 'Ana Program',
      empty: '// Algoritmayı oluşturmak için blok ekle...',
      actions: {
        move_forward: 'robot.ileri()',
        turn_left: 'robot.sola_dön()',
        turn_right: 'robot.sağa_dön()',
        jump_forward: 'robot.zıpla()',
        move_if_possible: 'robot.mümkünse_ileri()',
        toggle_switch: 'robot.anahtar()',
        wait: 'robot.bekle()',
        wait_until_open: 'robot.açılana_kadar_bekle()',
        fly_toggle: 'robot.jetpack()',
        fire_weapon: 'robot.lazer_ateşle()',
        call_f1: 'ÇAĞIR f1()',
        call_f2: 'ÇAĞIR f2()',
      },
      shortActions: {
        move_forward: 'İleri git',
        turn_left: 'Sola dön',
        turn_right: 'Sağa dön',
        jump_forward: 'Zıpla',
        move_if_possible: 'Açıksa ileri',
        toggle_switch: 'Anahtar',
        wait: 'Bekle',
        wait_until_open: 'Açılınca geç',
        fly_toggle: 'Jetpack',
        fire_weapon: 'Lazer ateşle',
        call_f1: 'f1()',
        call_f2: 'f2()',
      },
      conds: {
        on_switch: 'anahtar_üstünde',
        on_spinner: 'çark_üstünde',
        blocked: 'yol_kapalı',
        wall_ahead: 'duvar_var',
        pit: 'çukur_var',
        path_open: 'yol_açık',
        gem_ahead: 'elmas_var',
        has_key: 'anahtar_var',
        can_jump: 'zıplayabilir',
        on_landing: 'iniş_pisti',
        can_fly: 'uçabilir',
        is_flying: 'uçuyor',
        has_weapon: 'silah_var',
        enemy_ahead: 'düşman_var',
        on_goal: 'hedefte',
      },
    },
  };

  function getAlgoLang() {
    const l = (typeof currentLang !== 'undefined' ? currentLang : globalScope.currentLang) || 'ar';
    return ALGO_SYNTAX[l] ? l : 'en';
  }

  function getAlgoSyn() {
    return ALGO_SYNTAX[getAlgoLang()];
  }

  function escSvg(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escHtml(str) {
    if (typeof escapeHtml === 'function') return escapeHtml(str);
    return escSvg(str).replace(/'/g, '&#39;');
  }

  function getBlockCondLabel(condKey) {
    const syn = getAlgoSyn();
    return (syn.conds && syn.conds[condKey]) || condKey || syn.conds.blocked;
  }

  function hasLoopBlock(blocks) {
    for (const b of (blocks || [])) {
      if (b.type === 'repeat') return true;
      if (Array.isArray(b.children) && hasLoopBlock(b.children)) return true;
      if (Array.isArray(b.elseChildren) && hasLoopBlock(b.elseChildren)) return true;
    }
    return false;
  }

  // --- 1. مولّد الخوارزمية (Pseudocode — AlgoBox / AlgoFX / LARP) ---
  function buildPseudocodeLines(blocksMain, blocksF1, blocksF2) {
    const syn = getAlgoSyn();
    const lines = [];
    const lineMap = {};

    const addLine = (text, html, blockId = null) => {
      const idx = lines.length;
      lines.push({ text, html, blockId });
      if (blockId) lineMap[blockId] = idx;
    };

    const emitBlocks = (list, indentLevel) => {
      const sp = '    '.repeat(indentLevel);
      (list || []).forEach((b) => {
        if (!b) return;
        if (b.type === 'repeat') {
          const n = Math.max(1, Math.min(20, Number(b.count) || 2));
          const txt = syn.forFmt(n);
          addLine(sp + txt, `${sp}<span class="algo-kw">${escHtml(txt)}</span>`, b.id);
          if (Array.isArray(b.children) && b.children.length > 0) emitBlocks(b.children, indentLevel + 1);
          else addLine(sp + '    ' + syn.actions.wait, `${sp}    <span class="algo-fn">${escHtml(syn.actions.wait)}</span>`, null);
          addLine(sp + syn.endFor, `${sp}<span class="algo-kw">${escHtml(syn.endFor)}</span>`, null);
        } else if (b.type === 'repeat_until_goal') {
          addLine(sp + syn.whileFmt, `${sp}<span class="algo-kw">${escHtml(syn.whileFmt)}</span>`, b.id);
          if (Array.isArray(b.children) && b.children.length > 0) emitBlocks(b.children, indentLevel + 1);
          else addLine(sp + '    ' + syn.actions.move_forward, `${sp}    <span class="algo-fn">${escHtml(syn.actions.move_forward)}</span>`, null);
          addLine(sp + syn.endWhile, `${sp}<span class="algo-kw">${escHtml(syn.endWhile)}</span>`, null);
        } else if (b.type === 'if_cond' || b.type === 'if_else') {
          const condTxt = getBlockCondLabel(b.cond);
          const hdr = syn.ifFmt(condTxt);
          addLine(sp + hdr, `${sp}<span class="algo-kw">${escHtml(hdr)}</span>`, b.id);
          if (Array.isArray(b.children) && b.children.length > 0) emitBlocks(b.children, indentLevel + 1);
          else addLine(sp + '    ' + syn.actions.wait, `${sp}    <span class="algo-fn">${escHtml(syn.actions.wait)}</span>`, null);
          if (b.type === 'if_else') {
            addLine(sp + syn.elseKw, `${sp}<span class="algo-kw">${escHtml(syn.elseKw)}</span>`, null);
            if (Array.isArray(b.elseChildren) && b.elseChildren.length > 0) emitBlocks(b.elseChildren, indentLevel + 1);
            else addLine(sp + '    ' + syn.actions.wait, `${sp}    <span class="algo-fn">${escHtml(syn.actions.wait)}</span>`, null);
          }
          addLine(sp + syn.endIf, `${sp}<span class="algo-kw">${escHtml(syn.endIf)}</span>`, null);
        } else if (b.type === 'if_blocked_right') {
          const hdr = syn.ifFmt(getBlockCondLabel('blocked'));
          addLine(sp + hdr, `${sp}<span class="algo-kw">${escHtml(hdr)}</span>`, b.id);
          addLine(sp + '    ' + syn.actions.turn_right, `${sp}    <span class="algo-fn">${escHtml(syn.actions.turn_right)}</span>`, null);
          addLine(sp + syn.endIf, `${sp}<span class="algo-kw">${escHtml(syn.endIf)}</span>`, null);
        } else if (b.type === 'if_blocked_left') {
          const hdr = syn.ifFmt(getBlockCondLabel('blocked'));
          addLine(sp + hdr, `${sp}<span class="algo-kw">${escHtml(hdr)}</span>`, b.id);
          addLine(sp + '    ' + syn.actions.turn_left, `${sp}    <span class="algo-fn">${escHtml(syn.actions.turn_left)}</span>`, null);
          addLine(sp + syn.endIf, `${sp}<span class="algo-kw">${escHtml(syn.endIf)}</span>`, null);
        } else if (b.type === 'if_pit_jump') {
          const hdr = syn.ifFmt(getBlockCondLabel('pit'));
          addLine(sp + hdr, `${sp}<span class="algo-kw">${escHtml(hdr)}</span>`, b.id);
          addLine(sp + '    ' + syn.actions.jump_forward, `${sp}    <span class="algo-fn">${escHtml(syn.actions.jump_forward)}</span>`, null);
          addLine(sp + syn.endIf, `${sp}<span class="algo-kw">${escHtml(syn.endIf)}</span>`, null);
        } else {
          const act = syn.actions[b.type] || `${b.type}()`;
          const isCall = b.type === 'call_f1' || b.type === 'call_f2';
          addLine(sp + act, `${sp}<span class="${isCall ? 'algo-call' : 'algo-fn'}">${escHtml(act)}</span>`, b.id);
        }
      });
    };

    const usesLoop = hasLoopBlock(blocksMain) || hasLoopBlock(blocksF1) || hasLoopBlock(blocksF2);

    // ترويسة الخوارزمية (AlgoBox / LARP)
    addLine(`${syn.algoHeader} ${syn.algoName}`, `<span class="algo-hdr">${escHtml(syn.algoHeader)}</span> <span class="algo-name">${escHtml(syn.algoName)}</span>`, null);
    if (usesLoop) {
      addLine(syn.vars, `<span class="algo-hdr">${escHtml(syn.vars)}</span>`, null);
      addLine(`    ${syn.varCounter}`, `    <span class="algo-cmt">${escHtml(syn.varCounter)}</span>`, null);
    }

    // إجراءات الدوال F1 / F2 إن وُجدت
    if (Array.isArray(blocksF1) && blocksF1.length > 0) {
      addLine('', '', null);
      addLine(`${syn.proc} f1()`, `<span class="algo-proc">${escHtml(syn.proc)} f1()</span>`, null);
      addLine(syn.begin, `<span class="algo-kw">${escHtml(syn.begin)}</span>`, null);
      emitBlocks(blocksF1, 1);
      addLine(syn.endProc, `<span class="algo-proc">${escHtml(syn.endProc)}</span>`, null);
    }
    if (Array.isArray(blocksF2) && blocksF2.length > 0) {
      addLine('', '', null);
      addLine(`${syn.proc} f2()`, `<span class="algo-proc">${escHtml(syn.proc)} f2()</span>`, null);
      addLine(syn.begin, `<span class="algo-kw">${escHtml(syn.begin)}</span>`, null);
      emitBlocks(blocksF2, 1);
      addLine(syn.endProc, `<span class="algo-proc">${escHtml(syn.endProc)}</span>`, null);
    }

    // البرنامج الرئيسي
    addLine('', '', null);
    addLine(syn.begin, `<span class="algo-kw">${escHtml(syn.begin)}</span>`, null);
    if (Array.isArray(blocksMain) && blocksMain.length > 0) {
      emitBlocks(blocksMain, 1);
    } else {
      addLine(`    ${syn.empty}`, `    <span class="algo-cmt">${escHtml(syn.empty)}</span>`, null);
    }
    addLine(syn.end, `<span class="algo-kw">${escHtml(syn.end)}</span>`, null);

    return { lines, lineMap, plainText: lines.map((l) => l.text).join('\n') };
  }

  // --- 2. محرّك التخطيط التلقائي للمخطط الانسيابي القياسي (ISO SVG Flowchart) ---
  function getThemeFlowPalette() {
    const th = document.documentElement.getAttribute('data-theme') || 'light';
    const map = {
      light:  { bg: '#f8fafc', card: '#ffffff', stroke: '#334155', text: '#0f172a', startFill: '#dcfce7', startStroke: '#15803d', endFill: '#fee2e2', endStroke: '#b91c1c', actFill: '#dbeafe', actStroke: '#1d4ed8', callFill: '#fce7f3', callStroke: '#be185d', condFill: '#fef3c7', condStroke: '#b45309', loopFill: '#ede9fe', loopStroke: '#6d28d9', trueCol: '#15803d', falseCol: '#dc2626', line: '#475569', procBg: '#f1f5f9', procBorder: '#94a3b8' },
      dark:   { bg: '#0b1120', card: '#0f172a', stroke: '#94a3b8', text: '#f1f5f9', startFill: '#064e3b', startStroke: '#34d399', endFill: '#7f1d1d', endStroke: '#f87171', actFill: '#1e3a8a', actStroke: '#60a5fa', callFill: '#831843', callStroke: '#f472b6', condFill: '#78350f', condStroke: '#fbbf24', loopFill: '#4c1d95', loopStroke: '#a78bfa', trueCol: '#4ade80', falseCol: '#fb7185', line: '#94a3b8', procBg: '#1e293b', procBorder: '#475569' },
      cyber:  { bg: '#030712', card: '#0f172a', stroke: '#22d3ee', text: '#ecfeff', startFill: '#064e3b', startStroke: '#10b981', endFill: '#701a75', endStroke: '#e879f9', actFill: '#083344', actStroke: '#22d3ee', callFill: '#4a044e', callStroke: '#f0abfc', condFill: '#422006', condStroke: '#facc15', loopFill: '#1e1b4b', loopStroke: '#818cf8', trueCol: '#34d399', falseCol: '#f472b6', line: '#22d3ee', procBg: '#0c1528', procBorder: '#0891b2' },
      nature: { bg: '#f0fdf4', card: '#ffffff', stroke: '#065f46', text: '#064e3b', startFill: '#bbf7d0', startStroke: '#15803d', endFill: '#fecaca', endStroke: '#b91c1c', actFill: '#d1fae5', actStroke: '#047857', callFill: '#fce7f3', callStroke: '#be185d', condFill: '#fef3c7', condStroke: '#b45309', loopFill: '#e0e7ff', loopStroke: '#4338ca', trueCol: '#15803d', falseCol: '#dc2626', line: '#065f46', procBg: '#ecfdf5', procBorder: '#6ee7b7' },
      sunset: { bg: '#fff7ed', card: '#ffffff', stroke: '#9a3412', text: '#431407', startFill: '#dcfce7', startStroke: '#15803d', endFill: '#fee2e2', endStroke: '#b91c1c', actFill: '#ffedd5', actStroke: '#c2410c', callFill: '#fce7f3', callStroke: '#be185d', condFill: '#fef9c3', condStroke: '#a16207', loopFill: '#ede9fe', loopStroke: '#6d28d9', trueCol: '#15803d', falseCol: '#dc2626', line: '#9a3412', procBg: '#ffedd5', procBorder: '#fdba74' },
      ocean:  { bg: '#f0f9ff', card: '#ffffff', stroke: '#0369a1', text: '#0c4a6e', startFill: '#ccfbf1', startStroke: '#0f766e', endFill: '#fee2e2', endStroke: '#b91c1c', actFill: '#e0f2fe', actStroke: '#0284c7', callFill: '#f3e8ff', callStroke: '#7e22ce', condFill: '#fef3c7', condStroke: '#b45309', loopFill: '#dbeafe', loopStroke: '#1d4ed8', trueCol: '#0f766e', falseCol: '#dc2626', line: '#0369a1', procBg: '#e0f2fe', procBorder: '#7dd3fc' },
    };
    return map[th] || map.light;
  }

  function layoutFlowSeq(blocks, syn) {
    const GAP_Y = 24;
    const ACT_W = 148, ACT_H = 36;
    const DIA_W = 152, DIA_H = 62;
    const SIDE_GAP = 34;

    const layoutSingle = (b) => {
      if (!b) return null;

      // إجراء/أمر بسيط
      if (!['repeat', 'repeat_until_goal', 'if_cond', 'if_else', 'if_blocked_right', 'if_blocked_left', 'if_pit_jump'].includes(b.type)) {
        const isCall = b.type === 'call_f1' || b.type === 'call_f2';
        const label = syn.shortActions[b.type] || b.type;
        return {
          kind: isCall ? 'call' : 'action',
          blockId: b.id,
          label,
          w: ACT_W,
          h: ACT_H,
          cx: ACT_W / 2,
          outY: ACT_H,
        };
      }

      // شروط سريعة مدمجة (إذا مسدود يمين/يسار، إذا فجوة اقفز) — wrapped as a valid sequence object with items[]
      if (b.type === 'if_blocked_right' || b.type === 'if_blocked_left' || b.type === 'if_pit_jump') {
        const condKey = b.type === 'if_pit_jump' ? 'pit' : 'blocked';
        const actKey = b.type === 'if_pit_jump' ? 'jump_forward' : (b.type === 'if_blocked_right' ? 'turn_right' : 'turn_left');
        const bodyItem = {
          kind: 'action',
          blockId: null,
          label: syn.shortActions[actKey] || actKey,
          w: 118,
          h: 34,
          cx: 59,
          outY: 34,
          _y: 0,
        };
        const bodySeq = { items: [bodyItem], w: 118, h: 34, cx: 59, outY: 34 };
        return buildIfNode(b.id, getBlockCondLabel(condKey), bodySeq, null);
      }

      // شرط إذا / إذا ... وإلا
      if (b.type === 'if_cond' || b.type === 'if_else') {
        const condKey = b.condition || b.cond || 'blocked';
        const thenSeq = layoutFlowSeq(Array.isArray(b.children) && b.children.length ? b.children : [{ id: null, type: 'wait' }], syn);
        const elseSeq = b.type === 'if_else'
          ? layoutFlowSeq(Array.isArray(b.elseChildren) && b.elseChildren.length ? b.elseChildren : [{ id: null, type: 'wait' }], syn)
          : null;
        return buildIfNode(b.id, getBlockCondLabel(condKey), thenSeq, elseSeq);
      }

      // حلقة تكرار N مرات
      if (b.type === 'repeat') {
        const n = Math.max(1, Math.min(20, Number(b.count) || 2));
        const bodySeq = layoutFlowSeq(Array.isArray(b.children) && b.children.length ? b.children : [{ id: null, type: 'wait' }], syn);
        const initH = 26, initW = 86;
        const incH = 26, incW = 104;
        const leftPad = 36;
        const rightPad = 26;
        const innerHalfL = Math.max(DIA_W / 2, bodySeq.cx) + leftPad;
        const innerHalfR = Math.max(DIA_W / 2, bodySeq.w - bodySeq.cx) + rightPad;
        const cx = innerHalfL;
        const w = innerHalfL + innerHalfR;
        const h = initH + 18 + DIA_H + 28 + bodySeq.h + 20 + incH + 24;
        return {
          kind: 'repeat',
          blockId: b.id,
          condLabel: syn.fcForCond(n),
          initW, initH, incW, incH,
          diaW: DIA_W, diaH: DIA_H,
          body: bodySeq,
          w, h, cx, outY: h,
        };
      }

      // حلقة طالما ليس عند الهدف
      if (b.type === 'repeat_until_goal') {
        const bodySeq = layoutFlowSeq(Array.isArray(b.children) && b.children.length ? b.children : [{ id: null, type: 'move_forward' }], syn);
        const leftPad = 36;
        const rightPad = 26;
        const innerHalfL = Math.max(DIA_W / 2, bodySeq.cx) + leftPad;
        const innerHalfR = Math.max(DIA_W / 2, bodySeq.w - bodySeq.cx) + rightPad;
        const cx = innerHalfL;
        const w = innerHalfL + innerHalfR;
        const h = DIA_H + 28 + bodySeq.h + 26;
        return {
          kind: 'while',
          blockId: b.id,
          condLabel: syn.fcGoalCond,
          diaW: DIA_W, diaH: DIA_H,
          body: bodySeq,
          w, h, cx, outY: h,
        };
      }
      // Fallback node for any unknown/extended block type (use_jetpack, shoot_laser, custom blocks)
      const aliasMap = {
        use_jetpack: 'fly_toggle',
        shoot_laser: 'fire_weapon',
        shoot: 'fire_weapon',
      };
      const mappedKey = aliasMap[b.type] || b.type;
      const fallbackLbl = (syn.shortActions && syn.shortActions[mappedKey]) || (syn.actions && syn.actions[mappedKey]) || String(b.type || 'step');
      return {
        kind: mappedKey === 'call_f1' || mappedKey === 'call_f2' ? 'call' : 'action',
        blockId: b.id,
        label: fallbackLbl,
        w: ACT_W,
        h: ACT_H,
        cx: ACT_W / 2,
        outY: ACT_H,
      };
    };

    const buildIfNode = (blockId, condLabel, thenSeq, elseSeq) => {
      if (elseSeq) {
        const totalHalfL = elseSeq.w + SIDE_GAP * 0.65;
        const totalHalfR = thenSeq.w + SIDE_GAP * 0.65;
        const cx = Math.max(DIA_W / 2 + 12, totalHalfL);
        const w = cx + Math.max(DIA_W / 2 + 12, totalHalfR);
        const branchY = DIA_H + 26;
        const maxBodyH = Math.max(thenSeq.h, elseSeq.h);
        const h = branchY + maxBodyH + 26;
        return {
          kind: 'if_else',
          blockId, condLabel, diaW: DIA_W, diaH: DIA_H,
          thenSeq, elseSeq, branchY,
          thenOffsetX: cx + SIDE_GAP * 0.45 + (thenSeq.w / 2 - thenSeq.cx),
          elseOffsetX: cx - SIDE_GAP * 0.45 - thenSeq.w + (thenSeq.w / 2 - thenSeq.cx),
          mergeY: h,
          w, h, cx, outY: h,
        };
      }
      // if بدون else: True على اليمين، False يتجاوز مباشرةً للأسفل
      const rightStart = Math.max(DIA_W / 2 + 28, 108);
      const bypassL = DIA_W / 2 + 26;
      const cx = bypassL;
      const w = cx + rightStart + thenSeq.w + 14;
      const branchY = DIA_H + 22;
      const h = branchY + thenSeq.h + 26;
      return {
        kind: 'if',
        blockId, condLabel, diaW: DIA_W, diaH: DIA_H,
        thenSeq, branchY,
        thenCenterX: cx + rightStart + thenSeq.cx,
        mergeY: h,
        w, h, cx, outY: h,
      };
    };

    const items = (blocks || []).map(layoutSingle).filter(Boolean);
    if (items.length === 0) {
      return { items: [], w: ACT_W, h: 10, cx: ACT_W / 2, outY: 10 };
    }
    let maxL = 0, maxR = 0, curY = 0;
    items.forEach((it, idx) => {
      it._y = curY;
      maxL = Math.max(maxL, it.cx);
      maxR = Math.max(maxR, it.w - it.cx);
      curY += it.h + (idx < items.length - 1 ? GAP_Y : 0);
    });
    return { items, w: maxL + maxR, h: curY, cx: maxL, outY: curY };
  }

  function renderFlowchartSVG(blocksMain, blocksF1, blocksF2) {
    const syn = getAlgoSyn();
    const pal = getThemeFlowPalette();
    const isRtl = document.documentElement.dir === 'rtl';

    const drawArrow = (x1, y1, x2, y2, color = pal.line, dashed = false) =>
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="2" ${dashed ? 'stroke-dasharray="4,3"' : ''} marker-end="url(#algo-arrow)" />`;
    const drawLine = (x1, y1, x2, y2, color = pal.line) =>
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="2" />`;
    const drawPath = (d, color = pal.line, hasArrow = true) =>
      `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" ${hasArrow ? 'marker-end="url(#algo-arrow)"' : ''} />`;
    const fcAttr = (blockId) => blockId ? ` data-fc-block-id="${escSvg(blockId)}"` : '';
    const clipTxt = (s, max = 18) => {
      const str = String(s || '');
      return str.length > max ? str.slice(0, max - 1) + '…' : str;
    };

    const emitSeq = (seq, offsetX, offsetY, outParts) => {
      if (!seq || !Array.isArray(seq.items)) return;
      const centerX = offsetX + seq.cx;
      seq.items.forEach((it, idx) => {
        const iy = offsetY + it._y;
        const icx = centerX;

        if (it.kind === 'action' || it.kind === 'call') {
          const x = icx - it.w / 2;
          const fill = it.kind === 'call' ? pal.callFill : pal.actFill;
          const stroke = it.kind === 'call' ? pal.callStroke : pal.actStroke;
          outParts.push(`<g class="algo-fc-node"${fcAttr(it.blockId)}>`);
          outParts.push(`<rect x="${x.toFixed(1)}" y="${iy.toFixed(1)}" width="${it.w}" height="${it.h}" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2" />`);
          if (it.kind === 'call') {
            outParts.push(`<line x1="${(x + 9).toFixed(1)}" y1="${iy.toFixed(1)}" x2="${(x + 9).toFixed(1)}" y2="${(iy + it.h).toFixed(1)}" stroke="${stroke}" stroke-width="1.5" />`);
            outParts.push(`<line x1="${(x + it.w - 9).toFixed(1)}" y1="${iy.toFixed(1)}" x2="${(x + it.w - 9).toFixed(1)}" y2="${(iy + it.h).toFixed(1)}" stroke="${stroke}" stroke-width="1.5" />`);
          }
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(iy + it.h / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${pal.text}">${escSvg(clipTxt(it.label, 20))}</text>`);
          outParts.push('</g>');
        } else if (it.kind === 'if') {
          const dw = it.diaW, dh = it.diaH;
          const dy = iy + dh / 2;
          const pts = `${icx},${iy} ${icx + dw / 2},${dy} ${icx},${iy + dh} ${icx - dw / 2},${dy}`;
          outParts.push(`<g class="algo-fc-node"${fcAttr(it.blockId)}>`);
          outParts.push(`<polygon points="${pts}" fill="${pal.condFill}" stroke="${pal.condStroke}" stroke-width="2" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(dy + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${pal.text}">${escSvg(clipTxt(it.condLabel, 15))}</text>`);
          outParts.push('</g>');

          const thenCx = (offsetX + seq.cx - it.cx) + it.thenCenterX;
          const thenTopY = iy + it.branchY;
          outParts.push(drawPath(`M ${icx + dw / 2} ${dy} L ${thenCx} ${dy} L ${thenCx} ${thenTopY}`, pal.trueCol, true));
          outParts.push(`<text x="${((icx + dw / 2 + thenCx) / 2).toFixed(1)}" y="${(dy - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="900" fill="${pal.trueCol}">${escSvg(syn.fcTrue)}</text>`);

          const thenOriginX = thenCx - it.thenSeq.cx;
          emitSeq(it.thenSeq, thenOriginX, thenTopY, outParts);

          const mergeY = iy + it.mergeY;
          outParts.push(drawPath(`M ${thenCx} ${thenTopY + it.thenSeq.h} L ${thenCx} ${mergeY - 8} L ${icx} ${mergeY - 8} L ${icx} ${mergeY}`, pal.line, false));
          outParts.push(drawLine(icx, iy + dh, icx, mergeY, pal.falseCol));
          outParts.push(`<text x="${(icx - 16).toFixed(1)}" y="${(iy + dh + 14).toFixed(1)}" text-anchor="end" font-size="10" font-weight="900" fill="${pal.falseCol}">${escSvg(syn.fcFalse)}</text>`);
          outParts.push(`<circle cx="${icx.toFixed(1)}" cy="${(mergeY - 8).toFixed(1)}" r="3.5" fill="${pal.line}" />`);
        } else if (it.kind === 'if_else') {
          const dw = it.diaW, dh = it.diaH;
          const dy = iy + dh / 2;
          const pts = `${icx},${iy} ${icx + dw / 2},${dy} ${icx},${iy + dh} ${icx - dw / 2},${dy}`;
          outParts.push(`<g class="algo-fc-node"${fcAttr(it.blockId)}>`);
          outParts.push(`<polygon points="${pts}" fill="${pal.condFill}" stroke="${pal.condStroke}" stroke-width="2" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(dy + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${pal.text}">${escSvg(clipTxt(it.condLabel, 15))}</text>`);
          outParts.push('</g>');

          const thenCx = icx + 22 + it.thenSeq.cx;
          const elseCx = icx - 22 - (it.elseSeq.w - it.elseSeq.cx);
          const bTopY = iy + it.branchY;

          // True (right)
          outParts.push(drawPath(`M ${icx + dw / 2} ${dy} L ${thenCx} ${dy} L ${thenCx} ${bTopY}`, pal.trueCol, true));
          outParts.push(`<text x="${((icx + dw / 2 + thenCx) / 2).toFixed(1)}" y="${(dy - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="900" fill="${pal.trueCol}">${escSvg(syn.fcTrue)}</text>`);
          emitSeq(it.thenSeq, thenCx - it.thenSeq.cx, bTopY, outParts);

          // False (left)
          outParts.push(drawPath(`M ${icx - dw / 2} ${dy} L ${elseCx} ${dy} L ${elseCx} ${bTopY}`, pal.falseCol, true));
          outParts.push(`<text x="${((icx - dw / 2 + elseCx) / 2).toFixed(1)}" y="${(dy - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="900" fill="${pal.falseCol}">${escSvg(syn.fcFalse)}</text>`);
          emitSeq(it.elseSeq, elseCx - it.elseSeq.cx, bTopY, outParts);

          const mergeY = iy + it.mergeY;
          outParts.push(drawPath(`M ${thenCx} ${bTopY + it.thenSeq.h} L ${thenCx} ${mergeY - 10} L ${icx} ${mergeY - 10}`, pal.line, false));
          outParts.push(drawPath(`M ${elseCx} ${bTopY + it.elseSeq.h} L ${elseCx} ${mergeY - 10} L ${icx} ${mergeY - 10}`, pal.line, false));
          outParts.push(drawLine(icx, mergeY - 10, icx, mergeY, pal.line));
          outParts.push(`<circle cx="${icx.toFixed(1)}" cy="${(mergeY - 10).toFixed(1)}" r="3.5" fill="${pal.line}" />`);
        } else if (it.kind === 'repeat') {
          const baseX = offsetX + seq.cx - it.cx;
          const initY = iy;
          outParts.push(`<rect x="${(icx - it.initW / 2).toFixed(1)}" y="${initY.toFixed(1)}" width="${it.initW}" height="${it.initH}" rx="5" fill="${pal.loopFill}" stroke="${pal.loopStroke}" stroke-width="1.8" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(initY + it.initH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${pal.text}">${escSvg(syn.fcInit)}</text>`);

          const diaTop = initY + it.initH + 18;
          outParts.push(drawArrow(icx, initY + it.initH, icx, diaTop, pal.line));

          const dw = it.diaW, dh = it.diaH;
          const dy = diaTop + dh / 2;
          const pts = `${icx},${diaTop} ${icx + dw / 2},${dy} ${icx},${diaTop + dh} ${icx - dw / 2},${dy}`;
          outParts.push(`<g class="algo-fc-node"${fcAttr(it.blockId)}>`);
          outParts.push(`<polygon points="${pts}" fill="${pal.loopFill}" stroke="${pal.loopStroke}" stroke-width="2" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(dy + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="${pal.text}">${escSvg(it.condLabel)}</text>`);
          outParts.push('</g>');

          const bodyTop = diaTop + dh + 28;
          outParts.push(drawArrow(icx, diaTop + dh, icx, bodyTop, pal.trueCol));
          outParts.push(`<text x="${(icx + 8).toFixed(1)}" y="${(diaTop + dh + 16).toFixed(1)}" text-anchor="start" font-size="10" font-weight="900" fill="${pal.trueCol}">${escSvg(syn.fcTrue)}</text>`);

          emitSeq(it.body, icx - it.body.cx, bodyTop, outParts);

          const incTop = bodyTop + it.body.h + 20;
          outParts.push(drawArrow(icx, bodyTop + it.body.h, icx, incTop, pal.line));
          outParts.push(`<rect x="${(icx - it.incW / 2).toFixed(1)}" y="${incTop.toFixed(1)}" width="${it.incW}" height="${it.incH}" rx="5" fill="${pal.loopFill}" stroke="${pal.loopStroke}" stroke-width="1.8" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(incTop + it.incH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${pal.text}">${escSvg(syn.fcInc)}</text>`);

          // سهم العودة للحلقة (Loop-back arrow on left)
          const loopLeftX = baseX + 12;
          outParts.push(drawPath(`M ${icx - it.incW / 2} ${incTop + it.incH / 2} L ${loopLeftX} ${incTop + it.incH / 2} L ${loopLeftX} ${dy} L ${icx - dw / 2} ${dy}`, pal.loopStroke, true));

          // سهم الخروج عند False (Right side bypassing body)
          const exitRightX = baseX + it.w - 10;
          const exitY = iy + it.outY;
          outParts.push(drawPath(`M ${icx + dw / 2} ${dy} L ${exitRightX} ${dy} L ${exitRightX} ${exitY - 10} L ${icx} ${exitY - 10} L ${icx} ${exitY}`, pal.falseCol, false));
          outParts.push(`<text x="${(icx + dw / 2 + 6).toFixed(1)}" y="${(dy - 5).toFixed(1)}" text-anchor="start" font-size="10" font-weight="900" fill="${pal.falseCol}">${escSvg(syn.fcFalse)}</text>`);
        } else if (it.kind === 'while') {
          const baseX = offsetX + seq.cx - it.cx;
          const dw = it.diaW, dh = it.diaH;
          const dy = iy + dh / 2;
          const pts = `${icx},${iy} ${icx + dw / 2},${dy} ${icx},${iy + dh} ${icx - dw / 2},${dy}`;
          outParts.push(`<g class="algo-fc-node"${fcAttr(it.blockId)}>`);
          outParts.push(`<polygon points="${pts}" fill="${pal.loopFill}" stroke="${pal.loopStroke}" stroke-width="2" />`);
          outParts.push(`<text x="${icx.toFixed(1)}" y="${(dy + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${pal.text}">${escSvg(it.condLabel)}</text>`);
          outParts.push('</g>');

          const bodyTop = iy + dh + 28;
          outParts.push(drawArrow(icx, iy + dh, icx, bodyTop, pal.falseCol));
          outParts.push(`<text x="${(icx + 8).toFixed(1)}" y="${(iy + dh + 16).toFixed(1)}" text-anchor="start" font-size="10" font-weight="900" fill="${pal.falseCol}">${escSvg(syn.fcFalse)}</text>`);

          emitSeq(it.body, icx - it.body.cx, bodyTop, outParts);

          // Loop-back arrow (left side)
          const loopLeftX = baseX + 12;
          const botY = bodyTop + it.body.h;
          outParts.push(drawPath(`M ${icx} ${botY} L ${icx} ${botY + 12} L ${loopLeftX} ${botY + 12} L ${loopLeftX} ${dy} L ${icx - dw / 2} ${dy}`, pal.loopStroke, true));

          // Exit arrow on True (right side)
          const exitRightX = baseX + it.w - 10;
          const exitY = iy + it.outY;
          outParts.push(drawPath(`M ${icx + dw / 2} ${dy} L ${exitRightX} ${dy} L ${exitRightX} ${exitY - 6} L ${icx} ${exitY - 6} L ${icx} ${exitY}`, pal.trueCol, false));
          outParts.push(`<text x="${(icx + dw / 2 + 6).toFixed(1)}" y="${(dy - 5).toFixed(1)}" text-anchor="start" font-size="10" font-weight="900" fill="${pal.trueCol}">${escSvg(syn.fcTrue)}</text>`);
        }

        // وصلة للسهم إلى العنصر التالي
        if (idx < seq.items.length - 1) {
          const nextY = offsetY + seq.items[idx + 1]._y;
          outParts.push(drawArrow(icx, iy + it.outY, icx, nextY, pal.line));
        }
      });
    };

    const buildSection = (title, startTxt, endTxt, blocks) => {
      const seq = layoutFlowSeq(blocks, syn);
      const pillW = 112, pillH = 34;
      const bodyPad = 24;
      const secW = Math.max(210, seq.w + bodyPad * 2);
      const cx = Math.max(secW / 2, seq.cx + bodyPad);
      const finalW = Math.max(secW, cx + Math.max(pillW / 2, seq.w - seq.cx) + bodyPad);
      const titleH = title ? 24 : 0;
      const startY = titleH + 14;
      const bodyY = startY + pillH + (seq.items.length ? 22 : 18);
      const endY = bodyY + (seq.items.length ? seq.h + 22 : 12);
      const finalH = endY + pillH + 16;

      const parts = [];
      if (title) {
        parts.push(`<rect x="4" y="4" width="${finalW - 8}" height="${finalH - 8}" rx="14" fill="${pal.procBg}" stroke="${pal.procBorder}" stroke-width="1.5" stroke-dasharray="6,4" />`);
        parts.push(`<text x="${(finalW / 2).toFixed(1)}" y="21" text-anchor="middle" font-size="11.5" font-weight="900" fill="${pal.text}">${escSvg(title)}</text>`);
      }

      // START oval
      parts.push(`<rect x="${(cx - pillW / 2).toFixed(1)}" y="${startY}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="${pal.startFill}" stroke="${pal.startStroke}" stroke-width="2.2" />`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${(startY + pillH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="${pal.text}">${escSvg(startTxt)}</text>`);

      if (seq.items.length > 0) {
        parts.push(drawArrow(cx, startY + pillH, cx, bodyY, pal.line));
        emitSeq(seq, cx - seq.cx, bodyY, parts);
        parts.push(drawArrow(cx, bodyY + seq.h, cx, endY, pal.line));
      } else {
        parts.push(drawArrow(cx, startY + pillH, cx, endY, pal.line));
      }

      // END oval
      parts.push(`<rect x="${(cx - pillW / 2).toFixed(1)}" y="${endY}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="${pal.endFill}" stroke="${pal.endStroke}" stroke-width="2.2" />`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${(endY + pillH / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="${pal.text}">${escSvg(endTxt)}</text>`);

      return { svg: parts.join(''), w: finalW, h: finalH };
    };

    const sections = [];
    sections.push(buildSection(
      (Array.isArray(blocksF1) && blocksF1.length) || (Array.isArray(blocksF2) && blocksF2.length) ? syn.fcMainTitle : '',
      syn.fcStart,
      syn.fcEnd,
      blocksMain
    ));
    if (Array.isArray(blocksF1) && blocksF1.length > 0) {
      sections.push(buildSection(`${syn.proc} f1()`, 'f1()', syn.endProc, blocksF1));
    }
    if (Array.isArray(blocksF2) && blocksF2.length > 0) {
      sections.push(buildSection(`${syn.proc} f2()`, 'f2()', syn.endProc, blocksF2));
    }

    const PAD = 16;
    const GAP_X = 22;
    let totalW = PAD * 2;
    let maxH = 0;
    sections.forEach((s, i) => {
      totalW += s.w + (i > 0 ? GAP_X : 0);
      maxH = Math.max(maxH, s.h);
    });
    const totalH = maxH + PAD * 2;

    let curX = PAD;
    const bodyGroups = sections.map((s) => {
      const g = `<g transform="translate(${curX.toFixed(1)}, ${PAD})">${s.svg}</g>`;
      curX += s.w + GAP_X;
      return g;
    }).join('');

    const dirAttr = isRtl ? 'rtl' : 'ltr';
    const fontFam = 'Cairo, system-ui, -apple-system, sans-serif';
    const defs = `
      <defs>
        <marker id="algo-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,1 L8,4 L0,7 z" fill="${pal.line}" />
        </marker>
      </defs>`;
    const inner = `${defs}<rect x="0" y="0" width="${totalW}" height="${totalH}" rx="14" fill="${pal.bg}" />${bodyGroups}`;

    algoFlowWidth = Math.ceil(totalW);
    algoFlowHeight = Math.ceil(totalH);
    lastAlgoFlowSvgStandalone = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="${algoFlowWidth}" height="${algoFlowHeight}" viewBox="0 0 ${algoFlowWidth} ${algoFlowHeight}" direction="${dirAttr}" font-family="${fontFam}">${inner}</svg>`;

    return `<svg id="algo-flowchart-svg" xmlns="http://www.w3.org/2000/svg" width="${algoFlowWidth}" height="${algoFlowHeight}" viewBox="0 0 ${algoFlowWidth} ${algoFlowHeight}" style="font-family:${fontFam}; display:block;">${inner}</svg>`;
  }

  // --- 3. بناء واجهة الوضع الثالث (Algo / Flowchart) داخل مساحة البرمجة ---
  function ensureAlgoModePanel() {
    if (document.getElementById('algo-mode-wrap')) return;
    const wsList = document.getElementById('workspace-list');
    if (!wsList || !wsList.parentNode) return;

    const wrap = document.createElement('div');
    wrap.id = 'algo-mode-wrap';
    wrap.className = 'hidden algo-mode-shell rounded-2xl border p-2.5 flex flex-col gap-2';
    wrap.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <div class="flex items-center gap-1 p-0.5 rounded-xl algo-subtab-bar">
          <button id="algo-sub-pseudo-btn" type="button" onclick="setAlgoSubView('pseudo')" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition" data-i18n="algo_sub_pseudo">📝 خوارزمية</button>
          <button id="algo-sub-flow-btn" type="button" onclick="setAlgoSubView('flowchart')" class="px-2.5 py-1 rounded-lg text-[11px] font-black transition" data-i18n="algo_sub_flow">🔀 مخطط انسيابي</button>
        </div>
        <div class="flex items-center gap-1">
          <button id="algo-copy-btn" type="button" onclick="copyAlgoPseudocode()" class="px-2 py-1 rounded-lg algo-action-btn text-[10px] font-black transition" data-i18n="algo_copy_btn">📋 نسخ</button>
          <button id="algo-exp-svg-btn" type="button" onclick="exportAlgoFlowchartSVG()" class="px-2 py-1 rounded-lg algo-action-btn text-[10px] font-black transition" data-i18n="algo_export_svg">🖨️ SVG</button>
          <button id="algo-exp-png-btn" type="button" onclick="exportAlgoFlowchartPNG()" class="px-2 py-1 rounded-lg algo-action-btn text-[10px] font-black transition" data-i18n="algo_export_png">🖼️ PNG</button>
        </div>
      </div>

      <div id="algo-editor-container"></div>

      <div id="algo-flowchart-view" class="hidden flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-1 text-[10px] font-black">
          <span class="opacity-75" data-i18n="algo_pan_tip">💡 اسحب للتحريك أو استخدم أزرار التكبير</span>
          <div class="flex items-center gap-1" dir="ltr">
            <button type="button" onclick="zoomAlgoFlowchart(-0.18)" class="w-6 h-6 rounded-md algo-action-btn font-black">−</button>
            <span id="algo-zoom-label" class="min-w-[38px] text-center">100%</span>
            <button type="button" onclick="zoomAlgoFlowchart(0.18)" class="w-6 h-6 rounded-md algo-action-btn font-black">+</button>
            <button type="button" onclick="resetAlgoFlowchartView()" class="w-6 h-6 rounded-md algo-action-btn font-black" title="Reset">↺</button>
          </div>
        </div>
        <div id="algo-flowchart-viewport" class="algo-fc-viewport rounded-xl border relative overflow-hidden min-h-[260px] max-h-[400px] touch-none cursor-grab select-none flex justify-center items-start" dir="ltr">
          <div id="algo-flowchart-stage" class="origin-top inline-block p-2 will-change-transform"></div>
        </div>
      </div>
    `;

    wsList.parentNode.insertBefore(wrap, wsList.nextSibling);
    bindAlgoFlowPanZoom();
    if (typeof AlgoEditor !== 'undefined') {
      if (typeof AlgoEditor.init === 'function') AlgoEditor.init('algo-editor-container');
      else if (typeof AlgoEditor.mount === 'function') AlgoEditor.mount();
    }
    refreshAlgoModeTranslations();
    updateAlgoSubTabUI();
  }

  function bindAlgoFlowPanZoom() {
    const vp = document.getElementById('algo-flowchart-viewport');
    if (!vp || vp._algoBound) return;
    vp._algoBound = true;

    vp.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      algoDragState = { x: e.clientX, y: e.clientY, px: algoFlowPanX, py: algoFlowPanY, id: e.pointerId };
      vp.classList.add('cursor-grabbing');
      try { vp.setPointerCapture(e.pointerId); } catch (_) {}
    });
    vp.addEventListener('pointermove', (e) => {
      if (!algoDragState || algoDragState.id !== e.pointerId) return;
      algoFlowPanX = algoDragState.px + (e.clientX - algoDragState.x);
      algoFlowPanY = algoDragState.py + (e.clientY - algoDragState.y);
      applyAlgoFlowTransform();
    });
    const endDrag = (e) => {
      if (!algoDragState || algoDragState.id !== e.pointerId) return;
      algoDragState = null;
      vp.classList.remove('cursor-grabbing');
    };
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);

    vp.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoomAlgoFlowchart(e.deltaY < 0 ? 0.12 : -0.12);
    }, { passive: false });
  }

  function applyAlgoFlowTransform() {
    const stage = document.getElementById('algo-flowchart-stage');
    const lbl = document.getElementById('algo-zoom-label');
    if (stage) {
      stage.style.transform = `translate3d(${algoFlowPanX.toFixed(1)}px, ${algoFlowPanY.toFixed(1)}px, 0) scale(${algoFlowZoom.toFixed(2)})`;
    }
    if (lbl) lbl.textContent = `${Math.round(algoFlowZoom * 100)}%`;
  }

  function zoomAlgoFlowchart(delta) {
    algoFlowZoom = Math.max(0.4, Math.min(2.4, algoFlowZoom + delta));
    applyAlgoFlowTransform();
  }

  function resetAlgoFlowchartView() {
    const vp = document.getElementById('algo-flowchart-viewport');
    algoFlowPanX = 0;
    algoFlowPanY = 0;
    if (vp && algoFlowWidth > 0) {
      const fit = Math.min(1, (vp.clientWidth - 18) / algoFlowWidth);
      algoFlowZoom = Math.max(0.48, Number(fit.toFixed(2)));
    } else {
      algoFlowZoom = 1;
    }
    applyAlgoFlowTransform();
  }

  function updateAlgoSubTabUI() {
    const pBtn = document.getElementById('algo-sub-pseudo-btn');
    const fBtn = document.getElementById('algo-sub-flow-btn');
    const edBox = document.getElementById('algo-editor-container');
    const fView = document.getElementById('algo-flowchart-view');
    const copyBtn = document.getElementById('algo-copy-btn');
    const svgBtn = document.getElementById('algo-exp-svg-btn');
    const pngBtn = document.getElementById('algo-exp-png-btn');

    if (pBtn) pBtn.className = algoSubView === 'pseudo'
      ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-amber-500 text-white shadow-sm transition'
      : 'px-2.5 py-1 rounded-lg text-[11px] font-black opacity-75 hover:opacity-100 transition';
    if (fBtn) fBtn.className = algoSubView === 'flowchart'
      ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-indigo-600 text-white shadow-sm transition'
      : 'px-2.5 py-1 rounded-lg text-[11px] font-black opacity-75 hover:opacity-100 transition';

    if (edBox) edBox.classList.toggle('hidden', algoSubView !== 'pseudo');
    if (fView) fView.classList.toggle('hidden', algoSubView !== 'flowchart');
    if (copyBtn) copyBtn.classList.toggle('hidden', algoSubView !== 'pseudo');
    if (svgBtn) svgBtn.classList.toggle('hidden', algoSubView !== 'flowchart');
    if (pngBtn) pngBtn.classList.toggle('hidden', algoSubView !== 'flowchart');
  }

  function setAlgoSubView(sub) {
    algoSubView = sub === 'flowchart' ? 'flowchart' : 'pseudo';
    updateAlgoSubTabUI();
    renderAlgoModeViews();
    if (algoSubView === 'flowchart') {
      requestAnimationFrame(resetAlgoFlowchartView);
    }
    if (typeof playSound === 'function') playSound('click');
  }

  function renderAlgoModeViews() {
    const wrap = document.getElementById('algo-mode-wrap');
    if (!wrap || wrap.classList.contains('hidden')) return;

    const m = typeof mainBlocks !== 'undefined' ? mainBlocks : (globalScope.mainBlocks || []);
    const f1 = typeof f1Blocks !== 'undefined' ? f1Blocks : (globalScope.f1Blocks || []);
    const f2 = typeof f2Blocks !== 'undefined' ? f2Blocks : (globalScope.f2Blocks || []);

    // Unified ProAlgoIDE (single source of truth, Blocks -> Editor live sync)
    if (typeof AlgoEditor !== 'undefined' && typeof AlgoEditor.syncFromBlocks === 'function') {
      AlgoEditor.syncFromBlocks(false);
      if (typeof AlgoEditor.serializeWithMap === 'function') {
        const built = AlgoEditor.serializeWithMap(AlgoEditor.getActiveSyntax());
        currentAlgoLineMap = built.lineMap;
        currentAlgoPlainText = built.text;
      }
    } else {
      const built = buildPseudocodeLines(m, f1, f2);
      currentAlgoLineMap = built.lineMap;
      currentAlgoPlainText = built.plainText;
    }

    // Flowchart (always safe with fallback Start -> End SVG and auto-fit when visible)
    const stage = document.getElementById('algo-flowchart-stage');
    if (stage) {
      try {
        stage.innerHTML = renderFlowchartSVG(m, f1, f2);
      } catch (fcErr) {
        console.warn('Flowchart render fallback:', fcErr);
        const syn = getAlgoSyn();
        const pal = getThemeFlowPalette();
        algoFlowWidth = 220;
        algoFlowHeight = 140;
        stage.innerHTML = `<svg id="algo-flowchart-svg" xmlns="http://www.w3.org/2000/svg" width="220" height="140" viewBox="0 0 220 140" style="display:block;"><rect x="0" y="0" width="220" height="140" rx="14" fill="${pal.bg}"/><rect x="54" y="16" width="112" height="34" rx="17" fill="${pal.startFill}" stroke="${pal.startStroke}" stroke-width="2"/><text x="110" y="37" text-anchor="middle" font-size="12" font-weight="900" fill="${pal.text}">${escSvg(syn.fcStart)}</text><line x1="110" y1="50" x2="110" y2="90" stroke="${pal.line}" stroke-width="2"/><rect x="54" y="90" width="112" height="34" rx="17" fill="${pal.endFill}" stroke="${pal.endStroke}" stroke-width="2"/><text x="110" y="111" text-anchor="middle" font-size="12" font-weight="900" fill="${pal.text}">${escSvg(syn.fcEnd)}</text></svg>`;
      }
      if (algoSubView === 'flowchart') {
        requestAnimationFrame(resetAlgoFlowchartView);
      } else {
        applyAlgoFlowTransform();
      }
    }

    const curId = typeof currentExecutingBlockId !== 'undefined' ? currentExecutingBlockId : null;
    highlightAlgoBlock(curId);
  }

  function highlightAlgoBlock(blockId) {
    document.querySelectorAll('.algo-fc-active').forEach((el) => el.classList.remove('algo-fc-active'));
    const lineIdx = blockId ? currentAlgoLineMap[blockId] : undefined;
    if (typeof AlgoEditor !== 'undefined' && typeof AlgoEditor.setExecLine === 'function') {
      AlgoEditor.setExecLine(lineIdx !== undefined ? lineIdx : null);
    }
    if (!blockId) return;

    const fcNodes = document.querySelectorAll(`[data-fc-block-id="${blockId}"]`);
    fcNodes.forEach((n) => n.classList.add('algo-fc-active'));
  }

  function refreshAlgoModeTranslations() {
    const tr = typeof t === 'function' ? t : (k) => k;
    const setTxt = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = tr(key); };
    setTxt('algo-sub-pseudo-btn', 'algo_sub_pseudo');
    setTxt('algo-sub-flow-btn', 'algo_sub_flow');
    setTxt('algo-copy-btn', 'algo_copy_btn');
    setTxt('algo-exp-svg-btn', 'algo_export_svg');
    setTxt('algo-exp-png-btn', 'algo_export_png');
    const wrap = document.getElementById('algo-mode-wrap');
    if (wrap && !wrap.classList.contains('hidden')) {
      renderAlgoModeViews();
    }
  }

  async function copyAlgoPseudocode() {
    const taEl = document.getElementById('algo-code-editor') || document.getElementById('algo-code-textarea');
    const txt = (taEl && taEl.value) ? taEl.value : (currentAlgoPlainText || '');
    if (!txt) return;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
        ok = true;
      }
    } catch (_) {}
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_) {}
    }
    const msg = typeof t === 'function' ? t('algo_copied_toast') : 'Algorithm copied!';
    if (typeof showToast === 'function') showToast(ok ? msg : '⚠️ Copy failed', 1800);
    if (typeof playSound === 'function') playSound(ok ? 'click' : 'error');
  }

  function exportAlgoFlowchartSVG() {
    if (!lastAlgoFlowSvgStandalone) renderAlgoModeViews();
    if (!lastAlgoFlowSvgStandalone) return;
    const blob = new Blob([lastAlgoFlowSvgStandalone], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `robot-flowchart-${getAlgoLang()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    if (typeof showToast === 'function') showToast(t('algo_svg_saved'), 1800);
  }

  function exportAlgoFlowchartPNG() {
    if (!lastAlgoFlowSvgStandalone) renderAlgoModeViews();
    if (!lastAlgoFlowSvgStandalone) return;
    const scale = 2;
    const blob = new Blob([lastAlgoFlowSvgStandalone], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(200, algoFlowWidth * scale);
        canvas.height = Math.max(200, algoFlowHeight * scale);
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement('a');
          a.href = pUrl;
          a.download = `robot-flowchart-${getAlgoLang()}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(pUrl), 1200);
          if (typeof showToast === 'function') showToast(t('algo_png_saved'), 1800);
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        if (typeof showToast === 'function') showToast('⚠️ PNG export failed', 2000);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (typeof showToast === 'function') showToast('⚠️ PNG export failed', 2000);
    };
    img.src = url;
  }

  // تصدير الدوال العامة للواجهة والاختبارات
  globalScope.ensureAlgoModePanel = ensureAlgoModePanel;
  globalScope.setAlgoSubView = setAlgoSubView;
  globalScope.renderAlgoModeViews = renderAlgoModeViews;
  globalScope.highlightAlgoBlock = highlightAlgoBlock;
  globalScope.refreshAlgoModeTranslations = refreshAlgoModeTranslations;
  globalScope.copyAlgoPseudocode = copyAlgoPseudocode;
  globalScope.exportAlgoFlowchartSVG = exportAlgoFlowchartSVG;
  globalScope.exportAlgoFlowchartPNG = exportAlgoFlowchartPNG;
  globalScope.zoomAlgoFlowchart = zoomAlgoFlowchart;
  globalScope.resetAlgoFlowchartView = resetAlgoFlowchartView;
  globalScope.buildPseudocodeLines = buildPseudocodeLines;
  globalScope.renderFlowchartSVG = renderFlowchartSVG;
})(typeof window !== 'undefined' ? window : globalThis);
