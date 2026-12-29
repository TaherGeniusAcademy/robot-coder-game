/*****************************************************************
 * MODULE 5: إعادة الشبح (Ghost Replay — 3D Hologram + 2D Sprite)
 * يسجّل أفضل محاولة ناجحة لكل مرحلة، ويعرض روبوت شبح سماوي شفاف
 * يتحرك بسلاسة بجانب روبوت اللاعب أثناء التنفيذ بدون أي ظلال إضافية.
 *****************************************************************/
const GHOST_STORAGE_KEY = 'robot_coder_v46_ghosts';
let ghostEnabled = false;
let ghostCurrentRecording = [];
let ghostMesh3D = null;
let ghostTargetX = 0;
let ghostTargetZ = 0;
let ghostTargetY = 0;
let ghostTargetRotY = 0;

function loadAllGhosts() {
  const m = safeGetStorage(GHOST_STORAGE_KEY, {});
  return (m && typeof m === 'object') ? m : {};
}

function getGhostLevelKey() {
  return activeLevelData ? String(activeLevelData.id) : '';
}

function startGhostRecording() {
  ghostCurrentRecording = [];
  recordGhostTick();
}

function recordGhostTick() {
  if (typeof robot === 'undefined' || !robot) return;
  const elev = typeof getRobotElevation === 'function' ? getRobotElevation(tickCount) : 0;
  ghostCurrentRecording.push({
    tick: Number(tickCount) || 0,
    r: robot.r,
    c: robot.c,
    dir: robot.dir,
    flying: !!robot.flying,
    elev,
  });
}

function saveBestGhostRun() {
  const key = getGhostLevelKey();
  if (!key || ghostCurrentRecording.length < 2) return;
  const all = loadAllGhosts();
  const prev = all[key];
  if (!prev || ghostCurrentRecording.length <= prev.length) {
    all[key] = ghostCurrentRecording.slice(0, 180);
    safeSetStorage(GHOST_STORAGE_KEY, all);
  }
}

function toggleGhostReplay() {
  ghostEnabled = !ghostEnabled;
  const btn = document.getElementById('btn-ghost-toggle');
  if (btn) {
    btn.classList.toggle('bg-cyan-600', ghostEnabled);
    btn.classList.toggle('text-white', ghostEnabled);
    btn.classList.toggle('border-cyan-700', ghostEnabled);
    btn.classList.toggle('bg-slate-100', !ghostEnabled);
    btn.classList.toggle('text-slate-700', !ghostEnabled);
  }
  if (!ghostEnabled) hideGhostVisuals();
  showToast(ghostEnabled ? '👻 Ghost Replay ON' : '👻 Ghost Replay OFF', 1500);
  playSound('click');
}

function hideGhostVisuals() {
  if (ghostMesh3D) ghostMesh3D.visible = false;
  const sp2 = document.getElementById('ghost-sprite-2d');
  if (sp2) sp2.classList.add('hidden');
}

function ensureGhostMesh3D(THREE) {
  if (ghostMesh3D || typeof r3d === 'undefined' || !r3d.rootGroup) return ghostMesh3D;
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.5, 0.54), mat);
  body.position.y = 0.34;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 }));
  visor.position.set(0.26, 0.4, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 6, 20), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.65 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.04;
  g.add(body, visor, ring);
  g.visible = false;
  r3d.rootGroup.add(g);
  ghostMesh3D = g;
  return g;
}

function getCurrentGhostFrame() {
  if (!ghostEnabled) return null;
  const key = getGhostLevelKey();
  const frames = loadAllGhosts()[key];
  if (!Array.isArray(frames) || frames.length === 0) return null;
  const idx = Math.min(frames.length - 1, Math.max(0, Number(tickCount) || 0));
  return frames[idx];
}

function updateGhost3D(dt) {
  if (!ghostEnabled || typeof r3d === 'undefined' || !r3d.available || !r3d.initialized) {
    if (ghostMesh3D) ghostMesh3D.visible = false;
    return;
  }
  const frame = getCurrentGhostFrame();
  if (!frame || (!isRunning && tickCount === 0)) {
    if (ghostMesh3D) ghostMesh3D.visible = false;
    return;
  }
  const m = ensureGhostMesh3D(window.THREE);
  if (!m) return;
  const wp = cellToWorld(frame.r, frame.c, r3d.rows, r3d.cols);
  ghostTargetX = wp.x;
  ghostTargetZ = wp.z;
  ghostTargetY = frame.flying ? 1.32 : (frame.elev || 0) * 0.78;
  ghostTargetRotY = -((DIR_ANGLES[frame.dir] || 0) * Math.PI) / 180;

  if (!m.visible) {
    m.visible = true;
    m.position.set(ghostTargetX, ghostTargetY, ghostTargetZ);
    m.rotation.y = ghostTargetRotY;
  } else {
    const k = Math.min(1, dt * 12);
    m.position.x += (ghostTargetX - m.position.x) * k;
    m.position.y += (ghostTargetY - m.position.y) * k;
    m.position.z += (ghostTargetZ - m.position.z) * k;
    m.rotation.y += (ghostTargetRotY - m.rotation.y) * k;
  }
}

function updateGhost2D() {
  if (viewMode3D) return;
  const frame = getCurrentGhostFrame();
  const board = document.getElementById('game-board');
  if (!board) return;
  let sp = document.getElementById('ghost-sprite-2d');
  if (!frame || (!isRunning && tickCount === 0)) {
    if (sp) sp.classList.add('hidden');
    return;
  }
  if (!sp) {
    sp = document.createElement('div');
    sp.id = 'ghost-sprite-2d';
    sp.className = 'absolute pointer-events-none z-[12] flex items-center justify-center text-2xl opacity-45';
    sp.style.filter = 'drop-shadow(0 0 8px #22d3ee) hue-rotate(140deg)';
    sp.textContent = '👻';
    board.parentElement.appendChild(sp);
  }
  const rows = gridState.length, cols = gridState[0].length;
  sp.classList.remove('hidden');
  sp.style.width = `${100 / cols}%`;
  sp.style.height = `${100 / rows}%`;
  sp.style.left = '0';
  sp.style.top = '0';
  sp.style.transform = `translate3d(${frame.c * 100}%, ${frame.r * 100}%, 0)`;
}
