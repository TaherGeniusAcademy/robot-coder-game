/*****************************************************************
 * الفوز، الأوسمة، الخريطة، عارض Python الحي، ونظام .TBOT / تقارير المعلم
 *****************************************************************/
function handleWin() {
  const viewedForLevel = Boolean(typeof solutionViewedForLevel !== 'undefined' && solutionViewedForLevel);
  const matchesViewedSol = viewedForLevel && typeof isCurrentProgramInViewedSolutions === 'function' && isCurrentProgramInViewedSolutions();
  const isAssisted = Boolean(
    matchesViewedSol ||
    ((typeof usedSolutionViewer !== 'undefined' && usedSolutionViewer) && (!viewedForLevel || matchesViewedSol))
  );
  const isAlternativeForgiven = viewedForLevel && !isAssisted;
  playSound('win');
  if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.trigger === 'function') ExpressiveAudio.trigger('win', { force: true });
  launchConfetti();
  if (typeof trigger3DEffect === 'function') trigger3DEffect('win', robot.r, robot.c);
  if (typeof startVictoryOrbit3D === 'function') startVictoryOrbit3D();

  // قاعدة اللعب النظيف: لا تُسجَّل نتائج أو شبح أو تحدّي يومي أو مجتمع أو قسم دراسي عند استخدام الحل المعروض
  if (!isAssisted) {
    if (typeof saveBestGhostRun === 'function') saveBestGhostRun();
    if (typeof reportClassroomProgress === 'function') reportClassroomProgress();
    if (activeLevelData && activeLevelData.isDailyChallenge && typeof recordDailyChallengeWin === 'function') {
      const usedB = countBlocksRecursive(mainBlocks) + countBlocksRecursive(f1Blocks) + countBlocksRecursive(f2Blocks);
      recordDailyChallengeWin(activeLevelData.dailyDate, 3, usedB, stepCount || 0);
    }
    if (activeLevelData && activeLevelData.communityDocId && typeof fbDb !== 'undefined' && fbDb) {
      fbDb.collection('community_levels').doc(activeLevelData.communityDocId).update({ clears: firebase.firestore.FieldValue.increment(1) }).catch(() => {});
    }
  }

  const used = getTotalProgramBlocks();
  const par = activeLevelData.par;
  const optOps = getOptimalOps(activeLevelData);

  // تقييم منفصل تماماً: (1) حجم الكود باللبنات (2) كفاءة التنفيذ بالعمليات
  const achievedPar = used <= par;
  let starsBlocks = 1;
  if (used <= par + 2) starsBlocks = 2;
  if (achievedPar) starsBlocks = 3;

  const achievedFast = optOps != null && opsCount <= optOps;
  let starsOps = 1;
  if (optOps != null) {
    if (opsCount <= optOps + 2) starsOps = 2;
    if (achievedFast) starsOps = 3;
  } else {
    starsOps = starsBlocks;
  }

  const stars = Math.max(starsBlocks, starsOps);
  let earnedCoinsNow = 0;
  let newTrackUnlocked = false;
  let skillReport = null;

  if (!isCustomLevelActive && !isAssisted) {
    if (typeof ensureCosmeticsInitialized === 'function') ensureCosmeticsInitialized();
    const lid = activeLevelData.id;
    let stateChanged = false;

    const prevStars = progress[lid] || 0;
    if (stars > prevStars) {
      progress[lid] = stars;
      stateChanged = true;
    }

    const prevBlk = blockRecords[lid] || { stars: 0, used: Infinity, par };
    const prevBlkStars = Number(prevBlk.stars) || 0;
    if (starsBlocks > prevBlkStars || used < (prevBlk.used || Infinity)) {
      blockRecords[lid] = { stars: Math.max(starsBlocks, prevBlkStars), used: Math.min(used, prevBlk.used || used), par };
      stateChanged = true;
    }

    const prevFast = fastRecords[lid];
    const prevOpsStars = (prevFast && Number(prevFast.stars)) || 0;
    if (!prevFast || opsCount < prevFast.ops || (achievedFast && !prevFast.achieved) || starsOps > prevOpsStars) {
      fastRecords[lid] = {
        ops: prevFast ? Math.min(opsCount, prevFast.ops) : opsCount,
        steps: stepCount,
        checks: checkCount,
        optimalOps: optOps,
        stars: Math.max(starsOps, prevOpsStars),
        achieved: achievedFast || !!(prevFast && prevFast.achieved),
      };
      stateChanged = true;
    }

    // تسجيل جميع أنواع اللبنات التي استخدمها اللاعب بنجاح لتقييم المهارات
    if (typeof collectUsedBlockTypes === 'function') {
      const tSet = new Set(usedBlockTypes || []);
      collectUsedBlockTypes(mainBlocks, tSet);
      collectUsedBlockTypes(f1Blocks, tSet);
      collectUsedBlockTypes(f2Blocks, tSet);
      usedBlockTypes = Array.from(tSet);
      stateChanged = true;
    }

    // تسجيل إنجاز مسار وضع التعليم (تعدد الحلول لنفس المرحلة!)
    if (typeof learningModeActive !== 'undefined' && learningModeActive && typeof activeLearningTrack === 'string') {
      if (!Array.isArray(completedTracks[lid])) completedTracks[lid] = [];
      if (!completedTracks[lid].includes(activeLearningTrack)) {
        completedTracks[lid].push(activeLearningTrack);
        newTrackUnlocked = true;
        stateChanged = true;
      }
    }

    // حساب القطع النقدية المستحقة 🪙 (مكافأة أول فوز + تحسّن كل تقييم + إتقان مزدوج + مسار تعليم جديد)
    const prevReward = levelCoinRewards[lid] || { cleared: false, blkStars: 0, opsStars: 0, dual: false };
    if (!prevReward.cleared) { earnedCoinsNow += 15; prevReward.cleared = true; }
    if (starsBlocks > prevReward.blkStars) { earnedCoinsNow += (starsBlocks - prevReward.blkStars) * 10; prevReward.blkStars = starsBlocks; }
    if (starsOps > prevReward.opsStars) { earnedCoinsNow += (starsOps - prevReward.opsStars) * 10; prevReward.opsStars = starsOps; }
    if (achievedPar && achievedFast && !prevReward.dual) { earnedCoinsNow += 20; prevReward.dual = true; }
    if (newTrackUnlocked) earnedCoinsNow += 15;
    levelCoinRewards[lid] = prevReward;
    if (earnedCoinsNow > 0 && typeof addCoins === 'function') {
      coins += earnedCoinsNow;
      stateChanged = true;
    }

    const existingSol = savedSolutions[lid];
    if (!existingSol || stars > existingSol.stars || (stars === existingSol.stars && used <= existingSol.blocksUsed)) {
      savedSolutions[lid] = {
        mainBlocks: serializeBlocks(mainBlocks),
        f1Blocks: serializeBlocks(f1Blocks),
        f2Blocks: serializeBlocks(f2Blocks),
        blocksUsed: used,
        stars,
        starsBlocks,
        starsOps,
        steps: stepCount,
        checks: checkCount,
        ops: opsCount,
        savedAt: new Date().toISOString(),
      };
      stateChanged = true;
      const restoreBtn = document.getElementById('btn-load-saved-solution');
      if (restoreBtn) {
        restoreBtn.classList.remove('hidden');
        restoreBtn.textContent = t('saved_sol_btn', { n: used });
      }
    }

    if (savedDrafts && savedDrafts[lid]) {
      delete savedDrafts[lid];
      stateChanged = true;
    }

    try {
      checkAndAwardBadges();
      if (typeof renderLearningModeBar === 'function') renderLearningModeBar();
      if (typeof buildPlayerSkillReport === 'function') skillReport = buildPlayerSkillReport();
      if (stateChanged) flushAutoSave({ includeDraft: false });
      else scheduleAutoSave({ includeDraft: false });
      renderQuickLevelBar();
      updateHeaderCounters();
    } catch (saveErr) {
      console.error('Win save error:', saveErr);
    }
  }

  let subtitle = '';
  if (achievedPar && achievedFast) {
    subtitle = t('win_dual', { par, opt: optOps });
  } else if (achievedFast) {
    subtitle = t('win_fast', { par, ops: opsCount });
  } else if (achievedPar && optOps != null) {
    subtitle = t('win_par', { par, opt: optOps, ops: opsCount });
  } else if (achievedPar) {
    subtitle = t('win_par_noopt', { par });
  } else {
    subtitle = t('win_good', { par, opt: optOps != null ? `≤ ${optOps}` : stepCount });
  }
  document.getElementById('win-subtitle').textContent = subtitle;

  document.getElementById('win-stars-display').innerHTML =
    (!isAssisted && earnedCoinsNow > 0 ? `<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-sm font-black mb-1">+${earnedCoinsNow} 🪙${newTrackUnlocked ? ` • ${t('learn_track_done_short')}` : ''}</div><br/>` : '') +
    (isAssisted
      ? `<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-extrabold mb-1">${t('win_assisted_notice')}</div>`
      : '⭐'.repeat(stars) + '<span class="opacity-25">⭐</span>'.repeat(3 - stars) +
        (achievedFast ? ' <span class="inline-block text-2xl sm:text-3xl" title="Optimal Efficiency">⚡</span>' : ''));

  const whoStr = activeUsername ? ` (${escapeHtml(studentName || activeUsername)})` : '';
  const blkStarsHtml = '⭐'.repeat(starsBlocks) + '<span class="opacity-25">⭐</span>'.repeat(3 - starsBlocks);
  const opsStarsHtml = '⭐'.repeat(starsOps) + '<span class="opacity-25">⭐</span>'.repeat(3 - starsOps);
  document.getElementById('win-stats').innerHTML = `
    <div class="p-2 rounded-xl bg-white border ${achievedPar ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200/80'}">
      <div class="text-[10px] text-slate-500 font-extrabold">${t('win_stat_blocks')}</div>
      <div class="text-sm leading-tight mt-0.5">${isAssisted ? '—' : blkStarsHtml}</div>
      <div class="text-xs font-black text-indigo-700 mt-0.5">${used} <span class="text-[10px] text-emerald-600">${t('win_stat_opt_blocks', { par })}</span></div>
    </div>
    <div class="p-2 rounded-xl bg-white border ${achievedFast ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200/80'}">
      <div class="text-[10px] text-slate-500 font-extrabold">${t('win_stat_ops')}</div>
      <div class="text-sm leading-tight mt-0.5">${isAssisted ? '—' : opsStarsHtml}</div>
      <div class="text-xs font-black ${achievedFast ? 'text-amber-600' : 'text-slate-700'} mt-0.5">${opsCount} ${optOps != null ? `<span class="text-[10px] text-emerald-600">${t('win_stat_opt_ops', { opt: optOps })}</span>` : ''} ${!isAssisted && achievedFast ? '⚡' : ''}</div>
    </div>
    <div class="col-span-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200/70">
      ${t('win_stat_detail', { steps: stepCount, checks: checkCount, ops: opsCount })}
    </div>
    ${isAssisted ? `<div class="col-span-2 p-2.5 rounded-xl bg-sky-50 border border-sky-300 text-[11px] font-extrabold text-sky-900 leading-relaxed">${t('win_assisted_notice')}</div>` : ''}
    ${isAlternativeForgiven ? `<div class="col-span-2 p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-[11px] font-extrabold text-emerald-900 leading-relaxed">${t('win_forgiven_notice')}</div>` : ''}
    ${!isAssisted && skillReport ? `<div class="col-span-2 p-2 rounded-xl bg-indigo-50/80 border border-indigo-200 text-[11px] font-bold text-indigo-900">🎓 ${escapeHtml(skillReport.advice)} (${skillReport.masteredCount}/${skillReport.totalSkills})</div>` : ''}
    ${!isCustomLevelActive && !isAssisted ? `<div class="col-span-2 text-[11px] text-emerald-700 font-extrabold">${t('win_autosaved', { who: whoStr })}</div>` : ''}
  `;

  const nextBtn = document.getElementById('btn-next-level');
  nextBtn.textContent = isCustomLevelActive
    ? t('win_back_editor')
    : currentLevelIndex >= LEVELS.length - 1
      ? t('win_all_done')
      : t('win_next');

  document.getElementById('win-modal').classList.remove('hidden');
}

function closeWinModalAndReplay() {
  document.getElementById('win-modal').classList.add('hidden');
  resetBoardState();
}

function goNextLevel() {
  document.getElementById('win-modal').classList.add('hidden');
  if (isCustomLevelActive) {
    setMode('editor');
  } else if (currentLevelIndex < LEVELS.length - 1) {
    loadLevel(currentLevelIndex + 1);
  } else {
    openLevelMap();
  }
}

function awardBadge(id) {
  if (!earnedBadges.includes(id)) {
    earnedBadges.push(id);
    flushAutoSave({ includeDraft: false });
    updateHeaderCounters();
  }
}

function checkAndAwardBadges() {
  const done = (id) => (progress[id] || 0) > 0;
  const rangeDone = (a, b) => {
    for (let i = a; i <= b; i++) if (!done(i)) return false;
    return true;
  };
  const threeStarCount = Object.values(progress).filter((s) => s >= 3).length;
  const fastCount = Object.values(fastRecords).filter((r) => r && r.achieved).length;

  const checks = {
    first_win: Object.keys(progress).length >= 1,
    starter_hero: rangeDone(1, 5),
    loop_master: rangeDone(6, 10),
    gem_hunter: rangeDone(11, 15),
    ai_mind: rangeDone(16, 20),
    portal_walker: rangeDone(21, 25),
    func_master: rangeDone(26, 30),
    time_lord: rangeDone(31, 35),
    editor_creator: savedCustomLevels.length > 0 || earnedBadges.includes('editor_creator'),
    speed_demon: fastCount >= 10,
    perfectionist: threeStarCount >= 15,
    grand_master: rangeDone(36, 40),
    elevator_master: rangeDone(41, 50),
    sky_pilot: rangeDone(51, 60),
    blaster_master: rangeDone(61, 70),
    tactic_master: rangeDone(71, 80),
    legend_master: rangeDone(81, 90),
  };

  let changed = false;
  Object.entries(checks).forEach(([id, ok]) => {
    if (ok && !earnedBadges.includes(id)) {
      earnedBadges.push(id);
      changed = true;
    }
  });
  if (changed) flushAutoSave({ includeDraft: false });
}

function openLevelMap() {
  const content = document.getElementById('level-map-content');
  content.innerHTML = '';

  WORLDS.forEach((w) => {
    const wLevels = LEVELS.filter((l) => l.world === w.id);
    const wStars = wLevels.reduce((sum, l) => sum + (progress[l.id] || 0), 0);

    const card = document.createElement('div');
    card.className = 'rounded-2xl border border-slate-200 overflow-hidden bg-slate-50/50';
    card.innerHTML = `
      <div class="bg-gradient-to-l ${w.color} text-white px-3.5 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
        <div class="font-black text-xs sm:text-base">${w.icon} ${getWorldName(w)}</div>
        <div class="text-[11px] sm:text-xs font-extrabold bg-black/20 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg shrink-0">⭐ ${wStars}/${wLevels.length * 3}</div>
      </div>
      <div class="p-2.5 sm:p-3 grid grid-cols-2 sm:grid-cols-5 gap-2"></div>
    `;
    const gridEl = card.querySelector('.grid');

    wLevels.forEach((lvl) => {
      const stars = progress[lvl.id] || 0;
      const bRec = (typeof blockRecords !== 'undefined' && blockRecords[lvl.id]) || null;
      const fRec = fastRecords[lvl.id] || null;
      const bStars = bRec ? (Number(bRec.stars) || 0) : 0;
      const oStars = fRec ? (Number(fRec.stars) || (fRec.achieved ? 3 : 0)) : 0;
      const isFast = !!(fRec && fRec.achieved);
      const tDone = (typeof completedTracks !== 'undefined' && Array.isArray(completedTracks[lvl.id])) ? completedTracks[lvl.id].length : 0;
      const btn = document.createElement('button');
      btn.className = `p-2.5 rounded-xl border text-right transition hover:shadow-sm ${
        !isCustomLevelActive && LEVELS[currentLevelIndex].id === lvl.id
          ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-200'
          : 'bg-white border-slate-200 hover:border-indigo-300'
      }`;
      btn.onclick = () => {
        document.getElementById('level-map-modal').classList.add('hidden');
        setMode('play');
        loadLevel(lvl.id - 1);
      };
      btn.innerHTML = `
        <div class="flex items-center justify-between text-xs font-black text-slate-800">
          <span>#${lvl.id}</span>
          <span class="text-[11px]">${stars > 0 ? '⭐'.repeat(stars) : '☆☆☆'}${isFast ? '⚡' : ''}</span>
        </div>
        <div class="text-[11px] font-bold text-slate-600 truncate mt-1">${getLevelText(lvl).title}</div>
        <div class="flex items-center justify-between text-[9px] font-bold mt-0.5 text-slate-500">
          <span class="text-indigo-700">🧩 ${bStars > 0 ? '★'.repeat(bStars) : '≤' + lvl.par}</span>
          <span class="text-orange-600">⚡ ${oStars > 0 ? '★'.repeat(oStars) : '—'}</span>
          ${tDone > 0 ? `<span class="text-teal-700">🎓${tDone}</span>` : ''}
        </div>
      `;
      gridEl.appendChild(btn);
    });

    content.appendChild(card);
  });

  document.getElementById('level-map-modal').classList.remove('hidden');
}

// --- ترجمة Python مع خريطة أرقام الأسطر للمزامنة الحية ---
function blocksToPythonLines(blocks, indent = 0, lines = [], lineMap = {}) {
  const pad = '    '.repeat(indent);
  if (!blocks || blocks.length === 0) {
    lines.push({ text: `${pad}pass`, blockId: null });
    return;
  }
  for (const b of blocks) {
    const startLine = lines.length;
    if (b.type === 'move_forward') lines.push({ text: `${pad}robot.move_forward()`, blockId: b.id });
    else if (b.type === 'turn_left') lines.push({ text: `${pad}robot.turn_left()`, blockId: b.id });
    else if (b.type === 'turn_right') lines.push({ text: `${pad}robot.turn_right()`, blockId: b.id });
    else if (b.type === 'jump_forward') lines.push({ text: `${pad}robot.jump_forward()`, blockId: b.id });
    else if (b.type === 'toggle_switch') lines.push({ text: `${pad}robot.toggle_switch()`, blockId: b.id });
    else if (b.type === 'wait') lines.push({ text: `${pad}robot.wait()`, blockId: b.id });
    else if (b.type === 'wait_until_open') lines.push({ text: `${pad}robot.wait_until_open()`, blockId: b.id });
    else if (b.type === 'fly_toggle') lines.push({ text: `${pad}robot.fly_toggle()`, blockId: b.id });
    else if (b.type === 'fire_weapon') lines.push({ text: `${pad}robot.fire()`, blockId: b.id });
    else if (b.type === 'move_if_possible') {
      lines.push({ text: `${pad}if robot.path_open():`, blockId: b.id });
      lines.push({ text: `${pad}    robot.move_forward()`, blockId: b.id });
    } else if (b.type === 'if_blocked_right') {
      lines.push({ text: `${pad}if robot.is_blocked():`, blockId: b.id });
      lines.push({ text: `${pad}    robot.turn_right()`, blockId: b.id });
    } else if (b.type === 'if_blocked_left') {
      lines.push({ text: `${pad}if robot.is_blocked():`, blockId: b.id });
      lines.push({ text: `${pad}    robot.turn_left()`, blockId: b.id });
    } else if (b.type === 'if_pit_jump') {
      lines.push({ text: `${pad}if robot.pit_ahead() and robot.can_jump():`, blockId: b.id });
      lines.push({ text: `${pad}    robot.jump_forward()`, blockId: b.id });
    } else if (b.type === 'call_f1') {
      lines.push({ text: `${pad}f1()`, blockId: b.id });
    } else if (b.type === 'call_f2') {
      lines.push({ text: `${pad}f2()`, blockId: b.id });
    } else if (b.type === 'repeat') {
      lines.push({ text: `${pad}for _ in range(${b.count || 3}):`, blockId: b.id });
      blocksToPythonLines(b.children, indent + 1, lines, lineMap);
    } else if (b.type === 'repeat_until_goal') {
      lines.push({ text: `${pad}while not robot.at_goal():`, blockId: b.id });
      blocksToPythonLines(b.children, indent + 1, lines, lineMap);
    } else if (b.type === 'if_cond') {
      lines.push({ text: `${pad}if robot.check("${b.condition}"):`, blockId: b.id });
      blocksToPythonLines(b.children, indent + 1, lines, lineMap);
    } else if (b.type === 'if_else') {
      lines.push({ text: `${pad}if robot.check("${b.condition}"):`, blockId: b.id });
      blocksToPythonLines(b.children, indent + 1, lines, lineMap);
      lines.push({ text: `${pad}else:`, blockId: b.id });
      blocksToPythonLines(b.elseChildren, indent + 1, lines, lineMap);
    }
    if (b.id) lineMap[b.id] = startLine;
  }
}

function buildPythonProgram() {
  const lines = [{ text: t('py_comment'), blockId: null }];
  const lineMap = {};
  if (f1Blocks.length > 0) {
    lines.push({ text: '', blockId: null });
    lines.push({ text: 'def f1():', blockId: null });
    blocksToPythonLines(f1Blocks, 1, lines, lineMap);
  }
  if (f2Blocks.length > 0) {
    lines.push({ text: '', blockId: null });
    lines.push({ text: 'def f2():', blockId: null });
    blocksToPythonLines(f2Blocks, 1, lines, lineMap);
  }
  lines.push({ text: '', blockId: null });
  lines.push({ text: 'def main():', blockId: null });
  blocksToPythonLines(mainBlocks, 1, lines, lineMap);
  lines.push({ text: '', blockId: null });
  lines.push({ text: 'main()', blockId: null });

  return { lines, lineMap, text: lines.map((l) => l.text).join('\n') };
}

function renderPythonInto(el, prefix) {
  if (!el) return;
  const { lines, lineMap } = buildPythonProgram();
  currentPythonLineMap = lineMap;
  el.innerHTML = lines.map((l, idx) =>
    `<div id="${prefix}-line-${idx}" class="py-line px-2 rounded flex gap-3 ${l.blockId ? '' : 'opacity-80'}">` +
    `<span class="text-slate-600 select-none w-5 text-right shrink-0">${idx + 1}</span>` +
    `<span class="whitespace-pre">${escapeHtml(l.text || ' ')}</span></div>`
  ).join('');
  highlightPythonLineForBlock(currentExecutingBlockId);
}

function toggleLivePythonPanel() {
  livePythonOpen = !livePythonOpen;
  const panel = document.getElementById('live-python-panel');
  const btn = document.getElementById('btn-live-python');
  if (panel) panel.classList.toggle('hidden', !livePythonOpen);
  if (btn) {
    btn.className = livePythonOpen
      ? 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] sm:text-sm font-extrabold transition'
      : 'px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-emerald-300 text-[11px] sm:text-sm font-extrabold transition';
  }
  if (livePythonOpen) renderLivePython();
  playSound('click');
}

function renderLivePython() {
  if (livePythonOpen) {
    renderPythonInto(document.getElementById('live-python-code'), 'lpy');
  }
  const modal = document.getElementById('python-modal');
  if (modal && !modal.classList.contains('hidden')) {
    renderPythonInto(document.getElementById('python-code-output'), 'mpy');
  }
}

function highlightPythonLineForBlock(blockId) {
  document.querySelectorAll('.py-line-active').forEach((el) => el.classList.remove('py-line-active'));
  if (!blockId) return;
  const lineIdx = currentPythonLineMap[blockId];
  if (lineIdx === undefined) return;
  ['lpy', 'mpy'].forEach((prefix) => {
    const lineEl = document.getElementById(`${prefix}-line-${lineIdx}`);
    if (lineEl) {
      lineEl.classList.add('py-line-active');
      if (typeof scrollChildIfNeeded === 'function') scrollChildIfNeeded(lineEl);
    }
  });
}

function openPythonModal() {
  renderPythonInto(document.getElementById('python-code-output'), 'mpy');
  document.getElementById('python-modal').classList.remove('hidden');
}

async function copyPythonCode(btnId = 'btn-copy-python') {
  const { text } = buildPythonProgram();
  const btn = document.getElementById(btnId);
  const ok = await copyTextSafe(text);
  if (btn) {
    const prev = btn.textContent;
    btn.textContent = ok ? t('btn_copied') : t('btn_copy_fail');
    setTimeout(() => { btn.textContent = prev; }, 1500);
  }
  playSound('click');
}

function openBadgesModal() {
  const list = document.getElementById('badges-list');
  list.innerHTML = '';
  BADGES_DEF.forEach((b) => {
    const unlocked = earnedBadges.includes(b.id);
    const bt = getBadgeText(b);
    const el = document.createElement('div');
    el.className = `p-3.5 rounded-2xl border flex items-center gap-3 ${
      unlocked ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-60'
    }`;
    el.innerHTML = `
      <div class="text-3xl ${unlocked ? '' : 'grayscale'}">${b.icon}</div>
      <div>
        <div class="font-black text-sm text-slate-900">${bt.title} ${unlocked ? '✅' : '🔒'}</div>
        <div class="text-xs text-slate-600 font-semibold">${bt.desc}</div>
      </div>
    `;
    list.appendChild(el);
  });
  document.getElementById('badges-modal').classList.remove('hidden');
}

/*****************************************************************
 * نظام حفظ واسترداد .TBOT (اسم الطالب + دمج/استبدال + تقارير المعلم)
 *****************************************************************/
function openTbotModal() {
  document.getElementById('tbot-status-msg').classList.add('hidden');
  document.getElementById('tbot-merge-box').classList.add('hidden');
  pendingTbotImport = null;
  const nameInp = document.getElementById('tbot-student-name');
  if (nameInp) nameInp.value = studentName || '';
  const fileInp = document.getElementById('tbot-filename-input');
  if (fileInp && (!fileInp.value || fileInp.value === 'robot_progress') && studentName) {
    fileInp.value = `تقدم_${sanitizeFileName(studentName, 'player')}`;
  }
  renderTbotModalContent();
  document.getElementById('tbot-modal').classList.remove('hidden');
  playSound('click');
}

function saveStudentName(val) {
  studentName = String(val || '').trim();
  if (activeUsername) {
    const accounts = loadAccountsMap();
    if (accounts[activeUsername] && studentName) {
      accounts[activeUsername].displayName = studentName;
      saveAccountsMap(accounts);
    }
  }
  updatePlayerHeaderUI();
  scheduleAutoSave({ includeDraft: false });
}

function showTbotStatus(message, type = 'ok') {
  const box = document.getElementById('tbot-status-msg');
  box.classList.remove(
    'hidden',
    'bg-emerald-50', 'text-emerald-800', 'border-emerald-200',
    'bg-rose-50', 'text-rose-800', 'border-rose-200',
    'bg-amber-50', 'text-amber-800', 'border-amber-200'
  );
  if (type === 'error') box.classList.add('bg-rose-50', 'text-rose-800', 'border-rose-200');
  else if (type === 'warn') box.classList.add('bg-amber-50', 'text-amber-800', 'border-amber-200');
  else box.classList.add('bg-emerald-50', 'text-emerald-800', 'border-emerald-200');
  box.textContent = message;
}

function renderTbotModalContent() {
  const completedIds = LEVELS.filter((l) => (progress[l.id] || 0) > 0).map((l) => l.id);
  const totalStars = Object.values(progress).reduce((a, b) => a + (Number(b) || 0), 0);
  const totalFast = Object.values(fastRecords).filter((r) => r && r.achieved).length;
  const solutionsCount = Object.keys(savedSolutions).filter((id) => savedSolutions[id]).length;
  const resumeIdx = getNextResumeLevelIndex();
  const resumeLvl = LEVELS[resumeIdx];

  document.getElementById('tbot-stats').innerHTML = `
    <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
      <div class="text-[10px] text-slate-500 font-bold">${t('tbot_stat_done')}</div>
      <div class="text-sm font-black text-indigo-700">${completedIds.length} / ${LEVELS.length}</div>
    </div>
    <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
      <div class="text-[10px] text-slate-500 font-bold">${t('tbot_stat_fast')}</div>
      <div class="text-sm font-black text-amber-600">⚡ ${totalFast}/${LEVELS.length}</div>
    </div>
    <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
      <div class="text-[10px] text-slate-500 font-bold">${t('tbot_stat_stars')}</div>
      <div class="text-sm font-black text-amber-600">⭐ ${totalStars}/${LEVELS.length * 3}</div>
    </div>
    <div class="bg-slate-50 rounded-xl p-2 border border-slate-200">
      <div class="text-[10px] text-slate-500 font-bold">${t('tbot_stat_resume')}</div>
      <div class="text-sm font-black text-slate-800">#${resumeLvl.id} (${solutionsCount} 💾)</div>
    </div>
  `;

  document.getElementById('tbot-solutions-count').textContent = `${completedIds.length}`;
  const listEl = document.getElementById('tbot-solutions-list');
  listEl.innerHTML = '';

  if (completedIds.length === 0) {
    listEl.innerHTML = `
      <div class="text-center py-6 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500">
        ${t('tbot_empty_sols')}
      </div>
    `;
    return;
  }

  completedIds.forEach((lvlId) => {
    const lvl = LEVELS.find((l) => l.id === lvlId);
    if (!lvl) return;
    const stars = progress[lvlId] || 0;
    const sol = savedSolutions[lvlId];
    const row = document.createElement('div');
    row.className = 'flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs';
    row.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <span class="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 font-black">#${lvl.id}</span>
        <span class="font-extrabold text-slate-800 truncate">${getLevelText(lvl).title}</span>
        <span class="text-[11px]">${'⭐'.repeat(stars)}</span>
        ${sol ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-extrabold">${sol.blocksUsed} 🧩</span>` : ''}
      </div>
      <button class="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[11px] transition shrink-0">
        ${t('tbot_open_sol')}
      </button>
    `;
    row.querySelector('button').onclick = () => openLevelWithSavedSolution(lvlId - 1);
    listEl.appendChild(row);
  });
}

function openLevelWithSavedSolution(levelIndex) {
  document.getElementById('tbot-modal').classList.add('hidden');
  setMode('play');
  loadLevel(levelIndex, { loadSaved: true });
  playSound('click');
}

// --- تشفير وفك تشفير ملفات .TBOT (AES-256-GCM + PBKDF2-SHA256، يمنع الفتح أو التلاعب بمحرر النصوص) ---
const TBOT_MAGIC_GCM = [84, 66, 79, 84, 69, 78, 67, 49, 1]; // "TBOTENC1\x01" (9 bytes)
const TBOT_MAGIC_FB = [84, 66, 79, 84, 69, 78, 67, 50, 1];  // "TBOTENC2\x01" (fallback if subtle unavailable)

function getTbotPassphrase() {
  // تجميع عبارة المرور برمجياً
  const p = [
    'G3n!uS', 'Ac4d3mY', 'R0b0tC0d3r',
    'DZ-2026', 'TB0T-S3cr3t', 'K3y#V1',
  ];
  return p.join('::');
}

function bytesMatchMagic(bytes, magic) {
  if (!bytes || bytes.length < magic.length) return false;
  for (let i = 0; i < magic.length; i++) {
    if (bytes[i] !== magic[i]) return false;
  }
  return true;
}

async function deriveTbotAesKey(saltBytes) {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(getTbotPassphrase()),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 120000, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// بديل ثنائي مع مصادقة نزاهة (فقط للمتصفحات القديمة التي لا تدعم Web Crypto subtle)
function fallbackHashBytes(data, salt) {
  let h1 = 0x811c9dc5 >>> 0;
  let h2 = 0x01000193 >>> 0;
  const keyBytes = new TextEncoder().encode(getTbotPassphrase());
  for (let i = 0; i < salt.length; i++) {
    h1 = Math.imul(h1 ^ salt[i], 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ salt[i], 0x85ebca6b) >>> 0;
  }
  for (let i = 0; i < keyBytes.length; i++) {
    h1 = Math.imul(h1 ^ keyBytes[i], 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ keyBytes[i], 0xc2b2ae35) >>> 0;
  }
  for (let i = 0; i < data.length; i++) {
    h1 = Math.imul(h1 ^ data[i], 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (data[i] + (i & 255)), 0x85ebca6b) >>> 0;
  }
  return new Uint8Array([
    (h1 >>> 24) & 255, (h1 >>> 16) & 255, (h1 >>> 8) & 255, h1 & 255,
    (h2 >>> 24) & 255, (h2 >>> 16) & 255, (h2 >>> 8) & 255, h2 & 255,
  ]);
}

function fallbackStreamXor(bytes, salt) {
  const keyBytes = new TextEncoder().encode(getTbotPassphrase());
  let state = 0x9e3779b9 >>> 0;
  for (let i = 0; i < salt.length; i++) state = (Math.imul(state ^ salt[i], 0x85ebca6b) + 0x7f4a7c15) >>> 0;
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    state = (Math.imul(state ^ keyBytes[i % keyBytes.length], 0x27d4eb2d) + (i + 1) * 0x9e3779b1) >>> 0;
    out[i] = bytes[i] ^ ((state >>> ((i & 3) * 8)) & 255) ^ ((salt[i % salt.length] + i * 31) & 255);
  }
  return out;
}

async function encryptTbotObjectToBytes(payloadObj) {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payloadObj));
  const salt = new Uint8Array(16);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(salt);
  } else {
    for (let i = 0; i < salt.length; i++) salt[i] = Math.floor(Math.random() * 256);
  }

  if (window.crypto && window.crypto.subtle) {
    const iv = new Uint8Array(12);
    window.crypto.getRandomValues(iv);
    const key = await deriveTbotAesKey(salt);
    const header = new Uint8Array(TBOT_MAGIC_GCM);
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: header },
      key,
      jsonBytes
    );
    const cipherBytes = new Uint8Array(cipherBuf);
    const out = new Uint8Array(header.length + salt.length + iv.length + cipherBytes.length);
    out.set(header, 0);
    out.set(salt, header.length);
    out.set(iv, header.length + salt.length);
    out.set(cipherBytes, header.length + salt.length + iv.length);
    return out;
  }

  // Fallback authenticated binary stream
  const header = new Uint8Array(TBOT_MAGIC_FB);
  const body = fallbackStreamXor(jsonBytes, salt);
  const mac = fallbackHashBytes(body, salt);
  const out = new Uint8Array(header.length + salt.length + mac.length + body.length);
  out.set(header, 0);
  out.set(salt, header.length);
  out.set(mac, header.length + salt.length);
  out.set(body, header.length + salt.length + mac.length);
  return out;
}

async function decryptTbotBytesToObject(arrayBuf) {
  const bytes = new Uint8Array(arrayBuf);
  if (bytesMatchMagic(bytes, TBOT_MAGIC_GCM)) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('WEBCRYPTO_UNAVAILABLE');
    }
    const hLen = TBOT_MAGIC_GCM.length;
    if (bytes.length < hLen + 16 + 12 + 17) throw new Error('TAMPERED');
    const header = bytes.slice(0, hLen);
    const salt = bytes.slice(hLen, hLen + 16);
    const iv = bytes.slice(hLen + 16, hLen + 28);
    const cipherBytes = bytes.slice(hLen + 28);
    const key = await deriveTbotAesKey(salt);
    const plainBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv, additionalData: header },
      key,
      cipherBytes
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
    if (!parsed || (parsed.format !== 'TBOT_SAVE' && typeof parsed.progress !== 'object')) {
      throw new Error('INVALID_PAYLOAD');
    }
    return parsed;
  }

  if (bytesMatchMagic(bytes, TBOT_MAGIC_FB)) {
    const hLen = TBOT_MAGIC_FB.length;
    if (bytes.length < hLen + 16 + 8 + 2) throw new Error('TAMPERED');
    const salt = bytes.slice(hLen, hLen + 16);
    const mac = bytes.slice(hLen + 16, hLen + 24);
    const body = bytes.slice(hLen + 24);
    const calc = fallbackHashBytes(body, salt);
    let diff = 0;
    for (let i = 0; i < 8; i++) diff |= (mac[i] ^ calc[i]);
    if (diff !== 0) throw new Error('TAMPERED');
    const plainBytes = fallbackStreamXor(body, salt);
    const parsed = JSON.parse(new TextDecoder().decode(plainBytes));
    if (!parsed || (parsed.format !== 'TBOT_SAVE' && typeof parsed.progress !== 'object')) {
      throw new Error('INVALID_PAYLOAD');
    }
    return parsed;
  }

  // رفض الملفات النصية غير المشفّرة أو المعدّلة
  throw new Error('UNENCRYPTED_OR_TAMPERED');
}

async function exportTbotFile() {
  try {
    const rawName = (document.getElementById('tbot-filename-input').value || 'robot_progress').trim();
    const sName = (document.getElementById('tbot-student-name').value || studentName || '').trim();
    saveStudentName(sName);
    const safeName = sanitizeFileName(rawName.replace(/\.tbot$/i, ''), 'robot_progress');
    const fileName = `${safeName}.TBOT`;
    const includeCustomEl = document.getElementById('tbot-include-custom');
    const includeCustom = includeCustomEl ? !!includeCustomEl.checked : true;

    const resumeLevelIndex = getNextResumeLevelIndex();
    const hasDraftOnUncompleted = !isCustomLevelActive &&
      !(progress[LEVELS[currentLevelIndex].id] > 0) &&
      (mainBlocks.length > 0 || f1Blocks.length > 0 || f2Blocks.length > 0);

    const payload = {
      format: 'TBOT_SAVE',
      version: 4,
      encrypted: true,
      app: 'مغامرة الروبوت المبرمج',
      studentName: sName || 'غير محدد',
      username: activeUsername || undefined,
      savedAt: new Date().toISOString(),
      progress: { ...progress },
      fastRecords: { ...fastRecords },
      blockRecords: typeof blockRecords !== 'undefined' ? { ...blockRecords } : {},
      completedTracks: typeof completedTracks !== 'undefined' ? { ...completedTracks } : {},
      usedBlockTypes: typeof usedBlockTypes !== 'undefined' ? [...usedBlockTypes] : [],
      coins: typeof coins !== 'undefined' ? Number(coins) || 0 : 0,
      levelCoinRewards: typeof levelCoinRewards !== 'undefined' ? { ...levelCoinRewards } : {},
      collectedBoardCoinsMap: typeof collectedBoardCoinsMap !== 'undefined' ? { ...collectedBoardCoinsMap } : {},
      ownedItems: typeof ownedItems !== 'undefined' ? [...ownedItems] : [],
      equippedCosmetics: typeof equippedCosmetics !== 'undefined' ? { ...equippedCosmetics } : null,
      myCustomRobots: typeof myCustomRobots !== 'undefined' && Array.isArray(myCustomRobots) ? JSON.parse(JSON.stringify(myCustomRobots)) : [],
      equippedCustomRobotId: typeof equippedCustomRobotId !== 'undefined' ? (equippedCustomRobotId || null) : null,
      solutions: savedSolutions,
      earnedBadges: [...earnedBadges],
      currentLevelIndex: isCustomLevelActive ? resumeLevelIndex : currentLevelIndex,
      resumeLevelIndex: hasDraftOnUncompleted ? currentLevelIndex : resumeLevelIndex,
      currentDraft: hasDraftOnUncompleted ? {
        levelId: LEVELS[currentLevelIndex].id,
        mainBlocks: serializeBlocks(mainBlocks),
        f1Blocks: serializeBlocks(f1Blocks),
        f2Blocks: serializeBlocks(f2Blocks),
      } : null,
    };
    if (includeCustom) {
      payload.customLevels = savedCustomLevels || [];
    }

    const encBytes = await encryptTbotObjectToBytes(payload);
    const blob = new Blob([encBytes], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    playSound('win');
    const customMsg = includeCustom && Array.isArray(payload.customLevels) && payload.customLevels.length > 0 ? ` (+ ${payload.customLevels.length} مرحلة مصممة)` : '';
    showTbotStatus(t('tbot_export_enc_ok', { file: fileName, extra: customMsg }), 'ok');
  } catch (err) {
    console.error('Export TBOT error:', err);
    playSound('error');
    showTbotStatus('حدث خطأ أثناء إنشاء ملف .TBOT المشفّر، حاول مجدداً.', 'error');
  }
}

function setupTbotDropzone() {
  const dz = document.getElementById('tbot-dropzone');
  if (!dz) return;
  dz.addEventListener('dragover', (e) => {
    e.preventDefault();
    dz.classList.add('bg-indigo-100', 'border-indigo-500');
  });
  dz.addEventListener('dragleave', () => {
    dz.classList.remove('bg-indigo-100', 'border-indigo-500');
  });
  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    dz.classList.remove('bg-indigo-100', 'border-indigo-500');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) processTbotFile(file);
  });
}

function handleTbotFileInput(event) {
  const file = event.target && event.target.files && event.target.files[0];
  if (file) processTbotFile(file);
  event.target.value = '';
}

function parseTbotObject(data) {
  const restoredProgress = {};
  if (data.progress && typeof data.progress === 'object') {
    Object.entries(data.progress).forEach(([k, v]) => {
      const lvlNum = Number(k);
      const starsNum = Math.max(0, Math.min(3, Number(v) || 0));
      if (lvlNum >= 1 && lvlNum <= LEVELS.length && starsNum > 0) {
        restoredProgress[lvlNum] = starsNum;
      }
    });
  }
  const restoredSolutions = {};
  if (data.solutions && typeof data.solutions === 'object') {
    Object.entries(data.solutions).forEach(([k, sol]) => {
      const lvlNum = Number(k);
      if (lvlNum >= 1 && lvlNum <= LEVELS.length && sol && typeof sol === 'object') {
        const cleanMain = serializeBlocks(sol.mainBlocks || []);
        const cleanF1 = serializeBlocks(sol.f1Blocks || []);
        const cleanF2 = serializeBlocks(sol.f2Blocks || []);
        restoredSolutions[lvlNum] = {
          mainBlocks: cleanMain,
          f1Blocks: cleanF1,
          f2Blocks: cleanF2,
          blocksUsed: Number(sol.blocksUsed) || (
            countBlocksRecursive(cleanMain) + countBlocksRecursive(cleanF1) + countBlocksRecursive(cleanF2)
          ),
          stars: Math.max(1, Math.min(3, Number(sol.stars) || restoredProgress[lvlNum] || 1)),
          steps: Number(sol.steps) || 0,
          checks: Number(sol.checks) || 0,
          ops: Number(sol.ops) || (Number(sol.steps) || 0) + (Number(sol.checks) || 0),
          savedAt: sol.savedAt || new Date().toISOString(),
        };
      }
    });
  }
  const restoredFast = {};
  if (data.fastRecords && typeof data.fastRecords === 'object') {
    Object.entries(data.fastRecords).forEach(([k, rec]) => {
      const lvlNum = Number(k);
      if (lvlNum >= 1 && lvlNum <= LEVELS.length && rec && typeof rec === 'object') {
        restoredFast[lvlNum] = {
          ops: Number(rec.ops) || 0,
          steps: Number(rec.steps) || 0,
          checks: Number(rec.checks) || 0,
          optimalOps: rec.optimalOps != null ? Number(rec.optimalOps) : null,
          achieved: !!rec.achieved,
        };
      }
    });
  }
  const validBadgeIds = new Set(BADGES_DEF.map((b) => b.id));
  const restoredBadges = Array.isArray(data.earnedBadges)
    ? data.earnedBadges.filter((id) => validBadgeIds.has(id))
    : [];
  const restoredCustomLevels = Array.isArray(data.customLevels)
    ? data.customLevels.map((lvl, idx) => sanitizeCustomLevel(lvl, `مرحلة مستوردة ${idx + 1}`)).filter(Boolean)
    : [];
  return { restoredProgress, restoredFast, restoredSolutions, restoredBadges, restoredCustomLevels };
}

function processTbotFile(file) {
  if (!file.name.toLowerCase().endsWith('.tbot')) {
    playSound('error');
    showTbotStatus('⚠️ يرجى اختيار ملف ينتهي بالامتداد .TBOT فقط.', 'warn');
    return;
  }

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = await decryptTbotBytesToObject(reader.result);
      if (Object.keys(progress).length > 0 || (savedCustomLevels && savedCustomLevels.length > 0)) {
        pendingTbotImport = { data: parsed, fileName: file.name };
        const info = parseTbotObject(parsed);
        const box = document.getElementById('tbot-merge-box');
        const txt = document.getElementById('tbot-merge-text');
        const sName = parsed.studentName ? ` (${parsed.studentName})` : '';
        const customInfo = info.restoredCustomLevels.length > 0 ? ` و${info.restoredCustomLevels.length} مرحلة مصممة` : '';
        txt.textContent = `الملف "${file.name}"${sName} يحتوي على ${Object.keys(info.restoredProgress).length} مرحلة مكتملة${customInfo}. هل تريد دمجه مع تقدمك الحالي (الاحتفاظ بالأفضل) أم استبداله بالكامل؟`;
        box.classList.remove('hidden');
        playSound('click');
      } else {
        applyTbotData(parsed, file.name, 'replace');
      }
    } catch (err) {
      console.error('Import TBOT error:', err);
      playSound('error');
      showTbotStatus(t('tbot_tampered_err'), 'error');
    }
  };
  reader.onerror = () => {
    playSound('error');
    showTbotStatus('❌ حدث خطأ أثناء قراءة الملف من الحاسوب.', 'error');
  };
  reader.readAsArrayBuffer(file);
}

function confirmTbotImport(mode) {
  if (!pendingTbotImport) return;
  const { data, fileName } = pendingTbotImport;
  pendingTbotImport = null;
  document.getElementById('tbot-merge-box').classList.add('hidden');
  applyTbotData(data, fileName, mode);
}

function cancelTbotImport() {
  pendingTbotImport = null;
  document.getElementById('tbot-merge-box').classList.add('hidden');
}

function applyTbotData(data, fileName, mode = 'replace') {
  const { restoredProgress, restoredFast, restoredSolutions, restoredBadges, restoredCustomLevels } = parseTbotObject(data);

  if (mode === 'merge') {
    Object.entries(restoredProgress).forEach(([k, stars]) => {
      if (stars > (progress[k] || 0)) progress[k] = stars;
    });
    Object.entries(restoredFast).forEach(([k, rec]) => {
      const cur = fastRecords[k];
      if (!cur || (rec.achieved && !cur.achieved) || (rec.ops > 0 && rec.ops < cur.ops)) {
        fastRecords[k] = rec;
      }
    });
    Object.entries(restoredSolutions).forEach(([k, sol]) => {
      const cur = savedSolutions[k];
      if (!cur || sol.stars > cur.stars || (sol.stars === cur.stars && sol.blocksUsed < cur.blocksUsed)) {
        savedSolutions[k] = sol;
      }
    });
    restoredBadges.forEach((b) => {
      if (!earnedBadges.includes(b)) earnedBadges.push(b);
    });
    if (restoredCustomLevels.length > 0) {
      mergeCustomLevelsIntoLibrary(restoredCustomLevels);
    }
    if (typeof data.coins === 'number' && data.coins > (coins || 0)) coins = Math.max(0, Math.round(data.coins));
    if (Array.isArray(data.ownedItems)) {
      data.ownedItems.forEach((it) => { if (!ownedItems.includes(it)) ownedItems.push(it); });
    }
    if (data.blockRecords && typeof data.blockRecords === 'object') {
      Object.entries(data.blockRecords).forEach(([k, rec]) => {
        const cur = blockRecords[k];
        if (!cur || (rec && rec.stars > cur.stars)) blockRecords[k] = rec;
      });
    }
    if (data.completedTracks && typeof data.completedTracks === 'object') {
      Object.entries(data.completedTracks).forEach(([k, arr]) => {
        if (Array.isArray(arr)) completedTracks[k] = Array.from(new Set([...(completedTracks[k] || []), ...arr]));
      });
    }
    if (Array.isArray(data.usedBlockTypes)) {
      usedBlockTypes = Array.from(new Set([...(usedBlockTypes || []), ...data.usedBlockTypes]));
    }
    if (Array.isArray(data.myCustomRobots) && typeof myCustomRobots !== 'undefined') {
      const m = new Map((myCustomRobots || []).filter((x) => x && x.id).map((x) => [x.id, x]));
      data.myCustomRobots.forEach((r) => { if (r && r.id && !m.has(r.id)) m.set(r.id, r); });
      myCustomRobots = Array.from(m.values()).slice(0, 60);
    }
  } else {
    progress = restoredProgress;
    fastRecords = restoredFast;
    savedSolutions = restoredSolutions;
    earnedBadges = restoredBadges;
    if (Array.isArray(data.customLevels)) {
      savedCustomLevels = restoredCustomLevels.slice(0, 100);
    }
    if (typeof data.coins === 'number') coins = Math.max(0, Math.round(data.coins));
    if (Array.isArray(data.ownedItems)) ownedItems = [...data.ownedItems];
    if (data.equippedCosmetics && typeof data.equippedCosmetics === 'object') equippedCosmetics = { ...data.equippedCosmetics };
    if (Array.isArray(data.myCustomRobots) && typeof myCustomRobots !== 'undefined') myCustomRobots = JSON.parse(JSON.stringify(data.myCustomRobots));
    if (typeof equippedCustomRobotId !== 'undefined') equippedCustomRobotId = data.equippedCustomRobotId || null;
    if (data.blockRecords && typeof data.blockRecords === 'object') blockRecords = { ...data.blockRecords };
    if (data.completedTracks && typeof data.completedTracks === 'object') completedTracks = { ...data.completedTracks };
    if (Array.isArray(data.usedBlockTypes)) usedBlockTypes = [...data.usedBlockTypes];
    if (data.levelCoinRewards && typeof data.levelCoinRewards === 'object') levelCoinRewards = { ...data.levelCoinRewards };
    if (data.collectedBoardCoinsMap && typeof data.collectedBoardCoinsMap === 'object') collectedBoardCoinsMap = { ...data.collectedBoardCoinsMap };
  }
  if (typeof ensureCustomRobotsInitialized === 'function') ensureCustomRobotsInitialized();
  if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();

  // لا نغيّر اسم الحساب المسجّل عند استيراد ملف طالب آخر
  if (!activeUsername && data.studentName && data.studentName !== 'غير محدد') {
    saveStudentName(data.studentName);
  }

  checkAndAwardBadges();
  flushAutoSave({ includeDraft: false });

  let targetIdx = getNextResumeLevelIndex();
  let draftToLoad = null;

  if (data.currentDraft && data.currentDraft.levelId >= 1 && data.currentDraft.levelId <= LEVELS.length) {
    targetIdx = data.currentDraft.levelId - 1;
    draftToLoad = {
      mainBlocks: data.currentDraft.mainBlocks || [],
      f1Blocks: data.currentDraft.f1Blocks || [],
      f2Blocks: data.currentDraft.f2Blocks || [],
    };
  } else if (typeof data.resumeLevelIndex === 'number' && data.resumeLevelIndex >= 0 && data.resumeLevelIndex < LEVELS.length) {
    targetIdx = data.resumeLevelIndex;
  }

  const completedCount = Object.keys(progress).length;
  const savedSolCount = Object.keys(savedSolutions).length;
  const actionLabel = mode === 'merge' ? 'دمج' : 'استرداد';

  setMode('play');
  renderSavedCustomLevelsList();
  updateHeaderCounters();
  updatePlayerHeaderUI();
  renderTbotModalContent();

  const customNote = restoredCustomLevels.length > 0 ? ` + ${restoredCustomLevels.length} مرحلة مصممة` : '';
  const resumeMsg = `✅ تم ${actionLabel} الملف (${fileName}) بنجاح! المراحل المكتملة: ${completedCount} (مع ${savedSolCount} طريقة محفوظة${customNote}) — يمكنك المتابعة الآن من المرحلة ${targetIdx + 1}.`;
  loadLevel(targetIdx, {
    customBlocks: draftToLoad,
    loadSaved: true,
    feedbackMsg: resumeMsg,
    feedbackType: 'ok',
  });

  document.getElementById('tbot-modal').classList.add('hidden');
  playSound('win');
}

// --- تقرير المعلم / مقارنة عدة ملفات .TBOT ---
async function handleTeacherFilesInput(event) {
  const files = Array.from((event.target && event.target.files) || []);
  event.target.value = '';
  if (files.length === 0) return;

  const rows = [];
  let rejectedCount = 0;
  for (const file of files) {
    try {
      const buf = await file.arrayBuffer();
      const parsed = await decryptTbotBytesToObject(buf);
      const { restoredProgress, restoredFast, restoredSolutions, restoredBadges } = parseTbotObject(parsed);
      const completed = Object.keys(restoredProgress).length;
      const stars = Object.values(restoredProgress).reduce((a, b) => a + b, 0);
      const fastCount = Object.values(restoredFast).filter((r) => r && r.achieved).length;
      const threeStars = Object.values(restoredProgress).filter((s) => s >= 3).length;
      rows.push({
        name: parsed.studentName && parsed.studentName !== 'غير محدد' ? parsed.studentName : file.name.replace(/\.tbot$/i, ''),
        fileName: file.name,
        completed,
        stars,
        fastCount,
        threeStars,
        solutions: Object.keys(restoredSolutions).length,
        badges: restoredBadges.length,
        savedAt: parsed.savedAt ? new Date(parsed.savedAt).toLocaleDateString('ar') : '—',
      });
    } catch (e) {
      rejectedCount++;
    }
  }

  rows.sort((a, b) => b.stars - a.stars || b.fastCount - a.fastCount || b.completed - a.completed);
  const box = document.getElementById('teacher-report-box');
  const tbody = document.getElementById('teacher-report-body');
  if (!box || !tbody) return;

  if (rows.length === 0) {
    showTbotStatus('لم يُعثر على ملفات .TBOT صالحة للمقارنة.', 'warn');
    box.classList.add('hidden');
    return;
  }

  tbody.innerHTML = rows.map((r, i) => `
    <tr class="border-b border-slate-100 hover:bg-slate-50">
      <td class="p-2 font-black text-slate-600">${i + 1}</td>
      <td class="p-2 font-extrabold text-slate-900">${escapeHtml(r.name)}</td>
      <td class="p-2 font-bold text-indigo-700">${r.completed}/${LEVELS.length}</td>
      <td class="p-2 font-black text-amber-600">⭐ ${r.stars}</td>
      <td class="p-2 font-bold text-orange-600">⚡ ${r.fastCount}</td>
      <td class="p-2 font-bold text-emerald-700">${r.threeStars}</td>
      <td class="p-2 font-bold text-slate-700">${r.badges}/${BADGES_DEF.length}</td>
      <td class="p-2 text-slate-500">${escapeHtml(r.savedAt)}</td>
    </tr>
  `).join('');

  box.classList.remove('hidden');
  const rejNote = rejectedCount > 0 ? ` — ${t('tbot_rejected_count', { n: rejectedCount })}` : '';
  showTbotStatus(`📊 تم إنشاء تقرير مقارنة لـ ${rows.length} ملف(ات) مشفّرة بنجاح${rejNote}.`, rejectedCount > 0 ? 'warn' : 'ok');
  playSound('click');
}

/* ================================================================
 * نافذة نبذة عن سرايدي (Seraïdi — Annaba, Algeria)
 * ================================================================ */
function openSeraidiModal() {
  const modal = document.getElementById('seraidi-modal');
  if (!modal) return;
  const wrap = modal.querySelector('.seraidi-hero-wrap');
  if (wrap) wrap.classList.remove('is-zoomed');
  modal.classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  if (typeof playSound === 'function') playSound('click');
}

function closeSeraidiModal() {
  const modal = document.getElementById('seraidi-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  const wrap = modal.querySelector('.seraidi-hero-wrap');
  if (wrap) wrap.classList.remove('is-zoomed');
  if (typeof playSound === 'function') playSound('click');
}

function toggleSeraidiImageZoom() {
  const wrap = document.querySelector('#seraidi-modal .seraidi-hero-wrap');
  if (!wrap) return;
  wrap.classList.toggle('is-zoomed');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('seraidi-modal');
    if (modal && !modal.classList.contains('hidden')) closeSeraidiModal();
  }
});
