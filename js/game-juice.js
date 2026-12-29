/*****************************************************************
 * MODULE 9: متعة اللعب والتنقيح البصري (Game Juice & Visual Debugging)
 * 1. منقّح أخطاء بصري (حلقة حمراء نابضة + تلميح ذكي حسب السبب)
 * 2. كاميرا نصر سينمائية تدور بلطف حول الروبوت في 3D
 * 3. معاينة أول 3 خطوات للمبتدئين (العوالم 1–3 قابلة للتبديل)
 * 4. موسيقى خلفية إلكترونية مولّدة برمجياً (0KB Web Audio Synth) مستقلة عن SFX
 *****************************************************************/
let pathPreviewEnabled = true;
let synthBgmEnabled = false;
let synthBgmTimer = null;
let synthBgmCtx = null;
let synthBgmStep = 0;
let victoryOrbitActive = false;
let victorySavedTheta = 0.42;

// --- 1. Visual Debugger: حلقة حمراء نابضة فوق العائق + تلميح ذكي ---
function triggerVisualDebugPulse(r, c, reasonMsg = '') {
  if (typeof r3d !== 'undefined' && r3d.available && r3d.initialized && window.THREE) {
    const THREE = window.THREE;
    const p = cellToWorld(r, c, r3d.rows, r3d.cols);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.055, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.95 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(p.x, 0.25, p.z);
    r3d.particlesGroup.add(ring);
    r3d.particles.push({ mesh: ring, vx: 0, vy: 0.6, vz: 0, life: 0, maxLife: 0.9, scale: 1 });
  }
  if (reasonMsg) {
    const smartHint = buildSmartDebugHint(r, c, reasonMsg);
    if (smartHint && typeof showToast === 'function') showToast(`🐞 ${smartHint}`, 3400);
  }
}

function buildSmartDebugHint(r, c, rawMsg) {
  const tv = (gridState && gridState[r]) ? gridState[r][c] : null;
  if (tv === 12 || tv === 13) return `Bridge misaligned at tick ${tickCount} — try adding ⏳ Wait before crossing!`;
  if (tv === 15 || tv === 16) return `Intermittent laser active at tick ${tickCount} — try ⌛ Wait Until Open!`;
  if (tv === 6) return 'Laser gate is ON — step on the switch 🔘 first!';
  if (tv === 8) return 'Door is locked — collect the golden key 🔑 first!';
  if (tv === 2) return 'Water pit ahead — use 🦘 Jump (with boots if present) or 🚀 Jetpack!';
  if (tv === 23 || tv === 24) return 'Drone intercepted the robot — use ⏳ Wait or fire laser!';
  if (tv === 26) return 'Enemy robot blocks the path — pick up weapon 🔫 and fire!';
  return rawMsg;
}

// --- 2. Cinematic Victory Orbit Camera ---
function startVictoryOrbit3D() {
  if (typeof r3d === 'undefined' || !r3d.available || r3d.cam.preset === 'pov') return;
  victoryOrbitActive = true;
  victorySavedTheta = r3d.cam.targetTheta;
}

function stopVictoryOrbit3D() {
  if (!victoryOrbitActive) return;
  victoryOrbitActive = false;
  if (typeof r3d !== 'undefined') r3d.cam.targetTheta = victorySavedTheta;
}

function updateVictoryOrbit3D(dt) {
  if (!victoryOrbitActive || typeof r3d === 'undefined' || r3d.cam.preset === 'pov') return;
  r3d.cam.targetTheta += dt * 0.55;
}

// --- 3. Beginner 3-Step Path Preview (Worlds 1–3) ---
function togglePathPreview() {
  pathPreviewEnabled = !pathPreviewEnabled;
  const btn = document.getElementById('btn-preview-toggle');
  if (btn) {
    btn.classList.toggle('bg-amber-500', pathPreviewEnabled);
    btn.classList.toggle('text-white', pathPreviewEnabled);
  }
  if (typeof sync3DBoard === 'function') sync3DBoard(false);
  showToast(pathPreviewEnabled ? '✨ 3-Step Preview ON' : '3-Step Preview OFF', 1500);
}

function computeFirst3PredictedSteps() {
  if (!pathPreviewEnabled || isRunning || currentMode !== 'play' || !activeLevelData) return [];
  if ((activeLevelData.world || 99) > 3 && !isCustomLevelActive) return [];
  const dArr = [{ dr: 0, dc: 1 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: -1, dc: 0 }];
  let r = robot.r, c = robot.c, dir = robot.dir;
  const pts = [];
  const flat = [];
  (mainBlocks || []).slice(0, 6).forEach((b) => {
    if (b.type === 'repeat' && Array.isArray(b.children)) {
      for (let k = 0; k < Math.min(3, b.count || 2); k++) b.children.forEach((ch) => flat.push(ch.type));
    } else flat.push(b.type);
  });
  for (const act of flat) {
    if (pts.length >= 3) break;
    if (act === 'turn_left') dir = (dir + 3) % 4;
    else if (act === 'turn_right') dir = (dir + 1) % 4;
    else if (act === 'move_forward' || act === 'jump_forward') {
      const d = dArr[dir];
      const step = act === 'jump_forward' ? 2 : 1;
      const nr = r + d.dr * step, nc = c + d.dc * step;
      if (gridState && nr >= 0 && nr < gridState.length && nc >= 0 && nc < gridState[0].length && gridState[nr][nc] !== 1) {
        r = nr; c = nc; pts.push({ r, c });
      } else break;
    }
  }
  return pts;
}

// --- 4. Zero-KB Procedural Web Audio Synth BGM (Independent from SFX!) ---
function toggleSynthBGM() {
  synthBgmEnabled = !synthBgmEnabled;
  const btns = document.querySelectorAll('.btn-bgm-toggle');
  btns.forEach((b) => {
    b.textContent = synthBgmEnabled ? '🎵 ON' : '🎵 OFF';
    b.classList.toggle('bg-emerald-600', synthBgmEnabled);
    b.classList.toggle('text-white', synthBgmEnabled);
  });
  if (synthBgmEnabled) startSynthBGM();
  else stopSynthBGM();
}

function startSynthBGM() {
  stopSynthBGM();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    if (!synthBgmCtx) synthBgmCtx = new AudioCtx();
    if (synthBgmCtx.state === 'suspended') synthBgmCtx.resume();
    const notes = [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 349.23];
    synthBgmTimer = setInterval(() => {
      if (!synthBgmEnabled || !synthBgmCtx || document.hidden) return;
      try {
        const now = synthBgmCtx.currentTime;
        const osc = synthBgmCtx.createOscillator();
        const gain = synthBgmCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[synthBgmStep % notes.length], now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        osc.connect(gain);
        gain.connect(synthBgmCtx.destination);
        osc.start(now);
        osc.stop(now + 0.45);
        synthBgmStep++;
      } catch (_) {}
    }, 460);
  } catch (_) {}
}

function stopSynthBGM() {
  if (synthBgmTimer) { clearInterval(synthBgmTimer); synthBgmTimer = null; }
}
