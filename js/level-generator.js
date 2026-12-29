/*****************************************************************
 * MODULE 2: المولّد الإجرائي الذكي للمراحل وعارض الحلول (BFS-Verified)
 * يستخدم Mulberry32 PRNG ببذرة ثابتة، ويضمن قابلية الحل 100%،
 * ويعيد مسارين أو ثلاثة: الأسرع (أقل عمليات) + المضغوط بالحلقات،
 * مع زر «تحميل في ساحة البرمجة» لتحويل الحل مباشرة إلى لبنات فعلية.
 *****************************************************************/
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

// --- محاكي BFS خفيف يضمن قابلية الحل ويعيد أقصر تسلسل حركات ---
function solveLevelBFS(levelObj, maxStates = 18000) {
  if (!levelObj || !levelObj.grid || !levelObj.start) return { solvable: false, actions: [], ops: 0, path: [] };
  const grid = levelObj.grid;
  const rows = grid.length, cols = grid[0].length;
  const sr = levelObj.start.r, sc = levelObj.start.c, sdir = levelObj.start.dir || 0;

  const gemList = [];
  const portals = [];
  let hasBootsTile = false;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 4) gemList.push(`${r},${c}`);
      if (grid[r][c] === 9) portals.push([r, c]);
      if (grid[r][c] === 17) hasBootsTile = true;
    }
  }
  const gemIdx = {};
  gemList.forEach((k, i) => { gemIdx[k] = i; });
  const allGemsMask = (1 << gemList.length) - 1;
  const dArr = [{ dr: 0, dc: 1 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: -1, dc: 0 }];

  const startKey = `${sr},${sc},${sdir},0,0,0,0`; // r,c,dir,gems,key,sw,fly
  const visited = new Set([startKey]);
  const q = [{ r: sr, c: sc, dir: sdir, gems: 0, key: 0, sw: 0, fly: 0, boot: hasBootsTile ? 0 : 1, actions: [], path: [{ r: sr, c: sc, dir: sdir }] }];
  let head = 0;

  while (head < q.length && head < maxStates) {
    const cur = q[head++];
    if (grid[cur.r][cur.c] === 3 && cur.gems === allGemsMask && cur.fly === 0) {
      return { solvable: true, actions: cur.actions, ops: cur.actions.length, path: cur.path };
    }

    const pushState = (nr, nc, ndir, ngems, nkey, nsw, nfly, nboot, act) => {
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
      const sk = `${nr},${nc},${ndir},${ngems},${nkey},${nsw},${nfly}`;
      if (visited.has(sk)) return;
      visited.add(sk);
      q.push({
        r: nr, c: nc, dir: ndir, gems: ngems, key: nkey, sw: nsw, fly: nfly, boot: nboot,
        actions: [...cur.actions, act],
        path: [...cur.path, { r: nr, c: nc, dir: ndir }],
      });
    };

    // Turns
    pushState(cur.r, cur.c, (cur.dir + 3) % 4, cur.gems, cur.key, cur.sw, cur.fly, cur.boot, 'turn_left');
    pushState(cur.r, cur.c, (cur.dir + 1) % 4, cur.gems, cur.key, cur.sw, cur.fly, cur.boot, 'turn_right');

    // Step forward
    const d = dArr[cur.dir];
    const nr = cur.r + d.dr, nc = cur.c + d.dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      const tv = grid[nr][nc];
      if (cur.fly === 1) {
        const ng = gemIdx[`${nr},${nc}`] !== undefined ? (cur.gems | (1 << gemIdx[`${nr},${nc}`])) : cur.gems;
        if (tv === 22) {
          pushState(nr, nc, cur.dir, ng, cur.key, cur.sw, 0, cur.boot, 'move_forward');
        }
        pushState(nr, nc, cur.dir, ng, cur.key, cur.sw, 1, cur.boot, 'move_forward');
      } else {
        const blocked = (tv === 1) || (tv === 2) || (tv === 6 && !cur.sw) || (tv === 8 && !cur.key) || (tv === 26);
        if (!blocked) {
          let tr = nr, tc = nc, nd = cur.dir;
          if (tv === 9 && portals.length >= 2) {
            const other = portals.find(([pr, pc]) => pr !== tr || pc !== tc);
            if (other) { tr = other[0]; tc = other[1]; }
          }
          const ng = gemIdx[`${tr},${tc}`] !== undefined ? (cur.gems | (1 << gemIdx[`${tr},${tc}`])) : cur.gems;
          const nk = (tv === 7) ? 1 : cur.key;
          const ns = (tv === 5) ? 1 : cur.sw;
          const nb = (tv === 17) ? 1 : cur.boot;
          const nf = (tv === 21) ? 1 : cur.fly;
          if (tv === 14) nd = (nd + 1) % 4;
          pushState(tr, tc, nd, ng, nk, ns, nf, nb, 'move_forward');
        }
        // Jump over single water pit
        if (tv === 2 && cur.boot === 1) {
          const jr = nr + d.dr, jc = nc + d.dc;
          if (jr >= 0 && jr < rows && jc >= 0 && jc < cols) {
            const jv = grid[jr][jc];
            if (jv !== 1 && jv !== 2 && jv !== 26 && (jv !== 8 || cur.key) && (jv !== 6 || cur.sw)) {
              const ng = gemIdx[`${jr},${jc}`] !== undefined ? (cur.gems | (1 << gemIdx[`${jr},${jc}`])) : cur.gems;
              const nk = (jv === 7) ? 1 : cur.key;
              const ns = (jv === 5) ? 1 : cur.sw;
              const nb = (jv === 17) ? 1 : cur.boot;
              pushState(jr, jc, cur.dir, ng, nk, ns, 0, nb, 'jump_forward');
            }
          }
        }
      }
    }
  }
  return { solvable: false, actions: [], ops: 0, path: [] };
}

// --- ضغط تسلسل الأوامر إلى حلقات (repeat) لتحقيق أقصر كود ---
function compressActionsToBlocks(actions) {
  if (!Array.isArray(actions) || actions.length === 0) return [];
  const out = [];
  let i = 0;
  while (i < actions.length) {
    // محاولة اكتشاف نمط متكرر طوله 2 أو 3 أو 1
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

// --- المولّد الإجرائي الذكي ---
function generateProceduralLevel(options = {}) {
  const rows = Math.max(5, Math.min(8, Number(options.size) || 6));
  const cols = rows;
  const diff = options.difficulty || 'medium';
  const mech = options.mechanics || { gems: true, pits: true, swLaser: false, keyDoor: false, portals: false, ice: false, cracked: false, jetpack: false, spinner: false, drone: false, boss: false, twinbot: false };
  const seed = options.seed !== undefined && options.seed !== '' ? String(options.seed) : `GEN-${Math.floor(Math.random() * 999999)}`;
  const rng = createMulberry32(seed);

  const wallRatio = diff === 'easy' ? 0.16 : diff === 'hard' ? 0.28 : 0.22;
  const targetGems = mech.gems ? (diff === 'easy' ? 1 : diff === 'hard' ? 3 : 2) : 0;

  for (let attempt = 0; attempt < 28; attempt++) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill(1));
    const start = { r: rows - 1, c: 0, dir: 0 };
    const goal = { r: 0, c: cols - 1 };

    // حفر مسار مضمون عشوائي (random walk منحاز نحو الهدف)
    const pathCells = [];
    let r = start.r, c = start.c;
    grid[r][c] = 0;
    pathCells.push([r, c]);
    let safety = 0;
    while ((r !== goal.r || c !== goal.c) && safety++ < rows * cols * 4) {
      const goRight = c < goal.c && (r === goal.r || rng() < 0.56);
      const goUp = r > goal.r && !goRight;
      if (goRight) c++;
      else if (goUp) r--;
      else if (c < cols - 1 && rng() < 0.5) c++;
      else if (r > 0) r--;
      grid[r][c] = 0;
      if (!pathCells.some(([pr, pc]) => pr === r && pc === c)) pathCells.push([r, c]);
    }
    grid[goal.r][goal.c] = 3;

    // فتح بعض المربعات الإضافية لتفادي المسار الخطي الممل
    for (let rr = 0; rr < rows; rr++) {
      for (let cc = 0; cc < cols; cc++) {
        if (grid[rr][cc] === 1 && rng() > wallRatio * 2.4) grid[rr][cc] = 0;
      }
    }

    // وضع العناصر الاختيارية بأمان
    const midCells = pathCells.slice(1, -1);
    const pickFreeMid = () => {
      const free = midCells.filter(([mr, mc]) => grid[mr][mc] === 0);
      return free.length ? free[Math.floor(rng() * free.length)] : null;
    };

    if (mech.pits && midCells.length >= 4) {
      const pCell = midCells.find(([pr, pc], idx) => {
        if (idx === 0 || idx >= midCells.length - 1) return false;
        const [ar, ac] = midCells[idx - 1], [br, bc] = midCells[idx + 1];
        return (ar === pr && br === pr) || (ac === pc && bc === pc);
      });
      if (pCell) grid[pCell[0]][pCell[1]] = 2;
    }

    if (mech.swLaser && midCells.length >= 3) {
      const sw = midCells[0];
      const lz = midCells[midCells.length - 1];
      if (grid[sw[0]][sw[1]] === 0 && grid[lz[0]][lz[1]] === 0) {
        grid[sw[0]][sw[1]] = 5;
        grid[lz[0]][lz[1]] = 6;
      }
    }

    if (mech.keyDoor && midCells.length >= 4) {
      const ky = midCells.find(([mr, mc]) => grid[mr][mc] === 0);
      if (ky) grid[ky[0]][ky[1]] = 7;
      const dr = [...midCells].reverse().find(([mr, mc]) => grid[mr][mc] === 0 && (!ky || mr !== ky[0] || mc !== ky[1]));
      if (dr) grid[dr[0]][dr[1]] = 8;
    }

    if (mech.portals && midCells.length >= 5) {
      const p1 = pickFreeMid();
      if (p1) {
        grid[p1[0]][p1[1]] = 9;
        const p2 = pickFreeMid();
        if (p2) grid[p2[0]][p2[1]] = 9;
      }
    }

    if (mech.ice) {
      const ic = pickFreeMid();
      if (ic) grid[ic[0]][ic[1]] = 10;
    }
    if (mech.cracked) {
      const cr = pickFreeMid();
      if (cr) grid[cr[0]][cr[1]] = 11;
    }
    if (mech.spinner) {
      const sp = pickFreeMid();
      if (sp) grid[sp[0]][sp[1]] = 14;
    }
    if (mech.jetpack && midCells.length >= 4) {
      const jp = midCells[1];
      const lp = midCells[midCells.length - 1];
      if (grid[jp[0]][jp[1]] === 0 && grid[lp[0]][lp[1]] === 0) {
        grid[jp[0]][jp[1]] = 21;
        grid[lp[0]][lp[1]] = 22;
      }
    }
    if (mech.drone) {
      const drn = pickFreeMid();
      if (drn && Math.abs(drn[0] - start.r) + Math.abs(drn[1] - start.c) > 2) grid[drn[0]][drn[1]] = 23;
    }

    for (let g = 0; g < targetGems; g++) {
      const gc = pickFreeMid();
      if (gc) grid[gc[0]][gc[1]] = 4;
    }

    const levelObj = {
      id: `gen_${seed}`,
      seed,
      world: 5,
      title: `AI Puzzle (${seed.slice(0, 10)})`,
      desc: `Generated ${rows}×${cols} (${diff}) puzzle — BFS verified solvable!`,
      grid,
      start,
      isProcedural: true,
      hasBossTurret: !!mech.boss,
      twinBot: !!mech.twinbot,
    };

    const solved = solveLevelBFS(levelObj);
    if (solved.solvable) {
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
  }

  // Fallback مضمون 100% إذا لم ينجح الحظ في 28 محاولة
  const fallback = {
    id: `gen_${seed}`,
    seed,
    world: 2,
    title: `Puzzle (${seed.slice(0, 10)})`,
    desc: 'Guaranteed-solvable fallback puzzle.',
    grid: [
      [1, 1, 1, 4, 3],
      [1, 0, 0, 0, 1],
      [1, 0, 1, 0, 1],
      [0, 0, 0, 0, 1],
      [0, 1, 1, 1, 1],
    ],
    start: { r: 4, c: 0, dir: 3 },
    par: 5,
    optOps: 11,
  };
  const fbSol = solveLevelBFS(fallback);
  if (fbSol.solvable) {
    const comp = compressActionsToBlocks(fbSol.actions);
    fallback.par = countCompressedBlocks(comp);
    fallback.optOps = fbSol.ops;
    fallback.solutions = [
      { id: 'fastest', title: '⚡ Fastest Path', blocks: fbSol.actions.map((a) => ({ type: a })), ops: fbSol.ops, blockCount: fbSol.actions.length },
      { id: 'compact', title: '🧩 Compact Loop Solution', blocks: comp, ops: fbSol.ops, blockCount: countCompressedBlocks(comp) },
    ];
  }
  return fallback;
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
  if (typeof playCustomLevelObject === 'function') {
    playCustomLevelObject(lvl);
  } else {
    isCustomLevelActive = true;
    activeLevelData = lvl;
    setMode('play');
    resetBoardState();
    renderGrid();
    sync3DBoard(true);
  }
  showToast(`✨ ${lvl.seed} • 🧩 ${lvl.par} • ⚡ ${lvl.optOps}`, 2600);
  playSound('gem');
}

function openSolutionsViewerModal() {
  const lvl = activeLevelData;
  if (!lvl) return;
  let solutions = lvl.solutions;
  if (!solutions || solutions.length === 0) {
    const solved = solveLevelBFS(lvl);
    if (!solved.solvable) {
      showToast('⚠️ No automatic BFS solution found for this custom layout.', 2400);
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
