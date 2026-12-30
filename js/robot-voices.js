/*****************************************************************
 * RobotVoices — Expressive Robotic English Idle Voices & Synced VFX
 * - Zero external downloads / 0 KB audio assets / 100% offline PWA safe
 * - Hybrid Web Speech API (en-US, pitch 1.45–1.75) + Web Audio pre-chirp
 * - Guaranteed Web Audio formant robot synth fallback when Speech unavailable
 * - Synchronized 3D/2D popping speech bubble, neon sound-wave rings, spark burst
 *****************************************************************/
(function (global) {
  'use strict';

  const VOICE_PREF_KEY = 'robot_coder_voice_enabled';
  let robotVoiceEnabled = true;
  try {
    const saved = localStorage.getItem(VOICE_PREF_KEY);
    if (saved === '0' || saved === 'false') robotVoiceEnabled = false;
  } catch (_) {}

  let userUnlocked = false;
  let audioCtx = null;
  let lastPhraseText = '';
  let activeVfx = null; // { t, dur, color, text, emoji }
  let fxPool = null;
  let fxPoolRoot = null;
  let texCache = {};
  let pillHideTimer = null;

  const PHRASE_GROUPS = {
    greeting: {
      color: 0x22d3ee, hex: '#22d3ee', bg: 'rgba(8,145,178,0.92)', spark: '✨',
      phrases: [
        { text: 'Hello!', emoji: '👋', pitch: 1.56, rate: 1.12 },
        { text: 'Hi there!', emoji: '🤖', pitch: 1.62, rate: 1.15 },
        { text: 'Bot-bot!', emoji: '🤖', pitch: 1.72, rate: 1.2 },
        { text: 'Hey, friend!', emoji: '💙', pitch: 1.55, rate: 1.12 },
      ],
    },
    play: {
      color: 0xf97316, hex: '#f97316', bg: 'rgba(234,88,12,0.92)', spark: '!',
      phrases: [
        { text: 'Hey, you!', emoji: '👉', pitch: 1.64, rate: 1.18 },
        { text: 'Play!!', emoji: '🎮', pitch: 1.72, rate: 1.22 },
        { text: "Let's play!", emoji: '🕹️', pitch: 1.58, rate: 1.14 },
        { text: 'Anyone there?', emoji: '👀', pitch: 1.52, rate: 1.08 },
        { text: 'Code me!', emoji: '💻', pitch: 1.6, rate: 1.16 },
      ],
    },
    wow: {
      color: 0xfacc15, hex: '#facc15', bg: 'rgba(180,83,9,0.94)', spark: '⚡',
      phrases: [
        { text: 'Wow!', emoji: '✨', pitch: 1.68, rate: 1.1 },
        { text: 'Woo-hoo!', emoji: '🚀', pitch: 1.75, rate: 1.22 },
        { text: 'Blast off!', emoji: '🔥', pitch: 1.6, rate: 1.2 },
        { text: 'Awesome!', emoji: '🌟', pitch: 1.56, rate: 1.14 },
        { text: 'Go, go, go!', emoji: '💨', pitch: 1.66, rate: 1.25 },
      ],
    },
    quirk: {
      color: 0xe879f9, hex: '#e879f9', bg: 'rgba(134,25,143,0.92)', spark: '♪',
      phrases: [
        { text: 'Beep-boop!', emoji: '🤖', pitch: 1.7, rate: 1.18 },
        { text: 'Achoo!', emoji: '🤧', pitch: 1.66, rate: 1.22 },
        { text: 'Cool!', emoji: '😎', pitch: 1.46, rate: 1.06 },
        { text: 'Yummy oil!', emoji: '☕', pitch: 1.58, rate: 1.12 },
        { text: 'Dance time!', emoji: '🎵', pitch: 1.64, rate: 1.18 },
      ],
    },
    buddy: {
      color: 0x34d399, hex: '#34d399', bg: 'rgba(5,150,105,0.92)', spark: '✨',
      phrases: [
        { text: 'Hello, bot!', emoji: '🤝', pitch: 1.75, rate: 1.2 },
        { text: 'Hi buddy!', emoji: '😄', pitch: 1.52, rate: 1.14 },
        { text: 'Bot-bot!', emoji: '🤖', pitch: 1.74, rate: 1.2 },
      ],
    },
  };

  function resolveGroup(hint) {
    if (!hint) return PHRASE_GROUPS.greeting;
    const h = String(hint).toLowerCase();
    if (h === 'botbot' || h === 'hello' || h === 'greeting' || h === 'wave_hi') return PHRASE_GROUPS.greeting;
    if (h === 'play' || h === 'angry_glare' || h === 'curious_scan') return PHRASE_GROUPS.play;
    if (h === 'wow' || h === 'jetpack_panic' || h === 'mini_party' || h === 'happy_spin') return PHRASE_GROUPS.wow;
    if (h === 'buddy' || h === 'buddy_visit') return PHRASE_GROUPS.buddy;
    return PHRASE_GROUPS.quirk;
  }

  function isGlobalSoundAllowed() {
    if (!robotVoiceEnabled) return false;
    if (typeof soundVolume !== 'undefined' && Number(soundVolume) <= 0.01) return false;
    return true;
  }

  function unlockAudio() {
    userUnlocked = true;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (AC && !audioCtx) audioCtx = new AC();
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    } catch (_) {}
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('click', unlockAudio, { once: true, passive: true });
    document.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    document.addEventListener('keydown', unlockAudio, { once: true, passive: true });
  }

  function playPreChirp(isFallbackSynth = false, excite = 1.0) {
    if (!userUnlocked || !isGlobalSoundAllowed()) return;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const now = audioCtx.currentTime;
      const vol = Math.min(0.14, (typeof soundVolume !== 'undefined' ? Number(soundVolume) : 0.7) * 0.14);

      const freqs = isFallbackSynth ? [460 * excite, 680 * excite, 540 * excite, 820 * excite] : [580 * excite, 860 * excite];
      const step = isFallbackSynth ? 0.085 : 0.045;
      freqs.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        const t0 = now + idx * step;
        osc.frequency.setValueAtTime(f, t0);
        osc.frequency.exponentialRampToValueAtTime(f * (idx === freqs.length - 1 ? 1.18 : 0.92), t0 + step * 0.85);
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + step);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + step + 0.01);
      });
    } catch (_) {}
  }

  function speakTextAudio(text, pitch, rate) {
    if (!userUnlocked || !isGlobalSoundAllowed()) return;
    let usedSpeech = false;
    try {
      if (typeof global.speechSynthesis !== 'undefined' && typeof global.SpeechSynthesisUtterance === 'function') {
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const enVoice = voices.find((v) => v && v.lang && v.lang.toLowerCase().startsWith('en'));
        global.speechSynthesis.cancel();
        const utt = new global.SpeechSynthesisUtterance(text);
        utt.lang = 'en-US';
        if (enVoice) utt.voice = enVoice;
        utt.pitch = Math.max(1.3, Math.min(1.9, pitch || 1.6));
        utt.rate = Math.max(0.95, Math.min(1.35, rate || 1.15));
        utt.volume = Math.min(0.85, (typeof soundVolume !== 'undefined' ? Number(soundVolume) : 0.75));
        playPreChirp(false, 1.0);
        global.speechSynthesis.speak(utt);
        usedSpeech = true;
      }
    } catch (_) {}
    if (!usedSpeech) {
      playPreChirp(true, (pitch || 1.6) / 1.5);
    }
  }

  function getBubbleTex(THREE, label, borderHex, bg) {
    const key = `${label}|${borderHex}|${bg}`;
    if (texCache[key]) return texCache[key];
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(10, 10, 236, 64, 24);
    ctx.fill();
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(116, 73); ctx.lineTo(128, 90); ctx.lineTo(140, 73);
    ctx.closePath(); ctx.fill();
    ctx.font = '900 28px "Cairo", "Segoe UI Emoji", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 128, 43);
    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    texCache[key] = tex;
    return tex;
  }

  function ensureFxPool() {
    if (typeof global.THREE === 'undefined' || typeof r3d === 'undefined' || !r3d.rootGroup) return null;
    if (fxPool && fxPoolRoot === r3d.rootGroup) return fxPool;
    const THREE = global.THREE;
    const grp = new THREE.Group();
    grp.name = 'robot-voice-vfx-pool';
    grp.renderOrder = 32;

    const bubbleMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false, opacity: 1 });
    const bubble = new THREE.Sprite(bubbleMat);
    bubble.visible = false;
    bubble.renderOrder = 35;
    grp.add(bubble);

    const ringGeo = new THREE.TorusGeometry(0.32, 0.032, 8, 28);
    ringGeo.rotateX(Math.PI / 2);
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0 }));
      m.visible = false;
      m.renderOrder = 33;
      grp.add(m);
      rings.push(m);
    }

    const sparkGeo = new THREE.OctahedronGeometry(0.06, 0);
    const sparks = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(sparkGeo, new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 }));
      m.visible = false;
      m.renderOrder = 34;
      grp.add(m);
      sparks.push({ mesh: m, ang: (i / 6) * Math.PI * 2, speed: 0.9 + (i % 2) * 0.35 });
    }

    r3d.rootGroup.add(grp);
    fxPoolRoot = r3d.rootGroup;
    fxPool = { grp, bubble, rings, sparks };
    return fxPool;
  }

  function show2DSpeechPill(label, borderHex) {
    if (typeof document === 'undefined') return;
    let pill = document.getElementById('robot-voice-2d-pill');
    const host = document.getElementById('board-container');
    if (!host) return;
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'robot-voice-2d-pill';
      pill.className = 'hidden pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-[32] px-3 py-1 rounded-full bg-slate-900/92 text-white text-xs font-black shadow-lg border-2 whitespace-nowrap transition-all duration-200';
      host.appendChild(pill);
    }
    pill.textContent = label;
    pill.style.borderColor = borderHex;
    pill.classList.remove('hidden');
    if (pillHideTimer) clearTimeout(pillHideTimer);
    pillHideTimer = setTimeout(() => {
      pillHideTimer = null;
      if (pill) pill.classList.add('hidden');
    }, 1650);
  }

  function speakIdle(hint = 'greeting', forcedText = null) {
    if (typeof isRunning !== 'undefined' && isRunning) return null;
    const grp = resolveGroup(hint);
    let chosen;
    if (forcedText) {
      chosen = { text: forcedText, emoji: '🤖', pitch: 1.62, rate: 1.15 };
    } else {
      const pool = grp.phrases.filter((p) => p.text !== lastPhraseText);
      chosen = pool[Math.floor(Math.random() * pool.length)] || grp.phrases[0];
    }
    lastPhraseText = chosen.text;
    const fullLabel = `${chosen.emoji} "${chosen.text.toUpperCase()}"`;

    speakTextAudio(chosen.text, chosen.pitch, chosen.rate);
    show2DSpeechPill(fullLabel, grp.hex);

    activeVfx = {
      t: 0,
      dur: 1.65,
      color: grp.color,
      hex: grp.hex,
      bg: grp.bg,
      label: fullLabel,
    };

    const pl = ensureFxPool();
    if (pl && global.THREE) {
      pl.bubble.material.map = getBubbleTex(global.THREE, fullLabel, grp.hex, grp.bg);
      pl.bubble.material.needsUpdate = true;
      pl.bubble.material.opacity = 1;
      pl.bubble.visible = true;
      pl.rings.forEach((r) => { r.material.color.setHex(grp.color); r.visible = true; });
      pl.sparks.forEach((s) => { s.mesh.material.color.setHex(grp.color); s.mesh.visible = true; });
    }
    return chosen.text;
  }

  function updateVfx(dt) {
    if (!activeVfx) return;
    activeVfx.t += dt;
    const p = Math.min(1, activeVfx.t / activeVfx.dur);
    const pl = fxPool;
    if (pl && typeof r3d !== 'undefined' && r3d.robotGroup) {
      const rx = r3d.robotGroup.position.x;
      const ry = r3d.robotGroup.position.y;
      const rz = r3d.robotGroup.position.z;

      // elastic spring pop-in (0 -> 1.15 -> 1.0)
      const pop = p < 0.14 ? (p / 0.14) * 1.16 : (p < 0.25 ? 1.16 - ((p - 0.14) / 0.11) * 0.16 : 1.0);
      const fade = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
      pl.bubble.position.set(rx, ry + 1.28 + p * 0.26, rz);
      pl.bubble.scale.set(1.22 * pop, 0.46 * pop, 1);
      pl.bubble.material.opacity = fade;

      pl.rings.forEach((r, idx) => {
        const rp = (p - idx * 0.16);
        if (rp > 0 && rp < 0.85) {
          const n = rp / 0.85;
          r.visible = true;
          r.position.set(rx, ry + 0.65, rz);
          r.scale.setScalar(0.55 + n * 1.85);
          r.material.opacity = (1 - n) * 0.82;
        } else {
          r.visible = false;
        }
      });

      pl.sparks.forEach((s, idx) => {
        const dist = 0.25 + p * 0.95 * s.speed;
        s.mesh.position.set(
          rx + Math.cos(s.ang + p * 3.0) * dist,
          ry + 0.78 + Math.sin(p * Math.PI) * 0.55 + (idx % 2) * 0.14,
          rz + Math.sin(s.ang + p * 3.0) * dist
        );
        s.mesh.rotation.y += dt * 8;
        s.mesh.scale.setScalar(Math.max(0.1, 1 - p * 0.75));
        s.mesh.material.opacity = fade * 0.9;
      });

      // نبض خفيف للهوائي والعينين متزامن مع الصوت
      if (r3d.robotAntennaTip && r3d.robotAntennaTip.material) {
        r3d.robotAntennaTip.material.emissiveIntensity = 1.6 + Math.sin(activeVfx.t * 26) * 0.9;
      }
      if (r3d.robotInner && p < 0.55) {
        const b = Math.sin(activeVfx.t * 20) * 0.05;
        r3d.robotInner.scale.y = 1 + b;
      }
    }

    if (p >= 1) stopAll(false);
  }

  function stopAll(cancelSpeech = true) {
    activeVfx = null;
    if (cancelSpeech) {
      try { if (typeof global.speechSynthesis !== 'undefined') global.speechSynthesis.cancel(); } catch (_) {}
    }
    if (pillHideTimer) { clearTimeout(pillHideTimer); pillHideTimer = null; }
    if (typeof document !== 'undefined') {
      const pill = document.getElementById('robot-voice-2d-pill');
      if (pill) pill.classList.add('hidden');
    }
    if (fxPool) {
      fxPool.bubble.visible = false;
      fxPool.rings.forEach((r) => { r.visible = false; });
      fxPool.sparks.forEach((s) => { s.mesh.visible = false; });
    }
  }

  function isEnabled() {
    return robotVoiceEnabled;
  }

  function toggleEnabled() {
    robotVoiceEnabled = !robotVoiceEnabled;
    try { localStorage.setItem(VOICE_PREF_KEY, robotVoiceEnabled ? '1' : '0'); } catch (_) {}
    if (!robotVoiceEnabled) stopAll(true);
    if (typeof renderMenuDrawerDynamic === 'function') renderMenuDrawerDynamic();
    return robotVoiceEnabled;
  }

  global.RobotVoices = {
    speakIdle,
    updateVfx,
    stopAll,
    isEnabled,
    toggleEnabled,
    PHRASE_GROUPS,
  };
})(typeof window !== 'undefined' ? window : globalThis);
