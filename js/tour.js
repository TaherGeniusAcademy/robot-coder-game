/*****************************************************************
 * الجولة التعريفية التفاعلية (Interactive Spotlight Tour) — بدون أي مكتبات خارجية
 * تستخدم box-shadow spotlight ناعم + بطاقة شرح متجاوبة مع RTL/LTR والثيمات الستة
 * ودعم لوحة المفاتيح والهاتف والعمل دون إنترنت 100%.
 *****************************************************************/
const TOUR_DONE_KEY = 'robot_coder_tour_done';

const TOUR_STEPS = [
  {
    id: 'board',
    selector: '#board-container',
    icon: '🎮',
    titleKey: 'tour_s1_title',
    descKey: 'tour_s1_desc',
    mobileView: 'both',
  },
  {
    id: 'palette',
    selector: '#palette-panel',
    icon: '🧱',
    titleKey: 'tour_s2_title',
    descKey: 'tour_s2_desc',
    mobileView: 'palette',
  },
  {
    id: 'workspace',
    selector: '#workspace-panel',
    icon: '📋',
    titleKey: 'tour_s3_title',
    descKey: 'tour_s3_desc',
    mobileView: 'workspace',
  },
  {
    id: 'controls',
    selector: '#btn-run',
    useParent: true,
    icon: '▶️',
    titleKey: 'tour_s4_title',
    descKey: 'tour_s4_desc',
    mobileView: 'both',
  },
  {
    id: 'python',
    selector: '#btn-live-python',
    icon: '⚡',
    titleKey: 'tour_s5_title',
    descKey: 'tour_s5_desc',
    mobileView: null,
  },
  {
    id: 'menu',
    selector: '#btn-main-menu',
    icon: '☰',
    titleKey: 'tour_s6_title',
    descKey: 'tour_s6_desc',
    mobileView: null,
  },
];

const tourState = {
  active: false,
  index: 0,
  rafId: null,
  bound: false,
};

function ensureTourDOM() {
  if (document.getElementById('tour-root')) return;
  const root = document.createElement('div');
  root.id = 'tour-root';
  root.className = 'hidden';
  root.innerHTML = `
    <div id="tour-click-shield" class="tour-click-shield" onclick="skipGameTour()"></div>
    <div id="tour-spotlight" class="tour-spotlight"></div>
    <div id="tour-tooltip" class="tour-tooltip" role="dialog" aria-modal="true" aria-live="polite">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <span id="tour-step-badge" class="tour-step-badge">1 / 6</span>
        <button type="button" id="tour-skip-btn" class="tour-skip-btn" onclick="skipGameTour()" aria-label="Skip">✕</button>
      </div>
      <h4 id="tour-title" class="tour-title"></h4>
      <p id="tour-desc" class="tour-desc"></p>
      <div id="tour-dots" class="tour-dots"></div>
      <div class="tour-actions">
        <button type="button" id="tour-prev-btn" class="tour-btn-sec" onclick="prevTourStep()"></button>
        <button type="button" id="tour-next-btn" class="tour-btn-pri" onclick="nextTourStep()"></button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  // شريط الدعوة غير المزعج لأول زيارة فقط
  if (!document.getElementById('tour-offer-banner')) {
    const offer = document.createElement('div');
    offer.id = 'tour-offer-banner';
    offer.className = 'tour-offer-banner hidden';
    offer.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <span class="text-lg shrink-0">🧭</span>
        <span id="tour-offer-text" class="text-xs font-extrabold truncate"></span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" id="tour-offer-start" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black transition" onclick="acceptTourOffer()"></button>
        <button type="button" class="px-2 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-700 text-[11px] font-black transition" onclick="dismissTourOffer()" aria-label="Close">✕</button>
      </div>
    `;
    document.body.appendChild(offer);
  }
}

function bindTourEvents() {
  if (tourState.bound) return;
  tourState.bound = true;

  const scheduleReposition = () => {
    if (!tourState.active || tourState.rafId) return;
    tourState.rafId = requestAnimationFrame(() => {
      tourState.rafId = null;
      positionTourHighlight();
    });
  };

  window.addEventListener('resize', scheduleReposition);
  window.addEventListener('scroll', scheduleReposition, true);
  document.addEventListener('keydown', (e) => {
    if (!tourState.active) return;
    const isRtl = document.documentElement.dir === 'rtl';
    if (e.key === 'Escape') {
      e.preventDefault();
      skipGameTour();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      nextTourStep();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isRtl) prevTourStep();
      else nextTourStep();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isRtl) nextTourStep();
      else prevTourStep();
    }
  });
}

function getTourTargetElement(step) {
  if (!step) return null;
  let el = document.querySelector(step.selector);
  if (!el) return null;
  if (step.useParent && el.parentElement) el = el.parentElement;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return null;
  return el;
}

function positionTourHighlight() {
  const step = TOUR_STEPS[tourState.index];
  const spot = document.getElementById('tour-spotlight');
  const tip = document.getElementById('tour-tooltip');
  if (!step || !spot || !tip) return;

  const el = getTourTargetElement(step);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pad = 8;

  if (!el) {
    // إذا كان العنصر مخفياً على الهاتف نوسّط البطاقة بلطف
    spot.style.width = '0px';
    spot.style.height = '0px';
    spot.style.left = `${vw / 2}px`;
    spot.style.top = `${vh / 2}px`;
    spot.style.opacity = '0';
    tip.style.left = '50%';
    tip.style.top = '50%';
    tip.style.transform = 'translate(-50%, -50%)';
    return;
  }

  const r = el.getBoundingClientRect();
  const sL = Math.max(4, r.left - pad);
  const sT = Math.max(4, r.top - pad);
  const sW = Math.min(vw - sL - 4, r.width + pad * 2);
  const sH = Math.min(vh - sT - 4, r.height + pad * 2);

  spot.style.opacity = '1';
  spot.style.left = `${Math.round(sL)}px`;
  spot.style.top = `${Math.round(sT)}px`;
  spot.style.width = `${Math.round(Math.max(24, sW))}px`;
  spot.style.height = `${Math.round(Math.max(24, sH))}px`;

  // قياس البطاقة بعد تحديث محتواها ووضعها بأفضل مكان دون الخروج من الشاشة
  tip.style.transform = 'none';
  const tipW = Math.min(340, vw - 24);
  tip.style.width = `${tipW}px`;
  const tipH = tip.offsetHeight || 190;
  const margin = 12;

  const spaceBelow = vh - (sT + sH);
  const spaceAbove = sT;
  let tTop;
  if (spaceBelow >= tipH + margin) {
    tTop = sT + sH + margin;
  } else if (spaceAbove >= tipH + margin) {
    tTop = sT - tipH - margin;
  } else {
    tTop = Math.max(margin, vh - tipH - margin);
  }

  const centerTargetX = sL + sW / 2;
  let tLeft = centerTargetX - tipW / 2;
  tLeft = Math.max(margin, Math.min(vw - tipW - margin, tLeft));

  tip.style.left = `${Math.round(tLeft)}px`;
  tip.style.top = `${Math.round(tTop)}px`;
}

function renderTourStep() {
  const step = TOUR_STEPS[tourState.index];
  if (!step) return;

  // التبديل التلقائي لتبويب الهاتف لإظهار العنصر المستهدف بوضوح
  if (window.innerWidth < 1024 && step.mobileView && typeof setMobileView === 'function') {
    try { setMobileView(step.mobileView); } catch (_) {}
  }

  const isRtl = document.documentElement.dir === 'rtl';
  const total = TOUR_STEPS.length;
  const badge = document.getElementById('tour-step-badge');
  const titleEl = document.getElementById('tour-title');
  const descEl = document.getElementById('tour-desc');
  const prevBtn = document.getElementById('tour-prev-btn');
  const nextBtn = document.getElementById('tour-next-btn');
  const skipBtn = document.getElementById('tour-skip-btn');
  const dotsEl = document.getElementById('tour-dots');

  if (badge) badge.textContent = `${tourState.index + 1} / ${total}`;
  if (titleEl) titleEl.textContent = `${step.icon} ${t(step.titleKey)}`;
  if (descEl) descEl.textContent = t(step.descKey);
  if (skipBtn) skipBtn.title = t('tour_skip');

  if (prevBtn) {
    prevBtn.textContent = isRtl ? `${t('tour_prev')} →` : `← ${t('tour_prev')}`;
    prevBtn.disabled = tourState.index === 0;
  }
  if (nextBtn) {
    const isLast = tourState.index === total - 1;
    const arrow = isRtl ? '←' : '→';
    nextBtn.textContent = isLast ? `${t('tour_finish')} ✓` : `${t('tour_next')} ${arrow}`;
  }
  if (dotsEl) {
    dotsEl.innerHTML = TOUR_STEPS.map((_, i) =>
      `<span class="tour-dot ${i === tourState.index ? 'active' : ''}" onclick="goToTourStep(${i})"></span>`
    ).join('');
  }

  const targetEl = getTourTargetElement(step);
  if (targetEl) {
    try {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
    } catch (_) {}
  }
  requestAnimationFrame(positionTourHighlight);
  setTimeout(positionTourHighlight, 240);
  setTimeout(positionTourHighlight, 480);
}

function startGameTour(startIndex = 0) {
  ensureTourDOM();
  bindTourEvents();
  dismissTourOffer(false);

  // إغلاق أي قوائم/نوافذ مفتوحة حتى تكون الجولة صافية
  if (typeof menuDrawerOpen !== 'undefined' && menuDrawerOpen && typeof toggleGameMenu === 'function') {
    toggleGameMenu(false);
  }
  if (typeof execFullscreenOpen !== 'undefined' && execFullscreenOpen && typeof closeExecFullscreen === 'function') {
    closeExecFullscreen();
  }
  const welcome = document.getElementById('welcome-screen');
  if (welcome && !welcome.classList.contains('hidden') && typeof closeWelcomeScreen === 'function') {
    closeWelcomeScreen();
  }

  tourState.index = Math.max(0, Math.min(TOUR_STEPS.length - 1, startIndex));
  tourState.active = true;
  const root = document.getElementById('tour-root');
  if (root) root.classList.remove('hidden');
  renderTourStep();
  if (typeof playSound === 'function') playSound('click');
}

function goToTourStep(idx) {
  if (!tourState.active) return;
  tourState.index = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
  renderTourStep();
  if (typeof playSound === 'function') playSound('click');
}

function nextTourStep() {
  if (!tourState.active) return;
  if (tourState.index >= TOUR_STEPS.length - 1) {
    finishGameTour();
    return;
  }
  tourState.index += 1;
  renderTourStep();
  if (typeof playSound === 'function') playSound('click');
}

function prevTourStep() {
  if (!tourState.active || tourState.index <= 0) return;
  tourState.index -= 1;
  renderTourStep();
  if (typeof playSound === 'function') playSound('click');
}

function finishGameTour() {
  try { localStorage.setItem(TOUR_DONE_KEY, 'true'); } catch (_) {}
  tourState.active = false;
  const root = document.getElementById('tour-root');
  if (root) root.classList.add('hidden');
  if (typeof playSound === 'function') playSound('win');
}

function skipGameTour() {
  try { localStorage.setItem(TOUR_DONE_KEY, 'true'); } catch (_) {}
  tourState.active = false;
  const root = document.getElementById('tour-root');
  if (root) root.classList.add('hidden');
  if (typeof playSound === 'function') playSound('click');
}

function acceptTourOffer() {
  dismissTourOffer(false);
  startGameTour(0);
}

function dismissTourOffer(markDone = true) {
  const banner = document.getElementById('tour-offer-banner');
  if (banner) banner.classList.add('hidden');
  if (markDone) {
    try { localStorage.setItem(TOUR_DONE_KEY, 'true'); } catch (_) {}
  }
}

function maybeOfferFirstVisitTour() {
  try {
    if (localStorage.getItem(TOUR_DONE_KEY) === 'true') return;
  } catch (_) { return; }
  const welcome = document.getElementById('welcome-screen');
  if (welcome && !welcome.classList.contains('hidden')) {
    setTimeout(maybeOfferFirstVisitTour, 2200);
    return;
  }
  if (tourState.active) return;
  ensureTourDOM();
  const banner = document.getElementById('tour-offer-banner');
  const textEl = document.getElementById('tour-offer-text');
  const btnEl = document.getElementById('tour-offer-start');
  if (textEl) textEl.textContent = t('tour_offer_msg');
  if (btnEl) btnEl.textContent = t('tour_btn');
  if (banner) banner.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
  ensureTourDOM();
  setTimeout(maybeOfferFirstVisitTour, 1900);
});
