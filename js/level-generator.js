/**
 * Robot Coder Adventure — Verified Procedural Level Generator & Solutions Engine (v48)
 */
(function (globalScope) {
  'use strict';

  const DIR_DELTAS = [
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
    { dr: -1, dc: 0 },
  ];

  const TILE = {
    FLOOR: 0, WALL: 1, PIT: 2, GOAL: 3, GEM: 4, SWITCH: 5, LASER: 6,
    KEY: 7, DOOR: 8, PORTAL: 9, ICE: 10, CRACKED: 11,
    BRIDGE_H: 12, BRIDGE_V: 13, SPINNER: 14,
    ILASER_CLOSED: 15, ILASER_OPEN: 16, BOOTS: 17,
    JETPACK: 21, LAND_PAD: 22,
  };

  const VALID_GENERATOR_MECHANICS = [
    'gems', 'pits', 'boots', 'switchLaser', 'keyDoor',
    'portals', 'ice', 'cracked', 'timed', 'spinner', 'jetpack',
  ];

  function hashSeedToUint32(seedInput) {
    const str = String(seedInput === undefined || seedInput === null ? Date.now() : seedInput);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createPRNG(seedInput) {
    let a = hashSeedToUint32(seedInput);
    return function nextRandom() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function shuffleArray(arr, rng) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function isBridgeHorizontal(tileCode, tick) {
    return tileCode === TILE.BRIDGE_H ? tick % 2 === 0 : tick % 2 === 1;
  }

  function isIntermittentLaserOpen(tileCode, tick) {
    return tileCode === TILE.ILASER_CLOSED ? tick % 2 === 1 : tick % 2 === 0;
  }

  function analyzeLevelMetadata(levelData) {
    const grid = levelData.grid;
    const rows = grid.length;
    const cols = grid[0].length;
    const gems = [];
    const crackedList = [];
    const portals = [];
    let hasBoots = false;
    let hasJetpack = false;
    let hasTimed = false;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c];
        if (t === TILE.GEM) gems.push(`${r},${c}`);
        else if (t === TILE.CRACKED) crackedList.push(`${r},${c}`);
        else if (t === TILE.PORTAL) portals.push({ r, c });
        else if (t === TILE.BOOTS) hasBoots = true;
        else if (t === TILE.JETPACK) hasJetpack = true;
        else if (t === TILE.BRIDGE_H || t === TILE.BRIDGE_V || t === TILE.ILASER_CLOSED || t === TILE.ILASER_OPEN) {
          hasTimed = true;
        }
      }
    }

    const gemIdx = {};
    gems.slice(0, 24).forEach((k, i) => { gemIdx[k] = i; });
    const targetGemMask = (1 << Math.min(gems.length, 24)) - 1;

    const crackIdx = {};
    crackedList.slice(0, 24).forEach((k, i) => { crackIdx[k] = i; });

    return {
      rows, cols, gems, gemIdx, targetGemMask,
      crackedList, crackIdx, portals, hasBoots, hasJetpack, hasTimed,
    };
  }

  function tileAtState(grid, meta, r, c, crackedMask) {
    const base = grid[r][c];
    if (base === TILE.CRACKED) {
      const ci = meta.crackIdx[`${r},${c}`];
      if (ci !== undefined && (crackedMask & (1 << ci))) return TILE.PIT;
    }
    return base;
  }

  function isCellBlockedSim(grid, meta, r, c, dir, tick, key, las, crackedMask, flying) {
    if (r < 0 || r >= meta.rows || c < 0 || c >= meta.cols) return true;
    if (flying) return false;
    const t = tileAtState(grid, meta, r, c, crackedMask);
    if (t === TILE.WALL || t === 26) return true;
    if (t === TILE.LASER && !las) return true;
    if (t === TILE.DOOR && !key) return true;
    if (t === TILE.BRIDGE_H || t === TILE.BRIDGE_V) {
      const horiz = isBridgeHorizontal(t, tick);
      const movingHoriz = dir === 0 || dir === 2;
      if (horiz !== movingHoriz) return true;
    }
    if (t === TILE.ILASER_CLOSED || t === TILE.ILASER_OPEN) {
      if (!isIntermittentLaserOpen(t, tick)) return true;
    }
    return false;
  }

  function isCellSafeToWalkSim(grid, meta, r, c, dir, tick, key, las, crackedMask, flying) {
    if (isCellBlockedSim(grid, meta, r, c, dir, tick, key, las, crackedMask, flying)) return false;
    if (flying) return true;
    return tileAtState(grid, meta, r, c, crackedMask) !== TILE.PIT;
  }

  function stepState(grid, meta, state, action) {
    const d = DIR_DELTAS[state.dir];
    const curTile = tileAtState(grid, meta, state.r, state.c, state.cm);

    if (action === 'turn_left') {
      return { ...state, dir: (state.dir + 3) % 4, tick: state.tick + 1, ops: state.ops + 1 };
    }
    if (action === 'turn_right') {
      return { ...state, dir: (state.dir + 1) % 4, tick: state.tick + 1, ops: state.ops + 1 };
    }
    if (action === 'wait') {
      const nd = !state.fly && curTile === TILE.SPINNER ? (state.dir + 1) % 4 : state.dir;
      return { ...state, dir: nd, tick: state.tick + 1, ops: state.ops + 1 };
    }
    if (action === 'toggle_switch') {
      if (state.fly || curTile !== TILE.SWITCH) return null;
      return { ...state, las: state.las ? 0 : 1, tick: state.tick + 1, ops: state.ops + 1 };
    }
    if (action === 'fly_toggle') {
      if (!state.jp) return null;
      if (!state.fly) return { ...state, fly: 1, tick: state.tick + 1, ops: state.ops + 1 };
      if (curTile !== TILE.LAND_PAD) return null;
      return { ...state, fly: 0, tick: state.tick + 1, ops: state.ops + 1 };
    }

    const finishLanding = (prevR, prevC, nr, nc, nd) => {
      let nkey = state.key, nlas = state.las, njmp = state.jmp, njp = state.jp, ngm = state.gm, ncm = state.cm;
      if (state.fly) {
        return { r: nr, c: nc, dir: nd, tick: state.tick + 1, key: nkey, las: nlas, jmp: njmp, jp: njp, fly: 1, gm: ngm, cm: ncm, ops: state.ops + 1 };
      }
      if ((prevR !== nr || prevC !== nc) && grid[prevR][prevC] === TILE.CRACKED) {
        const ci = meta.crackIdx[`${prevR},${prevC}`];
        if (ci !== undefined) ncm |= 1 << ci;
      }
      let t = tileAtState(grid, meta, nr, nc, ncm);
      if (t === TILE.PIT) return null;
      if (t === TILE.GEM && meta.gemIdx[`${nr},${nc}`] !== undefined) ngm |= 1 << meta.gemIdx[`${nr},${nc}`];
      if (t === TILE.KEY) nkey = 1;
      if (t === TILE.BOOTS) njmp = 1;
      if (t === TILE.JETPACK) njp = 1;

      if (t === TILE.ICE) {
        const sd = DIR_DELTAS[nd];
        let guard = 0;
        while (tileAtState(grid, meta, nr, nc, ncm) === TILE.ICE && guard < 20) {
          guard++;
          const sr = nr + sd.dr, sc = nc + sd.dc;
          if (isCellBlockedSim(grid, meta, sr, sc, nd, state.tick, nkey, nlas, ncm, 0)) break;
          nr = sr; nc = sc;
          const nt = tileAtState(grid, meta, nr, nc, ncm);
          if (nt === TILE.PIT) return null;
          if (nt === TILE.GEM && meta.gemIdx[`${nr},${nc}`] !== undefined) ngm |= 1 << meta.gemIdx[`${nr},${nc}`];
          if (nt === TILE.KEY) nkey = 1;
          if (nt === TILE.BOOTS) njmp = 1;
          if (nt === TILE.PORTAL || nt === TILE.GOAL || nt === TILE.SPINNER) break;
        }
        t = tileAtState(grid, meta, nr, nc, ncm);
      }

      if (t === TILE.PORTAL && meta.portals.length >= 2) {
        const other = meta.portals.find((p) => p.r !== nr || p.c !== nc);
        if (other) { nr = other.r; nc = other.c; }
      }
      if (tileAtState(grid, meta, nr, nc, ncm) === TILE.SPINNER) nd = (nd + 1) % 4;

      return { r: nr, c: nc, dir: nd, tick: state.tick + 1, key: nkey, las: nlas, jmp: njmp, jp: njp, fly: 0, gm: ngm, cm: ncm, ops: state.ops + 1 };
    };

    if (action === 'move_forward') {
      const mr = state.r + d.dr, mc = state.c + d.dc;
      if (isCellBlockedSim(grid, meta, mr, mc, state.dir, state.tick, state.key, state.las, state.cm, state.fly)) return null;
      return finishLanding(state.r, state.c, mr, mc, state.dir);
    }

    if (action === 'jump_forward') {
      if (state.fly || !state.jmp) return null;
      if (curTile === TILE.BRIDGE_H || curTile === TILE.BRIDGE_V || curTile === TILE.SPINNER || curTile === 18 || curTile === 19 || curTile === 20) return null;
      const mr = state.r + d.dr, mc = state.c + d.dc;
      if (mr < 0 || mr >= meta.rows || mc < 0 || mc >= meta.cols) return null;
      const mid = tileAtState(grid, meta, mr, mc, state.cm);
      // مطابق 100% لـ validateJump() في engine.js: القفز فوق فجوة مائية فقط (TILE.PIT === 2)!
      if (mid !== TILE.PIT) return null;
      const jr = state.r + d.dr * 2, jc = state.c + d.dc * 2;
      if (jr < 0 || jr >= meta.rows || jc < 0 || jc >= meta.cols) return null;
      const land = tileAtState(grid, meta, jr, jc, state.cm);
      if (land === TILE.BRIDGE_H || land === TILE.BRIDGE_V || land === TILE.SPINNER || land === 18 || land === 19 || land === 20) return null;
      if (isCellBlockedSim(grid, meta, jr, jc, state.dir, state.tick, state.key, state.las, state.cm, 0)) return null;
      return finishLanding(state.r, state.c, jr, jc, state.dir);
    }

    return null;
  }

  function isWinState(grid, meta, state) {
    return !state.fly && tileAtState(grid, meta, state.r, state.c, state.cm) === TILE.GOAL && state.gm === meta.targetGemMask;
  }

  function createInitialState(levelData, meta) {
    return {
      r: levelData.start.r, c: levelData.start.c, dir: levelData.start.dir || 0,
      tick: 0, key: 0, las: 0, jmp: !meta.hasBoots && !meta.hasJetpack ? 1 : 0,
      jp: 0, fly: 0, gm: 0, cm: 0, ops: 0,
    };
  }

  function solveLevelBFS(levelData, maxStates = 45000) {
    if (!levelData || !Array.isArray(levelData.grid) || levelData.grid.length === 0) {
      return { solvable: false, actions: [], optOps: 0, visitedCount: 0 };
    }
    const grid = levelData.grid;
    const meta = analyzeLevelMetadata(levelData);
    const startState = createInitialState(levelData, meta);
    let hasGoal = false;
    for (let r = 0; r < meta.rows; r++) {
      for (let c = 0; c < meta.cols; c++) if (grid[r][c] === TILE.GOAL) hasGoal = true;
    }
    if (!hasGoal) return { solvable: false, actions: [], optOps: 0, visitedCount: 0 };

    const stateSig = (s) =>
      `${s.r},${s.c},${s.dir},${meta.hasTimed ? s.tick & 1 : 0},${s.key},${s.las},${s.jmp},${s.jp},${s.fly},${s.gm},${s.cm}`;

    const queue = [{ state: startState, parentIdx: -1, action: null }];
    const visited = new Set([stateSig(startState)]);
    let head = 0;

    while (head < queue.length && head < maxStates) {
      const node = queue[head];
      const s = node.state;
      if (isWinState(grid, meta, s)) {
        const actions = [];
        let curIdx = head;
        while (curIdx > 0) {
          actions.push(queue[curIdx].action);
          curIdx = queue[curIdx].parentIdx;
        }
        actions.reverse();
        return { solvable: true, actions, optOps: Math.max(1, actions.length), visitedCount: head + 1 };
      }

      const curTile = tileAtState(grid, meta, s.r, s.c, s.cm);
      const candidates = ['move_forward', 'turn_left', 'turn_right'];
      if (s.jmp && !s.fly) candidates.push('jump_forward');
      if (!s.fly && curTile === TILE.SWITCH) candidates.push('toggle_switch');
      if (s.jp) candidates.push('fly_toggle');
      if (meta.hasTimed || (!s.fly && curTile === TILE.SPINNER)) candidates.push('wait');

      for (let i = 0; i < candidates.length; i++) {
        const nextS = stepState(grid, meta, s, candidates[i]);
        if (!nextS) continue;
        const sig = stateSig(nextS);
        if (!visited.has(sig)) {
          visited.add(sig);
          queue.push({ state: nextS, parentIdx: head, action: candidates[i] });
        }
      }
      head++;
    }
    return { solvable: false, actions: [], optOps: 0, visitedCount: head };
  }

  function verifySolutionExactReplay(levelData, actions) {
    if (!Array.isArray(actions) || actions.length === 0) return false;
    const grid = levelData.grid;
    const meta = analyzeLevelMetadata(levelData);
    let state = createInitialState(levelData, meta);
    for (let i = 0; i < actions.length; i++) {
      state = stepState(grid, meta, state, actions[i]);
      if (!state) return false;
      if (isWinState(grid, meta, state)) return true;
    }
    return isWinState(grid, meta, state);
  }

  function countBlocksRecursive(blocks) {
    if (!Array.isArray(blocks)) return 0;
    let total = 0;
    for (let i = 0; i < blocks.length; i++) {
      total += 1;
      if (blocks[i].children) total += countBlocksRecursive(blocks[i].children);
    }
    return total;
  }

  function checkConditionSim(grid, meta, state, cond) {
    const d = DIR_DELTAS[state.dir];
    const nr = state.r + d.dr, nc = state.c + d.dc;
    const inBounds = nr >= 0 && nr < meta.rows && nc >= 0 && nc < meta.cols;
    if (cond === 'on_switch') return !state.fly && tileAtState(grid, meta, state.r, state.c, state.cm) === TILE.SWITCH;
    if (cond === 'on_spinner') return !state.fly && tileAtState(grid, meta, state.r, state.c, state.cm) === TILE.SPINNER;
    if (cond === 'pit') return !state.fly && inBounds && tileAtState(grid, meta, nr, nc, state.cm) === TILE.PIT;
    if (cond === 'blocked') return !isCellSafeToWalkSim(grid, meta, nr, nc, state.dir, state.tick, state.key, state.las, state.cm, state.fly);
    if (cond === 'path_open') return isCellSafeToWalkSim(grid, meta, nr, nc, state.dir, state.tick, state.key, state.las, state.cm, state.fly);
    return false;
  }

  function simulateBlocksOnLevel(levelData, mainBlocks, f1Blocks = []) {
    const grid = levelData.grid;
    const meta = analyzeLevelMetadata(levelData);
    let state = createInitialState(levelData, meta);
    let ops = 0, budget = 0, failed = false;
    const MAX_BUDGET = 420;

    function runList(list, depth) {
      if (depth > 10 || failed || isWinState(grid, meta, state)) return;
      for (let i = 0; i < list.length; i++) {
        if (failed || isWinState(grid, meta, state)) return;
        if (++budget > MAX_BUDGET) { failed = true; return; }
        const b = list[i];
        if (b.type === 'repeat') {
          const times = Math.max(1, Math.min(20, Number(b.count) || 1));
          for (let t = 0; t < times; t++) {
            if (failed || isWinState(grid, meta, state)) return;
            runList(b.children || [], depth + 1);
          }
        } else if (b.type === 'repeat_until_goal') {
          let guard = 0;
          while (!failed && !isWinState(grid, meta, state) && guard < 110) {
            guard++;
            if (!b.children || b.children.length === 0) { failed = true; return; }
            runList(b.children, depth + 1);
          }
          if (!isWinState(grid, meta, state) && guard >= 110) { failed = true; return; }
        } else if (b.type === 'if_cond') {
          ops++;
          if (checkConditionSim(grid, meta, state, b.condition)) runList(b.children || [], depth + 1);
        } else if (b.type === 'call_f1') {
          if (!f1Blocks || f1Blocks.length === 0) { failed = true; return; }
          runList(f1Blocks, depth + 1);
        } else if (b.type === 'move_if_possible') {
          ops++;
          const d = DIR_DELTAS[state.dir];
          if (isCellSafeToWalkSim(grid, meta, state.r + d.dr, state.c + d.dc, state.dir, state.tick, state.key, state.las, state.cm, state.fly)) {
            const ns = stepState(grid, meta, state, 'move_forward');
            if (!ns) { failed = true; return; }
            state = ns; ops++;
          }
        } else if (b.type === 'if_blocked_right') {
          ops++;
          const d = DIR_DELTAS[state.dir];
          if (!isCellSafeToWalkSim(grid, meta, state.r + d.dr, state.c + d.dc, state.dir, state.tick, state.key, state.las, state.cm, state.fly)) {
            state = stepState(grid, meta, state, 'turn_right'); ops++;
          }
        } else if (b.type === 'if_blocked_left') {
          ops++;
          const d = DIR_DELTAS[state.dir];
          if (!isCellSafeToWalkSim(grid, meta, state.r + d.dr, state.c + d.dc, state.dir, state.tick, state.key, state.las, state.cm, state.fly)) {
            state = stepState(grid, meta, state, 'turn_left'); ops++;
          }
        } else if (b.type === 'if_pit_jump') {
          ops++;
          if (checkConditionSim(grid, meta, state, 'pit') && state.jmp) {
            const ns = stepState(grid, meta, state, 'jump_forward');
            if (!ns) { failed = true; return; }
            state = ns; ops++;
          }
        } else if (b.type === 'wait_until_open') {
          ops++;
          let waited = 0;
          while (waited < 4) {
            const d = DIR_DELTAS[state.dir];
            const nr = state.r + d.dr, nc = state.c + d.dc;
            if (isCellSafeToWalkSim(grid, meta, nr, nc, state.dir, state.tick, state.key, state.las, state.cm, state.fly)) break;
            const inB = nr >= 0 && nr < meta.rows && nc >= 0 && nc < meta.cols;
            const front = inB ? tileAtState(grid, meta, nr, nc, state.cm) : -1;
            const isTimedFront = front === TILE.BRIDGE_H || front === TILE.BRIDGE_V || front === TILE.ILASER_CLOSED || front === TILE.ILASER_OPEN;
            const isOnSpinner = !state.fly && tileAtState(grid, meta, state.r, state.c, state.cm) === TILE.SPINNER;
            if (!isTimedFront && !isOnSpinner) break;
            waited++; ops++;
            state = stepState(grid, meta, state, 'wait');
          }
        } else {
          const mapped = b.type === 'use_jetpack' ? 'fly_toggle' : b.type;
          const ns = stepState(grid, meta, state, mapped);
          if (!ns) { failed = true; return; }
          state = ns; ops++;
        }
      }
    }

    runList(mainBlocks, 0);
    return {
      won: !failed && isWinState(grid, meta, state),
      ops,
      blocksUsed: countBlocksRecursive(mainBlocks) + countBlocksRecursive(f1Blocks),
    };
  }

  function actionToBlockType(action) {
    if (action === 'fly_toggle') {
      if (typeof globalScope.BLOCK_META === 'object' && globalScope.BLOCK_META) {
        if (globalScope.BLOCK_META.fly_toggle) return 'fly_toggle';
        if (globalScope.BLOCK_META.use_jetpack) return 'use_jetpack';
      }
      return 'fly_toggle';
    }
    return action;
  }

  function compressActionsToBlocksDP(actions) {
    const n = actions.length;
    if (n === 0) return [];
    const mapped = actions.map(actionToBlockType);
    if (n > 45) {
      const out = [];
      let i = 0;
      while (i < n) {
        let j = i + 1;
        while (j < n && mapped[j] === mapped[i] && j - i < 20) j++;
        if (j - i >= 3) out.push({ type: 'repeat', count: j - i, children: [{ type: mapped[i] }] });
        else for (let k = i; k < j; k++) out.push({ type: mapped[k] });
        i = j;
      }
      return out;
    }

    const memo = new Map();
    function solveRange(l, r) {
      const key = `${l},${r}`;
      if (memo.has(key)) return memo.get(key);
      const len = r - l;
      if (len === 1) {
        const res = { cost: 1, blocks: [{ type: mapped[l] }] };
        memo.set(key, res);
        return res;
      }
      let best = { cost: len, blocks: mapped.slice(l, r).map((t) => ({ type: t })) };
      for (let p = 1; p <= Math.floor(len / 2); p++) {
        if (len % p !== 0) continue;
        const times = len / p;
        if (times < 2 || times > 20) continue;
        let periodic = true;
        for (let i = l + p; i < r; i++) {
          if (mapped[i] !== mapped[l + ((i - l) % p)]) { periodic = false; break; }
        }
        if (periodic) {
          const inner = solveRange(l, l + p);
          if (1 + inner.cost < best.cost) {
            best = { cost: 1 + inner.cost, blocks: [{ type: 'repeat', count: times, children: inner.blocks }] };
          }
        }
      }
      for (let k = l + 1; k < r; k++) {
        const leftRes = solveRange(l, k);
        if (leftRes.cost >= best.cost) continue;
        const rightRes = solveRange(k, r);
        if (leftRes.cost + rightRes.cost < best.cost) {
          best = { cost: leftRes.cost + rightRes.cost, blocks: leftRes.blocks.concat(rightRes.blocks) };
        }
      }
      memo.set(key, best);
      return best;
    }
    return solveRange(0, n).blocks;
  }

  function tryBuildFunctionF1Solution(actions) {
    if (actions.length < 6) return null;
    const mapped = actions.map(actionToBlockType);
    let bestPattern = null, bestScore = 0;
    for (let patLen = 2; patLen <= Math.min(5, Math.floor(mapped.length / 2)); patLen++) {
      for (let i = 0; i <= mapped.length - patLen; i++) {
        const pat = mapped.slice(i, i + patLen);
        const patKey = pat.join('|');
        let count = 0, idx = 0;
        while (idx <= mapped.length - patLen) {
          if (mapped.slice(idx, idx + patLen).join('|') === patKey) { count++; idx += patLen; }
          else idx++;
        }
        const saved = (patLen - 1) * count - patLen;
        if (count >= 2 && saved > bestScore) { bestScore = saved; bestPattern = pat; }
      }
    }
    if (!bestPattern) return null;
    const patLen = bestPattern.length, patKey = bestPattern.join('|');
    const replaced = [];
    let idx = 0;
    while (idx < mapped.length) {
      if (idx <= mapped.length - patLen && mapped.slice(idx, idx + patLen).join('|') === patKey) {
        replaced.push('call_f1'); idx += patLen;
      } else { replaced.push(mapped[idx]); idx++; }
    }
    return { mainBlocks: compressActionsToBlocksDP(replaced), f1Blocks: compressActionsToBlocksDP(bestPattern) };
  }

  function findSmartAILoopSolution(levelData) {
    const meta = analyzeLevelMetadata(levelData);
    if (meta.hasJetpack) return null;
    const hasSwitch = levelData.grid.some((row) => row.includes(TILE.SWITCH));
    const hasPit = levelData.grid.some((row) => row.includes(TILE.PIT));
    const hasSpinner = levelData.grid.some((row) => row.includes(TILE.SPINNER));
    const templates = [];
    const turnBlocks = ['if_blocked_right', 'if_blocked_left'];

    for (let t = 0; t < turnBlocks.length; t++) {
      const turnDir = turnBlocks[t];
      const swTurn = turnDir === 'if_blocked_right' ? 'turn_right' : 'turn_left';
      const bodyBase = [];
      if (hasPit) bodyBase.push({ type: 'if_pit_jump' });
      if (meta.hasTimed) bodyBase.push({ type: 'wait_until_open' });
      bodyBase.push({ type: 'move_if_possible' });
      if (hasSwitch) {
        bodyBase.push({ type: 'if_cond', condition: 'on_switch', children: [{ type: 'toggle_switch' }, { type: swTurn }] });
      }
      bodyBase.push({ type: turnDir });
      templates.push([{ type: 'repeat_until_goal', children: bodyBase }]);
      if (hasSpinner) {
        const bodySpin = bodyBase.slice();
        bodySpin.splice(bodySpin.length - 1, 0, { type: 'if_cond', condition: 'on_spinner', children: [{ type: 'wait' }, { type: 'wait' }] });
        templates.push([{ type: 'repeat_until_goal', children: bodySpin }]);
      }
    }
    if (meta.hasTimed || hasPit) {
      const straightBody = [];
      if (hasPit) straightBody.push({ type: 'if_pit_jump' });
      if (meta.hasTimed) straightBody.push({ type: 'wait_until_open' });
      straightBody.push({ type: 'move_forward' });
      templates.push([{ type: 'repeat_until_goal', children: straightBody }]);
    }

    let best = null;
    for (let i = 0; i < templates.length; i++) {
      const sim = simulateBlocksOnLevel(levelData, templates[i], []);
      if (sim.won && (!best || sim.blocksUsed < best.blocksUsed || (sim.blocksUsed === best.blocksUsed && sim.ops < best.ops))) {
        best = { kind: 'smart_ai', title: '🧠 Smart AI Loop', mainBlocks: templates[i], f1Blocks: [], blocksUsed: sim.blocksUsed, ops: sim.ops };
      }
    }
    return best;
  }

  function findPossibleSolutions(levelData) {
    const bfs = solveLevelBFS(levelData);
    if (!bfs.solvable || !verifySolutionExactReplay(levelData, bfs.actions)) {
      return { solvable: false, solutions: [], optOps: 0, par: 4 };
    }
    const solutions = [];
    const seenSigs = new Set();
    const addVerifiedSolution = (candidate) => {
      if (!candidate) return;
      const sim = simulateBlocksOnLevel(levelData, candidate.mainBlocks, candidate.f1Blocks || []);
      if (!sim.won) return;
      const sig = JSON.stringify({ m: candidate.mainBlocks, f: candidate.f1Blocks || [] });
      if (seenSigs.has(sig)) return;
      seenSigs.add(sig);
      solutions.push({ ...candidate, blocksUsed: sim.blocksUsed, ops: sim.ops });
    };

    addVerifiedSolution({ kind: 'fastest_compressed', title: '⚡ Fastest Compressed', mainBlocks: compressActionsToBlocksDP(bfs.actions), f1Blocks: [], rawActions: bfs.actions });
    const smartSol = findSmartAILoopSolution(levelData);
    if (smartSol) addVerifiedSolution(smartSol);
    const f1Sol = tryBuildFunctionF1Solution(bfs.actions);
    if (f1Sol) addVerifiedSolution({ kind: 'function_f1', title: '🧩 Function F1', mainBlocks: f1Sol.mainBlocks, f1Blocks: f1Sol.f1Blocks });
    if (bfs.actions.length <= 16) {
      addVerifiedSolution({ kind: 'direct_steps', title: '📝 Step-by-Step', mainBlocks: bfs.actions.map((a) => ({ type: actionToBlockType(a) })), f1Blocks: [], rawActions: bfs.actions });
    }

    const minBlocks = solutions.reduce((acc, s) => Math.min(acc, s.blocksUsed), bfs.actions.length);
    const minOps = solutions.reduce((acc, s) => Math.min(acc, s.ops), bfs.optOps);
    return { solvable: true, optOps: Math.min(bfs.optOps, minOps), par: Math.max(2, minBlocks), rawActions: bfs.actions, solutions };
  }

  function inBounds(r, c, rows, cols) { return r >= 0 && r < rows && c >= 0 && c < cols; }
  function dirBetween(a, b) {
    const dr = b.r - a.r, dc = b.c - a.c;
    for (let d = 0; d < 4; d++) if (DIR_DELTAS[d].dr === dr && DIR_DELTAS[d].dc === dc) return d;
    return 0;
  }
  function isCollinear3(a, b, c) { return (a.r === b.r && b.r === c.r) || (a.c === b.c && b.c === c.c); }

  function carveMainSpine(rows, cols, rng, minLen, maxLen) {
    const starts = [
      { r: rows - 1, c: 0 }, { r: rows - 2, c: 0 }, { r: Math.floor(rows / 2), c: 0 },
      { r: 0, c: 0 }, { r: rows - 1, c: Math.floor(cols / 2) },
    ];
    const startCell = starts[randInt(rng, 0, starts.length - 1)];
    let bestPath = [startCell];
    for (let tries = 0; tries < 24; tries++) {
      const path = [startCell];
      const inPath = new Set([`${startCell.r},${startCell.c}`]);
      let lastDir = -1;
      while (path.length < maxLen) {
        const cur = path[path.length - 1];
        const validNext = [];
        for (let d = 0; d < 4; d++) {
          const nr = cur.r + DIR_DELTAS[d].dr, nc = cur.c + DIR_DELTAS[d].dc;
          if (!inBounds(nr, nc, rows, cols) || inPath.has(`${nr},${nc}`)) continue;
          let adj = 0;
          for (let ad = 0; ad < 4; ad++) if (inPath.has(`${nr + DIR_DELTAS[ad].dr},${nc + DIR_DELTAS[ad].dc}`)) adj++;
          if (adj === 1) {
            const weight = d === lastDir ? 2 : 1;
            for (let w = 0; w < weight; w++) validNext.push({ r: nr, c: nc, dir: d });
          }
        }
        if (validNext.length === 0) break;
        const pick = validNext[randInt(rng, 0, validNext.length - 1)];
        path.push({ r: pick.r, c: pick.c });
        inPath.add(`${pick.r},${pick.c}`);
        lastDir = pick.dir;
      }
      if (path.length > bestPath.length) bestPath = path;
      if (bestPath.length >= minLen) break;
    }
    return bestPath;
  }

  function carveSideBranch(grid, occupiedSet, anchor, maxLen, rng) {
    const rows = grid.length, cols = grid[0].length;
    const dirs = shuffleArray([0, 1, 2, 3], rng);
    for (let i = 0; i < dirs.length; i++) {
      const d = dirs[i];
      const r1 = anchor.r + DIR_DELTAS[d].dr, c1 = anchor.c + DIR_DELTAS[d].dc;
      if (!inBounds(r1, c1, rows, cols) || occupiedSet.has(`${r1},${c1}`)) continue;
      let adj = 0;
      for (let ad = 0; ad < 4; ad++) if (occupiedSet.has(`${r1 + DIR_DELTAS[ad].dr},${c1 + DIR_DELTAS[ad].dc}`)) adj++;
      if (adj !== 1) continue;
      const branch = [{ r: r1, c: c1 }];
      const localSet = new Set(occupiedSet);
      localSet.add(`${r1},${c1}`);
      let cur = { r: r1, c: c1 };
      while (branch.length < maxLen) {
        const nr = cur.r + DIR_DELTAS[d].dr, nc = cur.c + DIR_DELTAS[d].dc;
        if (!inBounds(nr, nc, rows, cols) || localSet.has(`${nr},${nc}`)) break;
        let adj2 = 0;
        for (let ad = 0; ad < 4; ad++) if (localSet.has(`${nr + DIR_DELTAS[ad].dr},${nc + DIR_DELTAS[ad].dc}`)) adj2++;
        if (adj2 !== 1) break;
        cur = { r: nr, c: nc };
        branch.push(cur);
        localSet.add(`${nr},${nc}`);
      }
      branch.forEach((cell) => { grid[cell.r][cell.c] = TILE.FLOOR; occupiedSet.add(`${cell.r},${cell.c}`); });
      return branch;
    }
    return null;
  }

  function buildCandidateLevel(opts, rng) {
    const size = Math.max(5, Math.min(8, Number(opts.size) || 6));
    const difficulty = opts.difficulty || 'medium';
    const mech = opts.mechanics || {};
    const grid = Array.from({ length: size }, () => Array(size).fill(TILE.WALL));

    const minSpine = difficulty === 'easy' ? Math.max(4, size + 1) : difficulty === 'hard' ? Math.min(size * size - 6, size * 2 + 4) : Math.min(size * size - 6, size * 2);
    const maxSpine = Math.min(size * size - 4, minSpine + (difficulty === 'easy' ? 3 : 6));
    const spine = carveMainSpine(size, size, rng, minSpine, maxSpine);
    if (spine.length < 4) return null;

    const occupied = new Set();
    spine.forEach((cell) => { grid[cell.r][cell.c] = TILE.FLOOR; occupied.add(`${cell.r},${cell.c}`); });
    const startCell = spine[0], goalCell = spine[spine.length - 1];
    grid[goalCell.r][goalCell.c] = TILE.GOAL;
    const startDir = dirBetween(spine[0], spine[1]);
    const locked = new Set([0, spine.length - 1]);
    const branchCells = [];
    let maxBranchAnchorIdx = 0;

    if (mech.portals && spine.length >= 6) {
      const m = Math.floor(spine.length / 2);
      if (!locked.has(m - 1) && !locked.has(m) && !locked.has(m + 1)) {
        grid[spine[m - 1].r][spine[m - 1].c] = TILE.PORTAL;
        grid[spine[m].r][spine[m].c] = TILE.WALL;
        grid[spine[m + 1].r][spine[m + 1].c] = TILE.PORTAL;
        locked.add(m - 1); locked.add(m); locked.add(m + 1);
      }
    }

    if (mech.jetpack) {
      const segs = [];
      for (let i = 2; i <= spine.length - 3; i++) {
        if (!locked.has(i - 1) && !locked.has(i) && !locked.has(i + 1) && isCollinear3(spine[i - 1], spine[i], spine[i + 1])) segs.push(i);
      }
      if (segs.length > 0) {
        const pick = segs[randInt(rng, 0, segs.length - 1)];
        grid[spine[pick - 1].r][spine[pick - 1].c] = TILE.JETPACK;
        grid[spine[pick].r][spine[pick].c] = TILE.WALL;
        grid[spine[pick + 1].r][spine[pick + 1].c] = TILE.LAND_PAD;
        locked.add(pick - 1); locked.add(pick); locked.add(pick + 1);
      }
    }

    if (mech.keyDoor) {
      const doorCands = [];
      for (let i = Math.max(2, Math.floor(spine.length * 0.45)); i <= spine.length - 2; i++) {
        if (!locked.has(i) && grid[spine[i].r][spine[i].c] === TILE.FLOOR) doorCands.push(i);
      }
      if (doorCands.length > 0) {
        const doorIdx = doorCands[randInt(rng, 0, doorCands.length - 1)];
        let placedKey = false;
        const anchors = [];
        for (let j = 1; j < doorIdx; j++) if (!locked.has(j) && grid[spine[j].r][spine[j].c] === TILE.FLOOR) anchors.push(j);
        const sh = shuffleArray(anchors, rng);
        for (let a = 0; a < sh.length; a++) {
          const br = carveSideBranch(grid, occupied, spine[sh[a]], difficulty === 'easy' ? 1 : 2, rng);
          if (br) {
            const leaf = br[br.length - 1];
            grid[leaf.r][leaf.c] = TILE.KEY;
            grid[spine[doorIdx].r][spine[doorIdx].c] = TILE.DOOR;
            locked.add(doorIdx); locked.add(sh[a]);
            maxBranchAnchorIdx = Math.max(maxBranchAnchorIdx, sh[a]);
            br.slice(0, -1).forEach((c) => branchCells.push(c));
            placedKey = true; break;
          }
        }
        if (!placedKey && sh.length > 0) {
          grid[spine[sh[0]].r][spine[sh[0]].c] = TILE.KEY;
          grid[spine[doorIdx].r][spine[doorIdx].c] = TILE.DOOR;
          locked.add(sh[0]); locked.add(doorIdx);
        }
      }
    }

    if (mech.switchLaser) {
      const lasCands = [];
      for (let i = Math.max(2, Math.floor(spine.length * 0.4)); i <= spine.length - 2; i++) {
        if (!locked.has(i) && grid[spine[i].r][spine[i].c] === TILE.FLOOR) lasCands.push(i);
      }
      if (lasCands.length > 0) {
        const lasIdx = lasCands[randInt(rng, 0, lasCands.length - 1)];
        let placedSw = false;
        const anchors = [];
        for (let j = 1; j < lasIdx; j++) if (!locked.has(j) && grid[spine[j].r][spine[j].c] === TILE.FLOOR) anchors.push(j);
        const sh = shuffleArray(anchors, rng);
        for (let a = 0; a < sh.length; a++) {
          const br = carveSideBranch(grid, occupied, spine[sh[a]], difficulty === 'easy' ? 1 : 2, rng);
          if (br) {
            const leaf = br[br.length - 1];
            grid[leaf.r][leaf.c] = TILE.SWITCH;
            grid[spine[lasIdx].r][spine[lasIdx].c] = TILE.LASER;
            locked.add(lasIdx); locked.add(sh[a]);
            maxBranchAnchorIdx = Math.max(maxBranchAnchorIdx, sh[a]);
            br.slice(0, -1).forEach((c) => branchCells.push(c));
            placedSw = true; break;
          }
        }
        if (!placedSw && sh.length > 0) {
          grid[spine[sh[0]].r][spine[sh[0]].c] = TILE.SWITCH;
          grid[spine[lasIdx].r][spine[lasIdx].c] = TILE.LASER;
          locked.add(sh[0]); locked.add(lasIdx);
        }
      }
    }

    if ((mech.pits || mech.boots) && !mech.jetpack) {
      const pitSegs = [];
      for (let i = 1; i <= spine.length - 2; i++) {
        if (!locked.has(i - 1) && !locked.has(i) && !locked.has(i + 1) &&
            grid[spine[i - 1].r][spine[i - 1].c] === TILE.FLOOR &&
            grid[spine[i].r][spine[i].c] === TILE.FLOOR &&
            (grid[spine[i + 1].r][spine[i + 1].c] === TILE.FLOOR || grid[spine[i + 1].r][spine[i + 1].c] === TILE.GOAL) &&
            isCollinear3(spine[i - 1], spine[i], spine[i + 1])) pitSegs.push(i);
      }
      if (pitSegs.length > 0) {
        const pitIdx = pitSegs[randInt(rng, 0, pitSegs.length - 1)];
        grid[spine[pitIdx].r][spine[pitIdx].c] = TILE.PIT;
        locked.add(pitIdx - 1); locked.add(pitIdx); locked.add(pitIdx + 1);
        if (mech.boots && pitIdx >= 2) {
          const bootAnchors = [];
          for (let j = 1; j < pitIdx - 1; j++) if (!locked.has(j) && grid[spine[j].r][spine[j].c] === TILE.FLOOR) bootAnchors.push(j);
          const sh = shuffleArray(bootAnchors, rng);
          let placedBoots = false;
          for (let a = 0; a < sh.length; a++) {
            const br = carveSideBranch(grid, occupied, spine[sh[a]], 1, rng);
            if (br) { grid[br[0].r][br[0].c] = TILE.BOOTS; locked.add(sh[a]); maxBranchAnchorIdx = Math.max(maxBranchAnchorIdx, sh[a]); placedBoots = true; break; }
          }
          if (!placedBoots && sh.length > 0) { grid[spine[sh[0]].r][spine[sh[0]].c] = TILE.BOOTS; locked.add(sh[0]); }
        }
      }
    }

    if (mech.spinner) {
      const spinCands = [];
      for (let i = 1; i <= spine.length - 2; i++) {
        if (locked.has(i) || grid[spine[i].r][spine[i].c] !== TILE.FLOOR) continue;
        if ((dirBetween(spine[i - 1], spine[i]) + 1) % 4 === dirBetween(spine[i], spine[i + 1])) spinCands.push(i);
      }
      if (spinCands.length > 0) {
        const sIdx = spinCands[randInt(rng, 0, spinCands.length - 1)];
        grid[spine[sIdx].r][spine[sIdx].c] = TILE.SPINNER; locked.add(sIdx);
      }
    }

    if (mech.ice) {
      const iceCands = [];
      for (let i = 1; i <= spine.length - 3; i++) {
        if (!locked.has(i) && !locked.has(i + 1) && grid[spine[i].r][spine[i].c] === TILE.FLOOR && grid[spine[i + 1].r][spine[i + 1].c] === TILE.FLOOR && isCollinear3(spine[i - 1], spine[i], spine[i + 1])) {
          const d = dirBetween(spine[i - 1], spine[i]);
          const ar = spine[i + 1].r + DIR_DELTAS[d].dr, ac = spine[i + 1].c + DIR_DELTAS[d].dc;
          if (!inBounds(ar, ac, size, size) || grid[ar][ac] === TILE.WALL) iceCands.push(i);
        }
      }
      if (iceCands.length > 0) {
        const iIdx = iceCands[randInt(rng, 0, iceCands.length - 1)];
        grid[spine[iIdx].r][spine[iIdx].c] = TILE.ICE; locked.add(iIdx); locked.add(iIdx + 1);
      }
    }

    if (mech.timed) {
      const timedCands = [];
      for (let i = 1; i <= spine.length - 2; i++) {
        if (locked.has(i) || grid[spine[i].r][spine[i].c] !== TILE.FLOOR) continue;
        if (grid[spine[i - 1].r][spine[i - 1].c] === TILE.PIT || grid[spine[i + 1].r][spine[i + 1].c] === TILE.PIT) continue;
        timedCands.push(i);
      }
      const timedTiles = [TILE.BRIDGE_H, TILE.BRIDGE_V, TILE.ILASER_CLOSED, TILE.ILASER_OPEN];
      shuffleArray(timedCands, rng).slice(0, difficulty === 'hard' ? 2 : 1).forEach((idx) => {
        grid[spine[idx].r][spine[idx].c] = timedTiles[randInt(rng, 0, timedTiles.length - 1)]; locked.add(idx);
      });
    }

    if (mech.cracked) {
      const crackCands = [];
      for (let i = Math.max(1, maxBranchAnchorIdx + 1); i <= spine.length - 2; i++) {
        if (!locked.has(i) && grid[spine[i].r][spine[i].c] === TILE.FLOOR) crackCands.push(i);
      }
      shuffleArray(crackCands, rng).slice(0, difficulty === 'easy' ? 1 : 2).forEach((idx) => {
        grid[spine[idx].r][spine[idx].c] = TILE.CRACKED; locked.add(idx);
      });
    }

    if (mech.gems) {
      const desiredGems = Math.max(1, Math.min(4, Number(opts.gemCount) || (difficulty === 'easy' ? 1 : 2)));
      const gemSpots = [];
      for (let i = 1; i <= spine.length - 2; i++) if (!locked.has(i) && grid[spine[i].r][spine[i].c] === TILE.FLOOR) gemSpots.push(spine[i]);
      branchCells.forEach((cell) => { if (grid[cell.r][cell.c] === TILE.FLOOR) gemSpots.push(cell); });
      shuffleArray(gemSpots, rng).slice(0, desiredGems).forEach((cell) => { grid[cell.r][cell.c] = TILE.GEM; });
    }

    return {
      id: opts.id || `gen_${hashSeedToUint32(opts.seed || Date.now()).toString(36)}`,
      world: 1, title: opts.title || '✨ Auto Generated Level',
      desc: opts.desc || '100% BFS-verified procedural puzzle!',
      seed: String(opts.seed || ''), difficulty,
      start: { r: startCell.r, c: startCell.c, dir: startDir }, grid,
    };
  }

  function buildGuaranteedConstructiveFallback(opts, rng) {
    const size = Math.max(5, Math.min(8, Number(opts.size) || 6));
    const grid = Array.from({ length: size }, () => Array(size).fill(TILE.WALL));
    const rMid = Math.floor(size / 2);
    for (let c = 0; c < size - 1; c++) grid[rMid][c] = TILE.FLOOR;
    for (let r = rMid; r >= 1; r--) grid[r][size - 1] = TILE.FLOOR;
    grid[rMid][size - 1] = TILE.FLOOR;
    grid[1][size - 1] = TILE.GOAL;
    const mech = opts.mechanics || {};
    if (mech.gems && size >= 5) grid[rMid][1] = TILE.GEM;
    if (mech.timed && size >= 5) grid[rMid][2] = TILE.ILASER_CLOSED;
    else if (mech.pits && size >= 5 && !mech.jetpack) grid[rMid][2] = TILE.PIT;
    if (mech.cracked && rMid >= 2) grid[rMid - 1][size - 1] = TILE.CRACKED;

    const level = {
      id: opts.id || `gen_fb_${randInt(rng, 1000, 9999)}`,
      world: 1, title: opts.title || '✨ Auto Generated Level',
      desc: opts.desc || '100% BFS-verified procedural puzzle!',
      seed: String(opts.seed || ''), difficulty: opts.difficulty || 'medium',
      start: { r: rMid, c: 0, dir: 0 }, grid,
    };
    const solInfo = findPossibleSolutions(level);
    level.par = solInfo.par; level.optOps = solInfo.optOps; level.verifiedSolutions = solInfo.solutions;
    return level;
  }

  function generateProceduralLevel(rawOptions = {}) {
    const seed = rawOptions.seed !== undefined && rawOptions.seed !== ''
      ? String(rawOptions.seed) : `SEED-${Date.now().toString(36)}-${Math.floor(Math.random() * 9999)}`;
    const opts = {
      size: Math.max(5, Math.min(8, Number(rawOptions.size) || 6)),
      difficulty: rawOptions.difficulty || 'medium',
      gemCount: Number(rawOptions.gemCount) || 2,
      seed, title: rawOptions.title, desc: rawOptions.desc,
      mechanics: rawOptions.mechanics || { gems: true, pits: true },
    };

    for (let attempt = 0; attempt < 40; attempt++) {
      const candidate = buildCandidateLevel(opts, createPRNG(`${seed}#${attempt}`));
      if (!candidate) continue;
      const bfs = solveLevelBFS(candidate, 35000);
      if (!bfs.solvable || bfs.actions.length < 2) continue;
      if (!verifySolutionExactReplay(candidate, bfs.actions)) continue;
      const solBundle = findPossibleSolutions(candidate);
      if (!solBundle.solvable || solBundle.solutions.length === 0) continue;
      candidate.par = solBundle.par;
      candidate.optOps = solBundle.optOps;
      candidate.verifiedSolutions = solBundle.solutions;
      return candidate;
    }
    return buildGuaranteedConstructiveFallback(opts, createPRNG(`${seed}#fallback`));
  }

  function clearCodingWorkspaceForNewLevel() {
    try {
      if (typeof globalScope.stopExecution === 'function') globalScope.stopExecution();
      if (typeof mainBlocks !== 'undefined' && Array.isArray(mainBlocks)) mainBlocks.length = 0;
      else if (Array.isArray(globalScope.mainBlocks)) globalScope.mainBlocks.length = 0;
      if (typeof f1Blocks !== 'undefined' && Array.isArray(f1Blocks)) f1Blocks.length = 0;
      else if (Array.isArray(globalScope.f1Blocks)) globalScope.f1Blocks.length = 0;
      if (typeof f2Blocks !== 'undefined' && Array.isArray(f2Blocks)) f2Blocks.length = 0;
      else if (Array.isArray(globalScope.f2Blocks)) globalScope.f2Blocks.length = 0;
      if (typeof activeTab !== 'undefined') activeTab = 'main';
      else if ('activeTab' in globalScope) globalScope.activeTab = 'main';
      if (typeof activeContainerId !== 'undefined') activeContainerId = null;
      else if ('activeContainerId' in globalScope) globalScope.activeContainerId = null;
      if (typeof activeBranch !== 'undefined') activeBranch = 'children';
      else if ('activeBranch' in globalScope) globalScope.activeBranch = 'children';
      if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = false;
      else globalScope.usedSolutionViewer = false;
      const curAct = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
      if (curAct && curAct.solutionAssisted) curAct.solutionAssisted = false;
      if (typeof globalScope.resetWorkspaceHistory === 'function') globalScope.resetWorkspaceHistory();
      if (typeof document !== 'undefined') {
        const pyEd1 = document.getElementById('python-code-editor');
        if (pyEd1) pyEd1.value = '';
        const pyEd2 = document.getElementById('interactive-python-editor');
        if (pyEd2) pyEd2.value = '';
        const pyErr = document.getElementById('interactive-python-err');
        if (pyErr) pyErr.classList.add('hidden');
        const wsMode = typeof workspaceInputMode !== 'undefined' ? workspaceInputMode : globalScope.workspaceInputMode;
        if (wsMode === 'python' || wsMode === 'algo') {
          if (typeof workspaceInputMode !== 'undefined') workspaceInputMode = 'blocks';
          else globalScope.workspaceInputMode = 'blocks';
          const wsList = document.getElementById('workspace-list');
          const pyBox = document.getElementById('interactive-python-wrap');
          const algoBox = document.getElementById('algo-mode-wrap');
          if (wsList) wsList.classList.remove('hidden');
          if (pyBox) pyBox.classList.add('hidden');
          if (algoBox) algoBox.classList.add('hidden');
          const bBtn = document.getElementById('ws-mode-blocks-btn');
          const pBtn = document.getElementById('ws-mode-python-btn');
          const aBtn = document.getElementById('ws-mode-algo-btn');
          const idleCls = 'px-2 py-1 rounded-md text-[10px] font-black text-slate-600 hover:text-slate-900 transition';
          if (bBtn) bBtn.className = 'px-2 py-1 rounded-md text-[10px] font-black bg-indigo-600 text-white shadow-sm transition';
          if (pBtn) pBtn.className = idleCls;
          if (aBtn) aBtn.className = idleCls;
        }
      }
      if (typeof globalScope.renderWorkspace === 'function') globalScope.renderWorkspace();
      if (typeof globalScope.renderLivePython === 'function') globalScope.renderLivePython();
    } catch (err) { console.error('clearCodingWorkspaceForNewLevel error:', err); }
  }

  function assignFreshBlockIds(blocks) {
    if (!Array.isArray(blocks)) return [];
    return blocks.map((b) => {
      const nextId = typeof blockIdCounter !== 'undefined'
        ? 'blk_' + blockIdCounter++
        : (typeof globalScope.blockIdCounter === 'number'
          ? 'blk_' + globalScope.blockIdCounter++
          : 'blk_sol_' + Math.random().toString(36).slice(2, 9));
      const item = { id: nextId, type: b.type };
      if (b.type === 'repeat') item.count = Math.max(1, Math.min(20, Number(b.count) || 3));
      if (b.type === 'if_cond') item.condition = b.condition || 'on_switch';
      if (Array.isArray(b.children)) item.children = assignFreshBlockIds(b.children);
      return item;
    });
  }

  function loadSolutionIntoWorkspace(solution, targetLevel = null) {
    if (!solution || !Array.isArray(solution.mainBlocks)) return false;
    try {
      if (targetLevel && Array.isArray(targetLevel.grid) && targetLevel.grid.length && typeof globalScope.playCustomLevel === 'function') {
        const gCopy = targetLevel.grid.map((r) => r.slice());
        const sCopy = { ...(targetLevel.start || { r: 0, c: 0, dir: 0 }) };
        if (typeof editorSize !== 'undefined') editorSize = gCopy.length;
        else globalScope.editorSize = gCopy.length;
        if (typeof editorGrid !== 'undefined') editorGrid = gCopy.map((r) => r.slice());
        else globalScope.editorGrid = gCopy.map((r) => r.slice());
        if (typeof editorRobot !== 'undefined') editorRobot = { ...sCopy };
        else globalScope.editorRobot = { ...sCopy };
        globalScope.playCustomLevel({
          grid: gCopy,
          start: sCopy,
          title: targetLevel.title || 'Editor Level',
          par: targetLevel.par,
          optOps: targetLevel.optOps,
        });
        const curActive = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
        if (curActive) {
          curActive.grid = gCopy.map((r) => r.slice());
          curActive.start = { ...sCopy };
          if (targetLevel.par) curActive.par = targetLevel.par;
          if (targetLevel.optOps) curActive.optOps = targetLevel.optOps;
          if (targetLevel.verifiedSolutions) curActive.verifiedSolutions = targetLevel.verifiedSolutions;
        }
      }
      clearCodingWorkspaceForNewLevel();
      // قاعدة اللعب النظيف: تسجيل البصمة القياسية للحل المحمّل ومراقبة تغييره لاحقاً
      if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = true;
      else globalScope.usedSolutionViewer = true;
      if (typeof solutionViewedForLevel !== 'undefined') solutionViewedForLevel = true;
      else globalScope.solutionViewedForLevel = true;
      recordViewedSolutionSignatures([solution]);
      const curActAfter = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
      if (curActAfter) curActAfter.solutionAssisted = true;
      const freshMain = assignFreshBlockIds(solution.mainBlocks);
      const freshF1 = assignFreshBlockIds(solution.f1Blocks || []);
      if (typeof mainBlocks !== 'undefined' && Array.isArray(mainBlocks)) mainBlocks.push(...freshMain);
      else if (Array.isArray(globalScope.mainBlocks)) globalScope.mainBlocks.push(...freshMain);
      else globalScope.mainBlocks = freshMain;
      if (typeof f1Blocks !== 'undefined' && Array.isArray(f1Blocks)) f1Blocks.push(...freshF1);
      else if (Array.isArray(globalScope.f1Blocks)) globalScope.f1Blocks.push(...freshF1);
      else globalScope.f1Blocks = freshF1;
      if (typeof globalScope.resetBoardState === 'function') globalScope.resetBoardState();
      if (typeof globalScope.renderWorkspace === 'function') globalScope.renderWorkspace();
      if (typeof globalScope.renderLivePython === 'function') globalScope.renderLivePython();
      if (typeof globalScope.renderGrid === 'function') globalScope.renderGrid();
      if (typeof globalScope.sync3DBoard === 'function') globalScope.sync3DBoard(true);
      return true;
    } catch (err) { console.error('loadSolutionIntoWorkspace error:', err); return false; }
  }

  function applyGeneratedLevelToEditor(levelData, playImmediately = false) {
    if (!levelData || !Array.isArray(levelData.grid) || !levelData.grid.length) return false;
    try {
      const clonedGrid = levelData.grid.map((row) => row.slice());
      const clonedStart = { ...levelData.start };
      const gridLen = clonedGrid.length;

      // تحديث المتغيرات المعجمية الفعلية (let في state.js / editor.js) وليس window فقط!
      if (typeof editorSize !== 'undefined') editorSize = gridLen;
      else globalScope.editorSize = gridLen;
      if (typeof editorGrid !== 'undefined') editorGrid = clonedGrid.map((r) => r.slice());
      else globalScope.editorGrid = clonedGrid.map((r) => r.slice());
      if (typeof editorRobot !== 'undefined') editorRobot = { ...clonedStart };
      else globalScope.editorRobot = { ...clonedStart };

      const sizeSel = typeof document !== 'undefined' && document.getElementById('editor-grid-size');
      if (sizeSel) sizeSel.value = String(gridLen);

      clearCodingWorkspaceForNewLevel();

      if (playImmediately && typeof globalScope.playCustomLevel === 'function') {
        globalScope.playCustomLevel({
          grid: clonedGrid.map((r) => r.slice()),
          start: { ...clonedStart },
          title: levelData.title || '✨ Auto Generated Level',
          par: levelData.par,
          optOps: levelData.optOps,
        });
        const curActive = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
        if (curActive) {
          curActive.grid = clonedGrid.map((r) => r.slice());
          curActive.start = { ...clonedStart };
          curActive.par = levelData.par;
          curActive.optOps = levelData.optOps;
          curActive.seed = levelData.seed || '';
          curActive.verifiedSolutions = levelData.verifiedSolutions;
          if (typeof globalScope.resetBoardState === 'function') globalScope.resetBoardState();
          if (typeof globalScope.updateStatusHUD === 'function') globalScope.updateStatusHUD();
          if (typeof globalScope.sync3DBoard === 'function') globalScope.sync3DBoard(true);
        }
      } else {
        if (typeof globalScope.setMode === 'function') globalScope.setMode('editor');
        if (typeof globalScope.renderGrid === 'function') globalScope.renderGrid();
        if (typeof globalScope.rebuild3DScene === 'function') globalScope.rebuild3DScene();
        else if (typeof globalScope.sync3DBoard === 'function') globalScope.sync3DBoard(true);
      }
      return true;
    } catch (err) { console.error('applyGeneratedLevelToEditor error:', err); return false; }
  }

  function formatBlocksReadable(blocks) {
    if (!Array.isArray(blocks) || blocks.length === 0) return '';
    return blocks.map((b) => {
      if (b.type === 'repeat') return `repeat(${b.count}) { ${formatBlocksReadable(b.children || [])} }`;
      if (b.type === 'repeat_until_goal') return `while(!goal) { ${formatBlocksReadable(b.children || [])} }`;
      if (b.type === 'if_cond') return `if(${b.condition}) { ${formatBlocksReadable(b.children || [])} }`;
      return b.type;
    }).join(' → ');
  }

  function runSelfTest(count = 100) {
    const sizes = [5, 6, 7, 8], diffs = ['easy', 'medium', 'hard'];
    const presets = [
      { gems: true, pits: true },
      { gems: true, switchLaser: true, keyDoor: true },
      { gems: true, pits: true, boots: true, cracked: true },
      { gems: true, portals: true, ice: true },
      { gems: true, timed: true, spinner: true },
      { gems: true, jetpack: true, timed: true },
      { gems: true, pits: true, switchLaser: true, keyDoor: true, portals: true, ice: true, timed: true, cracked: true },
    ];
    let bfsPassed = 0, replayPassed = 0, blockSimPassed = 0;
    const failures = [];
    for (let i = 0; i < count; i++) {
      const size = sizes[i % sizes.length], difficulty = diffs[i % diffs.length], mechanics = presets[i % presets.length];
      const seed = `SELFTEST-${i}-${size}-${difficulty}`;
      const lvl = generateProceduralLevel({ size, difficulty, mechanics, seed, gemCount: 2 });
      const bfs = solveLevelBFS(lvl);
      const replayOk = bfs.solvable && verifySolutionExactReplay(lvl, bfs.actions);
      const sols = findPossibleSolutions(lvl);
      const simOk = sols.solvable && sols.solutions.length > 0 && sols.solutions.every((s) => simulateBlocksOnLevel(lvl, s.mainBlocks, s.f1Blocks).won);
      if (bfs.solvable) bfsPassed++;
      if (replayOk) replayPassed++;
      if (simOk) blockSimPassed++;
      if (!bfs.solvable || !replayOk || !simOk) failures.push({ index: i, seed, size, difficulty, bfs: bfs.solvable, replayOk, simOk });
    }
    return { tested: count, bfsPassed, replayPassed, blockSimPassed, allPassed: failures.length === 0, failures };
  }

  // --- واجهات النوافذ التفاعلية في المتصفح (Auto Generator + Solutions Viewer) ---
  let lastGeneratedLevel = null;
  let lastViewedSolutions = [];

  function genT(key, fallback) {
    return (typeof globalScope.t === 'function' ? globalScope.t(key) : '') || fallback;
  }

  function refreshGeneratorModalTranslations() {
    if (typeof document === 'undefined') return;
    const modal = document.getElementById('generator-modal');
    if (!modal) return;
    const mapText = [
      ['gen-lbl-title', 'gen_title', '✨ Smart Procedural Generator'],
      ['gen-lbl-size', 'gen_grid_size', 'Grid Size'],
      ['gen-lbl-diff', 'gen_difficulty', 'Difficulty'],
      ['gen-opt-easy', 'gen_diff_easy', 'Easy'],
      ['gen-opt-medium', 'gen_diff_medium', 'Medium'],
      ['gen-opt-hard', 'gen_diff_hard', 'Hard'],
      ['gen-lbl-seed', 'gen_seed_lbl', 'Seed (optional)'],
      ['gen-lbl-gems', 'gen_m_gems', '💎 Gems'],
      ['gen-lbl-pits', 'gen_m_pits', '🌊 Pits'],
      ['gen-lbl-boots', 'gen_m_boots', '🥾 Jump Boots'],
      ['gen-lbl-sw', 'gen_m_sw', '🔘 Switch/Laser'],
      ['gen-lbl-key', 'gen_m_key', '🔑 Key/Door'],
      ['gen-lbl-portals', 'gen_m_portals', '🌀 Portals'],
      ['gen-lbl-ice', 'gen_m_ice', '❄️ Ice'],
      ['gen-lbl-cracked', 'gen_m_cracked', '🟫 Cracked'],
      ['gen-lbl-timed', 'gen_m_timed', '⏳ Bridges/Lasers'],
      ['gen-lbl-spinner', 'gen_m_spinner', '⚙️ Gears'],
      ['gen-lbl-jetpack', 'gen_m_jetpack', '🚀 Jetpack / H Pad'],
      ['gen-btn-play', 'gen_btn_play', '✨ Generate & Play'],
      ['gen-btn-rand', 'gen_btn_rand', '🎲 Random Seed'],
      ['gen-btn-editor', 'gen_btn_editor', '🛠️ Send to Level Editor'],
    ];
    mapText.forEach(([id, key, fb]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = genT(key, fb);
    });
    const seedEl = document.getElementById('gen-seed');
    if (seedEl) seedEl.placeholder = genT('gen_seed_ph', 'e.g. GENIUS-2026');
  }

  function openGeneratorModal() {
    if (typeof document === 'undefined') return;
    ensureGeneratorModal();
    refreshGeneratorModalTranslations();
    const m = document.getElementById('generator-modal');
    if (m) m.classList.remove('hidden');
    if (typeof globalScope.playSound === 'function') globalScope.playSound('click');
  }

  function closeGeneratorModal() {
    if (typeof document === 'undefined') return;
    const m = document.getElementById('generator-modal');
    if (m) m.classList.add('hidden');
  }

  function ensureGeneratorModal() {
    if (typeof document === 'undefined' || document.getElementById('generator-modal')) return;
    const div = document.createElement('div');
    div.id = 'generator-modal';
    div.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
    div.innerHTML = `
      <div class="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-l from-purple-50 to-indigo-50">
          <h3 id="gen-lbl-title" class="text-base sm:text-lg font-black text-slate-900" data-i18n="gen_title">${genT('gen_title', '✨ Smart Procedural Generator')}</h3>
          <button type="button" onclick="closeGeneratorModal()" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
        </div>
        <div class="p-4 overflow-y-auto space-y-3 text-xs custom-scroll">
          <div class="grid grid-cols-2 gap-2">
            <label class="space-y-1 font-extrabold text-slate-700">
              <span id="gen-lbl-size" data-i18n="gen_grid_size">${genT('gen_grid_size', 'Grid Size')}</span>
              <select id="gen-size" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                <option value="5">5×5</option>
                <option value="6" selected>6×6</option>
                <option value="7">7×7</option>
                <option value="8">8×8</option>
              </select>
            </label>
            <label class="space-y-1 font-extrabold text-slate-700">
              <span id="gen-lbl-diff" data-i18n="gen_difficulty">${genT('gen_difficulty', 'Difficulty')}</span>
              <select id="gen-diff" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold">
                <option id="gen-opt-easy" value="easy" data-i18n="gen_diff_easy">${genT('gen_diff_easy', 'Easy')}</option>
                <option id="gen-opt-medium" value="medium" selected data-i18n="gen_diff_medium">${genT('gen_diff_medium', 'Medium')}</option>
                <option id="gen-opt-hard" value="hard" data-i18n="gen_diff_hard">${genT('gen_diff_hard', 'Hard')}</option>
              </select>
            </label>
          </div>
          <label class="block space-y-1 font-extrabold text-slate-700">
            <span id="gen-lbl-seed" data-i18n="gen_seed_lbl">${genT('gen_seed_lbl', 'Seed (optional)')}</span>
            <input id="gen-seed" type="text" placeholder="${genT('gen_seed_ph', 'e.g. GENIUS-2026')}" data-i18n-placeholder="gen_seed_ph" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs" />
          </label>
          <div class="grid grid-cols-2 gap-1.5 font-bold text-slate-700">
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-gems" type="checkbox" checked class="accent-indigo-600" /> <span id="gen-lbl-gems" data-i18n="gen_m_gems">${genT('gen_m_gems', '💎 Gems')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-pits" type="checkbox" checked class="accent-indigo-600" /> <span id="gen-lbl-pits" data-i18n="gen_m_pits">${genT('gen_m_pits', '🌊 Pits')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-boots" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-boots" data-i18n="gen_m_boots">${genT('gen_m_boots', '🥾 Jump Boots')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-sw" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-sw" data-i18n="gen_m_sw">${genT('gen_m_sw', '🔘 Switch/Laser')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-key" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-key" data-i18n="gen_m_key">${genT('gen_m_key', '🔑 Key/Door')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-portals" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-portals" data-i18n="gen_m_portals">${genT('gen_m_portals', '🌀 Portals')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-ice" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-ice" data-i18n="gen_m_ice">${genT('gen_m_ice', '❄️ Ice')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-cracked" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-cracked" data-i18n="gen_m_cracked">${genT('gen_m_cracked', '🟫 Cracked')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-timed" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-timed" data-i18n="gen_m_timed">${genT('gen_m_timed', '⏳ Bridges/Lasers')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200"><input id="gen-m-spinner" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-spinner" data-i18n="gen_m_spinner">${genT('gen_m_spinner', '⚙️ Gears')}</span></label>
            <label class="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200 col-span-2"><input id="gen-m-jetpack" type="checkbox" class="accent-indigo-600" /> <span id="gen-lbl-jetpack" data-i18n="gen_m_jetpack">${genT('gen_m_jetpack', '🚀 Jetpack / H Pad')}</span></label>
          </div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button id="gen-btn-play" type="button" onclick="runProceduralGeneratorFromModal(false, true)" class="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black shadow transition" data-i18n="gen_btn_play">${genT('gen_btn_play', '✨ Generate & Play')}</button>
            <button id="gen-btn-rand" type="button" onclick="runProceduralGeneratorFromModal(true, true)" class="py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow transition" data-i18n="gen_btn_rand">${genT('gen_btn_rand', '🎲 Random Seed')}</button>
          </div>
          <button id="gen-btn-editor" type="button" onclick="runProceduralGeneratorFromModal(false, false)" class="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-extrabold transition" data-i18n="gen_btn_editor">${genT('gen_btn_editor', '🛠️ Send to Level Editor')}</button>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function runProceduralGeneratorFromModal(forceRandom = false, playImmediately = true) {
    const size = Number(document.getElementById('gen-size')?.value || 6);
    const difficulty = document.getElementById('gen-diff')?.value || 'medium';
    const seed = forceRandom ? '' : (document.getElementById('gen-seed')?.value || '').trim();
    const mechanics = {
      gems: !!document.getElementById('gen-m-gems')?.checked,
      pits: !!document.getElementById('gen-m-pits')?.checked,
      boots: !!document.getElementById('gen-m-boots')?.checked,
      switchLaser: !!document.getElementById('gen-m-sw')?.checked,
      keyDoor: !!document.getElementById('gen-m-key')?.checked,
      portals: !!document.getElementById('gen-m-portals')?.checked,
      ice: !!document.getElementById('gen-m-ice')?.checked,
      cracked: !!document.getElementById('gen-m-cracked')?.checked,
      timed: !!document.getElementById('gen-m-timed')?.checked,
      spinner: !!document.getElementById('gen-m-spinner')?.checked,
      jetpack: !!document.getElementById('gen-m-jetpack')?.checked,
    };
    const lvl = generateProceduralLevel({ size, difficulty, seed, mechanics, gemCount: difficulty === 'easy' ? 1 : 2 });
    lastGeneratedLevel = lvl;
    closeGeneratorModal();
    applyGeneratedLevelToEditor(lvl, playImmediately);
    if (typeof globalScope.showToast === 'function') {
      globalScope.showToast(`✅ BFS Verified • ${lvl.seed} • 🧩 ${lvl.par} • ⚡ ${lvl.optOps}`, 2600);
    }
    if (typeof globalScope.playSound === 'function') globalScope.playSound('gem');
  }

  // --- واجهة الحلول المرئية بلبنات Scratch الملوّنة ---
  let lastViewedSolutionsSource = null;

  function getSolutionBlockCat(type) {
    if (typeof globalScope.BLOCK_META === 'object' && globalScope.BLOCK_META && globalScope.BLOCK_META[type] && globalScope.BLOCK_META[type].cat) {
      return globalScope.BLOCK_META[type].cat;
    }
    if (['move_forward', 'turn_left', 'turn_right', 'jump_forward'].includes(type)) return 'cat-motion';
    if (['move_if_possible', 'if_blocked_right', 'if_blocked_left', 'if_pit_jump', 'if_cond'].includes(type)) return 'cat-logic';
    if (['toggle_switch', 'fly_toggle', 'use_jetpack', 'fire_weapon'].includes(type)) return 'cat-action';
    if (['wait', 'wait_until_open'].includes(type)) return 'cat-timing';
    if (['repeat', 'repeat_until_goal'].includes(type)) return 'cat-control';
    if (['call_f1', 'call_f2'].includes(type)) return 'cat-func';
    return 'cat-motion';
  }

  function getSolBlockText(type) {
    const mapped = type === 'use_jetpack' ? 'fly_toggle' : type;
    if (typeof globalScope.getBlockLabel === 'function') {
      const lbl = globalScope.getBlockLabel(mapped);
      if (lbl && lbl !== mapped) return lbl;
    }
    const fallback = {
      move_forward: '↑ Move Forward',
      turn_left: '↺ Turn Left',
      turn_right: '↻ Turn Right',
      jump_forward: '🦘 Jump Forward',
      toggle_switch: '🔘 Toggle Switch',
      wait: '⏳ Wait (1 tick)',
      wait_until_open: '⌛ Wait Until Open',
      fly_toggle: '🛫 Fly / Land',
      use_jetpack: '🛫 Fly / Land',
      move_if_possible: '🧭 Move If Open',
      if_blocked_right: '↪ If Blocked → Right',
      if_blocked_left: '↩ If Blocked → Left',
      if_pit_jump: '🌊 If Pit → Jump',
      repeat: '🔁 Repeat',
      repeat_until_goal: '🎯 Repeat Until Goal',
      if_cond: '❓ If',
      call_f1: '🧩 Call F1',
    };
    return fallback[type] || type;
  }

  function getSolCondText(cond) {
    if (typeof globalScope.getCondLabel === 'function') return globalScope.getCondLabel(cond);
    return cond || '';
  }

  function escSol(s) {
    return (typeof globalScope.escapeHtml === 'function' ? globalScope.escapeHtml(s) : String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));
  }

  function renderVisualSolutionBlocks(blocks) {
    if (!Array.isArray(blocks) || blocks.length === 0) return '';
    return blocks.map((b) => {
      const cat = getSolutionBlockCat(b.type);
      if (b.type === 'repeat') {
        const inner = renderVisualSolutionBlocks(b.children || []);
        return `<div class="rounded-xl p-2 ${cat} shadow-sm space-y-1.5 w-full">
          <div class="flex items-center gap-1.5 text-[11px] font-black">
            <span>🔁</span>
            <span>${escSol(getSolBlockText('repeat').replace(/\[N\]/g, String(b.count || 2)))}</span>
            <span class="px-1.5 py-0.5 rounded-md bg-white/25 text-white font-black text-[10px]">×${Number(b.count) || 2}</span>
          </div>
          <div class="rounded-lg bg-black/15 p-1.5 flex flex-wrap gap-1 border border-white/20">${inner}</div>
        </div>`;
      }
      if (b.type === 'repeat_until_goal') {
        const inner = renderVisualSolutionBlocks(b.children || []);
        return `<div class="rounded-xl p-2 ${cat} shadow-sm space-y-1.5 w-full">
          <div class="flex items-center gap-1.5 text-[11px] font-black">${escSol(getSolBlockText('repeat_until_goal'))}</div>
          <div class="rounded-lg bg-black/15 p-1.5 flex flex-wrap gap-1 border border-white/20">${inner}</div>
        </div>`;
      }
      if (b.type === 'if_cond') {
        const inner = renderVisualSolutionBlocks(b.children || []);
        return `<div class="rounded-xl p-2 ${cat} shadow-sm space-y-1.5 w-full">
          <div class="flex items-center flex-wrap gap-1.5 text-[11px] font-black">
            <span>${escSol(getSolBlockText('if_cond'))}</span>
            <span class="px-1.5 py-0.5 rounded-md bg-white/25 text-white text-[10px] font-extrabold">${escSol(getSolCondText(b.condition))}</span>
          </div>
          <div class="rounded-lg bg-black/15 p-1.5 flex flex-wrap gap-1 border border-white/20">${inner}</div>
        </div>`;
      }
      return `<span class="inline-flex items-center px-2.5 py-1 rounded-lg ${cat} text-[11px] font-black shadow-sm whitespace-nowrap">${escSol(getSolBlockText(b.type))}</span>`;
    }).join('');
  }

  function getSolutionKindTitle(sol) {
    const keyMap = {
      fastest_compressed: 'sol_kind_fastest_compressed',
      smart_ai: 'sol_kind_smart_ai',
      function_f1: 'sol_kind_function_f1',
      direct_steps: 'sol_kind_direct_steps',
    };
    const k = keyMap[sol.kind];
    if (k) {
      const tr = genT(k, '');
      if (tr && tr !== k) return tr;
    }
    return sol.title || sol.kind || 'Solution';
  }

  // --- بصمة قياسية للحلول (تجاهل المعرّفات id للمقارنة العادلة) ---
  function normalizeProgramBlocksForSig(blocks) {
    if (!Array.isArray(blocks)) return [];
    return blocks.map((b) => {
      const node = { t: b.type === 'use_jetpack' ? 'fly_toggle' : b.type };
      if (b.type === 'repeat') {
        node.n = Math.max(1, Math.min(20, Number(b.count) || 1));
        node.c = normalizeProgramBlocksForSig(b.children || []);
      } else if (b.type === 'repeat_until_goal') {
        node.c = normalizeProgramBlocksForSig(b.children || []);
      } else if (b.type === 'if_cond') {
        node.k = b.condition || b.cond || '';
        node.c = normalizeProgramBlocksForSig(b.children || []);
      } else if (b.type === 'if_else') {
        node.k = b.condition || b.cond || '';
        node.c = normalizeProgramBlocksForSig(b.children || []);
        node.e = normalizeProgramBlocksForSig(b.elseChildren || []);
      }
      return node;
    });
  }

  function getProgramCanonicalSignature(mainList, f1List) {
    return JSON.stringify({
      m: normalizeProgramBlocksForSig(mainList || []),
      f: normalizeProgramBlocksForSig(f1List || []),
    });
  }

  function isCurrentProgramInViewedSolutions() {
    const sigs = typeof viewedSolutionSignatures !== 'undefined' ? viewedSolutionSignatures : globalScope.viewedSolutionSignatures;
    if (!Array.isArray(sigs) || sigs.length === 0) return false;
    const curMain = typeof mainBlocks !== 'undefined' ? mainBlocks : globalScope.mainBlocks;
    const curF1 = typeof f1Blocks !== 'undefined' ? f1Blocks : globalScope.f1Blocks;
    const curSig = getProgramCanonicalSignature(curMain, curF1);
    return sigs.includes(curSig);
  }

  function resetSolutionViewedState() {
    if (typeof usedSolutionViewer !== 'undefined') usedSolutionViewer = false;
    else globalScope.usedSolutionViewer = false;
    if (typeof solutionViewedForLevel !== 'undefined') solutionViewedForLevel = false;
    else globalScope.solutionViewedForLevel = false;
    if (typeof viewedSolutionSignatures !== 'undefined') viewedSolutionSignatures = [];
    else globalScope.viewedSolutionSignatures = [];
    const curAct = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
    if (curAct && curAct.solutionAssisted) curAct.solutionAssisted = false;
  }

  function recordViewedSolutionSignatures(sols) {
    const existing = typeof viewedSolutionSignatures !== 'undefined'
      ? viewedSolutionSignatures
      : (Array.isArray(globalScope.viewedSolutionSignatures) ? globalScope.viewedSolutionSignatures : []);
    const set = new Set(existing);
    (sols || []).forEach((s) => {
      if (s && Array.isArray(s.mainBlocks)) {
        set.add(getProgramCanonicalSignature(s.mainBlocks, s.f1Blocks || []));
      }
    });
    const arr = Array.from(set);
    if (typeof viewedSolutionSignatures !== 'undefined') viewedSolutionSignatures = arr;
    else globalScope.viewedSolutionSignatures = arr;
  }

  function showSolutionsPreviewWarningModal(onConfirm) {
    if (typeof document === 'undefined') return;
    let wm = document.getElementById('solution-preview-warn-modal');
    if (!wm) {
      wm = document.createElement('div');
      wm.id = 'solution-preview-warn-modal';
      wm.className = 'hidden fixed inset-0 z-[74] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4';
      document.body.appendChild(wm);
    }
    wm.innerHTML = `
      <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border-2 border-amber-300">
        <div class="px-5 py-3.5 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-2">
          <h3 class="text-base font-black text-amber-950">${escSol(genT('sol_preview_warn_title', '⚠️ Fair-Play Notice'))}</h3>
          <button type="button" onclick="closeSolutionPreviewWarning()" class="w-8 h-8 rounded-xl bg-white border border-amber-200 font-black text-slate-700">✕</button>
        </div>
        <div class="p-5 space-y-4">
          <p class="text-sm font-extrabold text-slate-800 leading-relaxed">${escSol(genT('sol_preview_warn_msg', '⚠️ Warning: If you view the solution, this level will be excluded from your score (no stars, coins, or achievements) — unless you submit a different solution of your own!'))}</p>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-sol-warn-confirm" type="button" class="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black shadow-sm transition">${escSol(genT('sol_preview_confirm_btn', '👁️ Show Solution Anyway'))}</button>
            <button id="btn-sol-warn-cancel" type="button" onclick="closeSolutionPreviewWarning()" class="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-black transition">${escSol(genT('sol_preview_cancel_btn', 'Cancel'))}</button>
          </div>
        </div>
      </div>
    `;
    const confBtn = document.getElementById('btn-sol-warn-confirm');
    if (confBtn) {
      confBtn.onclick = () => {
        closeSolutionPreviewWarning();
        if (typeof onConfirm === 'function') onConfirm();
      };
    }
    wm.classList.remove('hidden');
    if (typeof globalScope.playSound === 'function') globalScope.playSound('click');
  }

  function closeSolutionPreviewWarning() {
    if (typeof document === 'undefined') return;
    const wm = document.getElementById('solution-preview-warn-modal');
    if (wm) wm.classList.add('hidden');
  }

  function openSolutionsViewerModal(forceFromEditor = false, skipWarning = false) {
    if (typeof document === 'undefined') return;
    const isEd = forceFromEditor === true || (typeof currentMode !== 'undefined' ? currentMode : globalScope.currentMode) === 'editor';
    const alreadyViewed = Boolean(typeof solutionViewedForLevel !== 'undefined' ? solutionViewedForLevel : globalScope.solutionViewedForLevel);

    // في وضع اللعب العادي/المصنّف: إظهار تحذير اللعب النظيف قبل كشف أي حل!
    if (!isEd && !skipWarning && !alreadyViewed) {
      showSolutionsPreviewWarningModal(() => {
        if (typeof solutionViewedForLevel !== 'undefined') solutionViewedForLevel = true;
        else globalScope.solutionViewedForLevel = true;
        openSolutionsViewerModal(false, true);
      });
      return;
    }

    const edGrid = typeof editorGrid !== 'undefined' ? editorGrid : globalScope.editorGrid;
    const edBot = typeof editorRobot !== 'undefined' ? editorRobot : globalScope.editorRobot;
    const curLvl = typeof activeLevelData !== 'undefined' ? activeLevelData : globalScope.activeLevelData;
    const edTitleEl = document.getElementById('custom-level-name');
    const lvl = (isEd && Array.isArray(edGrid) && edGrid.length)
      ? { grid: edGrid.map((r) => r.slice()), start: { ...(edBot || { r: 0, c: 0, dir: 0 }) }, title: (edTitleEl && edTitleEl.value.trim()) || 'Editor Level' }
      : curLvl;
    if (!lvl || !Array.isArray(lvl.grid)) return;

    let modal = document.getElementById('solutions-viewer-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'solutions-viewer-modal';
      modal.className = 'hidden fixed inset-0 z-[72] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5';
      document.body.appendChild(modal);
    }

    const hasGoal = lvl.grid.some((row) => row.includes(TILE.GOAL));
    const bundle = (!isEd && Array.isArray(lvl.verifiedSolutions) && lvl.verifiedSolutions.length > 0)
      ? { solvable: true, solutions: lvl.verifiedSolutions, par: lvl.par, optOps: lvl.optOps }
      : (hasGoal ? findPossibleSolutions(lvl) : { solvable: false, solutions: [] });

    if (!bundle.solvable || !bundle.solutions || bundle.solutions.length === 0) {
      const msg = hasGoal
        ? genT('sol_unsolvable', '⚠️ No valid solution found for this level yet. Check walls, pits, keys, or switches!')
        : genT('sol_no_goal', '⚠️ Place the Goal Flag 🏁 on the board first before checking solutions!');
      if (typeof globalScope.showFeedback === 'function') globalScope.showFeedback(msg, 'warn');
      modal.innerHTML = `
        <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-amber-50">
            <h3 class="text-base font-black text-slate-900" data-i18n="sol_title">${escSol(genT('sol_title', '💡 Possible Solutions (BFS)'))}</h3>
            <button type="button" onclick="document.getElementById('solutions-viewer-modal').classList.add('hidden')" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
          </div>
          <div class="p-6 text-center space-y-3">
            <div class="text-3xl">🚧</div>
            <p class="text-sm font-extrabold text-amber-900 leading-relaxed">${escSol(msg)}</p>
            <button type="button" onclick="document.getElementById('solutions-viewer-modal').classList.add('hidden')" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-black">OK</button>
          </div>
        </div>
      `;
      modal.classList.remove('hidden');
      if (typeof globalScope.playSound === 'function') globalScope.playSound('error');
      return;
    }

    lastViewedSolutions = bundle.solutions;
    if (typeof solutionViewedForLevel !== 'undefined') solutionViewedForLevel = true;
    else globalScope.solutionViewedForLevel = true;
    recordViewedSolutionSignatures(bundle.solutions);
    lastViewedSolutionsSource = {
      openedFromEditor: isEd,
      targetLevel: {
        grid: lvl.grid.map((r) => r.slice()),
        start: { ...(lvl.start || { r: 0, c: 0, dir: 0 }) },
        title: lvl.title || 'Editor Level',
        par: bundle.par,
        optOps: bundle.optOps,
        verifiedSolutions: bundle.solutions,
      },
    };
    const btnLbl = isEd
      ? genT('sol_load_test_btn', '📥 Load & Test Solution')
      : genT('sol_load_btn', '📥 Load into Workspace');
    const blocksLbl = genT('sol_blocks_lbl', 'blocks');
    const opsLbl = genT('sol_ops_lbl', 'ops');

    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-amber-50 shrink-0">
          <h3 class="text-base font-black text-slate-900" data-i18n="sol_title">${escSol(genT('sol_title', '💡 Possible Solutions (BFS)'))}</h3>
          <button type="button" onclick="document.getElementById('solutions-viewer-modal').classList.add('hidden')" class="w-8 h-8 rounded-xl bg-white border border-slate-200 font-black">✕</button>
        </div>
        <div class="p-4 space-y-3 overflow-y-auto text-xs custom-scroll flex-1">
          ${lastViewedSolutions.map((s, idx) => {
            const visualMain = renderVisualSolutionBlocks(s.mainBlocks || []);
            const visualF1 = (s.f1Blocks && s.f1Blocks.length)
              ? `<div class="rounded-xl p-2 bg-rose-50 border border-rose-200 space-y-1.5 w-full">
                   <div class="text-[10px] font-black text-rose-700">${escSol(genT('sol_f1_def', '🧩 Function F1 Definition'))}</div>
                   <div class="flex flex-wrap gap-1.5 items-start">${renderVisualSolutionBlocks(s.f1Blocks)}</div>
                 </div>`
              : '';
            return `
              <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div class="flex items-center justify-between gap-2 font-black text-slate-900 flex-wrap">
                  <span class="text-sm">${escSol(getSolutionKindTitle(s))}</span>
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-black">
                    <span class="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800">🧩 ${s.blocksUsed} ${escSol(blocksLbl)}</span>
                    <span class="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800">⚡ ${s.ops} ${escSol(opsLbl)}</span>
                  </span>
                </div>
                ${visualF1}
                <div class="flex flex-wrap gap-1.5 items-start p-2 rounded-xl bg-white border border-slate-200/80">${visualMain}</div>
                <button type="button" onclick="loadVerifiedSolutionByIndex(${idx})" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm transition">${escSol(btnLbl)}</button>
              </div>`;
          }).join('')}
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    if (typeof globalScope.playSound === 'function') globalScope.playSound('click');
  }

  function loadVerifiedSolutionByIndex(idx) {
    const sol = lastViewedSolutions[idx];
    if (!sol) return;
    const curMode = typeof currentMode !== 'undefined' ? currentMode : globalScope.currentMode;
    const openedFromEditor = !!(lastViewedSolutionsSource && lastViewedSolutionsSource.openedFromEditor) || curMode === 'editor';
    const edGrid = typeof editorGrid !== 'undefined' ? editorGrid : globalScope.editorGrid;
    const edBot = typeof editorRobot !== 'undefined' ? editorRobot : globalScope.editorRobot;
    const targetLevel = openedFromEditor
      ? ((lastViewedSolutionsSource && lastViewedSolutionsSource.targetLevel) || (Array.isArray(edGrid) && edGrid.length ? { grid: edGrid.map((r) => r.slice()), start: { ...(edBot || { r: 0, c: 0, dir: 0 }) }, title: 'Editor Level', verifiedSolutions: lastViewedSolutions } : null))
      : null;

    if (loadSolutionIntoWorkspace(sol, targetLevel)) {
      const modal = document.getElementById('solutions-viewer-modal');
      if (modal) modal.classList.add('hidden');
      if (typeof globalScope.showToast === 'function') globalScope.showToast(genT('sol_loaded_toast', '✅ Loaded into workspace — press Run!'), 2400);
      if (typeof globalScope.playSound === 'function') globalScope.playSound('gem');
    }
  }

  const RobotLevelGen = {
    TILE, VALID_GENERATOR_MECHANICS, createPRNG, solveLevelBFS, verifySolutionExactReplay,
    simulateBlocksOnLevel, compressActionsToBlocksDP, findPossibleSolutions,
    generateProceduralLevel, clearCodingWorkspaceForNewLevel, loadSolutionIntoWorkspace,
    applyGeneratedLevelToEditor, formatBlocksReadable, runSelfTest,
  };
  globalScope.RobotLevelGen = RobotLevelGen;
  globalScope.generateProceduralLevel = generateProceduralLevel;
  globalScope.solveLevelBFS = solveLevelBFS;
  globalScope.findPossibleSolutions = findPossibleSolutions;
  globalScope.clearCodingWorkspaceForNewLevel = clearCodingWorkspaceForNewLevel;
  globalScope.loadSolutionIntoWorkspace = loadSolutionIntoWorkspace;
  globalScope.applyGeneratedLevelToEditor = applyGeneratedLevelToEditor;
  globalScope.formatBlocksReadable = formatBlocksReadable;
  globalScope.openGeneratorModal = openGeneratorModal;
  globalScope.closeGeneratorModal = closeGeneratorModal;
  globalScope.refreshGeneratorModalTranslations = refreshGeneratorModalTranslations;
  globalScope.runProceduralGeneratorFromModal = runProceduralGeneratorFromModal;
  globalScope.openSolutionsViewerModal = openSolutionsViewerModal;
  globalScope.closeSolutionPreviewWarning = closeSolutionPreviewWarning;
  globalScope.getProgramCanonicalSignature = getProgramCanonicalSignature;
  globalScope.isCurrentProgramInViewedSolutions = isCurrentProgramInViewedSolutions;
  globalScope.resetSolutionViewedState = resetSolutionViewedState;
  globalScope.renderVisualSolutionBlocks = renderVisualSolutionBlocks;
  globalScope.loadVerifiedSolutionByIndex = loadVerifiedSolutionByIndex;
  if (typeof module !== 'undefined' && module.exports) module.exports = RobotLevelGen;
})(typeof window !== 'undefined' ? window : globalThis);
