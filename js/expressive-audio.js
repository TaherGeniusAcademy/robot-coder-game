/*****************************************************************
 * ExpressiveAudio — Hybrid Natural Online Audio + Instant Offline
 * Procedural Formant Robot Voice & Synchronized 3D/2D Visual FX
 * - Zero external JS dependencies / 100% offline PWA safe
 * - Respects global soundEnabled & soundVolume toggles
 * - Per-cue cooldowns (>= 500ms on loops/thinks) prevent spam at 2x/3x speed
 *****************************************************************/
(function (global) {
  'use strict';

  const DAY_SAFE = true; // marker
  const AUDIO_CATALOG = {
    think: {
      cooldown: 700,
      badge: '🤔 ...',
      color: '#a855f7',
      bg: 'rgba(88, 28, 135, 0.92)',
      dur: 950,
      pose: 'tilt',
      urls: [
        'https://actions.google.com/sounds/v1/cartoon/slide_whistle.ogg',
      ],
    },
    loop: {
      cooldown: 650,
      badge: '🔁 ⚡',
      color: '#f59e0b',
      bg: 'rgba(180, 83, 9, 0.92)',
      dur: 760,
      pose: 'ring',
      urls: [
        'https://actions.google.com/sounds/v1/cartoon/pop.ogg',
      ],
    },
    crash: {
      cooldown: 500,
      badge: '💥 Ayyy!',
      color: '#f43f5e',
      bg: 'rgba(159, 18, 57, 0.94)',
      dur: 1100,
      pose: 'dizzy',
      urls: [
        'https://actions.google.com/sounds/v1/cartoon/cartoon_boing.ogg',
      ],
    },
    win: {
      cooldown: 900,
      badge: '🎉 Yeeeey!',
      color: '#10b981',
      bg: 'rgba(6, 95, 70, 0.94)',
      dur: 1850,
      pose: 'hop',
      urls: [
        'https://actions.google.com/sounds/v1/crowds/female_cheer.ogg',
        'https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg',
      ],
    },
    fly: {
      cooldown: 700,
      badge: '🚀 Woooah!',
      color: '#06b6d4',
      bg: 'rgba(14, 116, 144, 0.94)',
      dur: 1150,
      pose: 'fly',
      urls: [
        'https://actions.google.com/sounds/v1/science_fiction/space_ship_takeoff.ogg',
      ],
    },
    jump: {
      cooldown: 420,
      badge: '🦘 Hop!',
      color: '#38bdf8',
      bg: 'rgba(3, 105, 161, 0.92)',
      dur: 560,
      pose: 'hop_small',
      urls: [
        'https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg',
      ],
    },
    pickup: {
      cooldown: 380,
      badge: '💎 Ooh! ✨',
      color: '#fbbf24',
      bg: 'rgba(146, 64, 14, 0.92)',
      dur: 680,
      pose: 'hop_small',
      urls: [
        'https://actions.google.com/sounds/v1/cartoon/concussive_hit_guitar_boing.ogg',
      ],
    },
    portal: {
      cooldown: 550,
      badge: '🌀 Whoosh!',
      color: '#818cf8',
      bg: 'rgba(55, 48, 163, 0.94)',
      dur: 800,
      pose: 'ring',
      urls: [
        'https://actions.google.com/sounds/v1/science_fiction/warp_drive.ogg',
      ],
    },
    wait: {
      cooldown: 600,
      badge: '⏳ ...',
      color: '#94a3b8',
      bg: 'rgba(30, 41, 59, 0.92)',
      dur: 650,
      pose: 'tilt',
      urls: [],
    },
  };

  let audioCtx = null;
  let userUnlocked = false;
  function _unlockExprAudio() {
    userUnlocked = true;
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', _unlockExprAudio, { once: true, passive: true });
    document.addEventListener('pointerdown', _unlockExprAudio, { once: true, passive: true });
    document.addEventListener('keydown', _unlockExprAudio, { once: true, passive: true });
  }
  let lastTriggerAt = {};
  let activeAudioEl = null;
  let urlDead = {};
  let urlCache = {}; // cue -> HTMLAudioElement (ready)
  let urlLoading = {};
  let bubbleTimer = null;
  let activePose = null; // { kind, t, dur }
  let ringMesh = null;

  function canPlaySound() {
    if (typeof soundEnabled !== 'undefined' && !soundEnabled) return false;
    if (typeof soundVolume !== 'undefined' && Number(soundVolume) <= 0.01) return false;
    return true;
  }

  function getVol(base = 0.16) {
    const gv = typeof soundVolume !== 'undefined' ? Math.max(0, Math.min(1, Number(soundVolume) || 0.7)) : 0.7;
    return Math.max(0.001, base * gv);
  }

  function ensureCtx() {
    if (!userUnlocked) return null;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function isOnline() {
    try {
      return typeof navigator === 'undefined' ? false : navigator.onLine !== false;
    } catch (_) {
      return false;
    }
  }

  function stopActiveExternal() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
  }

  function prefetchCueOnline(cue) {
    if (!isOnline() || urlCache[cue] || urlLoading[cue]) return;
    const def = AUDIO_CATALOG[cue];
    if (!def || !Array.isArray(def.urls) || def.urls.length === 0) return;

    const url = def.urls.find((u) => !urlDead[u]);
    if (!url) return;

    urlLoading[cue] = true;
    try {
      const a = new Audio();
      a.crossOrigin = 'anonymous';
      a.preload = 'auto';
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          urlDead[url] = true;
          urlLoading[cue] = false;
        }
      }, 3500);

      a.addEventListener('canplaythrough', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        urlCache[cue] = a;
        urlLoading[cue] = false;
      }, { once: true });

      a.addEventListener('error', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        urlDead[url] = true;
        urlLoading[cue] = false;
      }, { once: true });

      a.src = url;
    } catch (_) {
      urlDead[url] = true;
      urlLoading[cue] = false;
    }
  }

  // --- Rich Multi-Formant Offline Robot Voice & SFX Synth (0ms latency) ---
  function playFormantTone(ctx, now, opts) {
    const {
      startFreq, midFreq, endFreq, dur,
      f1 = 500, f2 = 1500, q = 4.5,
      type = 'sawtooth', gain = 0.14, delay = 0,
    } = opts;
    const t0 = now + delay;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    if (midFreq) osc.frequency.exponentialRampToValueAtTime(midFreq, t0 + dur * 0.48);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);

    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.setValueAtTime(f1, t0);
    bp1.Q.setValueAtTime(q, t0);

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.setValueAtTime(f2, t0);
    bp2.Q.setValueAtTime(q * 0.85, t0);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.04, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(bp1);
    osc.connect(bp2);
    bp1.connect(g);
    bp2.connect(g);
    g.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function playNoiseSweep(ctx, now, dur, fStart, fEnd, gain) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(fStart, now);
    flt.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    flt.Q.setValueAtTime(2.0, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function playFallbackSynth(cue) {
    if (!canPlaySound()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = getVol(0.22);

    try {
      if (cue === 'think') {
        // Warm nasal "Hmmmm..." glide: 260 -> 310 -> 285Hz
        playFormantTone(ctx, now, { startFreq: 260, midFreq: 310, endFreq: 285, dur: 0.42, f1: 380, f2: 1120, q: 5.5, type: 'triangle', gain: v * 0.95 });
      } else if (cue === 'loop') {
        // Energetic "Ooh-wee!" ascending robotic trill + chime
        playFormantTone(ctx, now, { startFreq: 330, midFreq: 520, endFreq: 690, dur: 0.24, f1: 420, f2: 1650, q: 4.5, type: 'sawtooth', gain: v * 0.65 });
        playFormantTone(ctx, now, { startFreq: 520, endFreq: 880, dur: 0.16, f1: 780, f2: 2100, q: 4, type: 'sine', gain: v * 0.55, delay: 0.1 });
      } else if (cue === 'crash') {
        // Comical "Ayyy! / Ouch!" drop: 580 -> 210Hz + cartoon bonk
        playFormantTone(ctx, now, { startFreq: 580, midFreq: 420, endFreq: 210, dur: 0.38, f1: 720, f2: 1350, q: 4, type: 'sawtooth', gain: v * 0.95 });
        playFormantTone(ctx, now, { startFreq: 185, endFreq: 82, dur: 0.16, f1: 260, f2: 520, q: 2.5, type: 'sine', gain: v * 0.85, delay: 0.04 });
      } else if (cue === 'win') {
        // Joyful "Yeeeeeeeey!" dual-formant cheer + triumphant chord
        playFormantTone(ctx, now, { startFreq: 390, midFreq: 620, endFreq: 784, dur: 0.55, f1: 480, f2: 2150, q: 4.8, type: 'sawtooth', gain: v * 0.8 });
        playFormantTone(ctx, now, { startFreq: 523.25, endFreq: 523.25, dur: 0.45, f1: 700, f2: 1800, q: 3, type: 'triangle', gain: v * 0.4, delay: 0.12 });
        playFormantTone(ctx, now, { startFreq: 659.25, endFreq: 659.25, dur: 0.45, f1: 800, f2: 2000, q: 3, type: 'triangle', gain: v * 0.38, delay: 0.2 });
        playFormantTone(ctx, now, { startFreq: 783.99, endFreq: 1046.5, dur: 0.52, f1: 900, f2: 2300, q: 3, type: 'triangle', gain: v * 0.44, delay: 0.28 });
      } else if (cue === 'fly') {
        // Excited "Wooooaaah!" 220 -> 520 -> 360Hz + jet whoosh
        playFormantTone(ctx, now, { startFreq: 220, midFreq: 520, endFreq: 360, dur: 0.58, f1: 460, f2: 1220, q: 4.6, type: 'sawtooth', gain: v * 0.85 });
        playNoiseSweep(ctx, now, 0.56, 380, 1900, v * 0.34);
      } else if (cue === 'jump') {
        // Cute "Hop! / Boing!"
        playFormantTone(ctx, now, { startFreq: 240, midFreq: 520, endFreq: 390, dur: 0.22, f1: 520, f2: 1480, q: 4, type: 'triangle', gain: v * 0.72 });
      } else if (cue === 'pickup') {
        // Delighted "Ooh!" sparkle
        playFormantTone(ctx, now, { startFreq: 520, endFreq: 1040, dur: 0.2, f1: 680, f2: 2150, q: 4.5, type: 'sine', gain: v * 0.6 });
        playFormantTone(ctx, now, { startFreq: 880, endFreq: 1320, dur: 0.16, f1: 980, f2: 2600, q: 4, type: 'triangle', gain: v * 0.42, delay: 0.08 });
      } else if (cue === 'portal') {
        // Sci-fi "Whoooosh!"
        playNoiseSweep(ctx, now, 0.42, 1600, 320, v * 0.36);
        playFormantTone(ctx, now, { startFreq: 760, endFreq: 260, dur: 0.36, f1: 600, f2: 1700, q: 5, type: 'sine', gain: v * 0.48 });
      } else if (cue === 'wait') {
        // Soft playful tick-tock / whistle
        playFormantTone(ctx, now, { startFreq: 660, endFreq: 580, dur: 0.11, f1: 700, f2: 1800, q: 4, type: 'sine', gain: v * 0.32 });
      }
    } catch (_) {}
  }

  function playAudio(cue) {
    if (!canPlaySound()) return;
    stopActiveExternal();

    const cached = isOnline() ? urlCache[cue] : null;
    if (cached) {
      try {
        cached.volume = Math.min(1, typeof soundVolume !== 'undefined' ? Number(soundVolume) || 0.7 : 0.7);
        cached.currentTime = 0;
        activeAudioEl = cached;
        const p = cached.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            activeAudioEl = null;
            playFallbackSynth(cue);
          });
        }
        return;
      } catch (_) {
        activeAudioEl = null;
      }
    }

    // Immediate 0ms procedural fallback while lazily caching external clip for next play
    playFallbackSynth(cue);
    prefetchCueOnline(cue);
  }

  // --- Floating Visual Bubble Overlay (Works seamlessly in 2D & 3D!) ---
  function ensureBubbleEl() {
    if (typeof document === 'undefined') return null;
    let el = document.getElementById('robot-expr-bubble');
    if (el) return el;
    const host = document.getElementById('board-container') || document.body;
    el = document.createElement('div');
    el.id = 'robot-expr-bubble';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = [
      'position:absolute',
      'left:50%',
      'top:14%',
      'transform:translate(-50%,-50%) scale(0.7)',
      'z-index:25',
      'pointer-events:none',
      'opacity:0',
      'padding:5px 12px',
      'border-radius:999px',
      'color:#ffffff',
      'font-size:13px',
      'font-weight:900',
      'white-space:nowrap',
      'box-shadow:0 8px 22px rgba(2,6,23,0.45)',
      'border:1.5px solid rgba(255,255,255,0.45)',
      'transition:opacity 0.16s ease, transform 0.2s cubic-bezier(0.22,1,0.36,1)',
    ].join(';');
    if (getComputedStyle(host).position === 'static') {
      host.style.position = 'relative';
    }
    host.appendChild(el);
    return el;
  }

  function showBubble(def, customText) {
    const el = ensureBubbleEl();
    if (!el) return;
    clearTimeout(bubbleTimer);
    el.textContent = customText || def.badge;
    el.style.background = def.bg;
    el.style.borderColor = def.color;
    positionBubble2DIfNeeded(el);
    el.style.opacity = '1';
    el.style.transform = 'translate(-50%,-100%) scale(1)';
    bubbleTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%,-125%) scale(0.8)';
    }, def.dur || 900);
  }

  function positionBubble2DIfNeeded(el) {
    const is3D = typeof isWebGL3DActive === 'function' && isWebGL3DActive();
    if (is3D) return; // positioned by update3D()
    const sp = document.getElementById('robot-sprite');
    const host = document.getElementById('board-container');
    if (sp && host && sp.offsetParent) {
      const sr = sp.getBoundingClientRect();
      const hr = host.getBoundingClientRect();
      if (hr.width > 0 && hr.height > 0 && sr.width > 0) {
        const px = sr.left - hr.left + sr.width / 2;
        const py = Math.max(28, sr.top - hr.top - 4);
        el.style.left = `${px}px`;
        el.style.top = `${py}px`;
        return;
      }
    }
    el.style.left = '50%';
    el.style.top = '18%';
  }

  function clearVisuals() {
    clearTimeout(bubbleTimer);
    activePose = null;
    stopActiveExternal();
    if (typeof document !== 'undefined') {
      const el = document.getElementById('robot-expr-bubble');
      if (el) {
        el.style.opacity = '0';
        el.style.transform = 'translate(-50%,-125%) scale(0.7)';
      }
    }
    if (ringMesh) {
      ringMesh.visible = false;
    }
  }

  // --- Main Public Trigger ---
  function trigger(cue, opts = {}) {
    const def = AUDIO_CATALOG[cue];
    if (!def) return false;

    const now = Date.now();
    const last = lastTriggerAt[cue] || 0;
    const minGap = typeof opts.cooldown === 'number' ? opts.cooldown : def.cooldown;
    if (!opts.force && (now - last) < minGap) return false;
    lastTriggerAt[cue] = now;

    if (!opts.silent) playAudio(cue);
    if (!opts.noVisual) {
      showBubble(def, opts.text);
      activePose = { kind: def.pose, color: def.color, t: 0, dur: (def.dur || 850) / 1000 };
    }
    return true;
  }

  // --- Lightweight 3D Head-Tilt, Hop, Ring Pulse & Bubble Projection ---
  function update3D(dt, r3dObj) {
    if (!r3dObj || !r3dObj.robotGroup) return;
    const g = r3dObj.robotGroup;

    // Project floating bubble above live 3D robot when visible
    const bubble = typeof document !== 'undefined' ? document.getElementById('robot-expr-bubble') : null;
    if (bubble && bubble.style.opacity === '1' && r3dObj.camera && r3dObj.canvas && typeof THREE !== 'undefined') {
      const v = new THREE.Vector3(g.position.x, g.position.y + 1.35, g.position.z);
      v.project(r3dObj.camera);
      const w = r3dObj.canvas.clientWidth || 300;
      const h = r3dObj.canvas.clientHeight || 300;
      const x = Math.max(46, Math.min(w - 46, (v.x * 0.5 + 0.5) * w));
      const y = Math.max(30, Math.min(h - 24, (-v.y * 0.5 + 0.5) * h));
      bubble.style.left = `${x.toFixed(1)}px`;
      bubble.style.top = `${y.toFixed(1)}px`;
    }

    if (!activePose) return;
    activePose.t += dt;
    const p = Math.min(1, activePose.t / Math.max(0.15, activePose.dur));

    if (activePose.kind === 'tilt') {
      g.rotation.z = Math.sin(p * Math.PI * 4) * 0.16 * (1 - p);
    } else if (activePose.kind === 'hop' || activePose.kind === 'hop_small') {
      const amp = activePose.kind === 'hop' ? 0.42 : 0.2;
      g.position.y += Math.abs(Math.sin(p * Math.PI * (activePose.kind === 'hop' ? 3 : 1))) * amp * (1 - p * 0.4);
    } else if (activePose.kind === 'dizzy') {
      g.rotation.z = Math.sin(p * Math.PI * 6) * 0.22 * (1 - p);
    } else if (activePose.kind === 'ring' && typeof THREE !== 'undefined' && r3dObj.scene) {
      if (!ringMesh) {
        const geo = new THREE.RingGeometry(0.32, 0.44, 24);
        const mat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
        ringMesh = new THREE.Mesh(geo, mat);
        ringMesh.rotation.x = -Math.PI / 2;
        r3dObj.scene.add(ringMesh);
      }
      if (ringMesh.parent !== r3dObj.scene) r3dObj.scene.add(ringMesh);
      ringMesh.visible = true;
      ringMesh.position.set(g.position.x, g.position.y + 0.08, g.position.z);
      const sc = 0.9 + p * 1.45;
      ringMesh.scale.set(sc, sc, 1);
      ringMesh.material.color.set(activePose.color || '#f59e0b');
      ringMesh.material.opacity = Math.max(0, (1 - p) * 0.85);
    }

    if (p >= 1) {
      activePose = null;
      if (ringMesh) ringMesh.visible = false;
    }
  }

  function warmUp() {
    if (!isOnline()) return;
    ['think', 'loop', 'crash', 'win', 'fly'].forEach(prefetchCueOnline);
  }

  global.ExpressiveAudio = {
    catalog: AUDIO_CATALOG,
    trigger,
    playFallbackSynth,
    clearVisuals,
    update3D,
    warmUp,
    isOnline,
    getActiveCue: () => (activePose ? activePose.kind : null),
  };
})(typeof window !== 'undefined' ? window : globalThis);
