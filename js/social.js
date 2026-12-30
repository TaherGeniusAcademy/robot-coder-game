/*****************************************************************
 * شاشة الترحيب، مشاركة الإنجازات وتقييم التفكير (Canvas PNG)،
 * وقائمة البلدان التي تمت زيارة اللعبة منها (محلي + GeoIP آمن).
 *****************************************************************/
const VISITED_COUNTRIES_KEY = 'robot_coder_v5_visited_countries';
const WELCOME_SHOWN_SESSION_KEY = 'robot_coder_v5_welcome_dismissed';
const DEVELOPER_FACEBOOK_URL = 'https://www.facebook.com/GeniusAcademy.DZ';
const LOGO_ASSET_PATH = 'assets/genius-academy-logo.png';

const COUNTRIES_LIST = [
  { code: 'DZ', flag: '🇩🇿', ar: 'الجزائر', en: 'Algeria', fr: 'Algérie' },
  { code: 'TN', flag: '🇹🇳', ar: 'تونس', en: 'Tunisia', fr: 'Tunisie' },
  { code: 'MA', flag: '🇲🇦', ar: 'المغرب', en: 'Morocco', fr: 'Maroc' },
  { code: 'EG', flag: '🇪🇬', ar: 'مصر', en: 'Egypt', fr: 'Égypte' },
  { code: 'SA', flag: '🇸🇦', ar: 'السعودية', en: 'Saudi Arabia', fr: 'Arabie saoudite' },
  { code: 'AE', flag: '🇦🇪', ar: 'الإمارات', en: 'UAE', fr: 'Émirats arabes unis' },
  { code: 'QA', flag: '🇶🇦', ar: 'قطر', en: 'Qatar', fr: 'Qatar' },
  { code: 'KW', flag: '🇰🇼', ar: 'الكويت', en: 'Kuwait', fr: 'Koweït' },
  { code: 'BH', flag: '🇧🇭', ar: 'البحرين', en: 'Bahrain', fr: 'Bahreïn' },
  { code: 'OM', flag: '🇴🇲', ar: 'عُمان', en: 'Oman', fr: 'Oman' },
  { code: 'JO', flag: '🇯🇴', ar: 'الأردن', en: 'Jordan', fr: 'Jordanie' },
  { code: 'PS', flag: '🇵🇸', ar: 'فلسطين', en: 'Palestine', fr: 'Palestine' },
  { code: 'LB', flag: '🇱🇧', ar: 'لبنان', en: 'Lebanon', fr: 'Liban' },
  { code: 'IQ', flag: '🇮🇶', ar: 'العراق', en: 'Iraq', fr: 'Irak' },
  { code: 'SY', flag: '🇸🇾', ar: 'سوريا', en: 'Syria', fr: 'Syrie' },
  { code: 'LY', flag: '🇱🇾', ar: 'ليبيا', en: 'Libya', fr: 'Libye' },
  { code: 'MR', flag: '🇲🇷', ar: 'موريتانيا', en: 'Mauritania', fr: 'Mauritanie' },
  { code: 'SD', flag: '🇸🇩', ar: 'السودان', en: 'Sudan', fr: 'Soudan' },
  { code: 'YE', flag: '🇾🇪', ar: 'اليمن', en: 'Yemen', fr: 'Yémen' },
  { code: 'FR', flag: '🇫🇷', ar: 'فرنسا', en: 'France', fr: 'France' },
  { code: 'GB', flag: '🇬🇧', ar: 'المملكة المتحدة', en: 'United Kingdom', fr: 'Royaume-Uni' },
  { code: 'US', flag: '🇺🇸', ar: 'الولايات المتحدة', en: 'United States', fr: 'États-Unis' },
  { code: 'CA', flag: '🇨🇦', ar: 'كندا', en: 'Canada', fr: 'Canada' },
  { code: 'DE', flag: '🇩🇪', ar: 'ألمانيا', en: 'Germany', fr: 'Allemagne' },
  { code: 'ES', flag: '🇪🇸', ar: 'إسبانيا', en: 'Spain', fr: 'Espagne' },
  { code: 'IT', flag: '🇮🇹', ar: 'إيطاليا', en: 'Italy', fr: 'Italie' },
  { code: 'BE', flag: '🇧🇪', ar: 'بلجيكا', en: 'Belgium', fr: 'Belgique' },
  { code: 'CH', flag: '🇨🇭', ar: 'سويسرا', en: 'Switzerland', fr: 'Suisse' },
  { code: 'TR', flag: '🇹🇷', ar: 'تركيا', en: 'Turkey', fr: 'Turquie' },
  { code: 'CN', flag: '🇨🇳', ar: 'الصين', en: 'China', fr: 'Chine' },
  { code: 'JP', flag: '🇯🇵', ar: 'اليابان', en: 'Japan', fr: 'Japon' },
  { code: 'KR', flag: '🇰🇷', ar: 'كوريا الجنوبية', en: 'South Korea', fr: 'Corée du Sud' },
  { code: 'IN', flag: '🇮🇳', ar: 'الهند', en: 'India', fr: 'Inde' },
  { code: 'MY', flag: '🇲🇾', ar: 'ماليزيا', en: 'Malaysia', fr: 'Malaisie' },
  { code: 'ID', flag: '🇮🇩', ar: 'إندونيسيا', en: 'Indonesia', fr: 'Indonésie' },
  { code: 'BR', flag: '🇧🇷', ar: 'البرازيل', en: 'Brazil', fr: 'Brésil' },
  { code: 'AU', flag: '🇦🇺', ar: 'أستراليا', en: 'Australia', fr: 'Australie' },
  { code: 'SN', flag: '🇸🇳', ar: 'السنغال', en: 'Senegal', fr: 'Sénégal' },
  { code: 'NG', flag: '🇳🇬', ar: 'نيجيريا', en: 'Nigeria', fr: 'Nigéria' },
];

let cachedLogoImg = null;
let lastWelcomeTab = 'login';

function countryCodeToFlag(code) {
  const c = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '🌍';
  return String.fromCodePoint(...[...c].map((ch) => 127397 + ch.charCodeAt(0)));
}

function getCountryMeta(code, fallbackName = '') {
  const upper = String(code || '').toUpperCase();
  const known = COUNTRIES_LIST.find((c) => c.code === upper);
  if (known) return known;
  return { code: upper || 'XX', flag: countryCodeToFlag(upper), ar: fallbackName || upper || 'بلد غير محدد', en: fallbackName || upper || 'Unknown', fr: fallbackName || upper || 'Inconnu' };
}

function getLocalizedCountryName(meta) {
  if (!meta) return '';
  if (currentLang === 'ar') return meta.ar || meta.en;
  if (currentLang === 'fr') return meta.fr || meta.en;
  if (currentLang === 'de') return meta.de || meta.en;
  return meta.en || meta.ar;
}

function loadVisitedCountries() {
  const raw = safeGetStorage(VISITED_COUNTRIES_KEY, {});
  return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
}

function recordVisitedCountry(code, name = '') {
  const upper = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return;
  const map = loadVisitedCountries();
  const meta = getCountryMeta(upper, name);
  const existing = map[upper] || { code: upper, flag: meta.flag, name: meta.en, visits: 0, lastAt: null };
  existing.visits = (Number(existing.visits) || 0) + 1;
  existing.flag = meta.flag;
  existing.name = name || existing.name || meta.en;
  existing.lastAt = new Date().toISOString();
  map[upper] = existing;
  safeSetStorage(VISITED_COUNTRIES_KEY, map);
  renderVisitedCountriesPanels();
}

function inferCountryFromBrowser() {
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();
    const tzMap = {
      'africa/algiers': 'DZ', 'africa/tunis': 'TN', 'africa/casablanca': 'MA',
      'africa/cairo': 'EG', 'africa/tripoli': 'LY', 'africa/khartoum': 'SD',
      'asia/riyadh': 'SA', 'asia/dubai': 'AE', 'asia/qatar': 'QA',
      'asia/kuwait': 'KW', 'asia/bahrain': 'BH', 'asia/muscat': 'OM',
      'asia/amman': 'JO', 'asia/beirut': 'LB', 'asia/baghdad': 'IQ',
      'asia/damascus': 'SY', 'asia/gaza': 'PS', 'asia/hebron': 'PS',
      'europe/paris': 'FR', 'europe/london': 'GB', 'europe/istanbul': 'TR',
      'europe/berlin': 'DE', 'europe/madrid': 'ES', 'europe/rome': 'IT',
      'europe/brussels': 'BE', 'europe/zurich': 'CH',
      'asia/shanghai': 'CN', 'asia/tokyo': 'JP', 'asia/seoul': 'KR',
      'asia/kolkata': 'IN', 'asia/kuala_lumpur': 'MY', 'asia/jakarta': 'ID',
      'america/new_york': 'US', 'america/los_angeles': 'US', 'america/chicago': 'US',
      'america/toronto': 'CA', 'america/sao_paulo': 'BR', 'australia/sydney': 'AU',
    };
    if (tzMap[tz]) return tzMap[tz];
    const lang = (navigator.language || '').split('-')[1];
    if (lang && /^[A-Za-z]{2}$/.test(lang)) return lang.toUpperCase();
  } catch (e) {}
  return '';
}

async function detectAndRecordVisitorCountry() {
  // نتجنب تكرار الزيادة داخل نفس الجلسة
  try {
    if (window.sessionStorage && window.sessionStorage.getItem('robot_coder_v5_country_recorded') === '1') {
      renderVisitedCountriesPanels();
      return;
    }
  } catch (e) {}

  let detectedCode = '';
  let detectedName = '';

  // 1) ipapi.co
  try {
    if (navigator.onLine !== false && (location.protocol === 'http:' || location.protocol === 'https:')) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3200);
      const res = await fetch('https://ipapi.co/json/', { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data && data.country_code) {
          detectedCode = String(data.country_code).toUpperCase();
          detectedName = data.country_name || '';
        }
      }
    }
  } catch (e) {}

  // 2) بديل تلقائي ipwho.is إذا لم يرد الأول
  if (!detectedCode) {
    try {
      if (navigator.onLine !== false && (location.protocol === 'http:' || location.protocol === 'https:')) {
        const ctrl2 = new AbortController();
        const timer2 = setTimeout(() => ctrl2.abort(), 3200);
        const res2 = await fetch('https://ipwho.is/', { signal: ctrl2.signal });
        clearTimeout(timer2);
        if (res2.ok) {
          const d2 = await res2.json();
          if (d2 && d2.success !== false && d2.country_code) {
            detectedCode = String(d2.country_code).toUpperCase();
            detectedName = d2.country || '';
          }
        }
      }
    } catch (e) {}
  }

  // 3) بديل احتياطي محلي بدون إنترنت عبر المنطقة الزمنية/اللغة
  if (!detectedCode) {
    detectedCode = inferCountryFromBrowser();
  }

  if (detectedCode) {
    recordVisitedCountry(detectedCode, detectedName);
    if (typeof recordCountryVisitCloud === 'function') {
      recordCountryVisitCloud(detectedCode, detectedName);
    }
    try {
      if (window.sessionStorage) window.sessionStorage.setItem('robot_coder_v5_country_recorded', '1');
    } catch (e) {}
  }
  renderVisitedCountriesPanels();
}

function populateCountrySelects() {
  const selects = document.querySelectorAll('.country-manual-select');
  selects.forEach((sel) => {
    const prev = sel.value;
    sel.innerHTML = '';
    COUNTRIES_LIST.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.code;
      opt.textContent = `${c.flag} ${getLocalizedCountryName(c)}`;
      sel.appendChild(opt);
    });
    if (prev && COUNTRIES_LIST.some((c) => c.code === prev)) sel.value = prev;
    else {
      const guess = inferCountryFromBrowser();
      if (guess && COUNTRIES_LIST.some((c) => c.code === guess)) sel.value = guess;
    }
  });
}

function addManualCountryVisit(selectId) {
  const sel = document.getElementById(selectId);
  if (!sel || !sel.value) return;
  recordVisitedCountry(sel.value);
  playSound('click');
  const meta = getCountryMeta(sel.value);
  showToast(`${meta.flag} ${getLocalizedCountryName(meta)} ✓`, 1600);
}

function buildCountryFlagImg(code, name) {
  const lower = String(code || '').toLowerCase();
  if (!/^[a-z]{2}$/.test(lower)) {
    return '<i class="ph-bold ph-globe text-sm text-indigo-500"></i>';
  }
  return `<img src="https://flagcdn.com/w40/${lower}.png" srcset="https://flagcdn.com/w80/${lower}.png 2x" alt="${escapeHtml(name || code)}" loading="lazy" class="w-6 h-4 object-cover rounded-[3px] border border-slate-200 shadow-sm shrink-0" onerror="this.outerHTML='<span>${countryCodeToFlag(code)}</span>'" />`;
}

function renderVisitedCountriesPanels() {
  populateCountrySelects();
  // الأولوية للإحصاء العالمي من Firebase عند توفره، مع بديل تلقائي محلي
  const hasGlobal = typeof fbGlobalCountries !== 'undefined' && fbGlobalCountries && Object.keys(fbGlobalCountries).length > 0;
  const map = hasGlobal ? fbGlobalCountries : loadVisitedCountries();
  const entries = Object.values(map).filter((e) => e && e.code).sort((a, b) => (Number(b.visits) || 0) - (Number(a.visits) || 0));

  ['welcome-countries-list', 'footer-countries-list'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (entries.length === 0) {
      el.innerHTML = `<div class="text-[11px] font-bold text-slate-400 inline-flex items-center gap-1.5"><i class="ph-bold ph-globe-hemisphere-west"></i><span>${t('countries_empty')}</span></div>`;
      return;
    }
    el.innerHTML = entries.map((e) => {
      const meta = getCountryMeta(e.code, e.name);
      const label = getLocalizedCountryName(meta);
      return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-slate-200 shadow-sm text-[11px] font-extrabold text-slate-800" title="${escapeHtml(label)}">` +
        buildCountryFlagImg(meta.code, label) +
        `<span>${escapeHtml(label)}</span>` +
        `<span class="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-black">${Number(e.visits) || 1}</span>` +
        `</span>`;
    }).join('');
  });
}

// --- تقييم مستوى التفكير الخوارزمي ---
function evaluateThinkingProfile() {
  const totalLevels = LEVELS.length;
  const completedIds = LEVELS.filter((l) => (progress[l.id] || 0) > 0).map((l) => l.id);
  const completed = completedIds.length;
  const highestLevel = completedIds.length > 0 ? Math.max(...completedIds) : (currentLevelIndex + 1);
  const totalStars = Object.values(progress || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const threeStars = Object.values(progress || {}).filter((s) => s >= 3).length;
  const fastCount = Object.values(fastRecords || {}).filter((r) => r && r.achieved).length;
  const badgesCount = (earnedBadges || []).length;
  const customCount = (savedCustomLevels || []).length;

  const pProg = Math.min(100, Math.round((completed / totalLevels) * 100));
  const pCode = completed > 0 ? Math.min(100, Math.round((threeStars / completed) * 100)) : 0;
  const pEff = completed > 0 ? Math.min(100, Math.round((fastCount / completed) * 100)) : 0;
  const skillReport = typeof buildPlayerSkillReport === 'function' ? buildPlayerSkillReport() : null;
  const pCreate = skillReport
    ? Math.min(100, Math.round(skillReport.diversityPct * 0.65 + ((badgesCount + Math.min(customCount, 3)) / (BADGES_DEF.length + 3)) * 35))
    : Math.min(100, Math.round(((badgesCount + Math.min(customCount, 3)) / (BADGES_DEF.length + 3)) * 100));

  // الدرجة الكلية (0..100) مرجّحة بشكل عادل مع تنوّع استخدام أنواع اللبنات
  const score = Math.min(100, Math.round(pProg * 0.40 + pCode * 0.22 + pEff * 0.18 + pCreate * 0.20));

  let tierKey = 'think_t1', sumKey = 'think_s1', tierColor = '#64748b';
  if (score >= 92) { tierKey = 'think_t6'; sumKey = 'think_s6'; tierColor = '#f59e0b'; }
  else if (score >= 78) { tierKey = 'think_t5'; sumKey = 'think_s5'; tierColor = '#7c3aed'; }
  else if (score >= 58) { tierKey = 'think_t4'; sumKey = 'think_s4'; tierColor = '#2563eb'; }
  else if (score >= 38) { tierKey = 'think_t3'; sumKey = 'think_s3'; tierColor = '#059669'; }
  else if (score >= 18) { tierKey = 'think_t2'; sumKey = 'think_s2'; tierColor = '#0284c7'; }

  return {
    playerName: studentName || activeUsername || (currentLang === 'ar' ? 'بطل البرمجة' : 'Coder'),
    completed,
    reached: Math.max(highestLevel, currentLevelIndex + 1),
    totalLevels,
    totalStars,
    maxStars: totalLevels * 3,
    threeStars,
    fastCount,
    badgesCount,
    maxBadges: BADGES_DEF.length,
    customCount,
    score,
    pProg,
    pCode,
    pEff,
    pCreate,
    tier: t(tierKey),
    summary: skillReport ? `${t(sumKey)} — ${skillReport.advice}` : t(sumKey),
    tierColor,
    skillReport,
  };
}

// --- بطاقة المشاركة PNG عبر HTML5 Canvas ---
function loadLogoImageOnce() {
  return new Promise((resolve) => {
    if (cachedLogoImg && cachedLogoImg.complete && cachedLogoImg.naturalWidth > 0) {
      resolve(cachedLogoImg);
      return;
    }
    const img = new Image();
    img.onload = () => { cachedLogoImg = img; resolve(img); };
    img.onerror = () => resolve(null);
    img.src = LOGO_ASSET_PATH;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadAvatarImageOnce(avatarVal) {
  return new Promise((resolve) => {
    const src = typeof resolveAvatarUrl === 'function' ? resolveAvatarUrl(avatarVal) : '';
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderShareCardCanvas() {
  const canvas = document.getElementById('share-card-canvas');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const W = 1200, H = 630;
  canvas.width = W;
  canvas.height = H;
  const prof = evaluateThinkingProfile();
  const isRtl = currentLang === 'ar';

  // خلفية متدرجة احترافية
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(0.55, '#1e1b4b');
  bg.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // دوائر إضاءة خفيفة
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.beginPath(); ctx.arc(1040, 110, 220, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
  ctx.beginPath(); ctx.arc(140, 520, 210, 0, Math.PI * 2); ctx.fill();

  // إطار ذهبي أنيق
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 30);
  ctx.stroke();

  // لوغو Genius Academy
  const logo = await loadLogoImageOnce();
  if (logo) {
    ctx.drawImage(logo, 56, 48, 128, 128);
  }

  // عنوان الأكاديمية واللعبة
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 28px Cairo, Arial, sans-serif';
  ctx.fillText('Genius Academy', 202, 92);
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px Cairo, Arial, sans-serif';
  ctx.fillText(t('app_title'), 202, 144);

  // شارة اللاعب + صورة الحساب الدائرية
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  drawRoundedRect(ctx, 62, 204, 650, 82, 20);
  ctx.fill();
  const avImg = await loadAvatarImageOnce(typeof playerAvatar !== 'undefined' ? playerAvatar : '');
  const textX = avImg ? 154 : 92;
  if (avImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(108, 245, 29, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avImg, 79, 216, 58, 58);
    ctx.restore();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(108, 245, 29, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Cairo, Arial, sans-serif';
  ctx.fillText(isRtl ? 'اللاعب' : 'PLAYER', textX, 238);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 32px Cairo, Arial, sans-serif';
  ctx.fillText(prof.playerName.slice(0, 22), textX, 272);

  // 4 بطاقات إحصائيات (الأرقام دائماً باتجاه LTR لتجنب انقلاب '/')
  const cards = [
    { lbl: isRtl ? 'المرحلة' : 'LEVEL', val: `${prof.reached}/${prof.totalLevels}`, col: '#a5b4fc' },
    { lbl: isRtl ? 'النجوم ⭐' : 'STARS ⭐', val: `${prof.totalStars}/${prof.maxStars}`, col: '#facc15' },
    { lbl: isRtl ? 'الكفاءة ⚡' : 'FAST ⚡', val: `${prof.fastCount}/${prof.totalLevels}`, col: '#fb923c' },
    { lbl: isRtl ? 'الأوسمة 🏅' : 'BADGES 🏅', val: `${prof.badgesCount}/${prof.maxBadges}`, col: '#6ee7b7' },
  ];
  cards.forEach((c, i) => {
    const cx = 62 + (i % 2) * 335;
    const cy = 310 + Math.floor(i / 2) * 112;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    drawRoundedRect(ctx, cx, cy, 315, 96, 18);
    ctx.fill();
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 20px Cairo, Arial, sans-serif';
    ctx.fillText(c.lbl, cx + 22, cy + 36);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = c.col;
    ctx.font = '900 34px Cairo, Arial, sans-serif';
    ctx.fillText(c.val, cx + 22, cy + 78);
  });

  // لوحة تقييم مستوى التفكير على اليمين
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  drawRoundedRect(ctx, 754, 108, 386, 424, 26);
  ctx.fill();
  ctx.strokeStyle = prof.tierColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 22px Cairo, Arial, sans-serif';
  ctx.fillText(t('think_title').replace(/^[^\s]+\s/, ''), 947, 152);

  // دائرة النقاط (LTR ثابت حتى لا تنقلب '/ 100' إلى '100 /')
  const cx = 947, cy = 246, rad = 64;
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = prof.tierColor;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * prof.score) / 100);
  ctx.stroke();

  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px Cairo, Arial, sans-serif';
  ctx.fillText(`${prof.score}`, cx, cy + 12);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 16px Cairo, Arial, sans-serif';
  ctx.fillText('/ 100', cx, cy + 34);

  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.fillStyle = prof.tierColor;
  ctx.font = '900 24px Cairo, Arial, sans-serif';
  ctx.fillText(prof.tier, cx, 344);

  // 4 أشرطة فرعية (فصل النص عن النسبة المئوية LTR لمحاذاة احترافية في RTL و LTR)
  const bars = [
    { lbl: t('think_p_prog'), v: prof.pProg, col: '#6366f1' },
    { lbl: t('think_p_code'), v: prof.pCode, col: '#facc15' },
    { lbl: t('think_p_eff'), v: prof.pEff, col: '#fb923c' },
    { lbl: t('think_p_create'), v: prof.pCreate, col: '#10b981' },
  ];
  bars.forEach((b, i) => {
    const by = 372 + i * 36;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px Cairo, Arial, sans-serif';
    if (isRtl) {
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(b.lbl, 1112, by + 12);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = b.col;
      ctx.fillText(`${b.v}%`, 782, by + 12);
    } else {
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(b.lbl, 782, by + 12);
      ctx.textAlign = 'right';
      ctx.fillStyle = b.col;
      ctx.fillText(`${b.v}%`, 1112, by + 12);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    drawRoundedRect(ctx, 782, by + 18, 330, 10, 5);
    ctx.fill();
    ctx.fillStyle = b.col;
    if (b.v > 0) {
      drawRoundedRect(ctx, 782, by + 18, Math.max(10, (330 * b.v) / 100), 10, 5);
      ctx.fill();
    }
  });

  // تذييل المطور (LTR ثابت)
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 18px Cairo, Arial, sans-serif';
  ctx.fillText('Genius Academy • Abdelkrim Mohamed Tahar • fb.com/GeniusAcademy.DZ', 62, 578);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(new Date().toLocaleDateString('en-GB'), W - 62, 578);

  return canvas;
}

const PUBLIC_GAME_URL = 'https://tahergeniusacademy.github.io/robot-coder-game/';

function buildShareText() {
  const p = evaluateThinkingProfile();
  const base = t('share_text_tpl', {
    reached: p.reached,
    stars: p.totalStars,
    fast: p.fastCount,
    badges: p.badgesCount,
    tier: p.tier,
    score: p.score,
    summary: p.summary,
  });
  const playerLine = currentLang === 'ar'
    ? `👤 ${p.playerName}`
    : `👤 ${p.playerName}`;
  const linkLine = `🎮 ${PUBLIC_GAME_URL}`;
  const tagsLine = '#ProgrammerRobotAdventure #GeniusAcademy';
  return `${playerLine}\n${base}\n\n${linkLine}\n${tagsLine}`;
}

function getShareCanvasBlob(canvas) {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob || null), 'image/png');
    } catch (_) {
      resolve(null);
    }
  });
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function showShareFbHelper(sharerUrl) {
  const box = document.getElementById('share-fb-helper');
  if (!box) return;
  box.classList.remove('hidden');
  const msgEl = document.getElementById('share-fb-helper-msg');
  if (msgEl) msgEl.textContent = t('share_fb_hint');
  const linkEl = document.getElementById('share-fb-helper-link');
  if (linkEl && sharerUrl) linkEl.href = sharerUrl;
}

function openShareProgressModal() {
  const modal = document.getElementById('share-progress-modal');
  if (!modal) return;
  const prof = evaluateThinkingProfile();
  const txtEl = document.getElementById('share-progress-text');
  if (txtEl) txtEl.value = buildShareText();

  const summaryEl = document.getElementById('share-thinking-summary');
  if (summaryEl) {
    const skillsHtml = prof.skillReport
      ? `<div class="pt-1.5 border-t border-slate-200/80 space-y-1.5">
          <div class="text-[11px] font-black text-slate-700">${t('sk_title')} (${prof.skillReport.masteredCount}/${prof.skillReport.totalSkills})</div>
          <div class="flex flex-wrap gap-1">${prof.skillReport.skills.map((s) => `<span class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold border ${s.mastered ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-slate-100 text-slate-400 border-slate-200'}">${s.mastered ? '✓' : '○'} ${escapeHtml(s.label)}</span>`).join('')}</div>
        </div>`
      : '';
    summaryEl.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="font-black text-sm text-slate-900">${escapeHtml(prof.tier)}</span>
        <span class="px-2.5 py-0.5 rounded-full text-xs font-black text-white" style="background:${prof.tierColor}">${prof.score}/100</span>
      </div>
      <p class="text-xs font-semibold text-slate-600">${escapeHtml(prof.summary)}</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-bold">
        <div class="bg-white rounded-xl p-2 border border-slate-200"><div>${t('think_p_prog')}</div><div class="text-indigo-700 font-black">${prof.pProg}%</div></div>
        <div class="bg-white rounded-xl p-2 border border-slate-200"><div>${t('think_p_code')}</div><div class="text-amber-600 font-black">${prof.pCode}%</div></div>
        <div class="bg-white rounded-xl p-2 border border-slate-200"><div>${t('think_p_eff')}</div><div class="text-orange-600 font-black">${prof.pEff}%</div></div>
        <div class="bg-white rounded-xl p-2 border border-slate-200"><div>${t('think_p_create')}</div><div class="text-emerald-600 font-black">${prof.pCreate}%</div></div>
      </div>
      ${skillsHtml}
    `;
  }

  const helper = document.getElementById('share-fb-helper');
  if (helper) helper.classList.add('hidden');
  modal.classList.remove('hidden');
  renderShareCardCanvas();
  playSound('click');
}

function closeShareProgressModal() {
  const modal = document.getElementById('share-progress-modal');
  if (modal) modal.classList.add('hidden');
}

async function downloadShareCardImage() {
  const canvas = await renderShareCardCanvas();
  if (!canvas) return;
  const blob = await getShareCanvasBlob(canvas);
  if (!blob) {
    showToast('⚠️ Cannot export PNG on restricted origin.', 2200);
    return;
  }
  triggerBlobDownload(blob, 'robot-coder-achievement.png');
  playSound('win');
  showToast('✅ PNG ✓', 1800);
}

async function copyShareProgressText() {
  const ok = await copyTextSafe(buildShareText());
  showToast(ok ? t('btn_copied') : t('btn_copy_fail'), 1800);
  playSound('click');
}

async function nativeShareProgress() {
  const caption = buildShareText();
  const canvas = await renderShareCardCanvas();
  const blob = canvas ? await getShareCanvasBlob(canvas) : null;
  if (blob && typeof File === 'function' && navigator.canShare) {
    try {
      const pngFile = new File([blob], 'robot-coder-achievement.png', { type: 'image/png' });
      if (navigator.canShare({ files: [pngFile] })) {
        await navigator.share({
          title: t('app_title'),
          text: caption,
          url: PUBLIC_GAME_URL,
          files: [pngFile],
        });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: t('app_title'), text: caption, url: PUBLIC_GAME_URL });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  await copyShareProgressText();
}

async function shareProgressToFacebook() {
  const caption = buildShareText();
  const canvas = await renderShareCardCanvas();
  const blob = canvas ? await getShareCanvasBlob(canvas) : null;

  // المسار A: الهواتف والمتصفحات الداعمة لمشاركة الملفات (الصورة + النص معاً عبر نافذة النظام!)
  if (blob && typeof File === 'function' && navigator.share && navigator.canShare) {
    try {
      const pngFile = new File([blob], 'robot-coder-achievement.png', { type: 'image/png' });
      if (navigator.canShare({ files: [pngFile] })) {
        await navigator.share({
          title: t('app_title'),
          text: caption,
          url: PUBLIC_GAME_URL,
          files: [pngFile],
        });
        playSound('win');
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }

  // المسار B: الحاسوب (تنزيل PNG تلقائياً + نسخ النص + إرشاد واضح + فتح Facebook Sharer)
  if (blob) {
    triggerBlobDownload(blob, 'robot-coder-achievement.png');
  }
  await copyTextSafe(caption);
  const sharerUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(PUBLIC_GAME_URL)}&quote=${encodeURIComponent(caption)}`;
  showShareFbHelper(sharerUrl);
  showToast(t('share_fb_hint'), 4200);
  playSound('click');
  try {
    window.open(sharerUrl, '_blank', 'noopener,noreferrer');
  } catch (_) {}
}

// --- شاشة الترحيب وتسجيل الدخول الأولية (بوابة مستقلة تماماً عن واجهة اللعب) ---
function openWelcomeScreen() {
  if (typeof stopExecution === 'function') stopExecution();
  if (typeof cancelRobotIdleAnim === 'function') cancelRobotIdleAnim();
  if (typeof menuDrawerOpen !== 'undefined' && menuDrawerOpen && typeof toggleGameMenu === 'function') toggleGameMenu(false);
  if (typeof execFullscreenOpen !== 'undefined' && execFullscreenOpen && typeof closeExecFullscreen === 'function') closeExecFullscreen();
  if (typeof closeFloatingMiniBoard === 'function') closeFloatingMiniBoard();

  document.body.classList.add('auth-gate-active');
  document.body.style.overflow = 'hidden';

  renderWelcomeAccountsList();
  renderVisitedCountriesPanels();
  const isSigned = (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) || !!(activeUsername && getActiveAccount());
  switchWelcomeAuthTab(isSigned ? 'active' : (Object.keys(loadAccountsMap()).length > 0 ? 'login' : 'register'));
  const screen = document.getElementById('welcome-screen');
  if (screen) screen.classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
}

function closeWelcomeScreen() {
  if (typeof window !== 'undefined') window._isIntentionalLogout = false;
  document.body.classList.remove('auth-gate-active');
  document.body.style.overflow = '';
  const screen = document.getElementById('welcome-screen');
  if (screen) screen.classList.add('hidden');
  if (typeof maybeShowDailyChallengeToast === 'function') maybeShowDailyChallengeToast(1200);
  try {
    if (typeof setSessionCookie === 'function') {
      setSessionCookie(WELCOME_SHOWN_SESSION_KEY, '1');
      if (activeUsername) setSessionCookie('rc_active_session', activeUsername);
      else if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) setSessionCookie('rc_active_session', 'cloud');
      else setSessionCookie('rc_active_session', 'guest');
    } else if (window.sessionStorage) {
      window.sessionStorage.setItem(WELCOME_SHOWN_SESSION_KEY, '1');
    }
  } catch (e) {}
  const boot3DAfterAuth = () => {
    try {
      if (typeof viewMode3D !== 'undefined' && viewMode3D) {
        if (window.MobileWebGLGuard && typeof window.MobileWebGLGuard.tryBoot3DWhenReady === 'function') {
          window.MobileWebGLGuard.tryBoot3DWhenReady();
        }
        if (typeof r3d !== 'undefined' && !r3d.initialized && typeof init3DEngine === 'function') {
          init3DEngine();
        }
        if (typeof apply2DOr3DContainerClasses === 'function') apply2DOr3DContainerClasses();
        if (typeof r3d !== 'undefined' && r3d.available && !r3d.usingCssFallback) {
          if (typeof resize3DRenderer === 'function') resize3DRenderer();
          if (typeof sync3DBoard === 'function') sync3DBoard(true);
        }
      }
      if (typeof sync2DRobotSpriteVisibility === 'function') sync2DRobotSpriteVisibility();
      const grid = currentMode === 'editor' ? editorGrid : gridState;
      if (grid && grid.length > 0 && typeof positionRobotSprite === 'function') {
        positionRobotSprite(grid.length, grid[0].length);
      }
    } catch (e) {
      console.error('[closeWelcomeScreen] post-auth 3D boot error:', e);
    }
  };
  requestAnimationFrame(boot3DAfterAuth);
  setTimeout(boot3DAfterAuth, 120);
  playSound('click');
}

function shouldShowWelcomeOnStart() {
  try {
    if (window.location.hash && window.location.hash.startsWith('#share=')) return false;
    if (activeUsername) return false;
    if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) return false;
    if (typeof getSessionCookie === 'function') {
      if (getSessionCookie(WELCOME_SHOWN_SESSION_KEY) === '1') return false;
      const ckUser = getSessionCookie('rc_active_session');
      if (ckUser === 'cloud' || ckUser === 'guest' || (ckUser && ckUser === activeUsername) || !!ckUser) return false;
    }
    if (window.sessionStorage && window.sessionStorage.getItem(WELCOME_SHOWN_SESSION_KEY) === '1') return false;
    return true;
  } catch (e) {
    return true;
  }
}

let welcomeStorageMode = 'cloud'; // 'cloud' | 'local'
let localRegPinEnabled = false;

function switchWelcomeStorageMode(mode) {
  welcomeStorageMode = mode === 'local' ? 'local' : 'cloud';
  const cBtn = document.getElementById('wmode-cloud');
  const lBtn = document.getElementById('wmode-local');
  const cPanel = document.getElementById('welcome-cloud-panel');
  const lPanel = document.getElementById('welcome-local-panel');
  const statusEl = document.getElementById('welcome-status-msg');
  if (statusEl) statusEl.classList.add('hidden');

  if (cBtn) {
    cBtn.className = welcomeStorageMode === 'cloud'
      ? 'py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black bg-sky-600 text-white shadow-sm transition truncate'
      : 'py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black text-slate-600 hover:text-slate-900 transition truncate';
  }
  if (lBtn) {
    lBtn.className = welcomeStorageMode === 'local'
      ? 'py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black bg-indigo-600 text-white shadow-sm transition truncate'
      : 'py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black text-slate-600 hover:text-slate-900 transition truncate';
  }
  if (cPanel) cPanel.classList.toggle('hidden', welcomeStorageMode !== 'cloud');
  if (lPanel) lPanel.classList.toggle('hidden', welcomeStorageMode !== 'local');
  if (welcomeStorageMode === 'local') {
    renderWelcomeAccountsList();
  }
}

function toggleLocalRegPin(forceState = null) {
  localRegPinEnabled = forceState !== null ? !!forceState : !localRegPinEnabled;
  const wrap = document.getElementById('w-reg-pin-fields');
  const btn = document.getElementById('btn-toggle-reg-pin');
  const p1 = document.getElementById('w-reg-pass');
  const p2 = document.getElementById('w-reg-conf');
  if (wrap) wrap.classList.toggle('hidden', !localRegPinEnabled);
  if (p1) { p1.required = localRegPinEnabled; if (!localRegPinEnabled) p1.value = ''; }
  if (p2) { p2.required = localRegPinEnabled; if (!localRegPinEnabled) p2.value = ''; }
  if (btn) btn.textContent = localRegPinEnabled ? t('local_pin_toggle_remove') : t('local_pin_toggle_add');
}

function syncWelcomeLoginPasswordUI(usernameStr) {
  const key = normalizeUsername(String(usernameStr || '').trim());
  const acct = key ? loadAccountsMap()[key] : null;
  const noPin = !!(acct && (acct.noPassword || !acct.passwordHash));
  const passWrap = document.getElementById('w-login-pass-wrap');
  const passInp = document.getElementById('w-login-pass');
  const hintEl = document.getElementById('w-login-nopin-hint');
  if (passWrap) passWrap.classList.toggle('hidden', noPin);
  if (passInp) passInp.required = !noPin;
  if (hintEl) hintEl.classList.toggle('hidden', !noPin);
}

function switchWelcomeAuthTab(tab) {
  lastWelcomeTab = tab;
  const activeBox = document.getElementById('welcome-active-box');
  const switcher = document.getElementById('welcome-storage-switcher');
  const cPanel = document.getElementById('welcome-cloud-panel');
  const lPanel = document.getElementById('welcome-local-panel');
  const formsWrap = document.getElementById('welcome-forms-wrap');
  const loginForm = document.getElementById('welcome-login-form');
  const regForm = document.getElementById('welcome-reg-form');
  const tabL = document.getElementById('wtab-login');
  const tabR = document.getElementById('wtab-reg');
  const statusEl = document.getElementById('welcome-status-msg');
  if (statusEl) statusEl.classList.add('hidden');

  const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
  const localAcct = activeUsername ? getActiveAccount() : null;

  if (tab === 'active' && (isCloud || localAcct)) {
    const label = isCloud
      ? (studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud Player')
      : (localAcct.displayName || localAcct.username);
    if (activeBox) activeBox.classList.remove('hidden');
    if (switcher) switcher.classList.add('hidden');
    if (cPanel) cPanel.classList.add('hidden');
    if (lPanel) lPanel.classList.add('hidden');
    const nameEl = document.getElementById('welcome-active-name');
    if (nameEl) nameEl.textContent = label;
    const avEl = document.getElementById('welcome-active-avatar');
    if (avEl && typeof buildAvatarImgHtml === 'function') {
      avEl.innerHTML = buildAvatarImgHtml(playerAvatar, label, 'w-14 h-14');
    }
    const badgeEl = document.getElementById('welcome-active-badge');
    if (badgeEl) {
      badgeEl.innerHTML = isCloud
        ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-200 text-[10px] font-black"><i data-lucide="cloud" class="w-3 h-3"></i><span>${t('acc_badge_cloud')}</span></span>`
        : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 text-[10px] font-black"><i data-lucide="hard-drive" class="w-3 h-3"></i><span>${t('acc_badge_local')}</span></span>`;
    }
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
    return;
  }

  if (activeBox) activeBox.classList.add('hidden');
  if (switcher) switcher.classList.remove('hidden');
  if (formsWrap) formsWrap.classList.remove('hidden');
  switchWelcomeStorageMode(welcomeStorageMode);

  const isLogin = tab === 'login';
  if (tabL) tabL.className = isLogin
    ? 'flex-1 py-2 rounded-xl text-xs font-black bg-white text-indigo-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs font-black text-slate-600 hover:text-slate-900 transition';
  if (tabR) tabR.className = !isLogin
    ? 'flex-1 py-2 rounded-xl text-xs font-black bg-white text-emerald-700 shadow-sm transition'
    : 'flex-1 py-2 rounded-xl text-xs font-black text-slate-600 hover:text-slate-900 transition';
  if (loginForm) loginForm.classList.toggle('hidden', !isLogin);
  if (regForm) regForm.classList.toggle('hidden', isLogin);
  renderWelcomeAccountsList();
  if (!isLogin) toggleLocalRegPin(false);
}

async function handleWelcomeSignOut() {
  if (typeof handleLogoutClick === 'function') {
    await handleLogoutClick();
  } else {
    switchWelcomeAuthTab(Object.keys(loadAccountsMap()).length > 0 ? 'login' : 'register');
  }
}

function showWelcomeStatus(msg, type = 'error') {
  const el = document.getElementById('welcome-status-msg');
  if (!el) return;
  el.classList.remove('hidden', 'bg-rose-50', 'text-rose-800', 'border-rose-200', 'bg-emerald-50', 'text-emerald-800', 'border-emerald-200', 'bg-amber-50', 'text-amber-800', 'border-amber-200');
  if (type === 'ok') el.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
  else if (type === 'warn') el.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
  else el.classList.add('bg-rose-50', 'text-rose-800', 'border-rose-200');
  el.textContent = msg;
}

function renderWelcomeAccountsList() {
  const wrap = document.getElementById('welcome-accounts-wrap');
  const list = document.getElementById('welcome-accounts-list');
  if (!wrap || !list) return;
  const accounts = Object.values(loadAccountsMap());
  if (accounts.length === 0) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  list.innerHTML = '';
  accounts.forEach((a) => {
    const data = a.data || {};
    const stars = Object.values(data.progress || {}).reduce((s, v) => s + (Number(v) || 0), 0);
    const done = Object.values(data.progress || {}).filter((v) => v > 0).length;
    const isNoPin = !!(a.noPassword || !a.passwordHash);
    const wrapChip = document.createElement('div');
    wrapChip.className = 'inline-flex items-center rounded-xl bg-indigo-50 border border-indigo-200 overflow-hidden';

    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'inline-flex items-center gap-1.5 px-2.5 py-1.5 hover:bg-indigo-100 text-indigo-900 text-[11px] font-extrabold transition';
    const avHtml = typeof buildAvatarImgHtml === 'function'
      ? buildAvatarImgHtml(a.avatar, a.displayName || a.username, 'w-6 h-6')
      : `<span class="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] inline-flex items-center justify-center font-black">${escapeHtml((a.displayName || a.username || '?')[0])}</span>`;
    chip.innerHTML = `${avHtml}<span>${escapeHtml(a.displayName || a.username)}</span>${isNoPin ? '<span class="text-[10px]" title="No PIN">🔓</span>' : ''}<span class="text-[10px] text-amber-600 inline-flex items-center gap-0.5"><i class="ph-fill ph-star text-amber-500"></i>${stars}</span><span class="text-[10px] text-slate-500">(${done}/${LEVELS.length})</span>`;
    chip.onclick = () => {
      switchWelcomeAuthTab('login');
      const uInp = document.getElementById('w-login-user');
      const pInp = document.getElementById('w-login-pass');
      if (uInp) uInp.value = a.username;
      syncWelcomeLoginPasswordUI(a.username);
      if (!isNoPin && pInp) pInp.focus();
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.title = t('del_acc_btn');
    delBtn.className = 'px-1.5 py-1.5 text-[11px] text-rose-500 hover:text-rose-700 hover:bg-rose-100 border-s border-indigo-200 transition';
    delBtn.textContent = '🗑️';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      if (typeof openDeleteAccountModal === 'function') {
        openDeleteAccountModal('local', a.username);
      }
    };

    wrapChip.appendChild(chip);
    wrapChip.appendChild(delBtn);
    list.appendChild(wrapChip);
  });
}

async function handleWelcomeLoginSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('w-login-user').value || '').trim();
  const pass = String(document.getElementById('w-login-pass').value || '');
  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  const acct = accounts[key];
  if (!acct) {
    showWelcomeStatus('❌ ' + (currentLang === 'ar' ? 'الحساب غير موجود. أنشئ حساباً جديداً.' : 'Account not found. Please register.'), 'error');
    playSound('error');
    return;
  }
  const isNoPin = !!(acct.noPassword || !acct.passwordHash);
  if (!isNoPin) {
    const hash = await hashPassword(pass, acct.salt || '');
    if (hash !== acct.passwordHash) {
      showWelcomeStatus('❌ ' + (currentLang === 'ar' ? 'كلمة السر غير صحيحة.' : 'Incorrect password.'), 'error');
      playSound('error');
      return;
    }
  }
  if (typeof isTempGuestSession !== 'undefined') isTempGuestSession = false;
  if (typeof updateGuestWarningBanner === 'function') updateGuestWarningBanner();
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
  document.getElementById('w-login-pass').value = '';
  const resumeIdx = Math.max(0, Math.min(LEVELS.length - 1, Number(lastSavedLevelIndex) || 0));
  refreshAppAfterAccountChange(resumeIdx, `👋 ${studentName}!`);
  closeWelcomeScreen();
  playSound('win');
}

async function handleWelcomeRegisterSubmit(event) {
  event.preventDefault();
  const rawUser = (document.getElementById('w-reg-user').value || '').trim();
  const pass = String(document.getElementById('w-reg-pass').value || '');
  const conf = String(document.getElementById('w-reg-conf').value || '');
  if (rawUser.length < 2) {
    showWelcomeStatus('⚠️ ' + (currentLang === 'ar' ? 'الاسم حرفان على الأقل.' : 'Name must be at least 2 characters.'), 'warn');
    return;
  }
  if (localRegPinEnabled) {
    if (pass.length < 4) {
      showWelcomeStatus('⚠️ ' + (currentLang === 'ar' ? 'رمز الحماية 4 أحرف على الأقل.' : 'PIN/Password must be at least 4 characters.'), 'warn');
      return;
    }
    if (pass !== conf) {
      showWelcomeStatus('⚠️ ' + (currentLang === 'ar' ? 'كلمتا السر غير متطابقتين.' : 'Passwords do not match.'), 'error');
      return;
    }
  }
  const key = normalizeUsername(rawUser);
  const accounts = loadAccountsMap();
  if (accounts[key]) {
    showWelcomeStatus('⚠️ ' + (currentLang === 'ar' ? 'الاسم مسجّل مسبقاً، اختر الدخول أو اسماً آخر.' : 'Username already exists.'), 'warn');
    return;
  }
  if (typeof isTempGuestSession !== 'undefined') isTempGuestSession = false;
  if (typeof updateGuestWarningBanner === 'function') updateGuestWarningBanner();
  flushAutoSave();
  if (typeof isCloudSignedIn === 'function' && isCloudSignedIn()) {
    try { await firebaseSignOut(); } catch (e) {}
  }
  const salt = localRegPinEnabled ? generateSaltHex(16) : '';
  const passwordHash = localRegPinEnabled ? await hashPassword(pass, salt) : '';
  const nowIso = new Date().toISOString();
  const initialData = createEmptyPlayerData();
  initialData.lastSavedAt = nowIso;
  accounts[key] = {
    username: rawUser,
    displayName: rawUser,
    avatar: '',
    noPassword: !localRegPinEnabled,
    salt,
    passwordHash,
    createdAt: nowIso,
    lastLoginAt: nowIso,
    data: initialData,
  };
  saveAccountsMap(accounts);
  isLoadingAccountOrLevel = true;
  activeUsername = key;
  studentName = rawUser;
  playerAvatar = '';
  safeSetStorage(ACTIVE_USER_STORAGE_KEY, key);
  applyPlayerDataToGlobals(initialData);
  isLoadingAccountOrLevel = false;
  document.getElementById('w-reg-pass').value = '';
  document.getElementById('w-reg-conf').value = '';
  toggleLocalRegPin(false);
  refreshAppAfterAccountChange(0, `🎉 ${rawUser}!`);
  closeWelcomeScreen();
  playSound('win');
}
