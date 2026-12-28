/*****************************************************************
 * العوالم، الأوسمة، مكتبة اللبنات، الشروط، والتلميحات المتدرجة
 *****************************************************************/
const WORLDS = [
  { id: 1, name: 'العالم 1: أساسيات الحركة', color: 'from-blue-500 to-indigo-600', icon: '🚀' },
  { id: 2, name: 'العالم 2: قوة التكرار', color: 'from-amber-500 to-orange-600', icon: '🔁' },
  { id: 3, name: 'العالم 3: القفز والجواهر والتفرعات', color: 'from-cyan-500 to-sky-600', icon: '💎' },
  { id: 4, name: 'العالم 4: المنطق والذكاء الاصطناعي', color: 'from-emerald-500 to-teal-600', icon: '🧠' },
  { id: 5, name: 'العالم 5: الأزرار والمفاتيح والبوابات', color: 'from-purple-500 to-fuchsia-600', icon: '🔑' },
  { id: 6, name: 'العالم 6: الدوال وتحديات العباقرة', color: 'from-rose-500 to-pink-600', icon: '🧩' },
  { id: 7, name: 'العالم 7: التوقيت والجسور الدوّارة', color: 'from-orange-500 to-red-600', icon: '⏳' },
  { id: 8, name: 'العالم 8: متاهة التروس والزمن', color: 'from-slate-700 to-indigo-900', icon: '⚙️' },
  { id: 9, name: 'العالم 9: المصاعد والمنصات المرتفعة', color: 'from-teal-600 to-amber-600', icon: '🛗' },
  { id: 10, name: 'العالم 10: التحليق والمحرك النفاث', color: 'from-sky-600 to-indigo-700', icon: '🚀' },
  { id: 11, name: 'العالم 11: السلاح ومواجهة الروبوتات', color: 'from-rose-600 to-purple-800', icon: '🔫' },
  { id: 12, name: 'العالم 12: ساحة التكتيك والمزج العظيم', color: 'from-indigo-700 to-rose-600', icon: '⚔️' },
  { id: 13, name: 'العالم 13: ذروة الأساطير وعصير البرمجة', color: 'from-amber-500 via-rose-600 to-violet-900', icon: '👑' },
];

const BADGES_DEF = [
  { id: 'first_win', icon: '🌟', title: 'المبرمج الصاعد', desc: 'أكمل أول مرحلة بنجاح.' },
  { id: 'starter_hero', icon: '🚀', title: 'بطل الانطلاقة', desc: 'أكمل جميع مراحل العالم الأول (1–5).' },
  { id: 'loop_master', icon: '🔁', title: 'سيد الحلقات', desc: 'أكمل جميع مراحل العالم الثاني (6–10).' },
  { id: 'gem_hunter', icon: '💎', title: 'صائد الجواهر', desc: 'أكمل جميع مراحل العالم الثالث (11–15).' },
  { id: 'ai_mind', icon: '🧠', title: 'عقل خوارزمي', desc: 'أكمل جميع مراحل العالم الرابع (16–20).' },
  { id: 'portal_walker', icon: '🌀', title: 'عابر الأبعاد', desc: 'أكمل جميع مراحل العالم الخامس (21–25).' },
  { id: 'func_master', icon: '🧩', title: 'معماري الدوال', desc: 'أكمل جميع مراحل العالم السادس (26–30).' },
  { id: 'time_lord', icon: '⏳', title: 'سيد التوقيت', desc: 'أكمل جميع مراحل العالم السابع (31–35).' },
  { id: 'editor_creator', icon: '🛠️', title: 'مصمم العوالم', desc: 'احفظ أو جرّب مرحلة صممتها في المحرر.' },
  { id: 'speed_demon', icon: '⚡', title: 'مهندس الكفاءة', desc: 'احصل على شارة الكفاءة ⚡ (أقل عمليات تنفيذ) في 10 مراحل.' },
  { id: 'perfectionist', icon: '🏆', title: 'الدقة المثالية', desc: 'احصل على 3 نجوم في 15 مرحلة على الأقل.' },
  { id: 'grand_master', icon: '👑', title: 'أسطورة البرمجة', desc: 'أكمل جميع مراحل العالم الثامن (36–40).' },
  { id: 'elevator_master', icon: '🛗', title: 'مهندس المصاعد', desc: 'أكمل جميع مراحل العالم التاسع (41–50).' },
  { id: 'sky_pilot', icon: '🚀', title: 'قبطان السماء', desc: 'أكمل جميع مراحل العالم العاشر (51–60).' },
  { id: 'blaster_master', icon: '🎯', title: 'قناص الروبوتات', desc: 'أكمل جميع مراحل العالم الحادي عشر (61–70).' },
  { id: 'tactic_master', icon: '⚔️', title: 'قائد التكتيك', desc: 'أكمل جميع مراحل العالم الثاني عشر (71–80).' },
  { id: 'legend_master', icon: '👑', title: 'أسطورة الأكاديمية', desc: 'أكمل جميع مراحل العالم الثالث عشر (81–90).' },
];

const PALETTE_GROUPS = [
  {
    title: '🚀 الحركة',
    minWorld: 1,
    blocks: [
      { type: 'move_forward', label: '⬆️ تقدم للأمام', cat: 'cat-motion', minWorld: 1 },
      { type: 'turn_left', label: '↺ دوران لليسار', cat: 'cat-motion', minWorld: 1 },
      { type: 'turn_right', label: '↻ دوران لليمين', cat: 'cat-motion', minWorld: 1 },
      { type: 'jump_forward', label: '🦘 اقفز للأمام', cat: 'cat-motion', minWorld: 3 },
    ]
  },
  {
    title: '🧠 المنطق والشروط',
    minWorld: 4,
    blocks: [
      { type: 'move_if_possible', label: '🧭 تقدم للأمام إن أمكن', cat: 'cat-logic', minWorld: 4 },
      { type: 'if_blocked_right', label: '↪️ إذا مسدود ⬅ يمين', cat: 'cat-logic', minWorld: 4 },
      { type: 'if_blocked_left', label: '↩️ إذا مسدود ⬅ يسار', cat: 'cat-logic', minWorld: 4 },
      { type: 'if_pit_jump', label: '🌊 إذا أمامي فجوة ⬅ اقفز', cat: 'cat-logic', minWorld: 4 },
      { type: 'if_cond', label: '❓ إذا [شرط]', cat: 'cat-logic', isContainer: true, defaultCond: 'on_switch', minWorld: 4 },
      { type: 'if_else', label: '⚖️ إذا [شرط] ... وإلا', cat: 'cat-logic', isContainer: true, hasElse: true, defaultCond: 'blocked', minWorld: 4 },
    ]
  },
  {
    title: '⚡ المهام والتوقيت',
    minWorld: 5,
    blocks: [
      { type: 'toggle_switch', label: '🔘 فعّل الزر', cat: 'cat-action', minWorld: 5 },
      { type: 'wait', label: '⏳ انتظار (نبضة واحدة)', cat: 'cat-timing', minWorld: 7 },
      { type: 'wait_until_open', label: '⌛ انتظر حتى يُفتح الطريق', cat: 'cat-timing', minWorld: 7 },
      { type: 'fly_toggle', label: '🛫 إقلاع / هبوط (نفاث)', cat: 'cat-action', minWorld: 10 },
      { type: 'fire_weapon', label: '🔫 أطلق الليزر (سلاح)', cat: 'cat-action', minWorld: 11 },
    ]
  },
  {
    title: '🔁 التكرار والدوال',
    minWorld: 2,
    blocks: [
      { type: 'repeat', label: '🔁 كرر [N] مرات', cat: 'cat-control', isContainer: true, defaultCount: 3, minWorld: 2 },
      { type: 'repeat_until_goal', label: '🎯 كرر حتى الهدف', cat: 'cat-control', isContainer: true, minWorld: 2 },
      { type: 'call_f1', label: '🧩 استدعاء الدالة F1', cat: 'cat-func', minWorld: 6 },
      { type: 'call_f2', label: '🧬 استدعاء الدالة F2', cat: 'cat-func', minWorld: 6 },
    ]
  }
];

const CONDITION_OPTIONS = [
  { value: 'on_switch', label: 'أقف على زر 🔘' },
  { value: 'on_spinner', label: 'فوق قرص دوّار ⚙️' },
  { value: 'blocked', label: 'الطريق أمامي مسدود 🧱' },
  { value: 'wall_ahead', label: 'أمامي جدار صلب 🧱' },
  { value: 'pit', label: 'أمامي فجوة 🌊' },
  { value: 'path_open', label: 'الطريق أمامي مفتوح ✅' },
  { value: 'gem_ahead', label: 'أمامي جوهرة 💎' },
  { value: 'has_key', label: 'معي المفتاح الذهبي 🔑' },
  { value: 'can_jump', label: 'القفز متاح الآن 🥾' },
  { value: 'on_landing', label: 'على منصة هبوط 🛬' },
  { value: 'can_fly', label: 'المحرك النفاث متاح 🚀' },
  { value: 'is_flying', label: 'أطير الآن في الهواء ✈️' },
  { value: 'has_weapon', label: 'أمتلك السلاح 🔫' },
  { value: 'enemy_ahead', label: 'أمامي روبوت عدو 🎯' },
  { value: 'on_goal', label: 'أقف على العلم 🏁' },
];

const BLOCK_META = {};
PALETTE_GROUPS.forEach((g) => g.blocks.forEach((b) => { BLOCK_META[b.type] = b; }));

// الاتجاهات: 0 شرق، 1 جنوب، 2 غرب، 3 شمال
const DIR_DELTAS = [
  { dr: 0, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 },
  { dr: -1, dc: 0 },
];
const DIR_ANGLES = [0, 90, 180, 270];

// توليد تلميحات متدرجة (3 مستويات) تلقائياً لكل مرحلة مع الحفاظ على التلميح الأصلي كمستوى 3
function getProgressiveHints(level) {
  if (!level) return [];
  const grid = level.grid || [];
  const flat = grid.flat();
  const hasGems = flat.includes(4);
  const hasPit = flat.includes(2);
  const hasBoots = flat.includes(17);
  const hasSwitch = flat.includes(5);
  const hasKey = flat.includes(7);
  const hasPortal = flat.includes(9);
  const hasIce = flat.includes(10);
  const hasCracked = flat.includes(11);
  const hasBridge = flat.includes(12) || flat.includes(13);
  const hasSpinner = flat.includes(14);
  const hasIntLaser = flat.includes(15) || flat.includes(16);
  const hasElevator = flat.includes(18) || flat.includes(19) || flat.includes(20);
  const hasJetpack = flat.includes(21) || flat.includes(22);
  const hasWeapon = flat.includes(25) || flat.includes(26);

  const tips1 = [];
  if (hasGems) tips1.push('لا تنس جمع كل الجواهر 💎 قبل الوصول إلى العلم 🏁.');
  if (hasBoots) tips1.push('ابدأ بالبحث عن حذاء القفز 🥾 لتفعيل القفز فوق الفجوات.');
  if (hasSwitch) tips1.push('توجّه إلى الزر 🔘 وفعّله بلبنة «فعّل الزر» لإطفاء الليزر.');
  if (hasKey) tips1.push('التقط المفتاح الذهبي 🔑 أولاً لفتح الباب المقفل 🔒.');
  if (hasPortal) tips1.push('استفد من البوابة الفورية 🌀 للانتقال السريع عبر الخريطة.');
  if (hasBridge || hasIntLaser) tips1.push('راقب النبضة ⏱️: العائق الزمني يتغير كل حركة أو انتظار.');
  if (hasSpinner) tips1.push('القرص الدوّار ⚙️ يدير الروبوت 90° لليمين عند دخوله وعند الانتظار فوقه.');
  if (hasIce) tips1.push('فوق الجليد ❄️ سينزلق الروبوت تلقائياً حتى نهاية السطح.');
  if (hasCracked) tips1.push('البلاط المتصدع 🟫 ينهار خلفك فور مغادرته، فخطط لمسارك بعناية.');
  if (hasPit && !hasBoots) tips1.push('يمكنك القفز فوق الفجوة المائية 🌊 باستخدام لبنة القفز.');
  if (hasElevator) tips1.push('المكعب المخطط يرتفع وينخفض مع كل نبضة — اصعد وهو منخفض، وانتظر ليرتفع بك إلى السطح العلوي ثم انزل عبر مصعد آخر.');
  if (hasJetpack) tips1.push('التقط المحرك النفاث 🚀 ثم استخدم لبنة «إقلاع / هبوط» للتحليق فوق العوائق والهبوط على المنصة المميزة 🛬.');
  if (hasWeapon) tips1.push('التقط سلاح الليزر 🔫 ثم أطلقه أمامك لتدمير الروبوتات المعادية التي تسد الطريق!');
  if (typeof currentLang !== 'undefined' && currentLang !== 'ar' && typeof t === 'function') {
    const l1 = [];
    if (hasGems) l1.push(t('lg_1_d'));
    if (hasBoots) l1.push(t('lg_2_d'));
    if (hasSwitch || hasKey) l1.push(t('lg_3_d'));
    if (hasPortal || hasIce || hasCracked) l1.push(t('lg_4_d'));
    if (hasBridge) l1.push(t('lg_5_d'));
    if (hasSpinner) l1.push(t('lg_6_d'));
    if (hasIntLaser) l1.push(t('lg_7_d'));
    const tx1 = l1.length > 0 ? l1.slice(0, 2).join(' ') : t('hint_t1_fallback');
    let tx2 = t('hint_t2_seq');
    if (level.world === 1 || level.world === 2) tx2 = t('hint_t2_loop');
    else if (level.world === 4) tx2 = t('hint_t2_ai');
    else if (level.world === 5 || level.world === 3) tx2 = t('hint_t2_branch');
    else if (level.world === 7 || level.world === 8) tx2 = t('hint_t2_time');
    else if (level.world === 9) tx2 = t('hint_t2_elev');
    else if (level.world === 10) tx2 = t('hint_t2_fly');
    else if (level.world === 11) tx2 = t('hint_t2_weapon');
    else if (level.world === 12 || level.world === 13) tx2 = t('hint_t2_master');
    const tx3 = getLevelText(level).hint || t('map_blocks_par', { par: level.par });
    return [
      { label: t('hint_label_1'), text: tx1 },
      { label: t('hint_label_2'), text: tx2 },
      { label: t('hint_label_3'), text: tx3 },
    ];
  }

  const level1 = tips1.length > 0
    ? tips1.slice(0, 2).join(' ')
    : 'تتبّع المسار بعينك من الروبوت إلى العلم 🏁 خطوة بخطوة، وجرّب زر «⏭️ خطوة» عند الحاجة.';

  let level2 = '';
  if (level.world === 1) {
    level2 = 'فكّر في الحركات المتكررة: هل يمكنك تنفيذ المرحلة أولاً بالحركة العادية ثم تقليصها بحلقة تكرار؟';
  } else if (level.world === 2) {
    level2 = 'ابحث عن نمط حركي يتكرر عدة مرات وضعه داخل لبنة «كرر [N] مرات» لتوفير اللبنات.';
  } else if (level.world === 3) {
    level2 = 'قسّم رحلتك إلى: دخول التفرع/جمع الجواهر والقفز، ثم التوجّه للعلم بأقصر عدد أوامر.';
  } else if (level.world === 4) {
    level2 = 'استخدم «كرر حتى الهدف» مع الشروط الذكية (أو «إذا ... وإلا») ليتصرف الروبوت تلقائياً أمام الجدران والفجوات.';
  } else if (level.world === 5) {
    level2 = 'استعمل لبنات التفرع وتفعيل الزر أو التقاط المفتاح، ثم أعد استخدام نفس نمط المسار عبر حلقة.';
  } else if (level.world === 6) {
    level2 = 'المتكرر في هذه المرحلة يستحق وضعه داخل الدالة F1 (أو F2) ثم استدعائه من البرنامج الرئيسي.';
  } else if (level.world === 7) {
    level2 = 'جرّب «انتظر حتى يُفتح الطريق» أو نبضة انتظار ⏳ قبل العبور مباشرة ليتزامن مع الجسر/الليزر.';
  } else {
    level2 = 'اجمع بين الدوال F1/F2 والتكرار والتزامن الزمني ⏳ — وافتح عارض Python لمراجعة منطق برنامجك.';
  }

  const level3 = level.hint || `العدد المثالي لهذه المرحلة هو ≤ ${level.par} لبنات.`;
  return [
    { label: 'تلميح 1 (توجيه عام)', text: level1 },
    { label: 'تلميح 2 (الفكرة الخوارزمية)', text: level2 },
    { label: 'تلميح 3 (الحل المثالي)', text: level3 },
  ];
}
