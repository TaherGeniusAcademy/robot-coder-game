/*****************************************************************
 * أدوات مساعدة آمنة (التخزين المحلي، الصوت، أوضاع العرض، النسخ، الروابط)
 *****************************************************************/
const memoryStorage = {};

function safeGetStorage(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return memoryStorage[key] !== undefined ? memoryStorage[key] : fallback;
  }
}

function safeSetStorage(key, value) {
  memoryStorage[key] = value;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // تجاهل الخطأ في بيئات العرض المعزولة (sandbox)
  }
}

// --- Session Cookies (تبقى طوال فترة فتح المتصفح وتُمسح تلقائياً عند إغلاقه أو تسجيل الخروج) ---
function setSessionCookie(name, value) {
  try {
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}; path=/; SameSite=Lax`;
  } catch (e) {}
  try {
    if (window.sessionStorage) window.sessionStorage.setItem(name, String(value));
  } catch (e) {}
}

function getSessionCookie(name) {
  try {
    const key = `${encodeURIComponent(name)}=`;
    const parts = (document.cookie || '').split(';');
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i].trim();
      if (part.indexOf(key) === 0) return decodeURIComponent(part.slice(key.length));
    }
  } catch (e) {}
  try {
    if (window.sessionStorage) return window.sessionStorage.getItem(name) || '';
  } catch (e) {}
  return '';
}

function deleteSessionCookie(name) {
  try {
    document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  } catch (e) {}
  try {
    if (window.sessionStorage) window.sessionStorage.removeItem(name);
  } catch (e) {}
}

// --- الصوت الخفيف الاختياري (مع منع تراكم الأصوات السريعة) ---
let soundEnabled = safeGetStorage('robot_coder_v4_sound', true);
let soundVolume = safeGetStorage('robot_coder_v4_volume', 0.8);
let audioCtx = null;
const _lastSoundTime = {};

function scrollChildIfNeeded(el) {
  if (!el) return;
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    const oy = getComputedStyle(parent).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && parent.scrollHeight > parent.clientHeight) {
      const pRect = parent.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      if (eRect.top < pRect.top + 8) {
        parent.scrollTop += (eRect.top - pRect.top) - 12;
      } else if (eRect.bottom > pRect.bottom - 8) {
        parent.scrollTop += (eRect.bottom - pRect.bottom) + 12;
      }
      return;
    }
    parent = parent.parentElement;
  }
}

let _audioGestureUnlocked = false;
function _markAudioGesture() {
  _audioGestureUnlocked = true;
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', _markAudioGesture, { once: true, passive: true });
  document.addEventListener('pointerdown', _markAudioGesture, { once: true, passive: true });
  document.addEventListener('keydown', _markAudioGesture, { once: true, passive: true });
}

function getAudioCtx() {
  if (!_audioGestureUnlocked) return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function vol(base) {
  return Math.max(0.0001, base * Math.max(0, Math.min(1, Number(soundVolume) || 0)));
}

function playSound(type) {
  if (!soundEnabled || soundVolume <= 0) return;
  const tNow = performance.now ? performance.now() : Date.now();
  if (_lastSoundTime[type] && tNow - _lastSoundTime[type] < 45) return;
  _lastSoundTime[type] = tNow;
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'move') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(460, now + 0.08);
      gain.gain.setValueAtTime(vol(0.08), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now); osc.stop(now + 0.09);
    } else if (type === 'turn') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(360, now + 0.07);
      gain.gain.setValueAtTime(vol(0.07), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now); osc.stop(now + 0.08);
    } else if (type === 'jump') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
      gain.gain.setValueAtTime(vol(0.1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now); osc.stop(now + 0.15);
    } else if (type === 'coin') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.06);
      gain.gain.setValueAtTime(vol(0.09), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now); osc.stop(now + 0.23);
    } else if (type === 'laser') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
      gain.gain.setValueAtTime(vol(0.09), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === 'explode') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
      gain.gain.setValueAtTime(vol(0.12), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now); osc.stop(now + 0.31);
    } else if (type === 'gem' || type === 'key') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
      gain.gain.setValueAtTime(vol(0.12), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === 'portal') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.18);
      gain.gain.setValueAtTime(vol(0.06), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'ice') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
      gain.gain.setValueAtTime(vol(0.05), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now); osc.stop(now + 0.14);
    } else if (type === 'tick') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
      gain.gain.setValueAtTime(vol(0.05), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now); osc.stop(now + 0.06);
    } else if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(vol(0.04), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now); osc.stop(now + 0.04);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.2);
      gain.gain.setValueAtTime(vol(0.09), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now); osc.stop(now + 0.22);
    } else if (type === 'win') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + i * 0.1);
        g.gain.setValueAtTime(vol(0.11), now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.25);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + i * 0.1);
        o.stop(now + i * 0.1 + 0.26);
      });
    }
  } catch (e) {}
}

function updateSoundButtonIcon() {
  const btn = document.getElementById('btn-sound');
  if (!btn) return;
  btn.innerHTML = soundEnabled
    ? '<i data-lucide="volume-2" class="w-4 h-4 text-slate-700"></i>'
    : '<i data-lucide="volume-x" class="w-4 h-4 text-rose-600"></i>';
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  safeSetStorage('robot_coder_v4_sound', soundEnabled);
  updateSoundButtonIcon();
  if (soundEnabled) playSound('click');
}

function setSoundVolume(value) {
  soundVolume = Math.max(0, Math.min(1, Number(value) / 100));
  safeSetStorage('robot_coder_v4_volume', soundVolume);
  const lbl = document.getElementById('sound-volume-label');
  if (lbl) lbl.textContent = `${Math.round(soundVolume * 100)}%`;
}

function toggleAudioMenu() {
  const menu = document.getElementById('audio-menu');
  if (menu) menu.classList.toggle('hidden');
}

// --- أوضاع العرض المتعددة (أبيض، ليلي، سايبر، طبيعي، غروب، محيطي) ---
const DISPLAY_THEMES = [
  { id: 'light', icon: '☀️', swatch: '#ffffff', key: 'theme_light' },
  { id: 'dark', icon: '🌙', swatch: '#0f172a', key: 'theme_dark' },
  { id: 'cyber', icon: '💠', swatch: '#090d16', key: 'theme_cyber' },
  { id: 'nature', icon: '🌿', swatch: '#ecfdf5', key: 'theme_nature' },
  { id: 'sunset', icon: '🌅', swatch: '#fff7ed', key: 'theme_sunset' },
  { id: 'ocean', icon: '🌊', swatch: '#e0f2fe', key: 'theme_ocean' },
];
let currentDisplayTheme = safeGetStorage('robot_coder_v5_theme', 'light');
if (!DISPLAY_THEMES.some((x) => x.id === currentDisplayTheme)) currentDisplayTheme = 'light';

function applyDisplayTheme(themeId, save = true) {
  if (!DISPLAY_THEMES.some((x) => x.id === themeId)) themeId = 'light';
  currentDisplayTheme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  if (save) safeSetStorage('robot_coder_v5_theme', themeId);
  renderThemeSwitcherUI();
  if (typeof resize3DRenderer === 'function' && viewMode3D && typeof r3d !== 'undefined' && r3d.available) {
    resize3DRenderer();
  }
  if (typeof renderAlgoModeViews === 'function') renderAlgoModeViews();
}

function renderThemeSwitcherUI() {
  const th = DISPLAY_THEMES.find((x) => x.id === currentDisplayTheme) || DISPLAY_THEMES[0];
  const label = typeof t === 'function' ? t(th.key) : th.id;
  ['theme-switcher-btn', 'welcome-theme-btn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.innerHTML = `<span class="text-sm leading-none">${th.icon}</span><span class="hidden sm:inline">${escapeHtml(label)}</span><span class="text-[9px] opacity-60">▾</span>`;
  });
  ['theme-switcher-menu', 'welcome-theme-menu'].forEach((menuId) => {
    const menu = document.getElementById(menuId);
    if (!menu) return;
    menu.innerHTML = DISPLAY_THEMES.map((item) => {
      const active = item.id === currentDisplayTheme;
      const lbl = typeof t === 'function' ? t(item.key) : item.id;
      return `<button type="button" onclick="selectDisplayTheme('${item.id}')" class="w-full px-2.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 transition ${
        active ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-slate-100 text-slate-800'
      }"><span class="inline-flex items-center gap-2"><span class="w-4 h-4 rounded-full border border-black/20 shrink-0" style="background:${item.swatch}"></span><span>${item.icon}</span><span>${escapeHtml(lbl)}</span></span>${active ? '<span>✓</span>' : ''}</button>`;
    }).join('');
  });
}

function toggleThemeMenu(menuId, event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById(menuId);
  if (!menu) return;
  const wasHidden = menu.classList.contains('hidden');
  ['theme-switcher-menu', 'welcome-theme-menu', 'lang-switcher-menu', 'welcome-lang-menu'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  if (wasHidden) {
    renderThemeSwitcherUI();
    menu.classList.remove('hidden');
  }
}

function selectDisplayTheme(themeId) {
  applyDisplayTheme(themeId, true);
  ['theme-switcher-menu', 'welcome-theme-menu'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
  playSound('click');
}

// --- نسخ حديث مع بديل احتياطي ---
async function copyTextSafe(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) {
    return false;
  }
}

// --- ترميز Base64 آمن لروابط مشاركة المراحل ---
function encodeSharePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeSharePayload(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  return JSON.parse(json);
}

// --- هروب HTML لحماية عرض أسماء الطلاب والمراحل ---
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// --- إشعار عائم خفيف ---
function showToast(text, duration = 1500) {
  const toast = document.getElementById('mobile-toast');
  if (!toast) return;
  toast.textContent = text;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), duration);
}

function showMobileToast(text) {
  if (window.innerWidth >= 1024) return;
  showToast(text, 1350);
}

// --- قصاصات الاحتفال ---
function launchConfetti() {
  try {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];
    const particles = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 140,
      w: 7 + Math.random() * 6,
      h: 5 + Math.random() * 5,
      vx: (Math.random() - 0.5) * 4,
      vy: 2.8 + Math.random() * 4.5,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let frames = 0;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 95) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    draw();
  } catch (e) {}
}

// --- أدوات التحقق من المراحل المخصصة وتنزيل الملفات ---
function sanitizeCustomLevel(raw, fallbackTitle = 'مرحلة مخصصة') {
  if (!raw || typeof raw !== 'object') return null;
  if (!Array.isArray(raw.grid) || raw.grid.length < 3 || raw.grid.length > 10) return null;
  const cols = Array.isArray(raw.grid[0]) ? raw.grid[0].length : 0;
  if (cols < 3 || cols > 10) return null;

  const cleanGrid = [];
  let hasGoal = false;
  for (let r = 0; r < raw.grid.length; r++) {
    const row = raw.grid[r];
    if (!Array.isArray(row) || row.length !== cols) return null;
    const cleanRow = [];
    for (let c = 0; c < cols; c++) {
      const code = Number(row[c]);
      const valid = Number.isInteger(code) && code >= 0 && code <= 26 ? code : 0;
      if (valid === 3) hasGoal = true;
      cleanRow.push(valid);
    }
    cleanGrid.push(cleanRow);
  }
  if (!hasGoal) return null;

  const sr = Number(raw.start && raw.start.r);
  const sc = Number(raw.start && raw.start.c);
  const sd = Number(raw.start && raw.start.dir);
  if (!Number.isInteger(sr) || sr < 0 || sr >= cleanGrid.length) return null;
  if (!Number.isInteger(sc) || sc < 0 || sc >= cols) return null;
  const cleanDir = Number.isInteger(sd) ? ((sd % 4) + 4) % 4 : 0;

  return {
    id: (typeof raw.id === 'string' && raw.id.trim()) ? raw.id.trim() : ('cl_' + Date.now() + '_' + Math.floor(Math.random() * 10000)),
    title: String(raw.title || fallbackTitle).trim().slice(0, 60) || fallbackTitle,
    createdBy: String(raw.createdBy || raw.author || '').trim().slice(0, 40),
    savedAt: (typeof raw.savedAt === 'string' && raw.savedAt) ? raw.savedAt : new Date().toISOString(),
    start: { r: sr, c: sc, dir: cleanDir },
    grid: cleanGrid,
  };
}

function downloadBlobFile(content, fileName, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeFileName(rawName, fallback = 'export') {
  return String(rawName || fallback)
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 60) || fallback;
}
