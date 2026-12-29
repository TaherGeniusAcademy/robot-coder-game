/*****************************************************************
 * حركات الخمول العشوائية الـ 14 للروبوت ثلاثي الأبعاد (Pixar-Style Idle)
 * تعمل فقط في وضع اللعب عندما لا يكون البرنامج قيد التشغيل،
 * وتُلغى فوراً وبانسيابية لحظة الضغط على «تشغيل».
 * تستخدم عناصر وخامات إجرائية مخبأة (cached) بدون أي ظلال إضافية.
 *****************************************************************/
const ROBOT_IDLE_LIST = [
  { id: 'cool_sunglasses', dur: 3.1 },
  { id: 'sleepy_zzz',      dur: 3.6 },
  { id: 'jetpack_panic',   dur: 4.6 },
  { id: 'funny_fart',      dur: 2.4 },
  { id: 'angry_glare',     dur: 3.0 },
  { id: 'happy_spin',      dur: 2.1 },
  { id: 'curious_scan',    dur: 2.9 },
  { id: 'robot_sneeze',    dur: 2.2 },
  { id: 'oil_coffee_sip',  dur: 3.2 },
  { id: 'mini_party',      dur: 2.5 },
  { id: 'dramatic_melt',   dur: 2.9 },
  { id: 'breakdance_spin', dur: 2.7 },
  { id: 'mini_zap',        dur: 1.9 },
  { id: 'wave_hi',         dur: 2.6 },
];

const robotIdleState = {
  active: null,       // { id, t, dur, variant, soundDone, baseEyeColorL, baseEyeColorR }
  cooldown: 8.5,      // ثوانٍ حتى الحركة القادمة (8..14s)
  lastId: '',
  props: null,
};

function makeIdleLabelSprite(THREE, text, bgColor, fgColor, fontPx = 56) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);
  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(16, 18, 224, 92, 34);
    else ctx.rect(16, 18, 224, 92);
    ctx.fill();
  }
  ctx.fillStyle = fgColor || '#ffffff';
  ctx.font = `900 ${fontPx}px Arial, "Segoe UI Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 66);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(0.68, 0.34, 1);
  sp.visible = false;
  sp.renderOrder = 25;
  return sp;
}

function playIdleFunnySound(kind) {
  if (typeof soundVolume !== 'undefined' && Number(soundVolume) <= 0.01) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._sharedIdleAudioCtx) window._sharedIdleAudioCtx = new AudioCtx();
    const ctx = window._sharedIdleAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const vol = Math.min(0.12, (typeof soundVolume !== 'undefined' ? Number(soundVolume) : 0.6) * 0.12);
    if (kind === 'fart') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.28);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now); osc.stop(now + 0.33);
    } else if (kind === 'sneeze') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.22);
      gain.gain.setValueAtTime(vol * 0.9, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (kind === 'zap') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.16);
      gain.gain.setValueAtTime(vol * 0.65, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now); osc.stop(now + 0.2);
    }
  } catch (_) {}
}

function buildRobotIdleProps(THREE, inner, g) {
  // 1. نظارة شمسية 🕶️
  const shadesGrp = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
  const lensMat = new THREE.MeshBasicMaterial({ color: 0x020617 });
  const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.16), lensMat);
  lLens.position.set(0.28, 0.48, -0.1);
  const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.16), lensMat);
  rLens.position.set(0.28, 0.48, 0.1);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.4), frameMat);
  bridge.position.set(0.275, 0.51, 0);
  shadesGrp.add(lLens, rLens, bridge);
  shadesGrp.visible = false;
  inner.add(shadesGrp);

  // 2. حواجب غاضبة 😠
  const browsGrp = new THREE.Group();
  const browMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), browMat);
  browL.position.set(0.275, 0.56, -0.09);
  browL.rotation.x = 0.48;
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), browMat);
  browR.position.set(0.275, 0.56, 0.09);
  browR.rotation.x = -0.48;
  browsGrp.add(browL, browR);
  browsGrp.visible = false;
  inner.add(browsGrp);

  // 3. محرك نفاث صغير للحركة الفكاهية 🚀
  const miniJet = new THREE.Group();
  const mjHull = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.08, 0.28, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.5, roughness: 0.3 })
  );
  const mjL = mjHull.clone(); mjL.position.set(-0.27, 0.36, -0.09);
  const mjR = mjHull.clone(); mjR.position.set(-0.27, 0.36, 0.09);
  const flMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const flL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 8), flMat);
  flL.rotation.x = Math.PI; flL.position.set(-0.27, 0.11, -0.09);
  const flR = flL.clone(); flR.position.z = 0.09;
  miniJet.add(mjL, mjR, flL, flR);
  miniJet.visible = false;
  inner.add(miniJet);

  // 4. كوب قهوة / زيت ☕
  const cupGrp = new THREE.Group();
  const cupBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.055, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  const cupBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.063, 0.05, 12),
    new THREE.MeshBasicMaterial({ color: 0xb45309 })
  );
  cupGrp.add(cupBody, cupBand);
  cupGrp.position.set(0.32, 0.26, 0.22);
  cupGrp.visible = false;
  inner.add(cupGrp);

  // 5. سحابة صغيرة (للـ fart والعطسة) 💨
  const puffGrp = new THREE.Group();
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.78 });
  [[0, 0, 0, 0.12], [-0.08, 0.06, 0.07, 0.09], [-0.06, 0.05, -0.08, 0.08]].forEach(([px, py, pz, r]) => {
    const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), puffMat);
    sp.position.set(px, py, pz);
    puffGrp.add(sp);
  });
  puffGrp.visible = false;
  g.add(puffGrp);

  // 6. قصاصات احتفال (6 مكعبات ملونة مخبأة) 🎉
  const confettiGrp = new THREE.Group();
  const confColors = [0xf43f5e, 0xfacc15, 0x22d3ee, 0x10b981, 0xa855f7, 0xf97316];
  const confPieces = confColors.map((col, idx) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.075, 0.025),
      new THREE.MeshBasicMaterial({ color: col })
    );
    confettiGrp.add(m);
    const ang = (idx / confColors.length) * Math.PI * 2;
    return { mesh: m, ang, speed: 0.8 + (idx % 3) * 0.25 };
  });
  confettiGrp.visible = false;
  g.add(confettiGrp);

  // 7. شرارتا كهرباء (mini_zap) 🧲
  const zapGrp = new THREE.Group();
  const zapMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const zArc1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 6, 18, Math.PI * 0.8), zapMat);
  zArc1.position.y = 0.42;
  const zArc2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 6, 18, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  zArc2.position.y = 0.36; zArc2.rotation.y = Math.PI;
  zapGrp.add(zArc1, zArc2);
  zapGrp.visible = false;
  g.add(zapGrp);

  // 8. لافتات رموز عائمة (Sprites خفيفة)
  const spZzz = makeIdleLabelSprite(THREE, 'Zzz', null, '#bae6fd', 64);
  const spAngry = makeIdleLabelSprite(THREE, '!?#', '#ef4444', '#ffffff', 58);
  const spPower = makeIdleLabelSprite(THREE, '+10 ⚡', '#0f172a', '#facc15', 46);
  const spMusic = makeIdleLabelSprite(THREE, '♪ ♫', null, '#f472b6', 66);
  const spWave = makeIdleLabelSprite(THREE, '👋 !', '#4f46e5', '#ffffff', 54);
  [spZzz, spAngry, spPower, spMusic, spWave].forEach((s) => g.add(s));

  robotIdleState.props = {
    shadesGrp, browsGrp, miniJet, cupGrp, puffGrp, puffMat,
    confettiGrp, confPieces, zapGrp,
    spZzz, spAngry, spPower, spMusic, spWave,
  };
  robotIdleState.active = null;
  robotIdleState.cooldown = 7.5 + Math.random() * 5.0;
}

function cancelRobotIdleAnim() {
  const p = robotIdleState.props;
  if (p) {
    p.shadesGrp.visible = false;
    p.browsGrp.visible = false;
    p.miniJet.visible = false;
    p.cupGrp.visible = false;
    p.puffGrp.visible = false;
    p.confettiGrp.visible = false;
    p.zapGrp.visible = false;
    p.spZzz.visible = false;
    p.spAngry.visible = false;
    p.spPower.visible = false;
    p.spMusic.visible = false;
    p.spWave.visible = false;
  }
  if (robotIdleState.active && typeof r3d !== 'undefined') {
    const a = robotIdleState.active;
    if (r3d.robotEyeL && r3d.robotEyeL.material && a.eyeLColor != null) {
      r3d.robotEyeL.material.color.setHex(a.eyeLColor);
      if (r3d.robotEyeL.material.emissive) r3d.robotEyeL.material.emissive.setHex(a.eyeLEmis);
    }
    if (r3d.robotEyeR && r3d.robotEyeR.material && a.eyeRColor != null) {
      r3d.robotEyeR.material.color.setHex(a.eyeRColor);
      if (r3d.robotEyeR.material.emissive) r3d.robotEyeR.material.emissive.setHex(a.eyeREmis);
    }
  }
  robotIdleState.active = null;
  if (typeof r3d !== 'undefined' && r3d.robotInner) {
    r3d.robotInner.rotation.x = 0;
    r3d.robotInner.rotation.z = 0;
  }
}

const JETPACK_FLIGHT_PATHS = ['figure_eight', 'spiral_climb_dive', 'board_patrol', 'zigzag_slalom', 'high_orbit_flip'];

function sampleJetpackFlightPath(pathId, p, originX, originZ, rows, cols) {
  const halfW = Math.max(1.4, (Number(cols) || 6) * 0.42);
  const halfD = Math.max(1.4, (Number(rows) || 6) * 0.42);
  const env = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI); // 0 في البداية والنهاية
  let ox = 0, oy = env * 1.65, oz = 0, flipPitch = 0;

  if (pathId === 'figure_eight') {
    // مسار اللانهاية ∞ عبر منحنيات ليساجو
    const t = p * Math.PI * 2;
    const ax = Math.min(2.1, halfW * 0.85);
    const az = Math.min(1.35, halfD * 0.65);
    ox = Math.sin(t) * ax * env;
    oz = Math.sin(t * 2) * az * env;
    oy = env * 1.6 + Math.sin(t * 2) * 0.18 * env;
  } else if (pathId === 'spiral_climb_dive') {
    // صعود لولبي، توقف خفيف في القمة، ثم هبوط لولبي ناعم
    const t = p * Math.PI * 4;
    const rad = Math.sin(p * Math.PI) * Math.min(1.55, Math.min(halfW, halfD) * 0.72);
    ox = Math.cos(t) * rad;
    oz = Math.sin(t) * rad;
    oy = p < 0.42 ? (p / 0.42) * 2.55 : (p < 0.58 ? 2.55 + Math.sin((p - 0.42) * Math.PI * 6) * 0.08 : ((1 - p) / 0.42) * 2.55);
  } else if (pathId === 'board_patrol') {
    // دورية حول محيط الساحة مع العودة لنقطة الانطلاق
    const cx = -originX;
    const cz = -originZ;
    const rx = Math.max(1.1, halfW * 0.78);
    const rz = Math.max(1.1, halfD * 0.78);
    const ang = p * Math.PI * 2;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    // شكل مستطيل دائري ناعم (superellipse)
    const superX = Math.sign(cosA) * Math.pow(Math.abs(cosA), 0.65) * rx;
    const superZ = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.65) * rz;
    const blend = Math.sin(p * Math.PI);
    ox = (cx + superX) * blend;
    oz = (cz + superZ) * blend;
    oy = env * 1.75;
  } else if (pathId === 'zigzag_slalom') {
    // تعرّج انسيابي S-curve ذهاباً وإياباً عبر عرض الساحة
    const sweep = Math.sin(p * Math.PI * 2);
    const zigzag = Math.sin(p * Math.PI * 6);
    ox = sweep * Math.min(2.2, halfW * 0.85) * env;
    oz = zigzag * Math.min(1.05, halfD * 0.52) * env;
    oy = env * 1.55 + Math.abs(zigzag) * 0.22 * env;
  } else {
    // high_orbit_flip: تحليق عالٍ مع شقلبة أمامية مرحة وهبوط ناعم
    const t = p * Math.PI * 2;
    const rad = env * Math.min(1.3, Math.min(halfW, halfD) * 0.58);
    ox = Math.sin(t) * rad;
    oz = (1 - Math.cos(t)) * rad * 0.55;
    oy = env * 2.15;
    if (p > 0.3 && p < 0.7) {
      const fp = (p - 0.3) / 0.4;
      flipPitch = -fp * Math.PI * 2;
      oy += Math.sin(fp * Math.PI) * 0.55;
    }
  }
  return { ox, oy, oz, flipPitch };
}

function pickNextIdleAnim() {
  const pool = ROBOT_IDLE_LIST.filter((x) => x.id !== robotIdleState.lastId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || ROBOT_IDLE_LIST[0];
  robotIdleState.lastId = chosen.id;
  let flightPath = JETPACK_FLIGHT_PATHS[0];
  if (chosen.id === 'jetpack_panic') {
    const fPool = JETPACK_FLIGHT_PATHS.filter((fp) => fp !== robotIdleState.lastFlightPath);
    flightPath = fPool[Math.floor(Math.random() * fPool.length)] || JETPACK_FLIGHT_PATHS[0];
    robotIdleState.lastFlightPath = flightPath;
  }
  const eyeLColor = (r3d.robotEyeL && r3d.robotEyeL.material) ? r3d.robotEyeL.material.color.getHex() : null;
  const eyeLEmis = (r3d.robotEyeL && r3d.robotEyeL.material && r3d.robotEyeL.material.emissive) ? r3d.robotEyeL.material.emissive.getHex() : 0;
  const eyeRColor = (r3d.robotEyeR && r3d.robotEyeR.material) ? r3d.robotEyeR.material.color.getHex() : null;
  const eyeREmis = (r3d.robotEyeR && r3d.robotEyeR.material && r3d.robotEyeR.material.emissive) ? r3d.robotEyeR.material.emissive.getHex() : 0;
  robotIdleState.active = {
    id: chosen.id,
    t: 0,
    dur: chosen.dur,
    flightPath,
    soundDone: false,
    eyeLColor, eyeLEmis, eyeRColor, eyeREmis,
  };
}

function normalizeAngleDelta(d) {
  let a = d;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function getCameraFacingYaw() {
  const cx = r3d.camera.position.x - r3d.robotPos.x;
  const cz = r3d.camera.position.z - r3d.robotPos.z;
  return Math.atan2(-cz, cx);
}

// تُستدعى داخل start3DLoop بعد تحديث موقع الروبوت الأساسي
// وتعيد إزاحة { ox, oy, oz } حتى يتبعها ظل التلامس الأرضي بدقة!
function updateRobotIdleAnim(dt, baseRobotY, canPlayIdle) {
  if (!robotIdleState.props || !r3d.robotGroup || !r3d.robotInner) return { ox: 0, oy: 0, oz: 0 };

  if (!canPlayIdle) {
    if (robotIdleState.active) cancelRobotIdleAnim();
    robotIdleState.cooldown = Math.min(robotIdleState.cooldown, 8.5);
    return { ox: 0, oy: 0, oz: 0 };
  }

  if (!robotIdleState.active) {
    robotIdleState.cooldown -= dt;
    if (robotIdleState.cooldown <= 0) {
      pickNextIdleAnim();
    }
    return { ox: 0, oy: 0, oz: 0 };
  }

  const a = robotIdleState.active;
  const pr = robotIdleState.props;
  a.t += dt;
  const p = Math.min(1, a.t / a.dur);
  let ox = 0, oy = 0, oz = 0;

  // إعادة ضبط سريعة قبل تطبيق إطارات الحركة الحالية
  r3d.robotInner.rotation.x = 0;
  r3d.robotInner.rotation.z = 0;

  if (a.id === 'cool_sunglasses') {
    pr.shadesGrp.visible = true;
    const drop = p < 0.2 ? (1 - p / 0.2) * 0.48 : (p > 0.84 ? ((p - 0.84) / 0.16) * 0.48 : 0);
    pr.shadesGrp.position.y = drop;
    if (p > 0.25 && p < 0.8) {
      r3d.robotInner.rotation.z = Math.sin((p - 0.25) * Math.PI * 5) * 0.12;
      r3d.robotInner.rotation.y = getCameraFacingYaw();
    }
  } else if (a.id === 'sleepy_zzz') {
    const nod = Math.sin(p * Math.PI * 2.5);
    r3d.robotInner.rotation.z = -0.18 - Math.abs(nod) * 0.08;
    pr.spZzz.visible = true;
    const zp = (a.t * 0.9) % 1;
    pr.spZzz.position.set(0.18, 0.9 + zp * 0.48, 0);
    pr.spZzz.material.opacity = Math.sin(zp * Math.PI);
  } else if (a.id === 'jetpack_panic') {
    pr.miniJet.visible = true;
    const rows = r3d.rows || 6, cols = r3d.cols || 6;
    const fpId = a.flightPath || JETPACK_FLIGHT_PATHS[0];
    const sample = sampleJetpackFlightPath(fpId, p, r3d.robotPos.x, r3d.robotPos.z, rows, cols);
    const ahead = sampleJetpackFlightPath(fpId, Math.min(0.999, p + 0.008), r3d.robotPos.x, r3d.robotPos.z, rows, cols);
    ox = sample.ox;
    oy = sample.oy;
    oz = sample.oz;
    const env = Math.sin(p * Math.PI);

    // متجه السرعة الأمامي الدقيق من العينة الحالية واللاحقة (لا يطير للخلف أبداً!)
    const dx = ahead.ox - sample.ox;
    const dz = ahead.oz - sample.oz;
    const speedSq = dx * dx + dz * dz;
    if (a.flightYaw === undefined) a.flightYaw = r3d.robotRotY;

    let turnRate = 0;
    if (speedSq > 1e-7) {
      // محور الأمام للروبوت هو +X لذا atan2(-dz, dx) يطابق اتجاه الحركة 100%
      const tangentYaw = Math.atan2(-dz, dx);
      const delta = normalizeAngleDelta(tangentYaw - a.flightYaw);
      turnRate = delta / Math.max(0.016, dt);
      a.flightYaw += delta * Math.min(1, dt * 16);
    }

    // مزج سلس للعودة إلى اتجاه robot.dir المنطقي عند الهبوط في آخر 14%
    if (p > 0.86) {
      const landBlend = (p - 0.86) / 0.14;
      const dEnd = normalizeAngleDelta(r3d.robotRotY - a.flightYaw);
      r3d.robotInner.rotation.y = a.flightYaw + dEnd * landBlend;
    } else {
      r3d.robotInner.rotation.y = a.flightYaw;
    }
    // ميلان أمامي + التفاف جانبي (banking roll) + شقلبة أمامية في high_orbit_flip
    r3d.robotInner.rotation.z = (-0.26 * env) + (sample.flipPitch || 0);
    r3d.robotInner.rotation.x = Math.max(-0.36, Math.min(0.36, turnRate * 0.06)) * env;
    pr.miniJet.scale.set(1, 0.92 + Math.sin(a.t * 36) * 0.18, 1);
  } else if (a.id === 'funny_fart') {
    if (!a.soundDone && p > 0.2) { a.soundDone = true; playIdleFunnySound('fart'); }
    pr.puffGrp.visible = p > 0.18;
    const pf = Math.max(0, (p - 0.18) / 0.82);
    const backX = -Math.cos(r3d.robotRotY) * (0.35 + pf * 0.45);
    const backZ = Math.sin(r3d.robotRotY) * (0.35 + pf * 0.45);
    pr.puffGrp.position.set(backX, 0.16 + pf * 0.36, backZ);
    pr.puffGrp.scale.setScalar(0.55 + pf * 1.45);
    pr.puffMat.opacity = Math.max(0, (1 - pf) * 0.85);
    oy = Math.sin(Math.min(1, p * 2.5) * Math.PI) * 0.18;
    r3d.robotInner.rotation.x = Math.sin(p * Math.PI * 8) * 0.14 * (1 - p);
  } else if (a.id === 'angry_glare') {
    r3d.robotInner.rotation.y = getCameraFacingYaw();
    pr.browsGrp.visible = true;
    pr.spAngry.visible = true;
    pr.spAngry.position.set(0, 1.05 + Math.sin(a.t * 14) * 0.04, 0);
    if (r3d.robotEyeL && r3d.robotEyeL.material) {
      r3d.robotEyeL.material.color.setHex(0xef4444);
      if (r3d.robotEyeL.material.emissive) r3d.robotEyeL.material.emissive.setHex(0xdc2626);
    }
    if (r3d.robotEyeR && r3d.robotEyeR.material) {
      r3d.robotEyeR.material.color.setHex(0xf97316);
      if (r3d.robotEyeR.material.emissive) r3d.robotEyeR.material.emissive.setHex(0xea580c);
    }
    r3d.robotInner.rotation.x = Math.sin(a.t * 22) * 0.05;
  } else if (a.id === 'happy_spin') {
    r3d.robotInner.rotation.y = r3d.robotRotY + p * Math.PI * 2;
    oy = Math.abs(Math.sin(p * Math.PI * 2)) * 0.34;
    const s = 1 + Math.sin(p * Math.PI * 4) * 0.08;
    r3d.robotInner.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
  } else if (a.id === 'curious_scan') {
    const look = Math.sin(p * Math.PI * 2) * 0.95;
    r3d.robotInner.rotation.y = r3d.robotRotY + look;
    r3d.robotInner.rotation.z = -Math.sin(p * Math.PI * 2) * 0.08;
  } else if (a.id === 'robot_sneeze') {
    if (p < 0.45) {
      r3d.robotInner.rotation.z = 0.22 * (p / 0.45);
      r3d.robotInner.rotation.x = Math.sin(a.t * 48) * 0.09;
    } else {
      if (!a.soundDone) { a.soundDone = true; playIdleFunnySound('sneeze'); }
      const rp = (p - 0.45) / 0.55;
      r3d.robotInner.rotation.z = -0.32 * Math.sin(rp * Math.PI);
      pr.puffGrp.visible = true;
      const fx = Math.cos(r3d.robotRotY) * (0.3 + rp * 0.55);
      const fz = -Math.sin(r3d.robotRotY) * (0.3 + rp * 0.55);
      pr.puffGrp.position.set(fx, 0.36 + rp * 0.14, fz);
      pr.puffGrp.scale.setScalar(0.45 + rp * 1.1);
      pr.puffMat.opacity = Math.max(0, (1 - rp) * 0.8);
    }
  } else if (a.id === 'oil_coffee_sip') {
    pr.cupGrp.visible = true;
    const lift = Math.sin(p * Math.PI);
    pr.cupGrp.position.y = 0.26 + lift * 0.26;
    r3d.robotInner.rotation.z = lift * 0.24;
    if (p > 0.52) {
      pr.spPower.visible = true;
      const sp = (p - 0.52) / 0.48;
      pr.spPower.position.set(0, 0.92 + sp * 0.38, 0);
      pr.spPower.material.opacity = 1 - sp;
    }
  } else if (a.id === 'mini_party') {
    oy = Math.abs(Math.sin(p * Math.PI * 3)) * 0.28;
    pr.confettiGrp.visible = true;
    pr.confPieces.forEach((cp, idx) => {
      const dist = 0.16 + p * 0.72 * cp.speed;
      cp.mesh.position.set(
        Math.cos(cp.ang + p * 2.2) * dist,
        0.55 + Math.sin(p * Math.PI) * (0.55 + (idx % 2) * 0.2) - p * 0.25,
        Math.sin(cp.ang + p * 2.2) * dist
      );
      cp.mesh.rotation.set(a.t * 8 + idx, a.t * 6, 0);
      cp.mesh.scale.setScalar(Math.max(0.1, 1 - p * 0.85));
    });
  } else if (a.id === 'dramatic_melt') {
    const melt = p < 0.45 ? (p / 0.45) : (p < 0.72 ? 1 : Math.max(0, 1 - (p - 0.72) / 0.28));
    const sy = Math.max(0.28, 1 - melt * 0.72);
    const sxz = 1 + melt * 0.44;
    r3d.robotInner.scale.set(sxz, sy, sxz);
    if (p >= 0.72) oy = Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.22;
  } else if (a.id === 'breakdance_spin') {
    r3d.robotInner.rotation.y = r3d.robotRotY + p * Math.PI * 6;
    r3d.robotInner.rotation.z = Math.sin(p * Math.PI) * 0.42;
    oy = Math.sin(p * Math.PI) * 0.24;
    pr.spMusic.visible = true;
    pr.spMusic.position.set(Math.sin(a.t * 4) * 0.2, 0.92 + p * 0.4, 0);
    pr.spMusic.material.opacity = Math.sin(p * Math.PI);
  } else if (a.id === 'mini_zap') {
    if (!a.soundDone) { a.soundDone = true; playIdleFunnySound('zap'); }
    pr.zapGrp.visible = Math.floor(a.t * 22) % 2 === 0;
    pr.zapGrp.rotation.y += dt * 14;
    ox = (Math.random() - 0.5) * 0.06;
    oz = (Math.random() - 0.5) * 0.06;
  } else if (a.id === 'wave_hi') {
    r3d.robotInner.rotation.y = getCameraFacingYaw();
    r3d.robotInner.rotation.x = Math.sin(p * Math.PI * 5) * 0.14;
    oy = Math.sin(p * Math.PI) * 0.12;
    pr.spWave.visible = true;
    pr.spWave.position.set(0, 1.0 + Math.sin(a.t * 10) * 0.05, 0);
    pr.spWave.material.opacity = Math.sin(p * Math.PI);
  }

  r3d.robotGroup.position.set(r3d.robotPos.x + ox, baseRobotY + oy, r3d.robotPos.z + oz);

  if (a.t >= a.dur) {
    cancelRobotIdleAnim();
    robotIdleState.cooldown = 8.0 + Math.random() * 6.0;
  }
  return { ox, oy, oz };
}

/*****************************************************************
 * انفجار كوميدي للروبوت عند الفشل + 3 حركات ظهور عشوائية سينمائية
 * (emerge_ground 🌱 | drop_sky ☄️ | wind_assemble 🌪️)
 * جميع الجسيمات محجوزة مسبقاً (Object Pool) لسرعة 60 FPS بدون تسريب ذاكرة.
 *****************************************************************/
const ROBOT_RESPAWN_STYLES = ['emerge_ground', 'drop_sky', 'wind_assemble'];

const robotFxState = {
  mode: null,       // null | 'explode' | 'respawn'
  style: '',        // emerge_ground | drop_sky | wind_assemble
  lastRespawn: '',
  t: 0,
  dur: 0.5,
  originX: 0,
  originY: 0,
  originZ: 0,
  pool: null,
  poolRoot: null,
  pendingAutoRespawn: false,
};

function playRobotBoomSound() {
  if (typeof soundVolume !== 'undefined' && Number(soundVolume) <= 0.01) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._sharedIdleAudioCtx) window._sharedIdleAudioCtx = new AudioCtx();
    const ctx = window._sharedIdleAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const baseVol = Math.min(0.2, (typeof soundVolume !== 'undefined' ? Number(soundVolume) : 0.7) * 0.22);

    // موجة صوتية هابطة للانفجار
    const osc = ctx.createOscillator();
    const gOsc = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gOsc.gain.setValueAtTime(baseVol, now);
    gOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gOsc); gOsc.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.38);

    // نبضة ضوضاء قصيرة للشرارات
    const bufLen = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const gN = ctx.createGain();
    gN.gain.setValueAtTime(baseVol * 0.75, now);
    gN.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    noise.connect(gN); gN.connect(ctx.destination);
    noise.start(now);
  } catch (_) {}
}

function getRobotExplosionPalette() {
  const custom = (typeof getActiveCustomRobotConfig === 'function') ? getActiveCustomRobotConfig() : null;
  const p = (h, fb) => (typeof parseHexToInt === 'function' ? parseHexToInt(h, fb) : fb);
  if (custom) {
    return [p(custom.primary, 0x4f46e5), p(custom.secondary, 0x38bdf8), p(custom.accent, 0xfacc15)];
  }
  const cHex = (typeof getRobotCosmeticColorHex === 'function') ? getRobotCosmeticColorHex() : 0x4f46e5;
  return [cHex, 0x38bdf8, 0xfacc15];
}

function ensureRobotFxPool() {
  if (typeof window === 'undefined' || !window.THREE || typeof r3d === 'undefined' || !r3d.rootGroup) return null;
  if (robotFxState.pool && robotFxState.poolRoot === r3d.rootGroup) return robotFxState.pool;
  const THREE = window.THREE;
  const grp = new THREE.Group();
  grp.name = 'robot-fx-pool';
  grp.renderOrder = 25;

  // 24 مكعب شظايا وشرارات عالية التباين محجوزة مسبقاً
  const debrisGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
  const debris = [];
  for (let i = 0; i < 24; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(debrisGeo, mat);
    mesh.visible = false;
    mesh.renderOrder = 26;
    grp.add(mesh);
    debris.push({ mesh, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, sx: 0, sy: 0, sz: 0 });
  }

  // وميض انفجار برتقالي/أصفر مركزي خاطف
  const flashGeo = new THREE.SphereGeometry(0.38, 14, 14);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.visible = false;
  flash.renderOrder = 27;
  grp.add(flash);

  // 8 سحب دخان/غبار ناعمة
  const smokeGeo = new THREE.SphereGeometry(0.18, 10, 10);
  const smokes = [];
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(smokeGeo, mat);
    mesh.visible = false;
    mesh.renderOrder = 25;
    grp.add(mesh);
    smokes.push({ mesh, vx: 0, vy: 0, vz: 0 });
  }

  // حلقة صدمة/وميض/غبار أرضي
  const ringGeo = new THREE.TorusGeometry(0.36, 0.055, 8, 28);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.visible = false;
  ring.renderOrder = 26;
  grp.add(ring);

  // 12 جزيئة دوامة هواء (wind_assemble)
  const swirlGeo = new THREE.OctahedronGeometry(0.085, 0);
  const swirls = [];
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xfef08a, transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(swirlGeo, mat);
    mesh.visible = false;
    mesh.renderOrder = 26;
    grp.add(mesh);
    swirls.push({ mesh, baseAng: (i / 12) * Math.PI * 2, hOff: (i % 4) * 0.22 });
  }

  r3d.rootGroup.add(grp);
  robotFxState.poolRoot = r3d.rootGroup;
  robotFxState.pool = { grp, debris, flash, smokes, ring, swirls };
  return robotFxState.pool;
}

function hideRobotFxPool() {
  const pl = robotFxState.pool;
  if (!pl) return;
  pl.debris.forEach((d) => { d.mesh.visible = false; });
  pl.smokes.forEach((s) => { s.mesh.visible = false; });
  pl.swirls.forEach((w) => { w.mesh.visible = false; });
  if (pl.flash) pl.flash.visible = false;
  pl.ring.visible = false;
}

function cancelRobotExplosionRespawn() {
  robotFxState.mode = null;
  robotFxState.pendingAutoRespawn = false;
  robotFxState.t = 0;
  hideRobotFxPool();
  if (typeof r3d !== 'undefined' && r3d.robotGroup) r3d.robotGroup.visible = true;
  if (typeof r3d !== 'undefined' && r3d.robotInner) {
    r3d.robotInner.visible = true;
    r3d.robotInner.scale.set(1, 1, 1);
    r3d.robotInner.rotation.set(0, r3d.robotRotY || 0, 0);
  }
  if (typeof r3d !== 'undefined' && r3d.robotThruster) r3d.robotThruster.visible = true;
}

function triggerRobotExplosion() {
  if (typeof r3d === 'undefined' || !r3d.initialized || !r3d.robotGroup) return;
  cancelRobotIdleAnim();
  const pl = ensureRobotFxPool();
  if (!pl) return;
  hideRobotFxPool();

  robotFxState.mode = 'explode';
  robotFxState.t = 0;
  robotFxState.dur = 0.56;
  robotFxState.originX = r3d.robotPos.x;
  robotFxState.originY = r3d.robotY;
  robotFxState.originZ = r3d.robotPos.z;
  robotFxState.pendingAutoRespawn = true;

  const basePal = getRobotExplosionPalette();
  const pal = [...basePal, 0xf97316, 0xfacc15, 0xfef08a];
  pl.debris.forEach((d, i) => {
    const ang = (i / pl.debris.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const spd = 1.9 + Math.random() * 2.5;
    d.vx = Math.cos(ang) * spd;
    d.vz = Math.sin(ang) * spd;
    d.vy = 2.9 + Math.random() * 2.6;
    d.rx = (Math.random() - 0.5) * 20;
    d.ry = (Math.random() - 0.5) * 20;
    d.mesh.material.color.setHex(pal[i % pal.length]);
    d.mesh.material.opacity = 1;
    d.mesh.position.set(robotFxState.originX, robotFxState.originY + 0.36, robotFxState.originZ);
    d.mesh.scale.setScalar(0.9 + Math.random() * 0.55);
    d.mesh.visible = true;
  });

  if (pl.flash) {
    pl.flash.material.color.setHex(0xfef08a);
    pl.flash.material.opacity = 0.95;
    pl.flash.position.set(robotFxState.originX, robotFxState.originY + 0.38, robotFxState.originZ);
    pl.flash.scale.setScalar(0.5);
    pl.flash.visible = true;
  }

  pl.smokes.forEach((s, i) => {
    const ang = (i / pl.smokes.length) * Math.PI * 2;
    s.vx = Math.cos(ang) * (0.55 + Math.random() * 0.6);
    s.vz = Math.sin(ang) * (0.55 + Math.random() * 0.6);
    s.vy = 1.15 + Math.random() * 0.85;
    s.mesh.material.color.setHex(i % 2 === 0 ? 0xf8fafc : 0xe2e8f0);
    s.mesh.material.opacity = 0.92;
    s.mesh.position.set(robotFxState.originX, robotFxState.originY + 0.25, robotFxState.originZ);
    s.mesh.scale.setScalar(0.65);
    s.mesh.visible = true;
  });

  pl.ring.material.color.setHex(0xf97316);
  pl.ring.material.opacity = 0.98;
  pl.ring.position.set(robotFxState.originX, robotFxState.originY + 0.14, robotFxState.originZ);
  pl.ring.scale.setScalar(0.45);
  pl.ring.visible = true;

  if (r3d.robotInner) r3d.robotInner.visible = false;
  if (r3d.robotThruster) r3d.robotThruster.visible = false;
  playRobotBoomSound();
}

function triggerRandomRobotRespawn(forcedStyle = null) {
  if (typeof r3d === 'undefined' || !r3d.initialized || !r3d.robotGroup) return;
  cancelRobotIdleAnim();
  const pl = ensureRobotFxPool();
  if (!pl) return;
  hideRobotFxPool();

  let style = forcedStyle;
  if (!style || !ROBOT_RESPAWN_STYLES.includes(style)) {
    const pool = ROBOT_RESPAWN_STYLES.filter((s) => s !== robotFxState.lastRespawn);
    style = pool[Math.floor(Math.random() * pool.length)] || 'emerge_ground';
  }
  robotFxState.lastRespawn = style;
  robotFxState.mode = 'respawn';
  robotFxState.style = style;
  robotFxState.t = 0;
  robotFxState.dur = style === 'wind_assemble' ? 0.85 : (style === 'drop_sky' ? 0.72 : 0.68);
  robotFxState.originX = r3d.robotTarget.x;
  robotFxState.originY = r3d.robotY;
  robotFxState.originZ = r3d.robotTarget.z;
  robotFxState.pendingAutoRespawn = false;

  if (r3d.robotInner) r3d.robotInner.visible = true;
  if (r3d.robotThruster) r3d.robotThruster.visible = true;

  const pal = getRobotExplosionPalette();
  if (style === 'emerge_ground') {
    pl.ring.material.color.setHex(0xe2e8f0);
    pl.ring.material.opacity = 0.85;
    pl.ring.position.set(robotFxState.originX, robotFxState.originY + 0.05, robotFxState.originZ);
    pl.ring.scale.setScalar(0.4);
    pl.ring.visible = true;
    pl.smokes.forEach((s, i) => {
      const a = (i / pl.smokes.length) * Math.PI * 2;
      s.vx = Math.cos(a) * 0.85; s.vz = Math.sin(a) * 0.85; s.vy = 0.35;
      s.mesh.material.color.setHex(0xd6d3d1);
      s.mesh.material.opacity = 0.78;
      s.mesh.position.set(robotFxState.originX, robotFxState.originY + 0.06, robotFxState.originZ);
      s.mesh.scale.setScalar(0.42);
      s.mesh.visible = true;
    });
  } else if (style === 'drop_sky') {
    pl.ring.material.color.setHex(0x38bdf8);
    pl.ring.material.opacity = 0;
    pl.ring.position.set(robotFxState.originX, robotFxState.originY + 0.05, robotFxState.originZ);
    pl.ring.visible = false;
  } else if (style === 'wind_assemble') {
    pl.debris.forEach((d, i) => {
      const ang = (i / pl.debris.length) * Math.PI * 2;
      const rad = 1.05 + (i % 3) * 0.35;
      d.sx = Math.cos(ang) * rad;
      d.sy = 0.15 + (i % 5) * 0.28;
      d.sz = Math.sin(ang) * rad;
      d.mesh.material.color.setHex(pal[i % pal.length]);
      d.mesh.material.opacity = 0.95;
      d.mesh.scale.setScalar(0.9);
      d.mesh.visible = true;
    });
    pl.swirls.forEach((w) => {
      w.mesh.visible = true;
      w.mesh.material.opacity = 0.9;
    });
  }
}

function easeOutElasticSoft(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(2, -9 * x) * Math.cos(x * Math.PI * 2.5);
}

function updateRobotFx(dt, baseElevY) {
  if (!robotFxState.mode || !r3d.robotGroup || !r3d.robotInner) return { active: false };
  const pl = robotFxState.pool;
  robotFxState.t += dt;
  const p = Math.min(1, robotFxState.t / robotFxState.dur);

  if (robotFxState.mode === 'explode') {
    if (pl) {
      pl.debris.forEach((d) => {
        d.vy -= 9.5 * dt;
        d.mesh.position.x += d.vx * dt;
        d.mesh.position.y += d.vy * dt;
        d.mesh.position.z += d.vz * dt;
        if (d.mesh.position.y < baseElevY + 0.05) {
          d.mesh.position.y = baseElevY + 0.05;
          d.vy *= -0.35;
        }
        d.mesh.rotation.x += d.rx * dt;
        d.mesh.rotation.y += d.ry * dt;
        d.mesh.material.opacity = Math.max(0, 1 - p * p);
        d.mesh.scale.setScalar(Math.max(0.05, 1 - p * 0.75));
      });
      pl.smokes.forEach((s) => {
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        s.mesh.scale.setScalar(0.6 + p * 1.45);
        s.mesh.material.opacity = Math.max(0, (1 - p) * 0.75);
      });
      if (pl.flash) {
        const fp = Math.min(1, p / 0.38);
        pl.flash.visible = fp < 1;
        pl.flash.scale.setScalar(0.5 + fp * 2.1);
        pl.flash.material.opacity = Math.max(0, (1 - fp) * 0.95);
        pl.flash.material.color.setHex(fp < 0.45 ? 0xfef08a : 0xf97316);
      }
      pl.ring.scale.setScalar(0.45 + p * 2.8);
      pl.ring.material.opacity = Math.max(0, (1 - p) * 0.95);
    }
    if (p >= 1) {
      const shouldAuto = !!robotFxState.pendingAutoRespawn;
      hideRobotFxPool();
      robotFxState.mode = null;
      robotFxState.pendingAutoRespawn = false;
      if (shouldAuto) {
        // إعادة التموضع الظاهري مع تشغيل إحدى حركات الظهور الـ 3 العشوائية تلقائياً!
        triggerRandomRobotRespawn();
      } else {
        if (r3d.robotInner) r3d.robotInner.visible = true;
        if (r3d.robotThruster) r3d.robotThruster.visible = true;
      }
    }
    return { active: true, oy: 0 };
  }

  if (robotFxState.mode === 'respawn') {
    let oy = 0;
    const gx = r3d.robotTarget.x;
    const gz = r3d.robotTarget.z;
    r3d.robotPos.x = gx;
    r3d.robotPos.z = gz;

    if (robotFxState.style === 'emerge_ground') {
      const e = easeOutElasticSoft(p);
      oy = -0.95 * (1 - e);
      const sc = Math.max(0.2, Math.min(1.12, 0.35 + e * 0.65));
      r3d.robotInner.scale.set(sc, sc, sc);
      if (pl) {
        pl.ring.scale.setScalar(0.45 + p * 1.9);
        pl.ring.material.opacity = Math.max(0, (1 - p) * 0.85);
        pl.smokes.forEach((s) => {
          s.mesh.position.x += s.vx * dt;
          s.mesh.position.y += s.vy * dt;
          s.mesh.position.z += s.vz * dt;
          s.mesh.scale.setScalar(0.42 + p * 0.75);
          s.mesh.material.opacity = Math.max(0, (1 - p) * 0.65);
        });
      }
    } else if (robotFxState.style === 'drop_sky') {
      if (p < 0.56) {
        const dp = p / 0.56;
        oy = 4.2 * (1 - dp * dp);
        r3d.robotInner.scale.set(0.92, 1.16, 0.92);
      } else {
        const bp = (p - 0.56) / 0.44;
        const sq = Math.sin(bp * Math.PI) * (1 - bp * 0.5);
        r3d.robotInner.scale.set(1 + sq * 0.38, Math.max(0.58, 1 - sq * 0.42), 1 + sq * 0.38);
        oy = 0;
        if (pl) {
          pl.ring.visible = true;
          pl.ring.scale.setScalar(0.4 + bp * 2.1);
          pl.ring.material.opacity = Math.max(0, (1 - bp) * 0.9);
        }
      }
    } else if (robotFxState.style === 'wind_assemble') {
      const e = 1 - Math.pow(1 - p, 3);
      r3d.robotInner.scale.setScalar(Math.max(0.08, e));
      r3d.robotInner.rotation.y = r3d.robotRotY + (1 - e) * Math.PI * 4;
      oy = Math.sin(p * Math.PI) * 0.25;
      if (pl) {
        pl.debris.forEach((d) => {
          const spin = (1 - e) * Math.PI * 2.6;
          const dist = 1 - e;
          const rx = d.sx * Math.cos(spin) - d.sz * Math.sin(spin);
          const rz = d.sx * Math.sin(spin) + d.sz * Math.cos(spin);
          d.mesh.position.set(gx + rx * dist, baseElevY + 0.32 + d.sy * dist, gz + rz * dist);
          d.mesh.rotation.set(robotFxState.t * 10, robotFxState.t * 8, 0);
          d.mesh.scale.setScalar(Math.max(0.08, (1 - p * 0.85) * 0.9));
          d.mesh.material.opacity = Math.max(0, 1 - Math.max(0, (p - 0.72) / 0.28));
        });
        pl.swirls.forEach((w) => {
          const ang = w.baseAng + robotFxState.t * 9.5;
          const rad = (1 - e * 0.85) * 0.95;
          w.mesh.position.set(gx + Math.cos(ang) * rad, baseElevY + 0.14 + w.hOff + p * 0.75, gz + Math.sin(ang) * rad);
          w.mesh.rotation.y += dt * 10;
          w.mesh.material.opacity = Math.sin(p * Math.PI);
        });
      }
    }

    r3d.robotGroup.position.set(gx, baseElevY + oy, gz);
    if (p >= 1) {
      cancelRobotExplosionRespawn();
    }
    return { active: true, oy };
  }
  return { active: false };
}

window.triggerRobotExplosion = triggerRobotExplosion;
window.triggerRandomRobotRespawn = triggerRandomRobotRespawn;
window.cancelRobotExplosionRespawn = cancelRobotExplosionRespawn;
window.ensureRobotFxPool = ensureRobotFxPool;
window.JETPACK_FLIGHT_PATHS = JETPACK_FLIGHT_PATHS;
window.sampleJetpackFlightPath = sampleJetpackFlightPath;
window.updateRobotFx = updateRobotFx;
