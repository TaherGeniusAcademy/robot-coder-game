/*****************************************************************
 * القائمة الشاملة (All-in-One Game Menu Drawer)
 * تجمع جميع مزايا اللعبة في مكان واحد منظّم وسهل الاكتشاف.
 *****************************************************************/
let menuDrawerOpen = false;

function toggleGameMenu(forceState = null) {
  const drawer = document.getElementById('game-menu-drawer');
  const backdrop = document.getElementById('game-menu-backdrop');
  if (!drawer || !backdrop) return;
  const next = forceState !== null ? !!forceState : !menuDrawerOpen;
  menuDrawerOpen = next;
  if (next) {
    renderMenuDrawerDynamic();
    backdrop.classList.remove('hidden');
    drawer.classList.remove('hidden');
    requestAnimationFrame(() => {
      drawer.classList.remove('translate-x-full', '-translate-x-full');
    });
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  } else {
    backdrop.classList.add('hidden');
    const isRtl = document.documentElement.dir === 'rtl';
    drawer.classList.add(isRtl ? 'translate-x-full' : '-translate-x-full');
    setTimeout(() => { if (!menuDrawerOpen) drawer.classList.add('hidden'); }, 220);
  }
  playSound('click');
}

function menuAction(fn) {
  toggleGameMenu(false);
  if (typeof fn === 'function') setTimeout(fn, 60);
}

function renderMenuDrawerDynamic() {
  const isRtl = document.documentElement.dir === 'rtl';
  const drawer = document.getElementById('game-menu-drawer');
  if (drawer) {
    drawer.style.right = isRtl ? '0' : 'auto';
    drawer.style.left = isRtl ? 'auto' : '0';
  }

  // تحديث العدادات في القائمة
  const totalStars = Object.values(progress || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const doneLvls = Object.values(progress || {}).filter((s) => Number(s) > 0).length;
  const elStars = document.getElementById('menu-stars-stat');
  if (elStars) elStars.textContent = `⭐ ${totalStars}/${LEVELS.length * 3}`;
  const elDone = document.getElementById('menu-done-stat');
  if (elDone) elDone.textContent = `🏁 ${doneLvls}/${LEVELS.length}`;
  const elCoins = document.getElementById('menu-coins-stat');
  if (elCoins) elCoins.textContent = `🪙 ${coins || 0}`;
  const elBadges = document.getElementById('menu-badges-stat');
  if (elBadges) elBadges.textContent = `🏅 ${(earnedBadges || []).length}/${BADGES_DEF.length}`;

  // تحديث اسم المستخدم
  const elUser = document.getElementById('menu-user-label');
  if (elUser) {
    const isCloud = typeof isCloudSignedIn === 'function' && isCloudSignedIn();
    if (isCloud) elUser.textContent = studentName || (fbUser && (fbUser.displayName || fbUser.email)) || 'Cloud';
    else if (activeUsername) elUser.textContent = studentName || activeUsername;
    else elUser.textContent = t('header_login');
  }

  // أوضاع العرض (Themes)
  const thWrap = document.getElementById('menu-themes-grid');
  if (thWrap && typeof DISPLAY_THEMES !== 'undefined') {
    thWrap.innerHTML = DISPLAY_THEMES.map((item) => {
      const active = item.id === currentDisplayTheme;
      return `<button type="button" onclick="selectDisplayTheme('${item.id}'); renderMenuDrawerDynamic();" class="px-2 py-1.5 rounded-xl text-[11px] font-extrabold border transition flex items-center justify-center gap-1.5 ${
        active ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
      }"><span>${item.icon}</span><span class="truncate">${escapeHtml(t(item.key))}</span></button>`;
    }).join('');
  }

  // اللغات بالأعلام الحقيقية والترتيب المطلوب
  const lgWrap = document.getElementById('menu-langs-grid');
  if (lgWrap && typeof LANG_OPTIONS !== 'undefined') {
    lgWrap.innerHTML = LANG_OPTIONS.map((opt) => {
      const active = opt.code === currentLang;
      return `<button type="button" onclick="setLanguage('${opt.code}')" class="px-2 py-1.5 rounded-xl text-[11px] font-extrabold border transition flex items-center justify-center gap-1.5 ${
        active ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
      }">${buildLangFlagImg(opt, 'w-5 h-3.5')}<span class="truncate">${opt.name}</span></button>`;
    }).join('');
  }

  // مزامنة شريط الصوت + خيار صوت الروبوت + وضع علم الهدف
  const mRange = document.getElementById('menu-sound-range');
  if (mRange) mRange.value = String(Math.round((Number(soundVolume) || 0) * 100));
  const mLbl = document.getElementById('menu-sound-label');
  if (mLbl) mLbl.textContent = `${Math.round((Number(soundVolume) || 0) * 100)}%`;

  const vBtn = document.getElementById('menu-voice-toggle-btn');
  if (vBtn && typeof RobotVoices !== 'undefined') {
    const on = RobotVoices.isEnabled();
    vBtn.textContent = on ? t('robot_voice_on') : t('robot_voice_off');
    vBtn.className = `py-2 px-2 rounded-xl text-[11px] font-black border transition ${on ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-100 text-slate-600 border-slate-300'}`;
  }
  const fBtn = document.getElementById('menu-flag-mode-btn');
  if (fBtn && typeof getGoalFlagMode === 'function') {
    const isCountry = getGoalFlagMode() === 'country';
    fBtn.textContent = isCountry ? t('flag_mode_country') : t('flag_mode_lang');
    fBtn.className = `py-2 px-2 rounded-xl text-[11px] font-black border transition ${isCountry ? 'bg-sky-50 text-sky-800 border-sky-300' : 'bg-indigo-50 text-indigo-800 border-indigo-300'}`;
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuDrawerOpen) toggleGameMenu(false);
});
