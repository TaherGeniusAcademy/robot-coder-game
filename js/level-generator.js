/*****************************************************************
 * MODULE 2: المولّد الإجرائي الذكي للمراحل وعارض الحلول (Strict BFS v47)
 * يطابق قواعد engine.js بدقة 1-إلى-1 (أزرار toggle_switch، جليد منزلق،
 * بلاط متصدع، جسور وليزر متقطع، درونات متحركة، مصاعد، نفاث + منصة H،
 * وقفل القفز التلقائي عند وجود حذاء أو نفاث) مع بوابة تحقق صارمة 100%!
 *****************************************************************/
function clearCodingWorkspaceForNewLevel() {
  if (typeof stopExecution === 'function') stopExecution();
  mainBlocks = [];
  f1Blocks = [];
  f2Blocks = [];
  activeTab = 'main';
  activeContainerId = null;
  activeBranch = 'children';
  if (typeof resetWorkspaceHistory === 'function') resetWorkspaceHistory();
  const pyEd = document.getElementById('interactive-python-editor');
  if (pyEd) pyEd.value = '';
  const pyErr = document.getElementById('interactive-python-err');
  if (pyErr) pyErr.classList.add('hidden');
  if (typeof workspaceInputMode !== 'undefined' && workspaceInputMode === 'python' && typeof setWorkspaceInputMode === 'function') {
    workspaceInputMode = 'blocks';
    const wsList = document.getElementById('workspace-list');
    const pyBox = document.getElementById('interactive-python-wrap');
    if (wsList) wsList.classList.remove('hidden');
    if (pyBox) pyBox.classList.add('hidden');
  }
  if (typeof renderWorkspace === 'function') renderWorkspace();
  if (typeof renderLivePython === 'function') renderLivePython();
}

function hashSeedString(seedVal) {
  const s = String(seedVal || Date.now());
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createMulberry32(seed) {
  let a = (typeof seed === 'number' ? seed : hashSeedString(seed)) >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- محاكي BFS مطابق لقواعد engine.js بدقة 1-إلى-1 ---
function solveLevelBFS(levelObj, maxStates = 45000) {
  if (!levelObj || !levelObj.grid || !levelObj.grid.length || !levelObj.start) {
    return { solvable: false, actions: [], ops: 0, path: [] };
  }
  const baseGrid = levelObj.grid;
  const rows = baseGrid.length, cols = baseGrid[0].length;
  const sr = levelObj.start.r, sc = levelObj.start.c, sdir = levelObj.start.dir || 0;
  if (sr < 0 || sr >= rows || sc < 0 || sc >= cols || baseGrid[sr][sc] === 1) {
    return { solvable: false, actions: [], ops: 0, path: [] };
  }

  const gemIdx = {};
  const gemList = [];
  const crackedIdx = {};
  const crackedList = [];
  const portals = [];
  const dronesHome = [];
  let hasBootsTile = false;
  let hasJetpackTile = false;
  let hasTimed = false;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = baseGrid[r][c];
      if (v === 4) { gemIdx[`${r},${c}`] = gemList.length; gemList.push(`${r},${c}`); }
      if (v === 11) { crackedIdx[`${r},${c}`] = crackedList.length; crackedList.push(`${r},${c}`); }
      if (v === 9) portals.push([r, c]);
      if (v === 17) hasBootsTile = true;
      if (v === 21) hasJetpackTile = true;
      if (v === 23 || v === 24) { dronesHome.push({ r, c, horiz: v === 23 }); hasTimed = true; }
      if (v === 12 || v === 13 || v === 15 || v === 16 || v === 18 || v === 19) hasTimed = true;
    }
  }
  const allGemsMask = (1 << gemList.length) - 1;
  const dArr = [{ dr: 0, dc: 1 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: -1, dc: 0 }];
  const dronePattern = [0, 1, 0, -1];

  const isDroneAtTick = (rr, cc, t) => {
    if (dronesHome.length === 0) return false;
    const off = dronePattern[((t % 4) + 4) % 4];
    for (let i = 0; i < dronesHome.length; i++) {
      const dh = dronesHome[i];
      let dr = dh.r, dc = dh.c;
      const tr = dh.horiz ? dh.r : dh.r + off;
      const tc = dh.horiz ? dh.c + off : dh.c;
      if (tr >= 0 && tr < rows && tc >= 0 && tc < cols && baseGrid[tr][tc] !== 1) {
        dr = tr; dc = tc;
      }
      if (dr === rr && dc === cc) return true;
    }
    return false;
  };

  const bridgeHoriz = (v, t) => (v === 12 ? (t % 2 === 0) : (t % 2 === 1));
  const ilaserOpen = (v, t) => (v === 15 ? (t % 2 === 1) : (t % 2 === 0));
  const elevHigh = (v, t) => (v === 18 ? (t % 2 === 1) : (t % 2 === 0));
  const tileElev = (v, t) => {
    if (v === 20) return 1;
    if (v === 18 || v === 19) return elevHigh(v, t) ? 1 : 0;
    return 0;
  };
  const tileAt = (rr, cc, crkMask) => {
    const v = baseGrid[rr][cc];
    const ci = crackedIdx[`${rr},${cc}`];
    if (ci !== undefined && (crkMask & (1 << ci))) return 2; // بلاط متصدع انهار إلى ماء
    return v;
  };
  const isBlockedAt = (rr, cc, dir, t, sw, key, fly, crkMask, curR, curC) => {
    if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) return true;
    if (fly === 1) return false;
    const tv = tileAt(rr, cc, crkMask);
    if (tv === 1 || tv === 26) return true;
    if (tv === 6 && !sw) return true;
    if (tv === 8 && !key) return true;
    if (tv === 12 || tv === 13) {
      const horiz = bridgeHoriz(tv, t);
      const movingHoriz = (dir === 0 || dir === 2);
      if (horiz !== movingHoriz) return true;
    }
    if ((tv === 15 || tv === 16) && !ilaserOpen(tv, t)) return true;
    const curH = tileElev(tileAt(curR, curC, crkMask), t);
    const nextH = tileElev(tv, t);
    if (curH !== nextH) return true;
    return false;
  };

  // مطابق لسطر 207 من engine.js: jumpUnlocked = !levelHasJumpBoots && !levelHasJetpack
  const initJump = (!hasBootsTile && !hasJetpackTile) ? 1 : 0;
  const modBase = dronesHome.length > 0 ? 4 : (hasTimed ? 2 : 1);

  const makeKey = (r, c, d, g, k, sw, jmp, jp, fly, crk, tMod) =>
    `${r},${c},${d},${g},${k},${sw},${jmp},${jp},${fly},${crk},${tMod}`;

  const startKey = makeKey(sr, sc, sdir, 0, 0, 0, initJump, 0, 0, 0, 0);
  const visited = new Set([startKey]);
  const q = [{
    r: sr, c: sc, dir: sdir, gems: 0, key: 0, sw: 0,
    jmp: initJump, jp: 0, fly: 0, crk: 0, tick: 0,
    actions: [], path: [{ r: sr, c: sc, dir: sdir }],
  }];
  let head = 0;

  const pushState = (st) => {
    const tMod = modBase > 1 ? (st.tick % modBase) : 0;
    const sk = makeKey(st.r, st.c, st.dir, st.gems, st.key, st.sw, st.jmp, st.jp, st.fly, st.crk, tMod);
    if (visited.has(sk)) return;
    visited.add(sk);
    q.push(st);
  };

  // مطابقة تامة لـ handleStepOnTile في engine.js
  const applyStepOnTile = (nr, nc, dir, gems, key, sw, jmp, jp, fly, crk, prevR, prevC, prevTick) => {
    const nt = prevTick + 1;
    let ng = gems;
    const gi0 = gemIdx[`${nr},${nc}`];
    if (gi0 !== undefined) ng |= (1 << gi0);

    // أثناء الطيران: يعبر الروبوت أي بلاط ويجمع الجواهر فقط بدون تفعيل عوائق/بوابات/أزرار
    if (fly === 1) {
      return { ok: true, r: nr, c: nc, dir, gems: ng, key, sw, jmp, jp, fly, crk, tick: nt };
    }

    let ncrk = crk;
    if (prevR !== nr || prevC !== nc) {
      const prevCi = crackedIdx[`${prevR},${prevC}`];
      if (prevCi !== undefined) ncrk |= (1 << prevCi);
    }

    let r = nr, c = nc, nd = dir, nk = key, nj = jmp, njp = jp;
    let tv = tileAt(r, c, ncrk);
    if (tv === 2) return { ok: false };
    if (tv === 7) nk = 1;
    if (tv === 17) nj = 1;
    if (tv === 21) njp = 1;

    // الانزلاق على الجليد (10) مطابق حرفياً لـ engine.js
    if (tv === 10) {
      const d = dArr[nd];
      let guard = 0;
      while (tileAt(r, c, ncrk) === 10 && guard++ < 20) {
        const sr2 = r + d.dr, sc2 = c + d.dc;
        if (isBlockedAt(sr2, sc2, nd, prevTick, sw, nk, 0, ncrk, r, c)) break;
        r = sr2; c = sc2;
        const stv = tileAt(r, c, ncrk);
        if (stv === 2) return { ok: false };
        const sgi = gemIdx[`${r},${c}`];
        if (sgi !== undefined) ng |= (1 << sgi);
        if (stv === 7) nk = 1;
        if (stv === 17) nj = 1;
        if (stv === 9 || stv === 3 || stv === 14) break;
      }
      tv = tileAt(r, c, ncrk);
    }

    // بوابات النقل الفوري (9)
    if (tv === 9 && portals.length >= 2) {
      const other = portals.find(([pr, pc]) => pr !== r || pc !== c);
      if (other) { r = other[0]; c = other[1]; }
    }

    // القرص الدوّار (14)
    if (tileAt(r, c, ncrk) === 14) {
      nd = (nd + 1) % 4;
    }

    // اصطدام الحارس المتحرك بعد زيادة tickCount
    if (isDroneAtTick(r, c, nt)) return { ok: false };

    return { ok: true, r, c, dir: nd, gems: ng, key: nk, sw, jmp: nj, jp: njp, fly: 0, crk: ncrk, tick: nt };
  };

  while (head < q.length && head < maxStates) {
    const cur = q[head++];
    if (cur.fly === 0 && tileAt(cur.r, cur.c, cur.crk) === 3 && cur.gems === allGemsMask) {
      return { solvable: true, actions: cur.actions, ops: cur.actions.length, path: cur.path };
    }
    if (cur.actions.length >= 60) continue;

    // 1. تفعيل الزر (إلزامي على بلاط 5 لإطفاء الليزر 6! يزيد tickCount بمقدار 1)
    if (cur.fly === 0 && tileAt(cur.r, cur.c, cur.crk) === 5 && cur.sw === 0) {
      pushState({
        ...cur, sw: 1, tick: cur.tick + 1,
        actions: [...cur.actions, 'toggle_switch'],
        path: [...cur.path, { r: cur.r, c: cur.c, dir: cur.dir }],
      });
    }

    // 2. تشغيل/إيقاف المحرك النفاث (fly_toggle) — يزيد tickCount بمقدار 1
    if (cur.fly === 0 && cur.jp === 1) {
      pushState({
        ...cur, fly: 1, tick: cur.tick + 1,
        actions: [...cur.actions, 'fly_toggle'],
        path: [...cur.path, { r: cur.r, c: cur.c, dir: cur.dir }],
      });
    } else if (cur.fly === 1 && tileAt(cur.r, cur.c, cur.crk) === 22) {
      pushState({
        ...cur, fly: 0, tick: cur.tick + 1,
        actions: [...cur.actions, 'fly_toggle'],
        path: [...cur.path, { r: cur.r, c: cur.c, dir: cur.dir }],
      });
    }

    // 3. الدوران لليسار واليمين (كل منهما يزيد tickCount بمقدار 1 في engine.js)
    pushState({
      ...cur, dir: (cur.dir + 3) % 4, tick: cur.tick + 1,
      actions: [...cur.actions, 'turn_left'],
      path: [...cur.path, { r: cur.r, c: cur.c, dir: (cur.dir + 3) % 4 }],
    });
    pushState({
      ...cur, dir: (cur.dir + 1) % 4, tick: cur.tick + 1,
      actions: [...cur.actions, 'turn_right'],
      path: [...cur.path, { r: cur.r, c: cur.c, dir: (cur.dir + 1) % 4 }],
    });

    // 4. انتظار نبضة (فقط عند وجود عناصر زمنية أو درونات لتجنب تضخم الحالات)
    if (hasTimed) {
      const nt = cur.tick + 1;
      const nd = (cur.fly === 0 && tileAt(cur.r, cur.c, cur.crk) === 14) ? (cur.dir + 1) % 4 : cur.dir;
      if (cur.fly === 1 || !isDroneAtTick(cur.r, cur.c, nt)) {
        pushState({
          ...cur, dir: nd, tick: nt,
          actions: [...cur.actions, 'wait'],
          path: [...cur.path, { r: cur.r, c: cur.c, dir: nd }],
        });
      }
    }

    // 5. التقدم للأمام
    const d = dArr[cur.dir];
    const nr = cur.r + d.dr, nc = cur.c + d.dc;
    if (!isBlockedAt(nr, nc, cur.dir, cur.tick, cur.sw, cur.key, cur.fly, cur.crk, cur.r, cur.c)) {
      const landed = applyStepOnTile(nr, nc, cur.dir, cur.gems, cur.key, cur.sw, cur.jmp, cur.jp, cur.fly, cur.crk, cur.r, cur.c, cur.tick);
      if (landed.ok) {
        pushState({
          r: landed.r, c: landed.c, dir: landed.dir, gems: landed.gems,
          key: landed.key, sw: landed.sw, jmp: landed.jmp, jp: landed.jp,
          fly: landed.fly, crk: landed.crk, tick: landed.tick,
          actions: [...cur.actions, 'move_forward'],
          path: [...cur.path, { r: landed.r, c: landed.c, dir: landed.dir }],
        });
      }
    }

    // 6. القفز فوق فجوة مائية واحدة فقط (مطابق حرفياً لـ validateJump في engine.js)
    if (cur.fly === 0 && cur.jmp === 1 && nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      const curTv = tileAt(cur.r, cur.c, cur.crk);
      const midTv = tileAt(nr, nc, cur.crk);
      const validFrom = !(curTv === 12 || curTv === 13 || curTv === 14 || curTv === 18 || curTv === 19 || curTv === 20);
      if (validFrom && midTv === 2) {
        const jr = nr + d.dr, jc = nc + d.dc;
        if (jr >= 0 && jr < rows && jc >= 0 && jc < cols) {
          const jv = tileAt(jr, jc, cur.crk);
          const validLand = !(jv === 12 || jv === 13 || jv === 14 || jv === 18 || jv === 19 || jv === 20);
          if (validLand && !isBlockedAt(jr, jc, cur.dir, cur.tick, cur.sw, cur.key, 0, cur.crk, cur.r, cur.c)) {
            const landed = applyStepOnTile(jr, jc, cur.dir, cur.gems, cur.key, cur.sw, cur.jmp, cur.jp, 0, cur.crk, cur.r, cur.c, cur.tick);
            if (landed.ok) {
              pushState({
                r: landed.r, c: landed.c, dir: landed.dir, gems: landed.gems,
                key: landed.key, sw: landed.sw, jmp: landed.jmp, jp: landed.jp,
                fly: landed.fly, crk: landed.crk, tick: landed.tick,
                actions: [...cur.actions, 'jump_forward'],
                path: [...cur.path, { r: landed.r, c: landed.c, dir: landed.dir }],
              });
            }
          }
        }
      }
    }
  }
  return { solvable: false, actions: [], ops: 0, path: [] };
}

// --- ضغط تسلسل الأوامر إلى حلقات (repeat) ---
function compressActionsToBlocks(actions) {
  if (!Array.isArray(actions) || actions.length === 0) return [];
  const out = [];
  let i = 0;
  while (i < actions.length) {
    let bestLen = 1, bestRep = 1;
    for (const patLen of [3, 2, 1]) {
      if (i + patLen * 2 > actions.length) continue;
      let reps = 1;
      while (i + (reps + 1) * patLen <= actions.length) {
        let match = true;
        for (let k = 0; k < patLen; k++) {
          if (actions[i + k] !== actions[i + reps * patLen + k]) { match = false; break; }
        }
        if (!match) break;
        reps++;
      }
      if (reps > bestRep || (reps === bestRep && patLen > bestLen && reps >= 2)) {
        bestLen = patLen; bestRep = reps;
      }
    }
    if (bestRep >= 2) {
      const inner = actions.slice(i, i + bestLen).map((act) => ({ type: act }));
      out.push({ type: 'repeat', count: Math.min(12, bestRep), children: inner });
      i += bestLen * bestRep;
    } else {
      out.push({ type: actions[i] });
      i++;
    }
  }
  return out;
}

function countCompressedBlocks(list) {
  let c = 0;
  (list || []).forEach((b) => {
    c += 1;
    if (Array.isArray(b.children)) c += countCompressedBlocks(b.children);
  });
  return c;
}

function finalizeVerifiedLevel(levelObj, solved) {
  const compressed = compressActionsToBlocks(solved.actions);
  levelObj.par = Math.max(2, countCompressedBlocks(compressed));
  levelObj.optOps = Math.max(1, solved.ops);
  levelObj.solutions = [
    {
      id: 'fastest',
      title: '⚡ Fastest Path (Minimum Ops)',
      blocks: solved.actions.map((a) => ({ type: a })),
      ops: solved.ops,
      blockCount: solved.actions.length,
    },
    {
      id: 'compact',
      title: '🧩 Compact / Loop-Friendly',
      blocks: compressed,
      ops: solved.ops,
      blockCount: countCompressedBlocks(compressed),
    },
  ];
  return levelObj;
}

// --- قالب إنشائي مضمون 100% ومحقّق بالـ BFS عند تعذّر العشوائي ---
function buildConstructiveTemplate(rows, diff, mech, seed) {
  const cols = rows;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(1));
  const start = { r: rows - 1, c: 0, dir: 0 };
  // مسار S نظيف وواسع يضمن دائماً وجود حل!
  const path = [];
  for (let c = 0; c < cols; c++) { grid[rows - 1][c] = 0; path.push([rows - 1, c]); }
  for (let r = rows - 2; r >= 2; r--) { grid[r][cols - 1] = 0; path.push([r, cols - 1]); }
  for (let c = cols - 2; c >= 1; c--) { grid[2][c] = 0; path.push([2, c]); }
  grid[1][1] = 0; path.push([1, 1]);
  grid[0][1] = 0; path.push([0, 1]);
  for (let c = 2; c < cols - 1; c++) { grid[0][c] = 0; path.push([0, c]); }
  grid[0][cols - 1] = 3;

  // إضافات آمنة متسلسلة على المسار الرئيسي بدون أي تعارض
  if (mech.swLaser && rows >= 5) {
    grid[rows - 1][1] = 5;
    grid[rows - 1][cols - 1] = 6;
  }
  if (mech.keyDoor && rows >= 5) {
    grid[rows - 1][2] = 7;
    grid[2][cols - 1] = 8;
  }
  if (mech.gems) {
    grid[2][Math.max(2, cols - 2)] = 4;
    if (diff !== 'easy' && rows >= 6) grid[0][2] = 4;
  }
  if (mech.ice && rows >= 6) {
    grid[0][Math.min(cols - 2, 3)] = 10;
  }
  if (mech.cracked && rows >= 5) {
    grid[rows - 2][cols - 1] = 11;
  }

  const tpl = {
    id: `gen_${seed}`,
    seed,
    world: 5,
    title: `AI Puzzle (${seed.slice(0, 10)})`,
    desc: `Verified ${rows}×${cols} (${diff}) constructive puzzle — 100% solvable!`,
    grid,
    start,
    isProcedural: true,
  };
  const sol = solveLevelBFS(tpl);
  if (sol.solvable && sol.actions.length > 0) return finalizeVerifiedLevel(tpl, sol);

  // أبسط مسار L نظيف على الإطلاق كآخر خط دفاع مضمون رياضياً
  const simpleGrid = Array.from({ length: rows }, () => Array(cols).fill(1));
  for (let c = 0; c < cols; c++) simpleGrid[rows - 1][c] = 0;
  for (let r = rows - 2; r >= 0; r--) simpleGrid[r][cols - 1] = 0;
  simpleGrid[0][cols - 1] = 3;
  if (mech.gems) simpleGrid[rows - 1][Math.floor(cols / 2)] = 4;
  const sTpl = { id: `gen_${seed}`, seed, world: 2, title: `Puzzle (${seed.slice(0, 10)})`, desc: 'Verified L-path puzzle.', grid: simpleGrid, start: { r: rows - 1, c: 0, dir: 0 }, isProcedural: true };
  return finalizeVerifiedLevel(sTpl, solveLevelBFS(sTpl));
}

// --- المولّد الإجرائي الذكي (مع بوابة BFS الصارمة) ---
function generateProceduralLevel(options = {}) {
  const rows = Math.max(5, Math.min(8, Number(options.size) || 6));
  const cols = rows;
  const diff = options.difficulty || 'medium';
  const mech = options.mechanics || { gems: true, pits: true, swLaser: false, keyDoor: false, portals: false, ice: false, cracked: false, jetpack: false, spinner: false, drone: false };
  const seed = options.seed !== undefined && options.seed !== '' ? String(options.seed) : `GEN-${Math.floor(Math.random() * 999999)}`;
  const rng = createMulberry32(seed);

  const wallRatio = diff === 'easy' ? 0.16 : diff === 'hard' ? 0.27 : 0.21;
  const targetGems = mech.gems ? (diff === 'easy' ? 1 : diff === 'hard' ? 3 : 2) : 0;

  for (let attempt = 0; attempt < 40; attempt++) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(1));
    const start = { r: rows - 1, c: 0, dir: 0 };
    const goal = { r: 0, c: cols - 1 };

    // حفر مسار مضمون متعرج من البداية إلى الهدف
    const pathCells = [];
    let r = start.r, c = start.c;
    grid[r][c] = 0;
    pathCells.push([r, c]);
    let safety = 0;
    while ((r !== goal.r || c !== goal.c) && safety++ < rows * cols * 4) {
      const goRight = c < goal.c && (r === goal.r || rng() < 0.54);
      const goUp = r > goal.r && !goRight;
      if (goRight) c++;
      else if (goUp) r--;
      else if (c < cols - 1 && rng() < 0.5) c++;
      else if (r > 0) r--;
      grid[r][c] = 0;
      if (!pathCells.some(([pr, pc]) => pr === r && pc === c)) pathCells.push([r, c]);
    }
    grid[goal.r][goal.c] = 3;

    // فتح ممرات جانبية لتفادي الملل وإتاحة مناورة الدرونات
    for (let rr = 0; rr < rows; rr++) {
      for (let cc = 0; cc < cols; cc++) {
        if (grid[rr][cc] === 1 && rng() > wallRatio * 2.3) grid[rr][cc] = 0;
      }
    }

    const usedSet = new Set([`${start.r},${start.c}`, `${goal.r},${goal.c}`]);
    const midCells = pathCells.slice(1, -1);
    const claimSlot = (preferredList) => {
      for (const [mr, mc] of preferredList) {
        const k = `${mr},${mc}`;
        if (!usedSet.has(k) && grid[mr][mc] === 0) {
          usedSet.add(k);
          return [mr, mc];
        }
      }
      return null;
    };

    // وضع العناصر بترتيب آمن يمنع التعارض:
    // زر قبل الليزر، مفتاح قبل الباب، نفاث قبل منصة H، ولا فجوة قبل النفاث!
    if (mech.swLaser && midCells.length >= 3) {
      const sw = claimSlot(midCells.slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      const lz = claimSlot([...midCells].reverse().slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      if (sw && lz) { grid[sw[0]][sw[1]] = 5; grid[lz[0]][lz[1]] = 6; }
    }
    if (mech.keyDoor && midCells.length >= 3) {
      const ky = claimSlot(midCells.slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      const dr = claimSlot([...midCells].reverse().slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      if (ky && dr) { grid[ky[0]][ky[1]] = 7; grid[dr[0]][dr[1]] = 8; }
    }
    if (mech.jetpack && midCells.length >= 3) {
      const jp = claimSlot(midCells.slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      const lp = claimSlot([...midCells].reverse().slice(0, Math.max(1, Math.floor(midCells.length / 2))));
      if (jp && lp) { grid[jp[0]][jp[1]] = 21; grid[lp[0]][lp[1]] = 22; }
    }
    // وضع فجوة مائية واحدة آمنة فقط إذا لم يُوضع نفاث (حتى لا يُقفل القفز!)
    if (mech.pits && !mech.jetpack && midCells.length >= 4) {
      const straight = midCells.filter(([pr, pc]) => {
        const idx = midCells.findIndex(([x, y]) => x === pr && y === pc);
        if (idx <= 0 || idx >= midCells.length - 1) return false;
        const [ar, ac] = midCells[idx - 1], [br, bc] = midCells[idx + 1];
        return (ar === pr && br === pr) || (ac === pc && bc === pc);
      });
      const pitCell = claimSlot(straight);
      if (pitCell) grid[pitCell[0]][pitCell[1]] = 2;
    }
    if (mech.portals && midCells.length >= 4) {
      const p1 = claimSlot(midCells);
      const p2 = p1 ? claimSlot([...midCells].reverse()) : null;
      if (p1 && p2) { grid[p1[0]][p1[1]] = 9; grid[p2[0]][p2[1]] = 9; }
    }
    if (mech.ice) {
      const ic = claimSlot(midCells);
      if (ic) grid[ic[0]][ic[1]] = 10;
    }
    if (mech.cracked) {
      const cr = claimSlot(midCells);
      if (cr) grid[cr[0]][cr[1]] = 11;
    }
    if (mech.spinner) {
      const sp = claimSlot(midCells);
      if (sp) grid[sp[0]][sp[1]] = 14;
    }
    if (mech.drone) {
      const safeDrone = midCells.filter(([dr, dc]) => Math.abs(dr - start.r) + Math.abs(dc - start.c) > 2);
      const dn = claimSlot(safeDrone);
      if (dn) grid[dn[0]][dn[1]] = rng() < 0.5 ? 23 : 24;
    }
    for (let g = 0; g < targetGems; g++) {
      const freeShuffle = [...midCells].sort(() => rng() - 0.5);
      const gc = claimSlot(freeShuffle);
      if (gc) grid[gc[0]][gc[1]] = 4;
    }

    const levelObj = {
      id: `gen_${seed}`,
      seed,
      world: 5,
      title: `AI Puzzle (${seed.slice(0, 10)})`,
      desc: `Generated ${rows}×${cols} (${diff}) puzzle — strictly BFS verified!`,
      grid,
      start,
      isProcedural: true,
    };

    // بوابة التحقق الصارمة: لا نعيد أي مرحلة أبداً إلا بحل BFS فعلي!
    const solved = solveLevelBFS(levelObj);
    if (solved.solvable && solved.actions.length > 0) {
      return finalizeVerifiedLevel(levelObj, solved);
    }
  }

  return buildConstructiveTemplate(rows, diff, mech, seed);
}

// --- واجهة المولّد داخل المحرر وعارض الحلول ---
let lastGeneratedLevel = null;

function openGeneratorModal() {
  ensureGeneratorModal();
  const m = document.getElementById('generator-modal');
  if (m) m.classList.remove('hidden');
  playSound('click');
}

function closeGeneratorModal() {
  const m = document.getElementById('generator-modal');
  if (m) m.classList.add('hidden');
}

function ensureGeneratorModal() {
  if (document.getElementById('generator-modal')) return;
  const div = document.createElement('div');
  div.id = 'generator-modal';
  div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
  div.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-l from-purple-50 to-indigo-50">
        <h3 class="text-base sm:text-lg font-black text-slate-900" data-i18n="gen_title">✨ المولّد الإجرائي الذكي</h3>
        <button type="button" onclick="closeGeneratorModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="p-4 overflow-y-auto space-y-3 text-xs custom-scroll">
        <div class="grid grid-cols-2 gap-2">
          <label class="space-y-1 font-extrabold text-slate-700">
            <span>Grid Size</span>
            <select id="gen-size" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
              <option value="5">5×5</option>
              <option value="6" selected>6×6</option>
              <option value="7">7×7</option>
              <option value="8">8×8</option>
            </select>
          </label>
          <label class="space-y-1 font-extrabold text-slate-700">
            <span>Difficulty</span>
            <select id="gen-diff" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
              <option value="easy">Easy</option>
              <option value="medium" selected>Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>
        <label class="block space-y-1 font-extrabold text-slate-700">
          <span>Seed (optional)</span>
          <input id="gen-seed" type="text" placeholder="e.g. GENIUS-2026" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs" />
        </label>
        <div class="grid grid-cols-2 gap-1.5 font-bold text-slate-700">
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-gems" type="checkbox" checked class="accent-indigo-600" /> 💎 Gems</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-pits" type="checkbox" checked class="accent-indigo-600" /> 🌊 Pits</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-sw" type="checkbox" class="accent-indigo-600" /> 🔘 Switch/Laser</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-key" type="checkbox" class="accent-indigo-600" /> 🔑 Key/Door</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-portals" type="checkbox" class="accent-indigo-600" /> 🌀 Portals</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-ice" type="checkbox" class="accent-indigo-600" /> ❄️ Ice</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-cracked" type="checkbox" class="accent-indigo-600" /> 🟫 Cracked</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-spinner" type="checkbox" class="accent-indigo-600" /> ⚙️ Gears</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-jetpack" type="checkbox" class="accent-indigo-600" /> 🚀 Jetpack/H</label>
          <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-drone" type="checkbox" class="accent-indigo-600" /> 🚁 Drone</label>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onclick="runProceduralGeneratorFromModal(false)" class="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow transition">✨ Generate & Play</button>
          <button type="button" onclick="runProceduralGeneratorFromModal(true)" class="py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow transition">🎲 Random Seed</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(div);
}

function runProceduralGeneratorFromModal(forceRandom) {
  const size = Number(document.getElementById('gen-size')?.value || 6);
  const diff = document.getElementById('gen-diff')?.value || 'medium';
  const seed = forceRandom ? '' : (document.getElementById('gen-seed')?.value || '').trim();
  const lvl = generateProceduralLevel({
    size,
    difficulty: diff,
    seed,
    mechanics: {
      gems: !!document.getElementById('gen-m-gems')?.checked,
      pits: !!document.getElementById('gen-m-pits')?.checked,
      swLaser: !!document.getElementById('gen-m-sw')?.checked,
      keyDoor: !!document.getElementById('gen-m-key')?.checked,
      portals: !!document.getElementById('gen-m-portals')?.checked,
      ice: !!document.getElementById('gen-m-ice')?.checked,
      cracked: !!document.getElementById('gen-m-cracked')?.checked,
      spinner: !!document.getElementById('gen-m-spinner')?.checked,
      jetpack: !!document.getElementById('gen-m-jetpack')?.checked,
      drone: !!document.getElementById('gen-m-drone')?.checked,
    },
  });
  lastGeneratedLevel = lvl;
  closeGeneratorModal();
  isCustomLevelActive = true;
  activeLevelData = lvl;
  setMode('play');
  clearCodingWorkspaceForNewLevel();
  resetBoardState();
  renderGrid();
  sync3DBoard(true);
  if (typeof updateHeaderCounters === 'function') updateHeaderCounters();
  showToast(`✅ BFS Verified • ${lvl.seed} • 🧩 ${lvl.par} • ⚡ ${lvl.optOps}`, 2600);
  playSound('gem');
}

function openSolutionsViewerModal() {
  const lvl = activeLevelData;
  if (!lvl) return;
  let solutions = lvl.solutions;
  if (!solutions || solutions.length === 0) {
    const solved = solveLevelBFS(lvl);
    if (!solved.solvable) {
      showToast('⚠️ No automatic BFS solution found for this layout.', 2400);
      return;
    }
    const comp = compressActionsToBlocks(solved.actions);
    solutions = [
      { id: 'fastest', title: '⚡ Fastest Path (Minimum Ops)', blocks: solved.actions.map((a) => ({ type: a })), ops: solved.ops, blockCount: solved.actions.length },
      { id: 'compact', title: '🧩 Compact Loop Solution', blocks: comp, ops: solved.ops, blockCount: countCompressedBlocks(comp) },
    ];
    lvl.solutions = solutions;
  }

  let modal = document.getElementById('solutions-viewer-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'solutions-viewer-modal';
    modal.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
    document.body.appendChild(modal);
  }
  const describeBlock = (b) => b.type === 'repeat' ? `repeat(${b.count}) { ${b.children.map((c) => c.type).join(', ')} }` : b.type;
  modal.innerHTML = `
    <div class="bg-white rounded-3xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
      <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-amber-50">
        <h3 class="text-base font-black text-slate-900" data-i18n="sol_title">💡 الحلول الممكنة (BFS)</h3>
        <button type="button" onclick="document.getElementById('solutions-viewer-modal').classList.add('hidden')" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
      </div>
      <div class="p-4 space-y-3 overflow-y-auto text-xs custom-scroll">
        ${solutions.map((s, idx) => `
          <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="flex items-center justify-between font-black text-slate-900">
              <span>${escapeHtml(s.title)}</span>
              <span class="text-indigo-700">🧩 ${s.blockCount} • ⚡ ${s.ops}</span>
            </div>
            <div dir="ltr" class="font-mono text-[11px] bg-slate-900 text-emerald-300 rounded-xl p-2.5 overflow-x-auto">${escapeHtml(s.blocks.map(describeBlock).join(' → '))}</div>
            <button type="button" onclick="loadSolutionIntoWorkspace(${idx})" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black transition">📥 Load into Workspace</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  playSound('click');
}

function hydrateSolutionBlocks(list) {
  return (list || []).map((b) => {
    const inst = typeof createBlockInstance === 'function' ? createBlockInstance(b.type) : { id: 'blk_' + Date.now() + Math.random(), type: b.type };
    if (b.type === 'repeat') {
      inst.count = b.count || 2;
      inst.children = hydrateSolutionBlocks(b.children || []);
    }
    return inst;
  });
}

function loadSolutionIntoWorkspace(idx) {
  const sol = activeLevelData && activeLevelData.solutions && activeLevelData.solutions[idx];
  if (!sol) return;
  mainBlocks = hydrateSolutionBlocks(sol.blocks);
  if (typeof renderWorkspace === 'function') renderWorkspace();
  if (typeof renderLivePython === 'function') renderLivePython();
  const modal = document.getElementById('solutions-viewer-modal');
  if (modal) modal.classList.add('hidden');
  showToast('✅ Loaded into workspace — press Run!', 2200);
  playSound('gem');
}
