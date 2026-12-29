/*****************************************************************
 * حركات الخمول العشوائية الـ 14 للروبوت ثلاثي الأبعاد (Pixar-Style Idle)
 * تعمل فقط في وضع اللعب عندما لا يكون البرنامج قيد التشغيل،
 * وتُلغى فوراً وبانسيابية لحظة الضغط على «تشغيل».
 * تستخدم عناصر وخامات إجرائية مخبأة (cached) بدون أي ظلال إضافية.
 *****************************************************************/
const ROBOT_IDLE_LIST = [
  { id: 'cool_sunglasses', dur: 3.1 },
  { id: 'sleepy_zzz',      dur: 3.6 },
  { id: 'jetpack_panic',   dur: 4.0 },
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

function pickNextIdleAnim() {
  const pool = ROBOT_IDLE_LIST.filter((x) => x.id !== robotIdleState.lastId);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || ROBOT_IDLE_LIST[0];
  robotIdleState.lastId = chosen.id;
  const eyeLColor = (r3d.robotEyeL && r3d.robotEyeL.material) ? r3d.robotEyeL.material.color.getHex() : null;
  const eyeLEmis = (r3d.robotEyeL && r3d.robotEyeL.material && r3d.robotEyeL.material.emissive) ? r3d.robotEyeL.material.emissive.getHex() : 0;
  const eyeRColor = (r3d.robotEyeR && r3d.robotEyeR.material) ? r3d.robotEyeR.material.color.getHex() : null;
  const eyeREmis = (r3d.robotEyeR && r3d.robotEyeR.material && r3d.robotEyeR.material.emissive) ? r3d.robotEyeR.material.emissive.getHex() : 0;
  robotIdleState.active = {
    id: chosen.id,
    t: 0,
    dur: chosen.dur,
    variant: Math.floor(Math.random() * 3), // لتنويع مسار الطيران في jetpack_panic
    soundDone: false,
    eyeLColor, eyeLEmis, eyeRColor, eyeREmis,
  };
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
    const env = Math.sin(p * Math.PI); // يصعد من 0 إلى 1 ويعود بدقة إلى 0 على مربعه!
    oy = env * 1.65;
    const ang = p * Math.PI * 2 * (a.variant === 1 ? 2 : 1);
    const rad = env * (a.variant === 2 ? 0.65 : 1.05);
    ox = Math.cos(ang) * rad - (env * 0.15 * Math.cos(0));
    oz = Math.sin(ang) * rad;
    r3d.robotInner.rotation.y = -ang + Math.PI / 2;
    r3d.robotInner.rotation.z = -0.22 * env;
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
