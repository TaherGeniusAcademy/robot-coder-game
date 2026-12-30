/*****************************************************************
 * حركات الخمول العشوائية الـ 15 للروبوت ثلاثي الأبعاد (مع Buddy Bot!)
 * + 5 مسارات طيران نفاث عالية وواسعة (jetpack_panic — دائماً للأمام!)
 * + لقاء الزائر اللطيف (buddy_visit): 4 مداخل إبداعية + 5 مشاهد تفاعلية مضحكة
 * + انفجار 3D عند الفشل (24 شظية + وميض + دخان + صوت) + 3 حركات ظهور عشوائية
 * تُلغى جميع الحركات فوراً عند الضغط على Run / Step / Reset أو تغيير المرحلة!
 *****************************************************************/
const ROBOT_IDLE_LIST = [
  { id: 'cool_sunglasses', dur: 3.1 },
  { id: 'sleepy_zzz',      dur: 3.6 },
  { id: 'jetpack_panic',   dur: 5.0 },
  { id: 'buddy_visit',     dur: 6.2 },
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

const JETPACK_FLIGHT_PATHS = [
  'full_board_orbit',
  'forward_climb_loop',
  'figure_eight_wide',
  'diagonal_swoop',
  'spiral_tower_dive',
];

const BUDDY_ENTRANCES = ['emerge_ground', 'sky_parachute', 'portal_warp', 'jet_fly_in'];
const BUDDY_SKITS = ['friendly_chat', 'high_five', 'rock_paper_scissors', 'secret_tip', 'dance_duo'];
const JETPACK_FLIGHT_STYLES = ['smooth_cruise', 'turbo_zoom', 'bouncy_hover', 'playful_flip'];
const BUDDY_PALETTES = [
  { id: 'teal_orange', body: 0x14b8a6, head: 0x99f6e4, accent: 0xf97316, eye: 0xfde047 },
  { id: 'mint_pink',   body: 0x10b981, head: 0xa7f3d0, accent: 0xec4899, eye: 0xfef08a },
  { id: 'gold_indigo', body: 0xf59e0b, head: 0xfde68a, accent: 0x4f46e5, eye: 0x38bdf8 },
  { id: 'coral_sky',   body: 0xf43f5e, head: 0xfecdd3, accent: 0x0ea5e9, eye: 0xfef9c3 },
  { id: 'lime_slate',  body: 0x84cc16, head: 0xd9f99d, accent: 0x334155, eye: 0x22d3ee },
  { id: 'violet_amb',  body: 0x8b5cf6, head: 0xddd6fe, accent: 0xf59e0b, eye: 0x67e8f9 },
];
const BUDDY_SHAPES = ['cube', 'round', 'visor'];
const BUDDY_EYES = ['dots', 'happy', 'visor_bar'];
const BUDDY_GEARS = ['bulb', 'twin', 'crown', 'cat', 'propeller', 'shades', 'none'];

const robotIdleState = {
  cooldown: 6.0 + Math.random() * 4.0,
  lastId: '',
  lastFlightPath: '',
  lastFlightStyle: '',
  lastBuddyEntrance: '',
  lastBuddySkit: '',
  lastBuddyPalette: '',
  active: null,
  props: null,
  propsParent: null,
  buddy: null,
  buddyRoot: null,
  bubbleTexCache: {},
  ribbonTimer: 0,
  ribbonIdx: 0,
};

function makeTextSprite(THREE, txt, color = '#ffffff', bg = 'rgba(15,23,42,0.86)') {
  const key = `${txt}|${color}|${bg}`;
  let tex = robotIdleState.bubbleTexCache[key];
  if (!tex) {
    const cv = document.createElement('canvas');
    cv.width = 160; cv.height = 96;
    const ctx = cv.getContext('2d');
    if (bg) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(12, 10, 136, 68, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 3;
      ctx.stroke();
      // ذيل فقاعة المحادثة الصغير
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(68, 76); ctx.lineTo(80, 92); ctx.lineTo(92, 76);
      ctx.closePath(); ctx.fill();
    }
    ctx.font = '900 40px "Segoe UI Emoji", "Cairo", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(txt, 80, 45);
    tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    robotIdleState.bubbleTexCache[key] = tex;
  }
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(0.76, 0.46, 1);
  sp.renderOrder = 30;
  sp.visible = false;
  return sp;
}

function setSpriteBubbleText(THREE, sprite, txt, color = '#ffffff', bg = 'rgba(15,23,42,0.88)') {
  if (!sprite || !THREE) return;
  const key = `${txt}|${color}|${bg}`;
  let tex = robotIdleState.bubbleTexCache[key];
  if (!tex) {
    const tmp = makeTextSprite(THREE, txt, color, bg);
    tex = tmp.material.map;
    tmp.material.dispose();
  }
  sprite.material.map = tex;
  sprite.material.needsUpdate = true;
  sprite.visible = true;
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
    const baseVol = Math.min(0.14, (typeof soundVolume !== 'undefined' ? Number(soundVolume) : 0.7) * 0.14);

    if (kind === 'fart') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(baseVol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.32);
    } else if (kind === 'sneeze') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(baseVol, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.28);
    } else if (kind === 'zap') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.setValueAtTime(320, now + 0.05);
      osc.frequency.setValueAtTime(940, now + 0.1);
      g.gain.setValueAtTime(baseVol * 0.7, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.2);
    } else if (kind === 'hi') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
      g.gain.setValueAtTime(baseVol * 0.8, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.2);
    } else if (kind === 'highfive') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(1240, now + 0.09);
      g.gain.setValueAtTime(baseVol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.18);
    }
  } catch (_) {}
}

// تُبنى مرة واحدة فقط داخل innerGroup الخاصة بالروبوت
function buildRobotIdleProps(THREE, inner, parentGroup) {
  const shadesGrp = new THREE.Group();
  const sMat = new THREE.MeshBasicMaterial({ color: 0x020617 });
  const lLens = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.17), sMat);
  lLens.position.set(0.35, 0.56, -0.11);
  const rLens = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.17), sMat);
  rLens.position.set(0.35, 0.56, 0.11);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.09), sMat);
  bridge.position.set(0.35, 0.57, 0);
  shadesGrp.add(lLens, rLens, bridge);
  shadesGrp.visible = false;
  inner.add(shadesGrp);

  const browsGrp = new THREE.Group();
  const bMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.15), bMat);
  bL.position.set(0.34, 0.64, -0.12); bL.rotation.x = 0.45;
  const bR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.15), bMat);
  bR.position.set(0.34, 0.64, 0.12); bR.rotation.x = -0.45;
  browsGrp.add(bL, bR);
  browsGrp.visible = false;
  inner.add(browsGrp);

  const miniJet = new THREE.Group();
  const jfMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.94 });
  const jcMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.96 });
  [-0.14, 0.14].forEach((zOff) => {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.58, 8), jfMat);
    outer.rotation.x = Math.PI; outer.position.set(-0.28, -0.14, zOff);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 8), jcMat);
    core.rotation.x = Math.PI; core.position.set(-0.28, -0.06, zOff);
    miniJet.add(outer, core);
  });
  miniJet.visible = false;
  inner.add(miniJet);

  const cupGrp = new THREE.Group();
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.06, 0.14, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.4 })
  );
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 10), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  liquid.position.y = 0.065;
  cupGrp.add(cup, liquid);
  cupGrp.position.set(0.38, 0.28, 0.18);
  cupGrp.visible = false;
  inner.add(cupGrp);

  const puffGrp = new THREE.Group();
  const puffMat = new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0.85 });
  const puffGeo = new THREE.SphereGeometry(0.11, 8, 8);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(puffGeo, puffMat);
    s.position.set((i - 1.5) * 0.08, (i % 2) * 0.06, ((i % 3) - 1) * 0.07);
    puffGrp.add(s);
  }
  puffGrp.visible = false;
  parentGroup.add(puffGrp);

  const confettiGrp = new THREE.Group();
  const confColors = [0xf43f5e, 0xfacc15, 0x22d3ee, 0x4ade80, 0xc084fc];
  const confPieces = [];
  const cGeo = new THREE.BoxGeometry(0.06, 0.06, 0.02);
  for (let i = 0; i < 10; i++) {
    const cm = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: confColors[i % confColors.length] }));
    confettiGrp.add(cm);
    confPieces.push({ mesh: cm, ang: (i / 10) * Math.PI * 2, speed: 0.9 + (i % 3) * 0.35 });
  }
  confettiGrp.visible = false;
  parentGroup.add(confettiGrp);

  const zapGrp = new THREE.Group();
  const zMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.03), zMat);
    const a = (i / 6) * Math.PI * 2;
    b.position.set(Math.cos(a) * 0.42, 0.38, Math.sin(a) * 0.42);
    b.rotation.z = (i % 2 === 0 ? 0.55 : -0.55);
    zapGrp.add(b);
  }
  zapGrp.visible = false;
  parentGroup.add(zapGrp);

  const spZzz = makeTextSprite(THREE, 'Zzz', '#e0f2fe', 'rgba(15,23,42,0.75)');
  const spAngry = makeTextSprite(THREE, '💢', '#fecaca', 'rgba(127,29,29,0.75)');
  const spPower = makeTextSprite(THREE, '⚡', '#fef08a', 'rgba(15,23,42,0.75)');
  const spMusic = makeTextSprite(THREE, '♪ ♫', '#f5d0fe', 'rgba(88,28,135,0.75)');
  const spWave = makeTextSprite(THREE, '👋', '#fef9c3', 'rgba(15,23,42,0.75)');
  const playerBubble = makeTextSprite(THREE, '...', '#ffffff', 'rgba(30,41,59,0.9)');
  [spZzz, spAngry, spPower, spMusic, spWave, playerBubble].forEach((sp) => {
    sp.position.set(0, 1.05, 0);
    parentGroup.add(sp);
  });

  robotIdleState.props = {
    shadesGrp, browsGrp, miniJet, cupGrp, puffGrp, puffMat,
    confettiGrp, confPieces, zapGrp, spZzz, spAngry, spPower, spMusic, spWave, playerBubble,
  };
  robotIdleState.propsParent = parentGroup;
  ensureBuddyBot();
}

// --- بناء شريط الشرارات والدخان للطيران النفاث + الزائر اللطيف Buddy Bot ---
function ensureBuddyBot() {
  if (typeof window === 'undefined' || !window.THREE || typeof r3d === 'undefined' || !r3d.rootGroup) return null;
  if (robotIdleState.buddy && robotIdleState.buddyRoot === r3d.rootGroup) return robotIdleState.buddy;
  const THREE = window.THREE;

  const grp = new THREE.Group();
  grp.name = 'buddy-bot-visitor';
  grp.visible = false;

  const inner = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.35, metalness: 0.3 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0x99f6e4, roughness: 0.28, metalness: 0.2 });
  const accentMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), bodyMat);
  body.position.y = 0.27;
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.28), accentMat);
  belly.position.set(0.24, 0.23, 0);

  // 3 أشكال رأس محجوزة مسبقاً (بدون تسريب ذاكرة!)
  const headRound = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), headMat);
  headRound.position.y = 0.56;
  const headCube = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), headMat);
  headCube.position.y = 0.56; headCube.visible = false;
  const headVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.32, 10), headMat);
  headVisor.position.y = 0.56; headVisor.visible = false;

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.28), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  visor.position.set(0.15, 0.56, 0);

  // 3 أنماط عيون
  const eyesDots = new THREE.Group();
  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
  eL.position.set(0.23, 0.57, -0.075);
  const eR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
  eR.position.set(0.23, 0.57, 0.075);
  eyesDots.add(eL, eR);

  const eyesHappy = new THREE.Group();
  const hL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.085), eyeMat);
  hL.position.set(0.23, 0.58, -0.075); hL.rotation.x = 0.3;
  const hR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.085), eyeMat);
  hR.position.set(0.23, 0.58, 0.075); hR.rotation.x = -0.3;
  eyesHappy.add(hL, hR); eyesHappy.visible = false;

  const eyesBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.22), eyeMat);
  eyesBar.position.set(0.23, 0.57, 0); eyesBar.visible = false;

  // 6 إكسسوارات رأس عشوائية (bulb, twin, crown, cat, propeller, shades)
  const gearBulb = new THREE.Group();
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), accentMat);
  ant.position.y = 0.8;
  const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), accentMat);
  antTip.position.y = 0.9;
  gearBulb.add(ant, antTip);

  const gearTwin = new THREE.Group();
  [-0.1, 0.1].forEach((zOff) => {
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), accentMat);
    tStem.position.set(0, 0.8, zOff); tStem.rotation.x = zOff * 2.2;
    const tBall = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), eyeMat);
    tBall.position.set(0, 0.9, zOff * 1.45);
    gearTwin.add(tStem, tBall);
  });
  gearTwin.visible = false;

  const gearCrown = new THREE.Group();
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.08, 6), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  cBase.position.y = 0.78;
  gearCrown.add(cBase);
  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 4), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    const a = (i / 4) * Math.PI * 2;
    spike.position.set(Math.cos(a) * 0.09, 0.85, Math.sin(a) * 0.09);
    gearCrown.add(spike);
  }
  gearCrown.visible = false;

  const gearCat = new THREE.Group();
  [-0.12, 0.12].forEach((zOff) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.16, 4), accentMat);
    ear.position.set(0, 0.78, zOff);
    gearCat.add(ear);
  });
  gearCat.visible = false;

  const gearProp = new THREE.Group();
  const pMast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 6), accentMat);
  pMast.position.y = 0.78;
  const pBlades = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.05), eyeMat);
  pBlades.position.y = 0.85;
  gearProp.add(pMast, pBlades); gearProp.visible = false;

  const gearShades = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.3), new THREE.MeshBasicMaterial({ color: 0x020617 }));
  gearShades.position.set(0.24, 0.56, 0); gearShades.visible = false;

  inner.add(body, belly, headRound, headCube, headVisor, visor, eyesDots, eyesHappy, eyesBar, gearBulb, gearTwin, gearCrown, gearCat, gearProp, gearShades);

  // لهب نفاث صغير لدخول jet_fly_in
  const buddyJet = new THREE.Mesh(
    new THREE.ConeGeometry(0.08, 0.34, 8),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
  );
  buddyJet.rotation.x = Math.PI;
  buddyJet.position.set(-0.22, 0.06, 0);
  buddyJet.visible = false;
  inner.add(buddyJet);

  // مظلة ملونة صغيرة لدخول sky_parachute
  const parachute = new THREE.Group();
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide })
  );
  canopy.position.y = 1.25;
  const canopyStripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.035, 6, 18),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  canopyStripe.rotation.x = Math.PI / 2;
  canopyStripe.position.y = 1.22;
  parachute.add(canopy, canopyStripe);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 4), new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
    cord.position.set(Math.cos(a) * 0.2, 0.92, Math.sin(a) * 0.2);
    cord.rotation.z = Math.cos(a) * 0.28;
    cord.rotation.x = -Math.sin(a) * 0.28;
    parachute.add(cord);
  }
  parachute.visible = false;
  grp.add(inner, parachute);

  // بوابة ضوئية نيون لدخول portal_warp
  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.055, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 })
  );
  portal.position.y = 0.48;
  portal.visible = false;
  r3d.rootGroup.add(portal);

  // حلقة غبار/شرارة high-five
  const buddyDust = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
  );
  buddyDust.rotation.x = Math.PI / 2;
  buddyDust.position.y = 0.06;
  buddyDust.visible = false;
  r3d.rootGroup.add(buddyDust);

  // فقاعة كلام الزائر + نوتات موسيقية/شرارات high-five
  const bubble = makeTextSprite(THREE, '👋', '#ffffff', 'rgba(13,148,136,0.92)');
  bubble.position.set(0, 1.25, 0);
  grp.add(bubble);

  // شريط شرارات/دخان الطيران النفاث (18 كرة مجمّعة في الذاكرة)
  const ribbonGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const ribbon = [];
  for (let i = 0; i < 18; i++) {
    const rm = new THREE.Mesh(
      ribbonGeo,
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfef08a : (i % 3 === 1 ? 0xf97316 : 0xf1f5f9), transparent: true, opacity: 0 })
    );
    rm.visible = false;
    r3d.rootGroup.add(rm);
    ribbon.push({ mesh: rm, life: 0, maxLife: 0.55 });
  }

  r3d.rootGroup.add(grp);
  robotIdleState.buddyRoot = r3d.rootGroup;
  robotIdleState.buddy = {
    grp, inner, parachute, buddyJet, portal, buddyDust, bubble, ribbon,
    mats: { bodyMat, headMat, accentMat, eyeMat },
    shapes: { cube: headCube, round: headRound, visor: headVisor },
    eyes: { dots: eyesDots, happy: eyesHappy, visor_bar: eyesBar },
    gears: { bulb: gearBulb, twin: gearTwin, crown: gearCrown, cat: gearCat, propeller: gearProp, shades: gearShades },
    propBlades: pBlades,
  };
  return robotIdleState.buddy;
}

function applyBuddyAppearance(appearance) {
  const b = ensureBuddyBot();
  if (!b || !appearance || !b.mats) return;
  const pal = appearance.palette || BUDDY_PALETTES[0];
  b.mats.bodyMat.color.setHex(pal.body);
  b.mats.headMat.color.setHex(pal.head);
  b.mats.accentMat.color.setHex(pal.accent);
  b.mats.eyeMat.color.setHex(pal.eye);
  Object.entries(b.shapes).forEach(([k, m]) => { m.visible = (k === appearance.shape); });
  Object.entries(b.eyes).forEach(([k, m]) => { m.visible = (k === appearance.eyes); });
  Object.entries(b.gears).forEach(([k, m]) => { m.visible = (k === appearance.gear); });
}

function hideJetpackRibbon() {
  const b = robotIdleState.buddy;
  if (!b || !b.ribbon) return;
  b.ribbon.forEach((p) => { p.mesh.visible = false; p.life = 0; });
}

function hideBuddyBot() {
  const b = robotIdleState.buddy;
  if (!b) return;
  b.grp.visible = false;
  b.parachute.visible = false;
  b.buddyJet.visible = false;
  b.portal.visible = false;
  b.buddyDust.visible = false;
  b.bubble.visible = false;
}

function cancelRobotIdleAnim() {
  if (robotIdleState.props) {
    const p = robotIdleState.props;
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
    if (p.playerBubble) p.playerBubble.visible = false;
  }
  hideBuddyBot();
  hideJetpackRibbon();
  if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.stopAll === 'function') {
    RobotVoices.stopAll(true);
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
  if (typeof r3d !== 'undefined') {
    r3d._idleOffX = 0;
    r3d._idleOffZ = 0;
    r3d._idleYaw = null;
    r3d._idleBank = 0;
    if (r3d.robotInner) {
      r3d.robotInner.rotation.x = 0;
      r3d.robotInner.rotation.z = 0;
      r3d.robotInner.scale.set(1, 1, 1);
    }
    if (r3d.robotGroup) {
      r3d.robotGroup.position.set(r3d.robotTarget.x || 0, r3d.robotY || 0, r3d.robotTarget.z || 0);
    }
  }
}

// --- 5 مسارات طيران نفاث عالية وواسعة فوق كامل اللوحة (مع تنويع الارتفاع + الاتجاه + الأسلوب!) ---
function sampleJetpackFlightPath(pathId, p, originX, originZ, rows, cols, opts = {}) {
  const halfW = Math.max(2.0, (Number(cols) || 6) * 0.5);
  const halfD = Math.max(2.0, (Number(rows) || 6) * 0.5);
  const env = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
  const cx = -originX;
  const cz = -originZ;
  const dirSign = opts.dirSign === -1 ? -1 : 1;
  const altScale = Number(opts.altScale) || 1.0; // لتنويع الارتفاع بين 2.6 و3.8
  const style = opts.style || 'smooth_cruise';
  let ox = 0, oy = env * 2.85 * altScale, oz = 0, flipPitch = 0, barrelRoll = 0;

  if (pathId === 'full_board_orbit') {
    const ang = p * Math.PI * 2 * dirSign;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const rx = halfW * 0.92;
    const rz = halfD * 0.92;
    const superX = Math.sign(cosA) * Math.pow(Math.abs(cosA), 0.55) * rx;
    const superZ = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.55) * rz;
    ox = (cx + superX) * env;
    oz = (cz + superZ) * env;
    oy = (env * 3.0 + Math.sin(ang * 2) * 0.18 * env) * altScale;
  } else if (pathId === 'forward_climb_loop') {
    const t = p * Math.PI * 2 * dirSign;
    const spanX = halfW * 0.95;
    const spanZ = halfD * 0.72;
    ox = Math.sin(t) * spanX * env + cx * env * 0.65;
    oz = (1 - Math.cos(t)) * spanZ * 0.65 * env + cz * env * 0.5;
    oy = env * 3.2 * altScale;
    if (p > 0.32 && p < 0.68) {
      const fp = (p - 0.32) / 0.36;
      flipPitch = -fp * Math.PI * 2;
    }
  } else if (pathId === 'figure_eight_wide') {
    const t = p * Math.PI * 2 * dirSign;
    ox = (cx + Math.sin(t) * halfW * 0.95) * env;
    oz = (cz + Math.sin(t * 2) * halfD * 0.78) * env;
    oy = (env * 2.9 + Math.sin(t * 2) * 0.25 * env) * altScale;
  } else if (pathId === 'diagonal_swoop') {
    const t = p * Math.PI * 2 * dirSign;
    const diag = Math.sin(t);
    const arc = Math.sin(t * 2) * 0.35;
    ox = (cx + diag * halfW * 0.95) * env;
    oz = (cz + (diag * 0.8 + arc) * halfD * 0.85) * env;
    oy = (env * 3.0 + Math.abs(Math.cos(t)) * 0.4 * env) * altScale;
  } else {
    const t = p * Math.PI * 4 * dirSign;
    const rad = Math.sin(p * Math.PI) * Math.min(halfW, halfD) * 0.78;
    ox = (cx * env) + Math.cos(t) * rad;
    oz = (cz * env) + Math.sin(t) * rad;
    oy = (p < 0.45 ? (p / 0.45) * 3.35 : (p < 0.58 ? 3.35 + Math.sin((p - 0.45) * Math.PI * 6) * 0.08 : ((1 - p) / 0.42) * 3.35)) * altScale;
  }

  // تأثيرات أسلوب الطيران الشخصي
  if (style === 'bouncy_hover') {
    oy += Math.sin(p * Math.PI * 8) * 0.32 * env;
  } else if (style === 'playful_flip' && flipPitch === 0 && p > 0.32 && p < 0.68) {
    const fp = (p - 0.32) / 0.36;
    if (dirSign > 0) flipPitch = -fp * Math.PI * 2;
    else barrelRoll = fp * Math.PI * 2;
  }
  return { ox, oy, oz, flipPitch, barrelRoll };
}

function chooseBuddyOffset(rows, cols, pr, pc) {
  const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const grid = typeof getCurrentGridFor3D === 'function' ? getCurrentGridFor3D() : null;
  for (const [dr, dc] of dirs) {
    const nr = pr + dr, nc = pc + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
      const tv = grid && grid[nr] ? grid[nr][nc] : 0;
      if (tv !== 1 && tv !== 2 && tv !== 6 && tv !== 8) {
        return { offX: dc * 0.92, offZ: dr * 0.92, airHover: false };
      }
    }
  }
  // إذا كانت المربعات المجاورة مسدودة يقف الزائر طافياً بلطف بجانب الروبوت
  return { offX: 0.92, offZ: 0.0, airHover: true };
}

function pickNextIdleAnim(forcedId = null, forcedSub = null) {
  let chosen;
  if (forcedId) {
    chosen = ROBOT_IDLE_LIST.find((x) => x.id === forcedId) || ROBOT_IDLE_LIST[0];
  } else {
    const pool = ROBOT_IDLE_LIST.filter((x) => x.id !== robotIdleState.lastId);
    chosen = pool[Math.floor(Math.random() * pool.length)] || ROBOT_IDLE_LIST[0];
  }
  robotIdleState.lastId = chosen.id;

  let flightPath = JETPACK_FLIGHT_PATHS[0];
  let flightStyle = JETPACK_FLIGHT_STYLES[0];
  let flightDirSign = Math.random() < 0.5 ? 1 : -1;
  let flightAltScale = 0.88 + Math.random() * 0.25; // نطاق ارتفاع ≈ 2.6 → 3.8
  let animDur = chosen.dur;
  if (chosen.id === 'jetpack_panic') {
    if (forcedSub && JETPACK_FLIGHT_PATHS.includes(forcedSub)) {
      flightPath = forcedSub;
    } else {
      const fPool = JETPACK_FLIGHT_PATHS.filter((fp) => fp !== robotIdleState.lastFlightPath);
      flightPath = fPool[Math.floor(Math.random() * fPool.length)] || JETPACK_FLIGHT_PATHS[0];
    }
    robotIdleState.lastFlightPath = flightPath;

    const stPool = JETPACK_FLIGHT_STYLES.filter((st) => st !== robotIdleState.lastFlightStyle);
    flightStyle = stPool[Math.floor(Math.random() * stPool.length)] || JETPACK_FLIGHT_STYLES[0];
    robotIdleState.lastFlightStyle = flightStyle;
    animDur = flightStyle === 'turbo_zoom' ? 3.9 : (flightStyle === 'smooth_cruise' ? 5.6 : (flightStyle === 'bouncy_hover' ? 5.2 : 5.0));
  }

  let buddyEntrance = BUDDY_ENTRANCES[0];
  let buddySkit = BUDDY_SKITS[0];
  let buddySpot = { offX: 0.92, offZ: 0, airHover: false };
  let buddyAppearance = null;
  if (chosen.id === 'buddy_visit') {
    const ePool = BUDDY_ENTRANCES.filter((x) => x !== robotIdleState.lastBuddyEntrance);
    buddyEntrance = (forcedSub && BUDDY_ENTRANCES.includes(forcedSub)) ? forcedSub : (ePool[Math.floor(Math.random() * ePool.length)] || BUDDY_ENTRANCES[0]);
    robotIdleState.lastBuddyEntrance = buddyEntrance;

    const sPool = BUDDY_SKITS.filter((x) => x !== robotIdleState.lastBuddySkit);
    buddySkit = sPool[Math.floor(Math.random() * sPool.length)] || BUDDY_SKITS[0];
    robotIdleState.lastBuddySkit = buddySkit;

    const pPool = BUDDY_PALETTES.filter((p) => p.id !== robotIdleState.lastBuddyPalette);
    const chosenPal = pPool[Math.floor(Math.random() * pPool.length)] || BUDDY_PALETTES[0];
    robotIdleState.lastBuddyPalette = chosenPal.id;
    buddyAppearance = {
      palette: chosenPal,
      shape: BUDDY_SHAPES[Math.floor(Math.random() * BUDDY_SHAPES.length)],
      eyes: BUDDY_EYES[Math.floor(Math.random() * BUDDY_EYES.length)],
      gear: BUDDY_GEARS[Math.floor(Math.random() * BUDDY_GEARS.length)],
      scale: Number((0.78 + Math.random() * 0.20).toFixed(2)),
    };
    applyBuddyAppearance(buddyAppearance);

    const rNow = (typeof robot !== 'undefined' && robot) ? robot.r : 0;
    const cNow = (typeof robot !== 'undefined' && robot) ? robot.c : 0;
    buddySpot = chooseBuddyOffset(r3d.rows || 6, r3d.cols || 6, rNow, cNow);
  }

  const eyeLColor = (r3d.robotEyeL && r3d.robotEyeL.material) ? r3d.robotEyeL.material.color.getHex() : null;
  const eyeLEmis = (r3d.robotEyeL && r3d.robotEyeL.material && r3d.robotEyeL.material.emissive) ? r3d.robotEyeL.material.emissive.getHex() : 0;
  const eyeRColor = (r3d.robotEyeR && r3d.robotEyeR.material) ? r3d.robotEyeR.material.color.getHex() : null;
  const eyeREmis = (r3d.robotEyeR && r3d.robotEyeR.material && r3d.robotEyeR.material.emissive) ? r3d.robotEyeR.material.emissive.getHex() : 0;
  robotIdleState.active = {
    id: chosen.id,
    t: 0,
    dur: animDur,
    flightPath,
    flightStyle,
    flightDirSign,
    flightAltScale,
    buddyEntrance,
    buddySkit,
    buddySpot,
    buddyAppearance,
    rpsIcons: ['✊', '✌️', '✋'][Math.floor(Math.random() * 3)],
    rpsBuddy: ['✊', '✌️', '✋'][Math.floor(Math.random() * 3)],
    soundDone: false,
    hiFiveDone: false,
    eyeLColor, eyeLEmis, eyeRColor, eyeREmis,
  };
  if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.speakIdle === 'function') {
    if (['wave_hi','angry_glare','curious_scan','jetpack_panic','mini_party','happy_spin','oil_coffee_sip','robot_sneeze','breakdance_spin','cool_sunglasses','buddy_visit'].includes(chosen.id)) {
      RobotVoices.speakIdle(chosen.id);
    }
  }
}

function forceTriggerIdleAnim(id, sub = null) {
  if (typeof r3d === 'undefined' || !r3d.initialized) return false;
  cancelRobotIdleAnim();
  pickNextIdleAnim(id, sub);
  return true;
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

function updateJetpackRibbon(dt, active, wx, wy, wz) {
  const b = ensureBuddyBot();
  if (!b || !b.ribbon) return;
  if (active) {
    robotIdleState.ribbonTimer -= dt;
    if (robotIdleState.ribbonTimer <= 0) {
      robotIdleState.ribbonTimer = 0.035;
      const p = b.ribbon[robotIdleState.ribbonIdx % b.ribbon.length];
      robotIdleState.ribbonIdx++;
      p.life = p.maxLife;
      p.mesh.position.set(wx + (Math.random() - 0.5) * 0.14, wy - 0.05, wz + (Math.random() - 0.5) * 0.14);
      p.mesh.scale.setScalar(1.0);
      p.mesh.material.opacity = 0.92;
      p.mesh.visible = true;
    }
  }
  b.ribbon.forEach((p) => {
    if (p.life > 0) {
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
      } else {
        const f = p.life / p.maxLife;
        p.mesh.material.opacity = f * 0.88;
        p.mesh.scale.setScalar(0.45 + (1 - f) * 1.1);
        p.mesh.position.y += dt * 0.35;
      }
    }
  });
}

function updateBuddyVisitAnim(a, p, dt, baseRobotY, pr) {
  const THREE = window.THREE;
  const b = ensureBuddyBot();
  if (!b || !THREE) return { ox: 0, oy: 0, oz: 0 };

  const spot = a.buddySpot;
  const bxTarget = r3d.robotPos.x + spot.offX;
  const bzTarget = r3d.robotPos.z + spot.offZ;
  const byTarget = baseRobotY + (spot.airHover ? 0.35 : 0);

  // حساب الزاوية حتى ينظر كل روبوت للآخر بدقة
  const pFaceBuddyYaw = Math.atan2(-(bzTarget - r3d.robotPos.z), bxTarget - r3d.robotPos.x);
  const bFacePlayerYaw = Math.atan2(-(r3d.robotPos.z - bzTarget), r3d.robotPos.x - bxTarget);

  b.grp.visible = true;
  b.parachute.visible = false;
  b.buddyJet.visible = false;
  b.portal.visible = false;
  b.buddyDust.visible = false;
  b.bubble.visible = false;
  if (pr.playerBubble) pr.playerBubble.visible = false;

  let bx = bxTarget, by = byTarget, bz = bzTarget, bScale = 1, bYaw = bFacePlayerYaw, bTiltZ = 0;
  let py = 0, pTiltZ = 0, pYaw = pFaceBuddyYaw;

  // --- مرحلة الدخول (0 → 0.22) ---
  if (p < 0.22) {
    const ep = p / 0.22;
    const e = 1 - Math.pow(1 - ep, 3);
    if (a.buddyEntrance === 'emerge_ground') {
      by = byTarget - 0.95 * (1 - e);
      bScale = Math.max(0.2, e);
      b.buddyDust.visible = true;
      b.buddyDust.position.set(bxTarget, byTarget + 0.05, bzTarget);
      b.buddyDust.scale.setScalar(0.4 + ep * 1.4);
      b.buddyDust.material.opacity = (1 - ep) * 0.8;
    } else if (a.buddyEntrance === 'sky_parachute') {
      by = byTarget + 3.4 * (1 - e);
      b.parachute.visible = ep < 0.92;
      bTiltZ = Math.sin(ep * Math.PI * 3) * 0.16 * (1 - ep);
    } else if (a.buddyEntrance === 'portal_warp') {
      b.portal.visible = true;
      b.portal.position.set(bxTarget, byTarget + 0.45, bzTarget);
      b.portal.rotation.y = pFaceBuddyYaw + Math.PI / 2;
      b.portal.scale.setScalar(Math.max(0.15, Math.sin(ep * Math.PI * 0.6)));
      bScale = Math.max(0.08, e);
    } else {
      // jet_fly_in
      bx = bxTarget + (spot.offX >= 0 ? 3.8 : -3.8) * (1 - e);
      by = byTarget + 1.6 * (1 - e);
      b.buddyJet.visible = ep < 0.9;
      bTiltZ = -0.28 * (1 - ep);
    }
    if (!a.soundDone && ep > 0.7) { a.soundDone = true; playIdleFunnySound('hi'); }
  }
  // --- مرحلة التفاعل والدردشة (0.22 → 0.80) ---
  else if (p < 0.80) {
    const sp = (p - 0.22) / 0.58;
    if (a.buddySkit === 'friendly_chat') {
      const icons = ['...', '!?', '💡', '❤️', '👍'];
      const idx = Math.floor(sp * 5) % 5;
      if (idx % 2 === 0) {
        setSpriteBubbleText(THREE, b.bubble, icons[idx], '#ffffff', 'rgba(13,148,136,0.92)');
        bTiltZ = Math.sin(a.t * 14) * 0.12;
      } else {
        setSpriteBubbleText(THREE, pr.playerBubble, icons[idx], '#ffffff', 'rgba(79,70,229,0.92)');
        pTiltZ = Math.sin(a.t * 14) * 0.12;
      }
    } else if (a.buddySkit === 'high_five') {
      if (sp < 0.45) {
        setSpriteBubbleText(THREE, b.bubble, '🙌', '#fef08a', 'rgba(13,148,136,0.92)');
      } else {
        const hp = (sp - 0.45) / 0.55;
        const hop = Math.sin(hp * Math.PI) * 0.58;
        py = hop; by = byTarget + hop;
        if (!a.hiFiveDone) { a.hiFiveDone = true; playIdleFunnySound('highfive'); }
        b.buddyDust.visible = hp < 0.65;
        b.buddyDust.position.set((r3d.robotPos.x + bxTarget) * 0.5, baseRobotY + 0.55 + hop, (r3d.robotPos.z + bzTarget) * 0.5);
        b.buddyDust.scale.setScalar(0.35 + hp * 1.6);
        b.buddyDust.material.opacity = Math.max(0, 1 - hp * 1.6);
        setSpriteBubbleText(THREE, pr.playerBubble, '✨', '#fef08a', 'rgba(234,88,12,0.9)');
      }
    } else if (a.buddySkit === 'rock_paper_scissors') {
      if (sp < 0.55) {
        const bounce = Math.abs(Math.sin(sp * Math.PI * 6)) * 0.2;
        py = bounce; by = byTarget + bounce;
        setSpriteBubbleText(THREE, b.bubble, '✊', '#fff', 'rgba(13,148,136,0.9)');
        setSpriteBubbleText(THREE, pr.playerBubble, '✊', '#fff', 'rgba(79,70,229,0.9)');
      } else {
        setSpriteBubbleText(THREE, pr.playerBubble, a.rpsIcons, '#fef08a', 'rgba(79,70,229,0.92)');
        setSpriteBubbleText(THREE, b.bubble, a.rpsBuddy, '#fef08a', 'rgba(13,148,136,0.92)');
        py = Math.abs(Math.sin((sp - 0.55) * Math.PI * 4)) * 0.28;
        bTiltZ = -0.35 * Math.sin((sp - 0.55) * Math.PI);
      }
    } else if (a.buddySkit === 'secret_tip') {
      setSpriteBubbleText(THREE, b.bubble, sp < 0.5 ? '🧭' : '🏁', '#fef08a', 'rgba(13,148,136,0.92)');
      if (sp > 0.45) {
        setSpriteBubbleText(THREE, pr.playerBubble, '👌', '#bbf7d0', 'rgba(79,70,229,0.92)');
        pTiltZ = Math.sin(a.t * 16) * 0.14;
      }
    } else {
      // dance_duo
      const spin = sp * Math.PI * 4;
      const hop = Math.abs(Math.sin(sp * Math.PI * 6)) * 0.34;
      pYaw = pFaceBuddyYaw + spin;
      bYaw = bFacePlayerYaw - spin;
      py = hop; by = byTarget + hop;
      setSpriteBubbleText(THREE, b.bubble, '♪ ♫', '#f5d0fe', 'rgba(126,34,206,0.9)');
      setSpriteBubbleText(THREE, pr.playerBubble, '♫ ♪', '#bae6fd', 'rgba(14,116,144,0.9)');
    }
  }
  // --- مرحلة التوديع والمغادرة (0.80 → 1.0) ---
  else {
    const dp = (p - 0.80) / 0.20;
    setSpriteBubbleText(THREE, b.bubble, '👋', '#fef9c3', 'rgba(13,148,136,0.92)');
    if (a.buddyEntrance === 'emerge_ground') {
      by = byTarget - 1.05 * dp;
      bScale = Math.max(0.08, 1 - dp);
    } else if (a.buddyEntrance === 'portal_warp') {
      b.portal.visible = true;
      b.portal.position.set(bxTarget, byTarget + 0.45, bzTarget);
      b.portal.rotation.y = pFaceBuddyYaw + Math.PI / 2;
      b.portal.scale.setScalar(Math.max(0.08, 1 - dp));
      bScale = Math.max(0.08, 1 - dp);
    } else {
      by = byTarget + 3.6 * dp * dp;
      b.buddyJet.visible = true;
    }
  }

  const visScale = (a.buddyAppearance && a.buddyAppearance.scale) ? a.buddyAppearance.scale : 0.9;
  if (b.propBlades && b.gears && b.gears.propeller && b.gears.propeller.visible) {
    b.propBlades.rotation.y += dt * 22;
  }
  b.grp.position.set(bx, by, bz);
  b.inner.rotation.set(0, bYaw, bTiltZ);
  b.inner.scale.setScalar(bScale * visScale);

  r3d.robotInner.rotation.y = pYaw;
  r3d.robotInner.rotation.z = pTiltZ;
  r3d._idleYaw = pYaw;
  return { ox: 0, oy: py, oz: 0 };
}

// تُستدعى داخل start3DLoop بعد تحديث موقع الروبوت الأساسي
// وتعيد إزاحة { ox, oy, oz } حتى يتبعها ظل التلامس الأرضي والكاميرات بدقة!
function updateRobotIdleAnim(dt, baseRobotY, canPlayIdle) {
  if (!robotIdleState.props || !r3d.robotGroup || !r3d.robotInner) return { ox: 0, oy: 0, oz: 0 };

  if (!canPlayIdle) {
    if (robotIdleState.active) cancelRobotIdleAnim();
    updateJetpackRibbon(dt, false, 0, 0, 0);
    robotIdleState.cooldown = Math.min(robotIdleState.cooldown, 8.0);
    return { ox: 0, oy: 0, oz: 0 };
  }

  if (!robotIdleState.active) {
    updateJetpackRibbon(dt, false, 0, 0, 0);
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
  r3d._idleYaw = null;
  r3d._idleBank = 0;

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
    const fOpts = { dirSign: a.flightDirSign, altScale: a.flightAltScale, style: a.flightStyle };
    const sample = sampleJetpackFlightPath(fpId, p, r3d.robotPos.x, r3d.robotPos.z, rows, cols, fOpts);
    const ahead = sampleJetpackFlightPath(fpId, Math.min(0.999, p + 0.008), r3d.robotPos.x, r3d.robotPos.z, rows, cols, fOpts);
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
      const tangentYaw = Math.atan2(-dz, dx);
      const delta = normalizeAngleDelta(tangentYaw - a.flightYaw);
      turnRate = delta / Math.max(0.016, dt);
      a.flightYaw += delta * Math.min(1, dt * 16);
    }

    if (p > 0.86) {
      const landBlend = (p - 0.86) / 0.14;
      const dEnd = normalizeAngleDelta(r3d.robotRotY - a.flightYaw);
      r3d.robotInner.rotation.y = a.flightYaw + dEnd * landBlend;
    } else {
      r3d.robotInner.rotation.y = a.flightYaw;
    }
    const bank = Math.max(-0.38, Math.min(0.38, turnRate * 0.06)) * env;
    r3d.robotInner.rotation.z = (-0.28 * env) + (sample.flipPitch || 0);
    r3d.robotInner.rotation.x = bank + (sample.barrelRoll || 0);
    r3d._idleYaw = r3d.robotInner.rotation.y;
    r3d._idleBank = bank * 0.35;
    // لهب توربو أزرق/برتقالي أسرع في turbo_zoom
    const flameMul = a.flightStyle === 'turbo_zoom' ? 1.32 : 1.0;
    pr.miniJet.scale.set(flameMul, (0.9 + Math.sin(a.t * 42) * 0.22) * flameMul, flameMul);

    updateJetpackRibbon(dt, true, r3d.robotPos.x + ox, baseRobotY + oy, r3d.robotPos.z + oz);
  } else if (a.id === 'buddy_visit') {
    const off = updateBuddyVisitAnim(a, p, dt, baseRobotY, pr);
    ox = off.ox; oy = off.oy; oz = off.oz;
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
    robotIdleState.cooldown = 7.5 + Math.random() * 5.5;
  }
  return { ox, oy, oz };
}

/*****************************************************************
 * انفجار كوميدي للروبوت عند الفشل + 3 حركات ظهور عشوائية سينمائية
 * (emerge_ground 🌱 | drop_sky ☄️ | wind_assemble 🌪️)
 *****************************************************************/
const ROBOT_RESPAWN_STYLES = ['emerge_ground', 'drop_sky', 'wind_assemble'];

const robotFxState = {
  mode: null,
  style: '',
  lastRespawn: '',
  t: 0,
  dur: 0.56,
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

    const osc = ctx.createOscillator();
    const gOsc = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gOsc.gain.setValueAtTime(baseVol, now);
    gOsc.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gOsc); gOsc.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.38);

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

  const flashGeo = new THREE.SphereGeometry(0.38, 14, 14);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0 });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  flash.visible = false;
  flash.renderOrder = 27;
  grp.add(flash);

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

  const ringGeo = new THREE.TorusGeometry(0.36, 0.055, 8, 28);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.visible = false;
  ring.renderOrder = 26;
  grp.add(ring);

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
window.ensureBuddyBot = ensureBuddyBot;
window.cancelRobotIdleAnim = cancelRobotIdleAnim;
window.forceTriggerIdleAnim = forceTriggerIdleAnim;
window.JETPACK_FLIGHT_PATHS = JETPACK_FLIGHT_PATHS;
window.JETPACK_FLIGHT_STYLES = JETPACK_FLIGHT_STYLES;
window.BUDDY_PALETTES = BUDDY_PALETTES;
window.BUDDY_ENTRANCES = BUDDY_ENTRANCES;
window.BUDDY_SKITS = BUDDY_SKITS;
window.sampleJetpackFlightPath = sampleJetpackFlightPath;
window.robotIdleState = robotIdleState;
