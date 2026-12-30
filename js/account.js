/*****************************************************************
 * نظام حسابات اللاعبين (اسم المستخدم + كلمة السر) والحفظ الآلي
 *****************************************************************/
const ACCOUNTS_STORAGE_KEY = 'robot_coder_v5_accounts';
const ACTIVE_USER_STORAGE_KEY = 'robot_coder_v5_active_user';
const GUEST_DRAFTS_KEY = 'robot_coder_v5_guest_drafts';
const GUEST_LAST_LEVEL_KEY = 'robot_coder_v5_guest_last_level';
const GUEST_AVATAR_KEY = 'robot_coder_v5_guest_avatar';
const GUEST_ACK_SESSION_KEY = 'robot_coder_v5_guest_ack';
let isTempGuestSession = false;
let pendingDeleteTarget = null; // { kind: 'local' | 'cloud', username: string }

// --- صور الحساب الجاهزة (SVG Data URLs تعمل بدون إنترنت وداخل Canvas بدون قيود CORS) ---
function makePresetSvgUri(c1, c2, bodySvg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#g)"/>${bodySvg}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PRESET_AVATARS = [
  { id: 'bot-indigo', label: 'Bot Blue', src: makePresetSvgUri('#4f46e5', '#0ea5e9', '<rect x="30" y="38" width="68" height="54" rx="18" fill="#ffffff"/><rect x="40" y="49" width="48" height="30" rx="10" fill="#0f172a"/><circle cx="54" cy="64" r="6" fill="#38bdf8"/><circle cx="74" cy="64" r="6" fill="#38bdf8"/><line x1="64" y1="38" x2="64" y2="24" stroke="#facc15" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="22" r="7" fill="#facc15"/>') },
  { id: 'bot-emerald', label: 'Bot Green', src: makePresetSvgUri('#059669', '#06b6d4', '<rect x="30" y="40" width="68" height="52" rx="16" fill="#ecfdf5"/><rect x="40" y="51" width="48" height="28" rx="9" fill="#064e3b"/><path d="M50 65h8M70 65h8" stroke="#6ee7b7" stroke-width="6" stroke-linecap="round"/><path d="M54 74q10 6 20 0" stroke="#34d399" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="64" cy="26" r="8" fill="#fde047"/>') },
  { id: 'bot-amber', label: 'Bot Gold', src: makePresetSvgUri('#f59e0b', '#ea580c', '<polygon points="64,18 96,44 86,92 42,92 32,44" fill="#fffbeb"/><rect x="42" y="50" width="44" height="24" rx="10" fill="#1e293b"/><circle cx="54" cy="62" r="5.5" fill="#fbbf24"/><circle cx="74" cy="62" r="5.5" fill="#fbbf24"/><path d="M52 84h24" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>') },
  { id: 'bot-violet', label: 'Bot Violet', src: makePresetSvgUri('#7c3aed', '#ec4899', '<circle cx="64" cy="66" r="34" fill="#faf5ff"/><rect x="40" y="50" width="48" height="28" rx="12" fill="#2e1065"/><circle cx="54" cy="64" r="6" fill="#f472b6"/><circle cx="74" cy="64" r="6" fill="#a78bfa"/><polygon points="48,30 64,16 80,30" fill="#fde047"/>') },
  { id: 'cat-bot', label: 'Cat Bot', src: makePresetSvgUri('#ec4899', '#8b5cf6', '<polygon points="34,54 44,24 58,44" fill="#ffffff"/><polygon points="94,54 84,24 70,44" fill="#ffffff"/><rect x="30" y="42" width="68" height="52" rx="22" fill="#fff1f2"/><rect x="40" y="54" width="48" height="24" rx="10" fill="#1e1b4b"/><circle cx="54" cy="66" r="5" fill="#f472b6"/><circle cx="74" cy="66" r="5" fill="#f472b6"/><path d="M58 84l6 4 6-4" stroke="#ec4899" stroke-width="3.5" fill="none" stroke-linecap="round"/>') },
  { id: 'astronaut', label: 'Astronaut', src: makePresetSvgUri('#0c4a6e', '#312e81', '<circle cx="64" cy="64" r="38" fill="#f8fafc"/><circle cx="64" cy="62" r="24" fill="#0f172a"/><ellipse cx="55" cy="54" rx="8" ry="5" fill="#38bdf8" opacity="0.65" transform="rotate(-25 55 54)"/><circle cx="94" cy="34" r="5" fill="#fde047"/><circle cx="32" cy="40" r="3.5" fill="#e0f2fe"/><circle cx="88" cy="96" r="3" fill="#7dd3fc"/>') },
  { id: 'rocket-sky', label: 'Rocket', src: makePresetSvgUri('#0284c7', '#1d4ed8', '<path d="M64 20c18 14 22 36 22 52l-22 14-22-14c0-16 4-38 22-52z" fill="#ffffff"/><circle cx="64" cy="52" r="10" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/><path d="M42 64l-12 18 16-4zM86 64l12 18-16-4z" fill="#facc15"/><path d="M54 88l10 18 10-18z" fill="#fb923c"/>') },
  { id: 'star-crown', label: 'Crown', src: makePresetSvgUri('#1e293b', '#4338ca', '<path d="M26 84l8-42 22 20 8-30 8 30 22-20 8 42z" fill="#facc15" stroke="#fef08a" stroke-width="3" stroke-linejoin="round"/><rect x="30" y="88" width="68" height="12" rx="6" fill="#f59e0b"/><circle cx="64" cy="70" r="6" fill="#38bdf8"/>') },
  { id: 'gem-cyan', label: 'Gem', src: makePresetSvgUri('#0f766e', '#0ea5e9', '<polygon points="64,22 98,50 64,104 30,50" fill="#67e8f9" stroke="#ecfeff" stroke-width="4" stroke-linejoin="round"/><polygon points="64,22 80,50 64,104 48,50" fill="#22d3ee"/><polygon points="30,50 98,50 64,22" fill="#cffafe" opacity="0.55"/>') },
  { id: 'trophy-gold', label: 'Trophy', src: makePresetSvgUri('#78350f', '#d97706', '<path d="M38 28h52v24c0 16-12 28-26 28s-26-12-26-28V28z" fill="#facc15"/><path d="M38 38H24c0 12 6 20 14 20M90 38h14c0 12-6 20-14 20" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="58" y="78" width="12" height="16" fill="#eab308"/><rect x="44" y="92" width="40" height="10" rx="4" fill="#fef08a"/>') },
  { id: 'gear-orange', label: 'Gear', src: makePresetSvgUri('#c2410c', '#f59e0b', '<circle cx="64" cy="64" r="28" fill="#fff7ed" stroke="#fed7aa" stroke-width="10" stroke-dasharray="12 10"/><circle cx="64" cy="64" r="14" fill="#ea580c"/><circle cx="64" cy="64" r="6" fill="#fef3c7"/>') },
  { id: 'code-dark', label: 'Coder', src: makePresetSvgUri('#0f172a', '#334155', '<circle cx="64" cy="64" r="44" fill="#1e293b" stroke="#38bdf8" stroke-width="4"/><path d="M48 48l-16 16 16 16M80 48l16 16-16 16M69 44l-10 40" stroke="#4ade80" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>') },
];

// --- حالة أداة قص وتعديل مساحة عرض صورة الحساب ---
const avatarCropState = {
  img: null,
  scale: 1,
  minScale: 1,
  maxScale: 4,
  offsetX: 0,
  offsetY: 0,
  rotation: 0, // 0, 90, 180, 270
  dragging: false,
  lastX: 0,
  lastY: 0,
  bound: false,
};

function resolveAvatarUrl(avatarVal) {
  const val = String(avatarVal || '').trim();
  if (!val) return '';
  if (val.startsWith('preset:')) {
    const id = val.slice(7);
    const hit = PRESET_AVATARS.find((p) => p.id === id);
    return hit ? hit.src : '';
  }
  if (val.startsWith('data:image/') || val.startsWith('https://') || val.startsWith('http://')) {
    return val;
  }
  return '';
}

function buildAvatarImgHtml(avatarVal, fallbackLabel = '?', sizeClass = 'w-5 h-5') {
  const src = resolveAvatarUrl(avatarVal);
  if (src) {
    return `<img src="${escapeHtml(src)}" alt="" class="${sizeClass} rounded-full object-cover border border-white/80 shadow-sm shrink-0" />`;
  }
  const initial = escapeHtml((String(fallbackLabel || '?').trim()[0] || '?').toUpperCase());
  return `<span class="${sizeClass} rounded-full bg-indigo-600 text-white text-[10px] inline-flex items-center justify-center font-black shrink-0">${initial}</span>`;
}

function renderAvatarPicker() {
  const preview = document.getElementById('profile-avatar-preview');
  const presetsWrap = document.getElementById('profile-avatar-presets');
  const removeBtn = document.getElementById('btn-avatar-remove');
  const label = studentName || activeUsername || (typeof fbUser !== 'undefined' && fbUser && (fbUser.displayName || fbUser.email)) || '?';

  if (preview) {
    const src = resolveAvatarUrl(playerAvatar);
    if (src) {
      preview.innerHTML = `<img src="${escapeHtml(src)}" alt="avatar" class="w-full h-full object-cover rounded-2xl" />`;
    } else {
      const ch = escapeHtml((String(label).trim()[0] || '?').toUpperCase());
      preview.innerHTML = `<span class="text-2xl font-black text-white">${ch}</span>`;
    }
  }
  if (removeBtn) {
    removeBtn.classList.toggle('hidden', !playerAvatar);
  }
  if (presetsWrap) {
    presetsWrap.innerHTML = '';
    PRESET_AVATARS.forEach((p) => {
      const val = `preset:${p.id}`;
      const selected = playerAvatar === val;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = p.label;
      btn.className = `w-9 h-9 rounded-full p-0.5 transition border-2 ${selected ? 'border-indigo-600 scale-110 shadow-md' : 'border-transparent hover:border-indigo-300'}`;
      btn.innerHTML = `<img src="${p.src}" alt="${escapeHtml(p.label)}" class="w-full h-full rounded-full object-cover" />`;
      btn.onclick = () => selectPresetAvatar(p.id);
      presetsWrap.appendChild(btn);
    });
  }
}

function persistAvatarChange() {
  if (activeUsername) {
    const accounts = loadAccountsMap();
    if (accounts[activeUsername]) {
      accounts[activeUsername].avatar = playerAvatar || '';
      saveAccountsMap(accounts);
    }
  } else if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
  } else {
    safeSetStorage(GUEST_AVATAR_KEY, playerAvatar || '');
  }
  updatePlayerHeaderUI();
  renderAvatarPicker();
  if (typeof renderWelcomeAccountsList === 'function') renderWelcomeAccountsList();
  if (typeof switchWelcomeAuthTab === 'function' && typeof lastWelcomeTab !== 'undefined' && lastWelcomeTab === 'active') {
    const wAvatar = document.getElementById('welcome-active-avatar');
    if (wAvatar) {
      const label = studentName || activeUsername || (typeof fbUser !== 'undefined' && fbUser && (fbUser.displayName || fbUser.email)) || '?';
      wAvatar.innerHTML = buildAvatarImgHtml(playerAvatar, label, 'w-14 h-14');
    }
  }
}

function selectPresetAvatar(presetId) {
  playerAvatar = `preset:${presetId}`;
  persistAvatarChange();
  showAccountStatus(t('avatar_updated'), 'ok');
  playSound('click');
}

function clearPlayerAvatar() {
  playerAvatar = '';
  persistAvatarChange();
  showAccountStatus(t('avatar_removed'), 'ok');
  playSound('click');
}

function handleAvatarFileUpload(event) {
  const file = event && event.target && event.target.files ? event.target.files[0] : null;
  if (!file) return;
  if (!file.type || !file.type.startsWith('image/')) {
    showAccountStatus(t('avatar_invalid'), 'warn');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => openAvatarCropModal(img);
    img.onerror = () => showAccountStatus(t('avatar_invalid'), 'error');
    img.src = String(reader.result || '');
  };
  reader.onerror = () => showAccountStatus(t('avatar_invalid'), 'error');
  reader.readAsDataURL(file);
  event.target.value = '';
}

function openAvatarCropModal(img) {
  const modal = document.getElementById('avatar-crop-modal');
  const canvas = document.getElementById('avatar-crop-canvas');
  if (!modal || !canvas) return;

  avatarCropState.img = img;
  avatarCropState.rotation = 0;
  avatarCropState.offsetX = 0;
  avatarCropState.offsetY = 0;
  computeAvatarCropBounds();
  avatarCropState.scale = avatarCropState.minScale;

  const slider = document.getElementById('avatar-crop-zoom');
  if (slider) {
    slider.min = String(avatarCropState.minScale);
    slider.max = String(avatarCropState.minScale * 4);
    slider.step = '0.01';
    slider.value = String(avatarCropState.scale);
  }

  bindAvatarCropEvents();
  drawAvatarCropPreview();
  modal.classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  playSound('click');
}

function closeAvatarCropModal() {
  const modal = document.getElementById('avatar-crop-modal');
  if (modal) modal.classList.add('hidden');
  avatarCropState.img = null;
}

function computeAvatarCropBounds() {
  const canvas = document.getElementById('avatar-crop-canvas');
  const size = canvas ? canvas.width : 260;
  const img = avatarCropState.img;
  if (!img) return;
  const rot = Math.abs(avatarCropState.rotation % 180) === 90;
  const effW = rot ? img.height : img.width;
  const effH = rot ? img.width : img.height;
  // أصغر تكبير بحيث تغطي الصورة كامل دائرة العرض بدون فراغات
  avatarCropState.minScale = Math.max(size / Math.max(1, effW), size / Math.max(1, effH));
  avatarCropState.maxScale = avatarCropState.minScale * 4;
  if (avatarCropState.scale < avatarCropState.minScale) {
    avatarCropState.scale = avatarCropState.minScale;
  }
  clampAvatarCropOffsets();
}

function clampAvatarCropOffsets() {
  const canvas = document.getElementById('avatar-crop-canvas');
  const size = canvas ? canvas.width : 260;
  const img = avatarCropState.img;
  if (!img) return;
  const rot = Math.abs(avatarCropState.rotation % 180) === 90;
  const drawW = (rot ? img.height : img.width) * avatarCropState.scale;
  const drawH = (rot ? img.width : img.height) * avatarCropState.scale;
  const maxX = Math.max(0, (drawW - size) / 2);
  const maxY = Math.max(0, (drawH - size) / 2);
  avatarCropState.offsetX = Math.max(-maxX, Math.min(maxX, avatarCropState.offsetX));
  avatarCropState.offsetY = Math.max(-maxY, Math.min(maxY, avatarCropState.offsetY));
}

function drawAvatarCropPreview() {
  const canvas = document.getElementById('avatar-crop-canvas');
  const img = avatarCropState.img;
  if (!canvas || !img) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const half = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(half + avatarCropState.offsetX, half + avatarCropState.offsetY);
  ctx.rotate((avatarCropState.rotation * Math.PI) / 180);
  const dw = img.width * avatarCropState.scale;
  const dh = img.height * avatarCropState.scale;
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  // قناع دائري يوضح المساحة المرئية النهائية
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.arc(half, half, half - 8, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(half, half, half - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const zoomLbl = document.getElementById('avatar-crop-zoom-lbl');
  if (zoomLbl) {
    const ratio = avatarCropState.minScale > 0 ? (avatarCropState.scale / avatarCropState.minScale) : 1;
    zoomLbl.textContent = `${ratio.toFixed(1)}×`;
  }
}

function setAvatarCropZoom(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || !avatarCropState.img) return;
  avatarCropState.scale = Math.max(avatarCropState.minScale, Math.min(avatarCropState.maxScale, num));
  clampAvatarCropOffsets();
  drawAvatarCropPreview();
}

function nudgeAvatarCropZoom(factor) {
  if (!avatarCropState.img) return;
  const next = avatarCropState.scale * factor;
  setAvatarCropZoom(next);
  const slider = document.getElementById('avatar-crop-zoom');
  if (slider) slider.value = String(avatarCropState.scale);
}

function rotateAvatarCrop(deg = 90) {
  if (!avatarCropState.img) return;
  avatarCropState.rotation = (avatarCropState.rotation + deg + 360) % 360;
  avatarCropState.offsetX = 0;
  avatarCropState.offsetY = 0;
  computeAvatarCropBounds();
  const slider = document.getElementById('avatar-crop-zoom');
  if (slider) {
    slider.min = String(avatarCropState.minScale);
    slider.max = String(avatarCropState.maxScale);
    slider.value = String(avatarCropState.scale);
  }
  drawAvatarCropPreview();
  playSound('click');
}

function resetAvatarCrop() {
  if (!avatarCropState.img) return;
  avatarCropState.rotation = 0;
  avatarCropState.offsetX = 0;
  avatarCropState.offsetY = 0;
  computeAvatarCropBounds();
  avatarCropState.scale = avatarCropState.minScale;
  const slider = document.getElementById('avatar-crop-zoom');
  if (slider) {
    slider.min = String(avatarCropState.minScale);
    slider.max = String(avatarCropState.maxScale);
    slider.value = String(avatarCropState.scale);
  }
  drawAvatarCropPreview();
}

function applyAvatarCrop() {
  const previewCanvas = document.getElementById('avatar-crop-canvas');
  const img = avatarCropState.img;
  if (!previewCanvas || !img) return;

  try {
    const outSize = 160;
    const pSize = previewCanvas.width;
    const cropDiam = pSize - 16; // يطابق دائرة القناع (half - 8) * 2
    const scaleFactor = outSize / cropDiam;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const ctx = outCanvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, outSize, outSize);

    ctx.save();
    ctx.translate(outSize / 2 + avatarCropState.offsetX * scaleFactor, outSize / 2 + avatarCropState.offsetY * scaleFactor);
    ctx.rotate((avatarCropState.rotation * Math.PI) / 180);
    const dw = img.width * avatarCropState.scale * scaleFactor;
    const dh = img.height * avatarCropState.scale * scaleFactor;
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    let dataUrl = outCanvas.toDataURL('image/jpeg', 0.84);
    if (dataUrl.length > 90000) dataUrl = outCanvas.toDataURL('image/jpeg', 0.68);
    if (dataUrl.length > 95000) {
      showAccountStatus(t('avatar_too_large'), 'warn');
      return;
    }

    playerAvatar = dataUrl;
    persistAvatarChange();
    closeAvatarCropModal();
    showAccountStatus(t('avatar_updated'), 'ok');
    playSound('gem');
  } catch (err) {
    showAccountStatus(t('avatar_invalid'), 'error');
  }
}

function bindAvatarCropEvents() {
  if (avatarCropState.bound) return;
  const canvas = document.getElementById('avatar-crop-canvas');
  if (!canvas) return;
  avatarCropState.bound = true;

  canvas.addEventListener('pointerdown', (e) => {
    if (!avatarCropState.img) return;
    avatarCropState.dragging = true;
    avatarCropState.lastX = e.clientX;
    avatarCropState.lastY = e.clientY;
    canvas.style.cursor = 'grabbing';
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!avatarCropState.dragging || !avatarCropState.img) return;
    const dx = e.clientX - avatarCropState.lastX;
    const dy = e.clientY - avatarCropState.lastY;
    avatarCropState.lastX = e.clientX;
    avatarCropState.lastY = e.clientY;
    avatarCropState.offsetX += dx;
    avatarCropState.offsetY += dy;
    clampAvatarCropOffsets();
    drawAvatarCropPreview();
  });
  const endDrag = (e) => {
    avatarCropState.dragging = false;
    canvas.style.cursor = 'grab';
    try { if (e && e.pointerId != null) canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', endDrag);
  canvas.addEventListener('wheel', (e) => {
    if (!avatarCropState.img) return;
    e.preventDefault();
    nudgeAvatarCropZoom(e.deltaY < 0 ? 1.08 : 0.92);
  }, { passive: false });
}

let autoSaveTimer = null;
let isLoadingAccountOrLevel = false;
let currentAccountTab = 'login';
let pendingDeleteAccountConfirm = false;

// --- تجزئة SHA-256 آمنة تعمل على HTTP/HTTPS و file:// ---
function generateSaltHex(len = 16) {
  try {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint8Array(len);
      window.crypto.getRandomValues(arr);
      return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  let out = '';
  for (let i = 0; i < len * 2; i++) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

// تنفيذ SHA-256 مدمج لضمان التطابق في جميع البيئات بما فيها file://
function sha256FallbackHex(asciiInput) {
  const bytes = new TextEncoder().encode(String(asciiInput));
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const ror = (n, x) => (x >>> n) | (x << (32 - n));

  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) & ~63);
  const padded = new Uint8Array(padLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 4, bitLen >>> 0, false);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let i = 0; i < padLen; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = ror(7, w[t - 15]) ^ ror(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = ror(17, w[t - 2]) ^ ror(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let t = 0; t < 64; t++) {
      const S1 = ror(6, e) ^ ror(11, e) ^ ror(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = ror(2, a) ^ ror(13, a) ^ ror(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

async function hashPassword(password, salt) {
  const material = `${salt}:${password}`;
  try {
    if (window.crypto && window.crypto.subtle && window.isSecureContext) {
      const data = new TextEncoder().encode(material);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  return sha256FallbackHex(material);
}

// --- إدارة تخزين الحسابات ---
function normalizeUsername(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function loadAccountsMap() {
  const map = safeGetStorage(ACCOUNTS_STORAGE_KEY, {});
  return (map && typeof map === 'object' && !Array.isArray(map)) ? map : {};
}

function saveAccountsMap(map) {
  safeSetStorage(ACCOUNTS_STORAGE_KEY, map);
}

function getActiveAccount() {
  if (!activeUsername) return null;
  const accounts = loadAccountsMap();
  return accounts[activeUsername] || null;
}

function createEmptyPlayerData() {
  return {
    progress: {},
    fastRecords: {},
    blockRecords: {},
    completedTracks: {},
    usedBlockTypes: [],
    earnedBadges: [],
    savedSolutions: {},
    savedCustomLevels: [],
    savedDrafts: {},
    coins: 0,
    levelCoinRewards: {},
    collectedBoardCoinsMap: {},
    ownedItems: ['model:classic','model:cube','model:round','model:rover','color:indigo','acc:none','acc:antenna','style:auto'],
    equippedCosmetics: { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' },
    myCustomRobots: [],
    equippedCustomRobotId: null,
    lastLevelIndex: 0,
    unlockAllBlocks: true,
    lastSavedAt: new Date().toISOString(),
  };
}

function snapshotCurrentPlayerData() {
  return {
    progress: { ...(progress || {}) },
    fastRecords: JSON.parse(JSON.stringify(fastRecords || {})),
    blockRecords: JSON.parse(JSON.stringify(blockRecords || {})),
    completedTracks: JSON.parse(JSON.stringify(completedTracks || {})),
    usedBlockTypes: Array.isArray(usedBlockTypes) ? [...usedBlockTypes] : [],
    earnedBadges: Array.isArray(earnedBadges) ? [...earnedBadges] : [],
    savedSolutions: JSON.parse(JSON.stringify(savedSolutions || {})),
    savedCustomLevels: Array.isArray(savedCustomLevels) ? JSON.parse(JSON.stringify(savedCustomLevels)) : [],
    savedDrafts: JSON.parse(JSON.stringify(savedDrafts || {})),
    coins: Number(coins) || 0,
    levelCoinRewards: JSON.parse(JSON.stringify(levelCoinRewards || {})),
    collectedBoardCoinsMap: JSON.parse(JSON.stringify(collectedBoardCoinsMap || {})),
    ownedItems: Array.isArray(ownedItems) ? [...ownedItems] : ['model:classic','model:cube','model:round','model:rover','color:indigo','acc:none','acc:antenna','style:auto'],
    equippedCosmetics: { ...(equippedCosmetics || { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' }) },
    myCustomRobots: typeof myCustomRobots !== 'undefined' && Array.isArray(myCustomRobots) ? JSON.parse(JSON.stringify(myCustomRobots)) : [],
    equippedCustomRobotId: typeof equippedCustomRobotId !== 'undefined' ? (equippedCustomRobotId || null) : null,
    customRobot: typeof customRobotConfig !== 'undefined' ? { ...customRobotConfig } : null,
    lastLevelIndex: isCustomLevelActive ? (Number(lastSavedLevelIndex) || 0) : Math.max(0, Math.min(LEVELS.length - 1, Number(currentLevelIndex) || 0)),
    unlockAllBlocks: !!unlockAllBlocks,
    lastSavedAt: new Date().toISOString(),
  };
}

function applyPlayerDataToGlobals(data) {
  const src = data || createEmptyPlayerData();
  progress = (src.progress && typeof src.progress === 'object') ? { ...src.progress } : {};
  fastRecords = (src.fastRecords && typeof src.fastRecords === 'object') ? JSON.parse(JSON.stringify(src.fastRecords)) : {};
  blockRecords = (src.blockRecords && typeof src.blockRecords === 'object') ? JSON.parse(JSON.stringify(src.blockRecords)) : {};
  completedTracks = (src.completedTracks && typeof src.completedTracks === 'object') ? JSON.parse(JSON.stringify(src.completedTracks)) : {};
  usedBlockTypes = Array.isArray(src.usedBlockTypes) ? [...src.usedBlockTypes] : [];
  earnedBadges = Array.isArray(src.earnedBadges) ? [...src.earnedBadges] : [];
  savedSolutions = (src.savedSolutions && typeof src.savedSolutions === 'object') ? JSON.parse(JSON.stringify(src.savedSolutions)) : {};
  savedCustomLevels = Array.isArray(src.savedCustomLevels) ? JSON.parse(JSON.stringify(src.savedCustomLevels)) : [];
  savedDrafts = (src.savedDrafts && typeof src.savedDrafts === 'object') ? JSON.parse(JSON.stringify(src.savedDrafts)) : {};
  coins = Number(src.coins) || 0;
  levelCoinRewards = (src.levelCoinRewards && typeof src.levelCoinRewards === 'object') ? JSON.parse(JSON.stringify(src.levelCoinRewards)) : {};
  collectedBoardCoinsMap = (src.collectedBoardCoinsMap && typeof src.collectedBoardCoinsMap === 'object') ? JSON.parse(JSON.stringify(src.collectedBoardCoinsMap)) : {};
  ownedItems = Array.isArray(src.ownedItems) ? [...src.ownedItems] : ['model:classic','model:cube','model:round','model:rover','color:indigo','acc:none','acc:antenna','style:auto'];
  equippedCosmetics = (src.equippedCosmetics && typeof src.equippedCosmetics === 'object')
    ? { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto', ...src.equippedCosmetics }
    : { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' };
  if (typeof myCustomRobots !== 'undefined') {
    myCustomRobots = Array.isArray(src.myCustomRobots) ? JSON.parse(JSON.stringify(src.myCustomRobots)) : [];
  }
  if (typeof equippedCustomRobotId !== 'undefined') {
    equippedCustomRobotId = src.equippedCustomRobotId || null;
  }
  if (src.customRobot && typeof customRobotConfig !== 'undefined' && typeof normalizeCustomRobot === 'function') {
    customRobotConfig = normalizeCustomRobot(src.customRobot);
  }
  if (typeof ensureCustomRobotsInitialized === 'function') ensureCustomRobotsInitialized();
  lastSavedLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, Number(src.lastLevelIndex) || 0));
  unlockAllBlocks = src.unlockAllBlocks !== undefined ? !!src.unlockAllBlocks : true;
  lastAutoSaveTime = src.lastSavedAt || null;
  if (typeof ensureCosmeticsInitialized === 'function') ensureCosmeticsInitialized();
  if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();
  if (typeof updateCoinsHeaderUI === 'function') updateCoinsHeaderUI();
}

function loadGuestDataIntoGlobals() {
  activeUsername = '';
  const gProgress = safeGetStorage('robot_coder_v4_progress', {});
  const gFast = safeGetStorage('robot_coder_v4_fast', {});
  const gBadges = safeGetStorage('robot_coder_v4_badges', []);
  const gSolutions = safeGetStorage('robot_coder_v4_solutions', {});
  const gCustom = safeGetStorage('robot_coder_v4_custom_levels', []);
  const gName = safeGetStorage('robot_coder_v4_student_name', '');
  const gUnlock = safeGetStorage('robot_coder_v4_unlock_all', true);
  const gDrafts = safeGetStorage(GUEST_DRAFTS_KEY, {});
  const gLastLvl = safeGetStorage(GUEST_LAST_LEVEL_KEY, 0);
  const gAvatar = safeGetStorage(GUEST_AVATAR_KEY, '');

  studentName = String(gName || '').trim();
  playerAvatar = String(gAvatar || '').trim();
  applyPlayerDataToGlobals({
    progress: gProgress,
    fastRecords: gFast,
    blockRecords: safeGetStorage('robot_coder_v5_block_records', {}),
    completedTracks: safeGetStorage('robot_coder_v5_tracks', {}),
    usedBlockTypes: safeGetStorage('robot_coder_v5_used_blocks', []),
    earnedBadges: gBadges,
    savedSolutions: gSolutions,
    savedCustomLevels: gCustom,
    savedDrafts: gDrafts,
    coins: Number(safeGetStorage('robot_coder_v5_coins', 0)) || 0,
    levelCoinRewards: safeGetStorage('robot_coder_v5_coin_rewards', {}),
    collectedBoardCoinsMap: safeGetStorage('robot_coder_v5_board_coins', {}),
    ownedItems: safeGetStorage('robot_coder_v5_owned', ['model:classic','model:cube','model:round','model:rover','color:indigo','acc:none','acc:antenna','style:auto']),
    equippedCosmetics: safeGetStorage('robot_coder_v5_equipped', { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' }),
    myCustomRobots: safeGetStorage('robot_coder_v5_my_custom_robots', []),
    equippedCustomRobotId: safeGetStorage('robot_coder_v5_equipped_custom_robot', null),
    lastLevelIndex: gLastLvl,
    unlockAllBlocks: gUnlock,
    lastSavedAt: null,
  });
}

function hasAnyGuestProgress() {
  const gp = safeGetStorage('robot_coder_v4_progress', {});
  const gs = safeGetStorage('robot_coder_v4_solutions', {});
  const gc = safeGetStorage('robot_coder_v4_custom_levels', []);
  return Object.keys(gp || {}).length > 0 || Object.keys(gs || {}).length > 0 || (Array.isArray(gc) && gc.length > 0);
}

// --- محرك الحفظ الآلي (Auto-Save) ---
function syncCurrentDraftIntoMemory() {
  if (isCustomLevelActive || !activeLevelData || activeLevelData.id === 'custom') return;
  const lvlId = activeLevelData.id;
  if (!lvlId) return;
  const total = countBlocksRecursive(mainBlocks) + countBlocksRecursive(f1Blocks) + countBlocksRecursive(f2Blocks);
  if (total > 0) {
    savedDrafts[lvlId] = {
      mainBlocks: serializeBlocks(mainBlocks),
      f1Blocks: serializeBlocks(f1Blocks),
      f2Blocks: serializeBlocks(f2Blocks),
      updatedAt: new Date().toISOString(),
    };
  } else {
    delete savedDrafts[lvlId];
  }
}

function saveActiveStateToStorage(options = {}) {
  if (options.includeDraft !== false) {
    syncCurrentDraftIntoMemory();
  }
  const nowIso = new Date().toISOString();
  lastAutoSaveTime = nowIso;

  if (activeUsername) {
    const accounts = loadAccountsMap();
    if (accounts[activeUsername]) {
      const snap = snapshotCurrentPlayerData();
      snap.lastSavedAt = nowIso;
      accounts[activeUsername].data = snap;
      accounts[activeUsername].avatar = playerAvatar || '';
      if (studentName && studentName.trim()) {
        accounts[activeUsername].displayName = studentName.trim();
      }
      saveAccountsMap(accounts);
    }
  } else if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    // وضع السحابة: لا نكتب فوق بيانات الضيف المحلية إطلاقاً
    if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
  } else if (isTempGuestSession) {
    // وضع الضيف المؤقت: حفظ في الذاكرة فقط (يُمسح بالكامل عند الخروج أو إغلاق الصفحة!)
    updateAutoSaveBadge('saved', nowIso);
    return;
  } else {
    // وضع الضيف: تحديث مفاتيح التوافق القديمة + المسودات وآخر مرحلة والصورة
    safeSetStorage('robot_coder_v4_progress', progress);
    safeSetStorage('robot_coder_v4_fast', fastRecords);
    safeSetStorage('robot_coder_v5_block_records', blockRecords);
    safeSetStorage('robot_coder_v5_tracks', completedTracks);
    safeSetStorage('robot_coder_v5_used_blocks', usedBlockTypes);
    safeSetStorage('robot_coder_v4_badges', earnedBadges);
    safeSetStorage('robot_coder_v4_solutions', savedSolutions);
    safeSetStorage('robot_coder_v4_custom_levels', savedCustomLevels);
    safeSetStorage('robot_coder_v4_student_name', studentName);
    safeSetStorage('robot_coder_v4_unlock_all', unlockAllBlocks);
    safeSetStorage('robot_coder_v5_coins', coins);
    safeSetStorage('robot_coder_v5_coin_rewards', levelCoinRewards);
    safeSetStorage('robot_coder_v5_board_coins', collectedBoardCoinsMap);
    safeSetStorage('robot_coder_v5_owned', ownedItems);
    safeSetStorage('robot_coder_v5_equipped', equippedCosmetics);
    safeSetStorage('robot_coder_v5_my_custom_robots', myCustomRobots);
    safeSetStorage('robot_coder_v5_equipped_custom_robot', equippedCustomRobotId);
    safeSetStorage(GUEST_DRAFTS_KEY, savedDrafts);
    safeSetStorage(GUEST_AVATAR_KEY, playerAvatar || '');
    const saveLvlIdx = isCustomLevelActive ? (Number(lastSavedLevelIndex) || 0) : currentLevelIndex;
    lastSavedLevelIndex = saveLvlIdx;
    safeSetStorage(GUEST_LAST_LEVEL_KEY, saveLvlIdx);
  }

  updateAutoSaveBadge('saved', nowIso);
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn() && activeUsername) {
    if (typeof scheduleCloudSync === 'function') scheduleCloudSync();
  }
}

function scheduleAutoSave(options = {}) {
  if (isLoadingAccountOrLevel) return;
  updateAutoSaveBadge('saving');
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    saveActiveStateToStorage(options);
  }, 260);
}

function flushAutoSave(options = {}) {
  clearTimeout(autoSaveTimer);
  if (isLoadingAccountOrLevel) return;
  saveActiveStateToStorage(options);
}

function formatAutoSaveClock(isoStr) {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    return d.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

function updateAutoSaveBadge(state = 'saved', isoStr = lastAutoSaveTime) {
  const el = document.getElementById('autosave-indicator');
  if (!el) return;
  if (state === 'saving') {
    el.textContent = t('autosave_saving');
    el.className = 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold';
  } else {
    const timeStr = formatAutoSaveClock(isoStr);
    el.textContent = timeStr ? `${t('autosave_ok')} ${timeStr}` : t('autosave_ok');
    el.title = activeUsername
      ? `يتم حفظ تقدم الحساب «${studentName || activeUsername}» تلقائياً في المتصفح.`
      : 'يتم حفظ تقدمك تلقائياً في المتصفح (سجّل الدخول لحساب مستقل لكل لاعب).';
    el.className = 'hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold';
  }
}

function updatePlayerHeaderUI() {
  const btn = document.getElementById('btn-account') || document.getElementById('header-player-avatar-btn');
  const avatarBtn = document.getElementById('header-player-avatar-btn');
  const avatarDot = document.getElementById('header-player-status-dot');
  const nameEl = document.getElementById('header-player-name');
  const avatarSlot = document.getElementById('header-player-avatar');

  const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  const displayLabel = isCloud
    ? (studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud')
    : activeUsername
      ? (((getActiveAccount() || {}).displayName) || studentName || activeUsername)
      : (studentName ? `${studentName} ${t('guest_suffix')}` : t('header_login'));

  const avSrc = resolveAvatarUrl(playerAvatar);
  if (avatarSlot) {
    if (avSrc) {
      avatarSlot.innerHTML = `<img src="${escapeHtml(avSrc)}" alt="${escapeHtml(displayLabel)}" class="w-full h-full rounded-full object-cover" />`;
    } else if (isCloud || activeUsername) {
      const ch = escapeHtml((String(displayLabel || '?').trim()[0] || '?').toUpperCase());
      avatarSlot.innerHTML = `<span class="w-full h-full rounded-full bg-indigo-600 text-white text-sm sm:text-base font-black inline-flex items-center justify-center">${ch}</span>`;
    } else {
      avatarSlot.innerHTML = `<i data-lucide="user-circle-2" class="w-6 h-6 text-indigo-600"></i>`;
    }
  }
  if (avatarBtn) {
    avatarBtn.title = isCloud ? `${displayLabel} (Firebase Cloud)` : activeUsername ? `${displayLabel}` : t('header_login');
    avatarBtn.setAttribute('aria-label', displayLabel);
  }
  if (avatarDot) {
    avatarDot.className = `absolute -bottom-0.5 -end-0.5 w-3 h-3 rounded-full border-2 border-white ${
      isCloud ? 'bg-emerald-500' : activeUsername ? 'bg-indigo-500' : 'bg-amber-400'
    }`;
  }
  if (!btn || !nameEl) return;

  if (isCloud) {
    nameEl.textContent = displayLabel;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white border border-sky-700 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1.5 max-w-[155px] sm:max-w-[195px]';
    btn.title = `${displayLabel} (Firebase Cloud)`;
  } else if (activeUsername) {
    nameEl.textContent = displayLabel;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1.5 max-w-[155px] sm:max-w-[195px]';
    btn.title = `حساب اللاعب: ${displayLabel}`;
  } else {
    nameEl.textContent = displayLabel;
    btn.className = 'px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] sm:text-sm font-extrabold transition flex items-center gap-1.5 max-w-[155px] sm:max-w-[195px]';
    btn.title = t('tt_account');
  }
  updateAutoSaveBadge('saved');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
}

// --- تهيئة الحساب عند فتح اللعبة ---
function initAccountSession() {
  const savedActiveKey = safeGetStorage(ACTIVE_USER_STORAGE_KEY, '');
  const accounts = loadAccountsMap();

  if (savedActiveKey && accounts[savedActiveKey]) {
    const acct = accounts[savedActiveKey];
    activeUsername = savedActiveKey;
    studentName = acct.displayName || acct.username;
    playerAvatar = acct.avatar || '';
    applyPlayerDataToGlobals(acct.data || createEmptyPlayerData());
    updatePlayerHeaderUI();
    return { isLoggedIn: true, resumeLevelIndex: lastSavedLevelIndex };
  }

  // Instant Local Hydration for returning Cloud users (Stale-While-Revalidate — eliminates 0/270 flash!)
  try {
    const sessCk = typeof getSessionCookie === 'function' ? getSessionCookie('rc_active_session') : '';
    const cachedCloud = typeof getCloudLocalCache === 'function' ? getCloudLocalCache() : null;
    if (sessCk === 'cloud' && cachedCloud && cachedCloud.gameData) {
      activeUsername = '';
      isTempGuestSession = false;
      studentName = cachedCloud.displayName || studentName || 'Player';
      playerAvatar = cachedCloud.avatar || '';
      applyPlayerDataToGlobals(cachedCloud.gameData);
      updatePlayerHeaderUI();
      if (typeof updateCloudStatusBadge === 'function') updateCloudStatusBadge('syncing');
      return { isLoggedIn: true, resumeLevelIndex: Math.max(0, Number(lastSavedLevelIndex) || 0) };
    }
  } catch (_) {}

  // لا يوجد حساب نشط: تحميل بيانات الضيف
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
  loadGuestDataIntoGlobals();
  updatePlayerHeaderUI();
  return { isLoggedIn: false, resumeLevelIndex: lastSavedLevelIndex };
}

function shouldPromptAccountOnStart() {
  try {
    if (window.location.hash && window.location.hash.startsWith('#share=')) return false;
    if (activeUsername) return false;
    if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) return false;
    if (typeof getSessionCookie === 'function') {
      const ck = getSessionCookie('rc_active_session');
      if (getSessionCookie(GUEST_ACK_SESSION_KEY) === '1' || ck === 'guest' || ck === 'cloud' || !!ck) return false;
    }
    if (window.sessionStorage && window.sessionStorage.getItem(GUEST_ACK_SESSION_KEY) === '1') return false;
    return true;
  } catch (e) {
    return !activeUsername;
  }
}

// --- واجهة نافذة حساب اللاعب ---
function openAccountModal(preferredTab = null) {
  pendingDeleteAccountConfirm = false;
  clearAccountStatus();
  const isSignedIn = (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) || !!(activeUsername && getActiveAccount());
  if (!isSignedIn) {
    currentAccountTab = preferredTab || (Object.keys(loadAccountsMap()).length > 0 ? 'login' : 'register');
  }
  renderAccountModalContent();
  document.getElementById('account-modal').classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  playSound('click');
}

function closeAccountModal() {
  pendingDeleteAccountConfirm = false;
  document.getElementById('account-modal').classList.add('hidden');
}

function switchAccountTab(tab) {
  currentAccountTab = tab;
  clearAccountStatus();
  renderAccountModalContent();
  playSound('click');
}

function showAccountStatus(msg, type = 'error') {
  const box = document.getElementById('account-status-msg');
  if (!box) return;
  box.classList.remove(
    'hidden',
    'bg-rose-50', 'text-rose-800', 'border-rose-200',
    'bg-emerald-50', 'text-emerald-800', 'border-emerald-200',
    'bg-amber-50', 'text-amber-800', 'border-amber-200'
  );
  if (type === 'ok') box.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
  else if (type === 'warn') box.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
  else box.classList.add('bg-rose-50', 'text-rose-800', 'border-rose-200');
  box.textContent = msg;
}

function clearAccountStatus() {
  const box = document.getElementById('account-status-msg');
  if (box) box.classList.add('hidden');
}

function togglePasswordVisibility(inputId, btn) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  if (btn) {
    btn.innerHTML = `<i data-lucide="${isPass ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>`;
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  }
}

function renderAccountModalContent() {
  const authView = document.getElementById('account-auth-view');
  const profileView = document.getElementById('account-profile-view');
  if (!authView || !profileView) return;

  const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  const localAcct = activeUsername ? getActiveAccount() : null;

  if (isCloud || localAcct) {
    authView.classList.add('hidden');
    profileView.classList.remove('hidden');

    const completed = Object.keys(progress || {}).filter((k) => (progress[k] || 0) > 0).length;
    const totalStars = Object.values(progress || {}).reduce((a, b) => a + (Number(b) || 0), 0);
    const totalFast = Object.values(fastRecords || {}).filter((r) => r && r.achieved).length;
    const customCount = (savedCustomLevels || []).length;

    const displayName = isCloud
      ? (studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud Player')
      : (localAcct.displayName || localAcct.username);
    const subtitle = isCloud
      ? ((fbUser && fbUser.email) || 'Firebase Cloud')
      : `@${localAcct.username}`;

    document.getElementById('profile-display-name').textContent = displayName;
    document.getElementById('profile-username').textContent = subtitle;

    const typeBadge = document.getElementById('profile-type-badge');
    if (typeBadge) {
      if (isCloud) {
        typeBadge.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200 text-[10px] font-black mt-1';
        typeBadge.innerHTML = `<i data-lucide="cloud" class="w-3 h-3"></i><span>${t('acc_badge_cloud')}</span>`;
      } else {
        typeBadge.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] font-black mt-1';
        typeBadge.innerHTML = `<i data-lucide="hard-drive" class="w-3 h-3"></i><span>${t('acc_badge_local')}</span>`;
      }
    }

    const localeMap = { ar: 'ar', fr: 'fr-FR', en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', tr: 'tr-TR' };
    document.getElementById('profile-last-save').textContent = lastAutoSaveTime
      ? t('profile_last_save', { dt: new Date(lastAutoSaveTime).toLocaleString(localeMap[currentLang] || 'en-US') })
      : t('profile_autosave_on');
    document.getElementById('profile-name-input').value = displayName;
    document.getElementById('profile-stats').innerHTML = `
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_levels')}</div>
        <div class="text-sm font-black text-indigo-700">${completed}/${LEVELS.length}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_stars')}</div>
        <div class="text-sm font-black text-amber-600 inline-flex items-center justify-center gap-0.5"><i class="ph-fill ph-star text-amber-500"></i> ${totalStars}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_fast')}</div>
        <div class="text-sm font-black text-orange-600 inline-flex items-center justify-center gap-0.5"><i class="ph-fill ph-lightning text-orange-500"></i> ${totalFast}</div>
      </div>
      <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
        <div class="text-[10px] text-slate-500 font-bold">${t('acc_stat_custom')}</div>
        <div class="text-sm font-black text-purple-700">${customCount}</div>
      </div>
    `;

    // إظهار/إخفاء عناصر الحساب المحلي مقابل السحابي
    const localPassForm = document.getElementById('account-local-pass-form');
    const localDeleteWrap = document.getElementById('account-local-delete-wrap');
    const cloudResetWrap = document.getElementById('account-cloud-reset-wrap');
    if (localPassForm) localPassForm.classList.toggle('hidden', isCloud);
    if (localDeleteWrap) localDeleteWrap.classList.toggle('hidden', false);
    if (cloudResetWrap) {
      const canReset = isCloud && typeof isCloudPasswordProvider === 'function' && isCloudPasswordProvider();
      cloudResetWrap.classList.toggle('hidden', !canReset);
    }

    renderAvatarPicker();

    const delConfirmBox = document.getElementById('account-delete-confirm-box');
    if (delConfirmBox) delConfirmBox.classList.toggle('hidden', isCloud || !pendingDeleteAccountConfirm);
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
    return;
  }

  // عرض الدخول / إنشاء حساب
  profileView.classList.add('hidden');
  authView.classList.remove('hidden');

  const loginTabBtn = document.getElementById('acc-tab-login');
  const regTabBtn = document.getElementById('acc-tab-register');
  const loginForm = document.getElementById('account-login-form');
  const regForm = document.getElementById('account-register-form');

  const isLogin = currentAccountTab === 'login';
  loginTabBtn.className = isLogin
    ? 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-indigo-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black text-slate-600 hover:text-slate-900 transition';
  regTabBtn.className = !isLogin
    ? 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black bg-white text-emerald-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs sm:text-sm font-black text-slate-600 hover:text-slate-900 transition';
  loginForm.classList.toggle('hidden', !isLogin);
  regForm.classList.toggle('hidden', isLogin);

  // إظهار قائمة الحسابات المحفوظة على هذا الجهاز لسهولة الاختيار
  const accountsListWrap = document.getElementById('saved-accounts-wrap');
  const accountsList = document.getElementById('saved-accounts-list');
  const allAccounts = Object.values(loadAccountsMap());
  if (accountsListWrap && accountsList) {
    if (isLogin && allAccounts.length > 0) {
      accountsListWrap.classList.remove('hidden');
      accountsList.innerHTML = '';
      allAccounts.forEach((a) => {
        const stars = Object.values((a.data && a.data.progress) || {}).reduce((s, v) => s + (Number(v) || 0), 0);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-extrabold transition';
        chip.innerHTML = `${buildAvatarImgHtml(a.avatar, a.displayName || a.username, 'w-5 h-5')}<span>${escapeHtml(a.displayName || a.username)}</span><span class="text-[10px] text-amber-600 inline-flex items-center gap-0.5"><i class="ph-fill ph-star text-amber-500"></i>${stars}</span>`;
        chip.onclick = () => {
          document.getElementById('login-username').value = a.username;
          document.getElementById('login-password').focus();
        };
        accountsList.appendChild(chip);
      });
    } else {
      accountsListWrap.classList.add('hidden');
    }
  }

  // خيار نقل تقدم الضيف عند إنشاء حساب جديد
  const migrateWrap = document.getElementById('register-migrate-wrap');
  if (migrateWrap) {
    migrateWrap.classList.toggle('hidden', !hasAnyGuestProgress());
  }
  if (typeof updateFirebaseUIState === 'function') updateFirebaseUIState();
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
}

async function handleAccountRegisterSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('reg-username').value || '').trim();
  const pass = String(document.getElementById('reg-password').value || '');
  const passConfirm = String(document.getElementById('reg-password-confirm').value || '');
  const migrateCheckbox = document.getElementById('reg-migrate-guest');
  const shouldMigrate = !!(migrateCheckbox && migrateCheckbox.checked && hasAnyGuestProgress());

  if (rawUser.length < 2) {
    showAccountStatus('⚠️ يرجى إدخال اسم لاعب من حرفين على الأقل.', 'warn');
    return;
  }
  if (pass.length < 4) {
    showAccountStatus('⚠️ يجب أن تتكون كلمة السر من 4 أحرف أو أرقام على الأقل.', 'warn');
    return;
  }
  if (pass !== passConfirm) {
    showAccountStatus('⚠️ كلمتا السر غير متطابقتين.', 'error');
    return;
  }

  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  if (accounts[key]) {
    showAccountStatus('⚠️ اسم اللاعب مسجّل مسبقاً — جرّب تسجيل الدخول أو اختر اسماً آخر.', 'warn');
    return;
  }

  // حفظ حالة الحساب/الضيف الحالية قبل التبديل والخروج من السحابة إن وجدت
  flushAutoSave();
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    try { await firebaseSignOut(); } catch (e) {}
  }

  const salt = generateSaltHex(16);
  const passwordHash = await hashPassword(pass, salt);
  const nowIso = new Date().toISOString();
  const initialData = shouldMigrate ? snapshotCurrentPlayerData() : createEmptyPlayerData();
  initialData.lastSavedAt = nowIso;

  accounts[key] = {
    username: rawUser,
    displayName: rawUser,
    avatar: shouldMigrate ? (playerAvatar || '') : '',
    salt,
    passwordHash,
    createdAt: nowIso,
    lastLoginAt: nowIso,
    data: initialData,
  };
  saveAccountsMap(accounts);

  // تسجيل الدخول تلقائياً للحساب الجديد
  isLoadingAccountOrLevel = true;
  activeUsername = key;
  studentName = rawUser;
  playerAvatar = accounts[key].avatar || '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, key);
  applyPlayerDataToGlobals(initialData);
  isLoadingAccountOrLevel = false;

  document.getElementById('reg-password').value = '';
  document.getElementById('reg-password-confirm').value = '';

  if (typeof setSessionCookie === 'function') {
    setSessionCookie('rc_active_session', activeUsername);
    if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
  }
  refreshAppAfterAccountChange(lastSavedLevelIndex || 0, `🎉 أهلاً بك يا ${rawUser}! تم إنشاء حسابك وتفعيل الحفظ الآلي بنجاح.`);
  closeAccountModal();
  playSound('win');
}

async function handleAccountLoginSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('login-username').value || '').trim();
  const pass = String(document.getElementById('login-password').value || '');

  if (!rawUser || !pass) {
    showAccountStatus('⚠️ يرجى إدخال اسم اللاعب وكلمة السر.', 'warn');
    return;
  }

  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  const acct = accounts[key];
  if (!acct) {
    showAccountStatus('❌ لم يُعثر على حساب بهذا الاسم. تأكد من الاسم أو أنشئ حساباً جديداً.', 'error');
    playSound('error');
    return;
  }

  const computedHash = await hashPassword(pass, acct.salt || '');
  if (computedHash !== acct.passwordHash) {
    showAccountStatus('❌ كلمة السر غير صحيحة، حاول مرة أخرى.', 'error');
    playSound('error');
    return;
  }

  // حفظ تقدم الحساب السابق والخروج من السحابة إن وجدت
  flushAutoSave();
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    try { await firebaseSignOut(); } catch (e) {}
  }

  acct.lastLoginAt = new Date().toISOString();
  saveAccountsMap(accounts);

  isLoadingAccountOrLevel = true;
  activeUsername = key;
  studentName = acct.displayName || acct.username;
  playerAvatar = acct.avatar || '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, key);
  applyPlayerDataToGlobals(acct.data || createEmptyPlayerData());
  isLoadingAccountOrLevel = false;

  document.getElementById('login-password').value = '';
  if (typeof setSessionCookie === 'function') {
    setSessionCookie('rc_active_session', activeUsername);
    if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
  }

  const resumeIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(lastSavedLevelIndex) || 0));
  refreshAppAfterAccountChange(resumeIdx, `👋 مرحباً بعودتك يا ${studentName}! تم استرجاع تقدمك المحفوظ آلياً.`);
  closeAccountModal();
  playSound('win');
}

function continueAsGuest() {
  try {
    if (typeof setSessionCookie === 'function') {
      setSessionCookie(GUEST_ACK_SESSION_KEY, '1');
      setSessionCookie('rc_active_session', 'guest');
      if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
    } else if (window.sessionStorage) {
      window.sessionStorage.setItem(GUEST_ACK_SESSION_KEY, '1');
    }
  } catch (e) {}
  closeAccountModal();
  showToast('يمكنك إنشاء حساب لاحقاً من زر «دخول اللاعب» في الأعلى.', 2400);
}

function exitGuestMode() {
  return handleLogoutClick();
}

async function handleLogoutClick() {
  if (typeof window !== 'undefined') window._isIntentionalLogout = true;
  const wasCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  const wasLocal = !!activeUsername;
  const wasGuest = !!isTempGuestSession;

  // إيقاف أي برنامج قيد التشغيل وإلغاء حركات الخمول فوراً
  if (typeof stopExecution === 'function') stopExecution();
  if (typeof cancelRobotIdleAnim === 'function') cancelRobotIdleAnim();

  if (wasLocal) {
    flushAutoSave();
  }
  if (wasCloud) {
    try { await firebaseSignOut(); } catch (e) { console.warn('Sign out warning:', e); }
  }

  isLoadingAccountOrLevel = true;
  isTempGuestSession = false;
  activeUsername = '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
  if (wasGuest) {
    studentName = '';
    playerAvatar = '';
    applyPlayerDataToGlobals(createEmptyPlayerData());
  } else {
    loadGuestDataIntoGlobals();
  }
  isLoadingAccountOrLevel = false;
  updateGuestWarningBanner();

  try {
    if (typeof deleteSessionCookie === 'function') {
      deleteSessionCookie(GUEST_ACK_SESSION_KEY);
      deleteSessionCookie('rc_active_session');
      if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') deleteSessionCookie(WELCOME_SHOWN_SESSION_KEY);
    }
    if (window.sessionStorage) {
      window.sessionStorage.removeItem(GUEST_ACK_SESSION_KEY);
      if (typeof WELCOME_SHOWN_SESSION_KEY !== 'undefined') {
        window.sessionStorage.removeItem(WELCOME_SHOWN_SESSION_KEY);
      }
    }
  } catch (e) {}

  refreshAppAfterAccountChange(0);
  closeAccountModal();
  if (typeof openWelcomeScreen === 'function') {
    openWelcomeScreen();
    if (typeof showWelcomeStatus === 'function' && (wasCloud || wasLocal || wasGuest)) {
      showWelcomeStatus(t('acc_logged_out_msg'), 'ok');
    }
  }
  playSound('click');
}

async function handleUpdateDisplayName() {
  const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  if (!activeUsername && !isCloud) return;
  const newName = (document.getElementById('profile-name-input').value || '').trim();
  if (newName.length < 2) {
    showAccountStatus('⚠️ يرجى إدخال اسم من حرفين على الأقل.', 'warn');
    return;
  }
  studentName = newName;
  if (activeUsername) {
    const accounts = loadAccountsMap();
    if (accounts[activeUsername]) {
      accounts[activeUsername].displayName = newName;
      saveAccountsMap(accounts);
    }
  }
  if (isCloud) {
    try {
      if (fbUser && typeof fbUser.updateProfile === 'function') {
        await fbUser.updateProfile({ displayName: newName });
      }
      await flushCloudSync();
    } catch (e) {
      console.warn('Cloud rename warning:', e);
    }
  }
  updatePlayerHeaderUI();
  renderAccountModalContent();
  showAccountStatus('✅ تم تحديث اسم اللاعب الظاهر بنجاح.', 'ok');
  playSound('click');
}

async function handleCloudProfilePasswordReset() {
  if (!(typeof isCloudSignedIn === 'function' && isCloudSignedIn()) || !fbUser || !fbUser.email) return;
  try {
    await firebaseResetPassword(fbUser.email);
    showAccountStatus(t('cloud_reset_sent'), 'ok');
    playSound('gem');
  } catch (err) {
    showAccountStatus(`❌ ${err.message || 'Could not send reset email'}`, 'error');
    playSound('error');
  }
}

async function handleChangePasswordSubmit(event) {
  event.preventDefault();
  if (!activeUsername) return;
  const oldPass = String(document.getElementById('change-old-pass').value || '');
  const newPass = String(document.getElementById('change-new-pass').value || '');
  const confirmPass = String(document.getElementById('change-confirm-pass').value || '');

  if (newPass.length < 4) {
    showAccountStatus('⚠️ كلمة السر الجديدة يجب أن تكون 4 أحرف على الأقل.', 'warn');
    return;
  }
  if (newPass !== confirmPass) {
    showAccountStatus('⚠️ كلمتا السر الجديدتان غير متطابقتين.', 'error');
    return;
  }

  const accounts = loadAccountsMap();
  const acct = accounts[activeUsername];
  if (!acct) return;

  const oldHash = await hashPassword(oldPass, acct.salt || '');
  if (oldHash !== acct.passwordHash) {
    showAccountStatus('❌ كلمة السر الحالية غير صحيحة.', 'error');
    playSound('error');
    return;
  }

  const newSalt = generateSaltHex(16);
  acct.salt = newSalt;
  acct.passwordHash = await hashPassword(newPass, newSalt);
  saveAccountsMap(accounts);

  document.getElementById('change-old-pass').value = '';
  document.getElementById('change-new-pass').value = '';
  document.getElementById('change-confirm-pass').value = '';
  showAccountStatus('✅ تم تغيير كلمة السر بنجاح!', 'ok');
  playSound('gem');
}

function updateGuestWarningBanner() {
  const banner = document.getElementById('guest-warning-banner');
  if (banner) banner.classList.toggle('hidden', !isTempGuestSession);
}

async function enterTempGuestMode() {
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    try { await firebaseSignOut(); } catch (_) {}
  }
  if (activeUsername) flushAutoSave();

  isLoadingAccountOrLevel = true;
  activeUsername = '';
  isTempGuestSession = true;
  studentName = currentLang === 'ar' ? 'ضيف' : 'Guest';
  playerAvatar = '';
  applyPlayerDataToGlobals(createEmptyPlayerData());
  isLoadingAccountOrLevel = false;

  updateGuestWarningBanner();
  if (typeof closeWelcomeScreen === 'function') closeWelcomeScreen();
  closeAccountModal();
  refreshAppAfterAccountChange(0);
  setTimeout(() => {
    if (window.MobileWebGLGuard) window.MobileWebGLGuard.tryBoot3DWhenReady();
    if (typeof window.setViewMode === 'function' && typeof viewMode3D !== 'undefined' && viewMode3D) {
      window.setViewMode('3d');
    }
    if (typeof window.resize3DRenderer === 'function') window.resize3DRenderer();
    const g = (typeof currentMode !== 'undefined' && currentMode === 'editor') ? editorGrid : gridState;
    if (g && g.length > 0 && typeof window.positionRobotSprite === 'function') {
      window.positionRobotSprite(g.length, g[0].length);
    }
  }, 120);
  showToast(t('guest_warn_msg'), 4500);
  playSound('click');
}

function openCurrentAccountDeleteModal() {
  const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  if (isCloud) {
    openDeleteAccountModal('cloud', fbUser.email || fbUser.displayName || 'Cloud');
  } else if (activeUsername) {
    openDeleteAccountModal('local', activeUsername);
  }
}

function openDeleteAccountModal(kind, username = '') {
  pendingDeleteTarget = { kind: kind === 'cloud' ? 'cloud' : 'local', username: String(username || '') };
  const modal = document.getElementById('delete-account-modal');
  const lbl = document.getElementById('delete-account-target-lbl');
  const st = document.getElementById('delete-account-status');
  if (st) { st.classList.add('hidden'); st.textContent = ''; }
  if (lbl) {
    lbl.textContent = kind === 'cloud'
      ? `☁️ ${username || (fbUser && fbUser.email) || 'Cloud'}`
      : `💻 ${((loadAccountsMap()[normalizeUsername(username)] || {}).displayName) || username}`;
  }
  if (modal) modal.classList.remove('hidden');
  playSound('click');
}

function closeDeleteAccountModal() {
  pendingDeleteTarget = null;
  const modal = document.getElementById('delete-account-modal');
  if (modal) modal.classList.add('hidden');
}

async function confirmDeleteAccountAction() {
  if (!pendingDeleteTarget) return;
  const { kind, username } = pendingDeleteTarget;
  const st = document.getElementById('delete-account-status');
  const btn = document.getElementById('btn-confirm-del-acc');
  if (btn) btn.disabled = true;

  try {
    if (kind === 'local') {
      const key = normalizeUsername(username);
      const accounts = loadAccountsMap();
      delete accounts[key];
      saveAccountsMap(accounts);

      if (activeUsername === key) {
        isLoadingAccountOrLevel = true;
        activeUsername = '';
        safeSetStorage(ACTIVE_USER_STORAGE_KEY, '');
        loadGuestDataIntoGlobals();
        isLoadingAccountOrLevel = false;
        closeAccountModal();
        refreshAppAfterAccountChange(0);
      }
      closeDeleteAccountModal();
      if (typeof renderWelcomeAccountsList === 'function') renderWelcomeAccountsList();
      showToast(t('del_acc_done'), 2600);
      if (typeof showWelcomeStatus === 'function') showWelcomeStatus(t('del_acc_done'), 'ok');
      playSound('click');
    } else if (kind === 'cloud') {
      if (!(typeof isCloudSignedIn === 'function' && isCloudSignedIn()) || !fbUser) {
        closeDeleteAccountModal();
        return;
      }
      const uid = fbUser.uid;
      try {
        await fbUser.delete();
      } catch (err) {
        if (err && err.code === 'auth/requires-recent-login') {
          if (st) { st.textContent = t('del_acc_reauth'); st.classList.remove('hidden'); }
          playSound('error');
          return;
        }
        throw err;
      }
      try {
        if (fbDb && uid) await fbDb.collection('users').doc(uid).delete();
      } catch (_) {}

      fbUser = null;
      fbPrevUid = null;
      isLoadingAccountOrLevel = true;
      activeUsername = '';
      loadGuestDataIntoGlobals();
      isLoadingAccountOrLevel = false;
      closeDeleteAccountModal();
      closeAccountModal();
      refreshAppAfterAccountChange(0);
      if (typeof openWelcomeScreen === 'function') {
        openWelcomeScreen();
        if (typeof showWelcomeStatus === 'function') showWelcomeStatus(t('del_acc_done'), 'ok');
      }
      showToast(t('del_acc_done'), 2600);
    }
  } catch (err) {
    if (st) { st.textContent = `❌ ${err && err.message ? err.message : 'Error'}`; st.classList.remove('hidden'); }
    playSound('error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function toggleDeleteAccountConfirm(show) {
  if (show) openCurrentAccountDeleteModal();
}

function executeDeleteCurrentAccount() {
  openCurrentAccountDeleteModal();
}

window.addEventListener('beforeunload', () => {
  if (isTempGuestSession) {
    isTempGuestSession = false;
    progress = {};
    fastRecords = {};
    earnedBadges = [];
    savedSolutions = {};
    coins = 0;
  }
});

function refreshAppAfterAccountChange(targetLevelIndex, feedbackMsg = '') {
  isLoadingAccountOrLevel = true;
  setMode('play');
  renderSavedCustomLevelsList();
  updateHeaderCounters();
  updatePlayerHeaderUI();
  const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(targetLevelIndex) || 0));
  loadLevel(safeIdx, { feedbackMsg, feedbackType: 'ok' });
  isLoadingAccountOrLevel = false;
}
