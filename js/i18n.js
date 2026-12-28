/*****************************************************************
 * نظام تعدد اللغات (العربية AR • الفرنسية FR • الإنجليزية EN)
 * تبديل فوري للواجهة، الاتجاه RTL/LTR، اللبنات، العوالم، الأوسمة، والمراحل.
 *****************************************************************/
let currentLang = safeGetStorage('robot_coder_v4_lang', 'ar');
if (!['ar', 'fr', 'en', 'zh', 'ja', 'tr'].includes(currentLang)) currentLang = 'ar';

const I18N_UI = {
  ar: {
    doc_title: 'مغامرة الروبوت المبرمج — 60 مرحلة',
    app_title: 'مغامرة الروبوت المبرمج',
    app_subtitle: '60 مرحلة • 10 عوالم • F1/F2 • Python حي • مصاعد • طيران • 3D',
    mode_play: 'اللعب',
    mode_editor: 'صمّم مرحلتك',
    mode_editor_short: 'محرر',
    header_map: 'الخريطة',
    header_login: 'دخول اللاعب',
    guest_suffix: '(ضيف)',
    autosave_ok: '✓ حفظ آلي',
    autosave_saving: '⏳ حفظ...',
    live_btn: 'حي',
    sound_vol: 'مستوى الصوت',
    music_off: '🎵 الموسيقى: إيقاف',
    music_on: '🎵 الموسيقى: تشغيل',

    hint_1: '💡 تلميح (1/3)',
    hint_next: '💡 التالي ({n}/3)',
    hint_hide: '💡 إخفاء التلميحات',
    hint_label_1: 'تلميح 1 (فكرة عامة)',
    hint_label_2: 'تلميح 2 (الخوارزمية)',
    hint_label_3: 'تلميح 3 (الحل المثالي)',
    saved_sol_btn: '📂 طريقتي المحفوظة ({n} لبنات)',
    back_editor: '↩️ المحرر',
    world_label: 'العالم',
    level_badge: 'المرحلة {id} / {total}',
    custom_world_badge: '🛠️ مرحلة مخصصة',
    custom_level_badge: 'محرر المراحل',
    custom_level_desc: 'برمج الروبوت لحل اللغز الذي صممته بنفسك!',
    custom_default_title: 'مرحلتي المصممة',

    hud_tick: 'النبضة',
    hud_gems: 'الجواهر',
    hud_key: 'المفتاح',
    hud_key_yes: '🔑 نعم',
    hud_key_no: '🔑 لا',
    hud_jump: 'القفز',
    hud_jump_ok: '🥾 متاح',
    hud_jump_lock: '🔒 مقفل',
    hud_fly: 'الطيران',
    hud_fly_air: '✈️ طائر',
    hud_fly_ready: '🚀 جاهز',
    hud_fly_none: '—',
    hud_ops: 'العمليات ⚡',
    hud_blocks: 'اللبنات 🧩',
    hud_breakdown: '<span>🧩 حجم الكود: <strong class="text-indigo-700">{used}</strong> / ≤ {par} لبنات</span> <span class="opacity-40">•</span> <span>⚡ التنفيذ: <strong class="text-orange-700">{ops}</strong>{optPart} عمليات <span class="text-slate-500">({steps} حركة + {checks} فحص)</span></span>',

    view_3d: '🧊 3D احترافي',
    view_2d: '▦ 2D كلاسيكي',
    cam_iso: '🎥 مائل',
    cam_top: '⬇️ علوي',
    cam_pov: '🤖 الروبوت',
    cam_pip: '👁️ عين',
    cam_pov_badge: 'كاميرا الروبوت',
    pov_ahead: 'أمامك',
    pov_edge: 'حافة',
    pov_road: 'طريق',
    pov_wall: 'جدار',
    pov_pit: 'فجوة مائية',
    pov_goal: 'العلم',
    pov_gem: 'جوهرة',
    pov_switch: 'زر',
    pov_laser: 'ليزر',
    pov_key: 'مفتاح',
    pov_door: 'باب مقفل',
    pov_portal: 'بوابة',
    pov_ice: 'جليد',
    pov_cracked: 'متصدع',
    pov_bridge: 'جسر دوّار',
    pov_spinner: 'قرص دوّار',
    pov_ilaser: 'ليزر متقطع',
    pov_boots: 'حذاء القفز',
    pov_elevator: 'مصعد متحرك',
    pov_high_deck: 'منصة علوية',
    pov_jetpack: 'محرك نفاث',
    pov_landing: 'منصة هبوط',

    btn_run: 'تشغيل البرنامج',
    btn_stop: 'إيقاف',
    btn_step: '⏭️ خطوة',
    btn_reset: '🔄 إعادة',
    speed_slow: '🐢 بطيء',
    speed_normal: '⚡ عادي',
    speed_fast: '🚀 سريع',
    kbd_run: 'تشغيل',
    kbd_step: 'خطوة',
    kbd_reset: 'إعادة',
    kbd_undo: 'تراجع',

    live_py_title: '</> كود Python الحي',
    py_modal_title: '</> ترجمة لبناتك إلى كود Python',
    btn_copy: '📋 نسخ',
    btn_copy_full: '📋 نسخ الكود',
    btn_copied: '✅ تم النسخ!',
    btn_copy_fail: '⚠️ تعذر النسخ',

    mview_both: '📱 عرض معاً',
    mview_palette: '🧱 المكتبة',
    mview_workspace: '📋 برنامجي',

    palette_title: '🧱 مكتبة اللبنات',
    palette_all_shown: '🔓 الكل ظاهر',
    palette_world: '🎯 العالم {w}',
    palette_locked_note: '🔒 {n} لبنات متقدمة ستُفتح لاحقاً — انقر لإظهار الكل',
    tab_main: '📋 الرئيسي',
    tab_f1: '🧩 F1',
    tab_f2: '🧬 F2',
    ws_total: 'المجموع:',
    btn_undo: '↩️ تراجع',
    btn_exit_container: '↩️ خروج من الحاوية',
    btn_clear: '🗑️ مسح',
    trash_hint: '🗑️ أفلت اللبنة هنا لحذفها فوراً',
    bottom_drop: '➕ اسحب لبنة هنا أو انقر للإضافة أسفل البرنامج (خارج التكرار)',
    ws_empty_main: 'ساحة البرمجة فارغة! اسحب لبنات من المكتبة أو انقر عليها للبدء.',
    ws_empty_f1: 'الدالة F1 فارغة! أضف أوامر متكررة هنا ثم استدعها من البرنامج الرئيسي.',
    ws_empty_f2: 'الدالة F2 فارغة! أضف أوامر مساعدة إضافية هنا ثم استدعها بلبنة F2.',
    container_hint_sel: '✨ محدد للإضافة — انقر على لبنة أو اسحبها هنا',
    container_hint_idle: 'اسحب لبنات هنا أو انقر لتحديد هذا القسم',
    lbl_repeat: '🔁 كرر',
    lbl_times: 'مرات',
    lbl_if: '❓ إذا',
    lbl_if_else: '⚖️ إذا',
    branch_then: '✅ عند تحقق الشرط (إذا):',
    branch_else: '❎ وإلا (else):',

    win_title: 'أحسنت يا مبرمج!',
    win_replay: '🔄 تحسين الحل',
    win_next: 'المرحلة التالية ⬅️',
    win_back_editor: '🛠️ العودة للمحرر',
    win_all_done: '👑 أتممت الـ 60 مرحلة!',
    win_dual: '👑 إتقان مزدوج! حققت أقصر كود (≤ {par} لبنات) وأقل عمليات تنفيذ (≤ {opt} عمليات) ⚡!',
    win_fast: '⚡ أسرع تنفيذ (3 نجوم)! نفّذت بأقل عدد عمليات ({ops}). للإتقان المزدوج قلّص الكود إلى ≤ {par} لبنات.',
    win_par: '🏆 أقصر كود (3 نجوم)! استخدمت ≤ {par} لبنات. لتحقيق شارة الكفاءة ⚡ نفّذ بـ ≤ {opt} عمليات (حالياً {ops}).',
    win_par_noopt: '🏆 أقصر كود (3 نجوم)! استخدمت ≤ {par} لبنات.',
    win_good: '💡 رائع! نل 3 نجوم بتحقيق أقصر كود (≤ {par} لبنات) أو أقل عمليات ({opt}).',
    win_stat_blocks: 'حجم الكود (اللبنات)',
    win_stat_ops: 'كفاءة التنفيذ (العمليات)',
    win_stat_opt_blocks: '(المثالي ≤ {par})',
    win_stat_opt_ops: '(الأقل ≤ {opt})',
    win_stat_detail: 'تفصيل العمليات الفعلية: <span class="font-black text-slate-800">{steps}</span> حركة/دوران + <span class="font-black text-amber-700">{checks}</span> فحص شرط = <span class="font-black text-indigo-700">{ops}</span> عملية',
    win_stat_rule: 'التقييم المزدوج (3 نجوم): أقصر كود (≤ {par} لبنات) <strong>أو</strong> أسرع تنفيذ (≤ {opt} عمليات) — مستقلان عن بعضهما',
    win_autosaved: '💾 تم الحفظ التلقائي{who} — يمكنك أيضاً تصدير ملف .TBOT من الشريط العلوي.',

    map_title: '🗺️ خريطة العوالم العشرة (60 مرحلة)',
    map_sub: 'جميع المراحل مفتوحة للتجربة مباشرة — اجمع 180 نجمة!',
    map_saved: '💾 محفوظ',
    map_blocks_par: '🧩 ≤ {par} لبنات',

    badges_title: '🏅 الأوسمة والإنجازات البرمجية',

    acc_title: 'حساب اللاعب',
    acc_sub: 'حفظ تلقائي مستقل لكل مستخدم في المتصفح',
    acc_tab_login: '🔑 تسجيل الدخول',
    acc_tab_reg: '✨ مستخدم جديد',
    acc_saved_on_device: 'حسابات مسجّلة على هذا الجهاز (انقر لاختيار الاسم):',
    acc_username: 'اسم المستخدم',
    acc_username_reg: 'اسم المستخدم (يظهر في اللعبة والملفات)',
    acc_password: 'كلمة السر',
    acc_password_reg: 'كلمة السر (4 أحرف أو أرقام على الأقل)',
    acc_password_confirm: 'تأكيد كلمة السر',
    acc_login_btn: '🚀 دخول إلى حسابي',
    acc_reg_btn: '✨ إنشاء الحساب وتفعيل الحفظ الآلي',
    acc_migrate: 'نقل التقدم الحالي والمراحل المصممة إلى الحساب الجديد',
    acc_guest_btn: 'المتابعة كضيف مؤقتاً',
    acc_import_tbot: '💾 استيراد ملف .TBOT',
    acc_tbot_btn: '💾 تصدير/استيراد .TBOT',
    acc_logout_btn: 'تسجيل الخروج',
    acc_rename_lbl: 'تغيير الاسم الظاهر:',
    acc_save_btn: 'حفظ',
    acc_change_pass: '🔒 تغيير كلمة السر',
    acc_update_pass: 'تحديث كلمة السر',
    acc_delete_link: '🗑️ حذف هذا الحساب من المتصفح',
    acc_delete_warn: 'هل أنت متأكد من حذف الحساب وجميع بياناته المحفوظة محلياً؟ يُنصح بتصدير ملف .TBOT أولاً.',
    acc_delete_yes: 'نعم، احذف الحساب',
    acc_badge_cloud: 'حساب سحابي (Firebase)',
    acc_badge_local: 'حساب محلي',
    acc_cloud_box_title: 'تسجيل الدخول السحابي (Firebase)',
    acc_logged_out_msg: 'تم تسجيل الخروج بنجاح وحفظ تقدمك بأمان.',
    cloud_reset_btn: 'إرسال رابط إعادة تعيين كلمة السر',
    cloud_reset_sent: 'تم إرسال رابط إعادة تعيين كلمة السر إلى بريدك الإلكتروني.',
    avatar_title: 'صورة الحساب',
    avatar_upload_btn: 'رفع صورة',
    avatar_remove_btn: 'إزالة',
    avatar_updated: 'تم تحديث صورة الحساب بنجاح.',
    avatar_removed: 'تمت إزالة صورة الحساب.',
    avatar_invalid: 'يرجى اختيار ملف صورة صالح.',
    avatar_too_large: 'حجم الصورة كبير جداً، اختر صورة أصغر.',
    avatar_crop_title: 'تعديل مساحة عرض الصورة',
    avatar_crop_hint: 'اسحب الصورة لتحريكها داخل الدائرة واستخدم التكبير لضبط الإطار',
    avatar_crop_zoom: 'التكبير',
    avatar_crop_rotate: 'تدوير 90°',
    avatar_crop_reset: 'إعادة ضبط',
    avatar_crop_save: 'اعتماد الصورة',
    avatar_crop_cancel: 'إلغاء',
    acc_cancel: 'إلغاء',
    acc_stat_levels: 'المراحل',
    acc_stat_stars: 'النجوم',
    acc_stat_fast: 'الكفاءة ⚡',
    acc_stat_custom: 'مراحلي',
    ph_login_user: 'أدخل اسمك المسجّل',
    ph_reg_user: 'مثال: أحمد',
    ph_old_pass: 'كلمة السر الحالية',
    ph_new_pass: 'الجديدة',
    ph_confirm_pass: 'تأكيد الجديدة',

    ed_title: '🛠️ محرر المراحل المطوّر (18 عنصراً + BFS زمني + مشاركة)',
    ed_sub: 'اختر أداة وانقر على الشبكة، تحقق من قابلية الحل، احفظ مرحلتك محلياً أو شاركها برابط!',
    ed_size: 'شبكة {n}×{n}',
    ed_clear: '🧹 تفريغ',
    ed_check: '✅ فحص الحل',
    ed_export: '📤 تصدير',
    ed_import: '📥 استيراد',
    ed_share: '🔗 مشاركة رابط',
    ed_play: '▶️ جرّب مرحلتك',
    ed_library: '📚 مراحلي المصممة:',
    ed_name_ph: 'اسم المرحلة (مثال: متاهة التروس)',
    ed_save: '💾 حفظ المرحلة',
    ed_export_all: '📤 تصدير الكل',
    ed_import_file: '📥 استيراد ملف',
    ed_dl_json: '⬇️ تنزيل كملف JSON',
    ed_copy_text: '📋 نسخ النص',
    ed_apply_import: 'تطبيق الاستيراد',
    ed_close: 'إغلاق',
    ed_empty_lib: 'لا توجد مراحل محفوظة بعد — صمم مرحلتك واضغط «حفظ»، أو استورد ملف مراحل من لاعبين آخرين.',

    tbot_title: '💾 حفظ، استرداد وتقارير الطلاب (<span dir="ltr" class="font-mono text-emerald-700">.TBOT</span>)',
    tbot_sub: 'احفظ التقدم مع اسم الطالب، ادمج ملفات الحفظ، أو قارن ملفات الفصل الدراسي.',
    tbot_merge_btn: '🔀 دمج (الاحتفاظ بالأفضل)',
    tbot_replace_btn: '♻️ استبدال كامل',
    tbot_save_title: 'تخزين التقدم على الحاسوب',
    tbot_save_sub: 'يحفظ المراحل، النجوم، الحلول (F1/F2)، واسم الطالب.',
    tbot_student_lbl: 'اسم الطالب / المبرمج:',
    tbot_student_ph: 'مثال: أحمد محمد',
    tbot_file_lbl: 'اسم ملف الحفظ:',
    tbot_include_custom: 'تضمين المراحل المصممة الخاصة بي في الملف',
    tbot_dl_btn: 'تنزيل ملف .TBOT',
    tbot_imp_title: 'استرداد أو دمج ملف محفوظ',
    tbot_imp_sub: 'يدعم الدمج الذكي للاحتفاظ بأفضل نتيجة لكل مرحلة.',
    tbot_drop_main: 'اسحب ملف .TBOT وأفلته هنا',
    tbot_drop_sub: 'أو انقر لاختيار الملف من حاسوبك',
    tbot_teacher_title: '🏫 وضع المعلم: مقارنة تقدم الطلاب',
    tbot_teacher_sub: 'اختر عدة ملفات .TBOT دفعة واحدة لعرض جدول مقارنة مرتب بالنجوم.',
    tbot_teacher_btn: '📊 استيراد ملفات الطلاب',
    tbot_sols_title: '📜 المراحل المكتملة وطرق حلّها المحفوظة',
    tbot_stat_done: 'المراحل المكتملة',
    tbot_stat_fast: 'شارات الكفاءة ⚡',
    tbot_stat_stars: 'مجموع النجوم',
    tbot_stat_resume: 'نقطة المتابعة',
    tbot_empty_sols: 'لم تُكمل أي مرحلة بعد — أكمل المرحلة الأولى لتُحفظ طريقتها هنا تلقائياً!',
    tbot_open_sol: '📂 فتح مع الطريقة',
    tbot_th_student: 'الطالب',
    tbot_th_levels: 'المراحل',
    tbot_th_stars: 'النجوم',
    tbot_th_badges: 'الأوسمة',
    tbot_th_date: 'التاريخ',

    guide_title: '📖 دليل اللعب والبرمجة المنطقية',
    guide_sub: 'تعلّم أساسيات الخوارزميات، التكرار، الشروط، الدوال F1/F2، والتزامن الزمني خطوة بخطوة.',
    guide_c1_t: 'اسحب اللبنات وتراجع بحرية',
    guide_c1_d: 'اسحب الأوامر أو انقر عليها، واستخدم «إذا ... وإلا» وF1/F2 وأزرار التراجع والإعادة (Ctrl+Z / Ctrl+Y) لبناء خوارزميتك بأمان.',
    guide_c2_t: 'تتبّع المسار وكود Python الحي',
    guide_c2_d: 'شغّل البرنامج (Space) أو خطوة بخطوة (S)، وافتح زر </> حي لرؤية سطر Python يتظلل لحظياً مع أثر خطوات الروبوت.',
    guide_c3_t: 'تلميحات متدرجة و3 نجوم (⭐⭐⭐)',
    guide_c3_d: 'استخدم نظام التلميح من 3 مستويات لتتعلم تدريجياً دون كشف الحل مباشرة، وحقق أقصر كود أو أسرع تنفيذ لجمع 180 نجمة!',
    guide_legend_title: '🗺️ رموز وعناصر ساحة اللعب',
    lg_1_t: 'الهدف والجواهر',
    lg_1_d: 'اجمع كل الجواهر الموجودة في المرحلة ثم صل إلى العلم.',
    lg_2_t: 'الفجوة وحذاء القفز',
    lg_2_d: 'القفز مخصّص لعبور الفجوات المائية 🌊 فقط (ومقفل حتى تلتقط 🥾 إن وُجد).',
    lg_3_t: 'تفرعات الزر والمفتاح',
    lg_3_d: 'ادخل التفرع الجانبي لتفعيل الزر وإطفاء الليزر أو التقاط المفتاح لفتح الباب المقفل.',
    lg_4_t: 'بوابة، جليد، متصدع',
    lg_4_d: 'البوابة تنقلك فوراً، الجليد يجعلك تنزلق حتى نهايته، والمتصدع ينهار خلفك فور مغادرته.',
    lg_5_t: 'الجسر الدوّار',
    lg_5_d: 'يدور 90° مع كل نبضة. استخدم ⏳ انتظار لضبط محاذاته ثم اعبر!',
    lg_6_t: 'القرص الدوّار',
    lg_6_d: 'يدوّر الروبوت 90° لليمين عند دخوله ومع كل ⏳ انتظار فوقه.',
    lg_7_t: 'الليزر المتقطع',
    lg_7_d: 'يتبدل بين مغلق ومفتوح كل نبضة (لا يمكن القفز فوقه).',
    lg_8_t: 'لبنات الانتظار',
    lg_8_d: '«انتظار» يمرر نبضة واحدة، و«انتظر حتى يُفتح الطريق» ينتظر تلقائياً أمام العوائق الزمنية.',
    lg_9_t: 'المصاعد والمنصات المرتفعة',
    lg_9_d: 'المكعب المخطط يهبط ويرتفع مع كل نبضة لتنقل الروبوت إلى السطح العلوي والعودة منه للهدف.',
    lg_10_t: 'المحرك النفاث ومنصة الهبوط',
    lg_10_d: 'التقط المحرك النفاث للتحليق فوق الجدران والماء والليزر، واهبط فقط على منصة H المميزة.',

    ph_reg_pass: 'أدخل كلمة سر',
    ph_reg_confirm: 'أعد كتابة كلمة السر',
    ph_tbot_file: 'مثال: تقدم_أحمد',

    tt_account: 'تسجيل الدخول أو إنشاء حساب لاعب بالاسم وكلمة السر',
    tt_fast_badge: 'شارات كفاءة التنفيذ',
    tt_tbot: 'حفظ واسترداد وتقارير الطلاب بملف .TBOT',
    tt_live_py: 'عارض Python الحي المتزامن مع التنفيذ',
    tt_py_modal: 'معاينة كود Python الكامل',
    tt_badges: 'الأوسمة والإنجازات',
    tt_sound: 'كتم/تشغيل الصوت',
    tt_audio_menu: 'إعدادات الصوت والموسيقى',
    tt_zoom_in: 'تكبير',
    tt_zoom_out: 'تصغير',
    tt_cam_iso: 'منظور ثلاثي الأبعاد مائل',
    tt_cam_top: 'منظور علوي',
    tt_cam_pov: 'ماذا يرى الروبوت (منظور الشخص الأول)',
    tt_cam_pip: 'إظهار نافذة عين الروبوت المصغّرة أثناء السير',
    tt_ops_box: 'العمليات الفعلية المنفذة (حركة + دوران + فحص شروط) / الحد الأدنى من العمليات',
    tt_blocks_box: 'حجم الكود (اللبنات الحالية / الحد المثالي من اللبنات) — مستقل عن عدد العمليات',
    tt_undo: 'تراجع (Ctrl+Z)',
    tt_redo: 'إعادة (Ctrl+Y)',
    tt_show_pass: 'إظهار/إخفاء',

    msg_empty_prog: 'أضف بعض اللبنات إلى البرنامج الرئيسي أولاً!',
    msg_blocked: 'الطريق أمام الروبوت مسدود! 🧱⚡',
    msg_fell_pit: 'سقط الروبوت في الفجوة المائية! 🌊',
    msg_fell_ice: 'انزلق الروبوت وسقط في الفجوة المائية! ❄️🌊',
    msg_got_key: 'أحسنت! التقطت المفتاح الذهبي 🔑 — الأبواب المقفلة أصبحت مفتوحة الآن.',
    msg_got_boots: 'تم تفعيل حذاء القفز! 🥾 يمكنك الآن القفز فوق الفجوات.',
    msg_got_jetpack: 'تم تفعيل المحرك النفاث! 🚀 استخدم لبنة «إقلاع / هبوط» للطيران فوق العوائق.',
    msg_fly_locked: 'المحرك النفاث غير متوفر! 🚀 التقط المحرك النفاث أولاً.',
    msg_fly_on: 'تم الإقلاع! 🛫 أنت تحلّق الآن فوق الجدران والماء والليزر.',
    msg_fly_off: 'تم الهبوط بنجاح على المنصة المميزة! 🛬',
    msg_land_pad_only: 'لا يمكنك الهبوط هنا! اهبط فقط على منصة الهبوط المميزة (H) 🛬.',
    msg_land_before_goal: 'أنت ما زلت تحلّق في الهواء! اهبط على منصة الهبوط (H) 🛬 قبل الوصول إلى العلم.',
    msg_jump_flying: 'أنت تحلّق حالياً — تقدّم للأمام أو اهبط على المنصة المميزة أولاً!',
    msg_laser_off: 'تم إطفاء بوابات الليزر! ⚡✅',
    msg_laser_on: 'تم إعادة تشغيل الليزر!',
    msg_missing_gems: 'وصلت للعلم لكنك نسيت بعض الجواهر! 💎 ({c}/{t})',
    msg_not_reached: 'انتهى البرنامج قبل الوصول إلى العلم 🏁 — عدّل لبناتك وجرب مجدداً!',
    msg_steps_done: 'انتهت جميع خطوات البرنامج.',
    msg_loaded_sol: '💾 تم تحميل طريقتك المحفوظة لهذه المرحلة ({n} لبنات) — يمكنك تشغيلها أو تعديلها.',
    msg_loaded_draft: '📝 تم استرجاع مسودتك المحفوظة آلياً لهذه المرحلة — يمكنك المتابعة من حيث توقفت.',
    msg_restored_sol: '📂 تم استرجاع طريقتك المحفوظة للمرحلة {id} بنجاح!',
    msg_solvable: '✅ المرحلة قابلة للحل! أقصر مسار: {s} عملية — أقل عدد لبنات مقدّر: ≤ {p} لبنات.',
    msg_jump_locked: 'القفز مقفل حالياً! 🥾 ادخل التفرع الجانبي لالتقاط حذاء القفز أولاً.',
    msg_jump_water_only: 'القفز مخصّص لعبور الفجوات المائية فقط! 🌊 استخدم «تقدم للأمام» على الطريق العادي.',
    msg_jump_wall: 'لا يمكن القفز فوق الجدار! 🧱',
    msg_jump_laser: 'لا يمكن القفز فوق بوابة الليزر المفعّلة! ⚡ فعّل الزر أولاً.',
    msg_jump_door: 'لا يمكن القفز فوق الباب المقفل! 🔒 التقط المفتاح أولاً.',
    msg_jump_spinner: 'القفز معطّل فوق القرص الدوّار! ⚙️ سر فوقه مباشرة.',
    msg_jump_bridge: 'القفز معطّل فوق الجسر الدوّار! 🌉 استخدم لبنة الانتظار ⏳ لضبط التوقيت.',
    msg_jump_ilaser: 'القفز معطّل فوق الليزر المتقطع! ⚡ استخدم لبنة الانتظار ⏳ لعبوره.',
    msg_jump_rot_from: 'القفز معطّل من فوق المربعات الدوّارة! 🌉⚙️ استخدم السير مع لبنة الانتظار ⏳.',
    msg_jump_rot_land: 'القفز معطّل للهبوط فوق مربع دوّار! 🌉⚙️',
    msg_jump_oob: 'لا يمكن القفز خارج حدود الخريطة!',
    msg_jump_land_oob: 'مربع الهبوط خارج حدود الخريطة!',
    msg_jump_land_blocked: 'لا يمكن القفز هنا! مربع الهبوط مسدود.',
    profile_last_save: 'آخر حفظ آلي: {dt}',
    profile_autosave_on: 'الحفظ الآلي مفعّل',
    py_comment: '# ترجمة برنامج الروبوت إلى Python',
    hint_t1_fallback: 'تتبّع المسار بعينك من الروبوت إلى العلم 🏁 خطوة بخطوة، وجرّب زر «⏭️ خطوة» عند الحاجة.',
    hint_t2_loop: 'ابحث عن نمط حركي يتكرر عدة مرات وضعه داخل لبنة «كرر [N] مرات» لتوفير اللبنات.',
    hint_t2_time: 'استخدم «⏳ انتظار» أو «⌛ انتظر حتى يُفتح الطريق» لمزامنة العبور مع النبضة المناسبة.',
    hint_t2_elev: 'اصعد على المكعب المخطط وهو منخفض، واستخدم «⌛ انتظر حتى يُفتح الطريق» ليرتفع بك إلى السطح العلوي ثم ينزل بك للهدف.',
    hint_t2_fly: 'التقط المحرك النفاث 🚀 ثم استخدم «🛫 إقلاع / هبوط» للطيران فوق العوائق، واهبط فقط على منصة H المميزة.',
    hint_t2_branch: 'استعمل لبنات التفرع وتفعيل الزر أو التقاط المفتاح، ثم أعد استخدام نفس نمط المسار.',
    hint_t2_ai: 'جرّب «كرر حتى الهدف» مع شروط ذكية مثل «تقدم إن أمكن» و«إذا مسدود ⬅ يمين/يسار».',
    hint_t2_seq: 'قسّم الحل إلى مقاطع صغيرة: الوصول للأول، ثم الاستدارة، ثم المتابعة نحو العلم.',

    header_home: 'الرئيسية',
    header_share: 'مشاركة',
    welcome_badge: '🎓 إنتاج أكاديمية العبقري Genius Academy',
    welcome_title: 'مغامرة الروبوت المبرمج',
    welcome_desc: 'لعبة ألغاز تعليمية ثلاثية الأبعاد لتعلّم الخوارزميات والتفكير المنطقي باللبنات البرمجية. 8 عوالم و40 مرحلة مع ترجمة Python الحية وحفظ تلقائي مستقل لعدة مستخدمين على نفس الحاسوب!',
    welcome_f1: '60 مرحلة • 10 عوالم',
    welcome_f2: 'عرض 3D احترافي / 2D',
    welcome_f3: 'Python حي + محرر مراحل',
    welcome_f4: 'حسابات متعددة محلياً',
    welcome_auth_title: 'تسجيل الدخول أو إنشاء حساب',
    welcome_auth_sub: 'معلومات الدخول والتقدم تُحفظ في حاسوبك لتسمح بلعب عدة مستخدمين بشكل مستقل.',
    welcome_enter_btn: '🚀 ابدأ المغامرة',
    welcome_switch_btn: '🔄 تبديل الحساب',
    welcome_active_user: 'مسجّل الدخول حالياً:',

    share_btn_win: '📤 مشاركة إنجازي',
    share_title: '📤 مشاركة الإنجازات وتقييم التفكير',
    share_sub: 'حمّل بطاقة إنجاز احترافية (PNG) أو شارك المرحلة التي وصلت إليها والنجوم والأوسمة وتقييم تفكيرك!',
    share_dl_img: 'تحميل البطاقة (PNG)',
    share_copy_txt: 'نسخ نص المشاركة',
    share_native: 'مشاركة مباشرة',
    share_fb: 'مشاركة على Facebook',
    share_text_tpl: '🤖 إنجازي في لعبة «مغامرة الروبوت المبرمج» (Genius Academy):\n🏁 المرحلة التي وصلت إليها: {reached}/60\n⭐ النجوم: {stars}/180\n⚡ شارات الكفاءة: {fast}/60\n🏅 الأوسمة: {badges}/14\n🧠 مستوى التفكير: {tier} ({score}/100)\n{summary}',
    think_title: '🧠 تقييم مستوى التفكير الخوارزمي',
    think_score_lbl: 'الدرجة الكلية',
    think_p_prog: 'التقدّم والاستمرارية',
    think_p_code: 'إيجاز الكود (3⭐)',
    think_p_eff: 'كفاءة التنفيذ (⚡)',
    think_p_create: 'الأوسمة والإبداع',
    think_t1: 'مستكشف مبتدئ',
    think_t2: 'مبرمج واعد',
    think_t3: 'مفكّر منطقي',
    think_t4: 'محلّل خوارزميات',
    think_t5: 'معماري ذكي',
    think_t6: 'عبقري البرمجة 👑',
    think_s1: 'بداية رائعة! أكمل المراحل 1–5 لاكتساب أساسيات التتابع والحلقات.',
    think_s2: 'تقدّم ممتاز! جرّب حلقات التكرار لتقليص عدد اللبنات وحصد 3 نجوم.',
    think_s3: 'تفكير منطقي متين! استثمر الشروط وتجنّب الفحوصات الزائدة.',
    think_s4: 'مستوى متوازن ومبهر! تجمع بين اختصار الكود وكفاءة التنفيذ.',
    think_s5: 'مهارة متقدمة جداً! أتِح لنفسك تحدّي الدوال F1/F2 ومراحل التوقيت.',
    think_s6: 'أداء أسطوري! كود أنيق وكفاءة عالية تليق بعبقري من Genius Academy!',

    countries_title: '🌍 البلدان التي تمت زيارة اللعبة منها',
    countries_note: 'يتم التعرّف على البلد تلقائياً وعرض علمه دون تدخل اللاعب (مزامنة عالمية عبر Firebase عند التفعيل)',
    countries_set_lbl: 'اختر أو سجّل بلدك:',
    countries_add_btn: '➕ تسجيل',
    countries_empty: 'لا توجد زيارات مسجّلة بعد — اختر بلدك أعلاه.',
    countries_visits: '{n} زيارة',

    dev_title: '👨‍💻 معلومات عن مطوّر اللعبة',
    dev_academy: 'أكاديمية العبقري — Genius Academy',
    dev_author: 'عبد الكريم محمد الطاهر — Abdelkrim Mohamed Tahar',
    dev_role: 'تصميم وتطوير اللعبة • تعليم البرمجة والخوارزميات',
    dev_fb: 'زيارة صفحة Facebook',
  },

  fr: {
    doc_title: 'Aventure du Robot Programmeur — 60 niveaux',
    app_title: 'Robot Programmeur',
    app_subtitle: '60 niveaux • 10 mondes • F1/F2 • Python • Ascenseurs • Vol • 3D',
    mode_play: 'Jouer',
    mode_editor: 'Éditeur',
    mode_editor_short: 'Édit.',
    header_map: 'Carte',
    header_login: 'Connexion',
    guest_suffix: '(invité)',
    autosave_ok: '✓ Sauvé',
    autosave_saving: '⏳ Sauvegarde...',
    live_btn: 'live',
    sound_vol: 'Volume audio',
    music_off: '🎵 Musique : Désactivée',
    music_on: '🎵 Musique : Activée',

    hint_1: '💡 Indice (1/3)',
    hint_next: '💡 Suivant ({n}/3)',
    hint_hide: '💡 Masquer les indices',
    hint_label_1: 'Indice 1 (Idée)',
    hint_label_2: 'Indice 2 (Algorithme)',
    hint_label_3: 'Indice 3 (Solution idéale)',
    saved_sol_btn: '📂 Ma solution ({n} blocs)',
    back_editor: '↩️ Éditeur',
    world_label: 'Monde',
    level_badge: 'Niveau {id} / {total}',
    custom_world_badge: '🛠️ Niveau personnalisé',
    custom_level_badge: 'Éditeur',
    custom_level_desc: 'Programme le robot pour résoudre le puzzle que tu as créé !',
    custom_default_title: 'Mon niveau',

    hud_tick: 'Cycle',
    hud_gems: 'Gemmes',
    hud_key: 'Clé',
    hud_key_yes: '🔑 Oui',
    hud_key_no: '🔑 Non',
    hud_jump: 'Saut',
    hud_jump_ok: '🥾 Prêt',
    hud_jump_lock: '🔒 Verrouillé',
    hud_fly: 'Vol',
    hud_fly_air: '✈️ En vol',
    hud_fly_ready: '🚀 Prêt',
    hud_fly_none: '—',
    hud_ops: 'Ops ⚡',
    hud_blocks: 'Blocs 🧩',
    hud_breakdown: '<span>🧩 Code : <strong class="text-indigo-700">{used}</strong> / ≤ {par} blocs</span> <span class="opacity-40">•</span> <span>⚡ Exécution : <strong class="text-orange-700">{ops}</strong>{optPart} ops <span class="text-slate-500">({steps} mouv. + {checks} tests)</span></span>',

    view_3d: '🧊 3D Pro',
    view_2d: '▦ 2D Classique',
    cam_iso: '🎥 Iso',
    cam_top: '⬇️ Haut',
    cam_pov: '🤖 Robot',
    cam_pip: '👁️ Cam',
    cam_pov_badge: 'CAMÉRA ROBOT',
    pov_ahead: 'Devant',
    pov_edge: 'Bord',
    pov_road: 'Chemin',
    pov_wall: 'Mur',
    pov_pit: 'Eau',
    pov_goal: 'Drapeau',
    pov_gem: 'Gemme',
    pov_switch: 'Bouton',
    pov_laser: 'Laser',
    pov_key: 'Clé',
    pov_door: 'Porte',
    pov_portal: 'Portail',
    pov_ice: 'Glace',
    pov_cracked: 'Fissuré',
    pov_bridge: 'Pont',
    pov_spinner: 'Engrenage',
    pov_ilaser: 'Laser int.',
    pov_boots: 'Bottes',
    pov_elevator: 'Ascenseur',
    pov_high_deck: 'Plateforme haute',
    pov_jetpack: 'Jetpack',
    pov_landing: 'Aire d’atterrissage',

    btn_run: 'Lancer le programme',
    btn_stop: 'Arrêter',
    btn_step: '⏭️ Pas',
    btn_reset: '🔄 Réinit.',
    speed_slow: '🐢 Lent',
    speed_normal: '⚡ Normal',
    speed_fast: '🚀 Rapide',
    kbd_run: 'Lancer',
    kbd_step: 'Pas',
    kbd_reset: 'Réinit.',
    kbd_undo: 'Annuler',

    live_py_title: '</> Code Python en direct',
    py_modal_title: '</> Traduction en code Python',
    btn_copy: '📋 Copier',
    btn_copy_full: '📋 Copier le code',
    btn_copied: '✅ Copié !',
    btn_copy_fail: '⚠️ Échec',

    mview_both: '📱 Tout',
    mview_palette: '🧱 Blocs',
    mview_workspace: '📋 Programme',

    palette_title: '🧱 Bibliothèque de blocs',
    palette_all_shown: '🔓 Tout visible',
    palette_world: '🎯 Monde {w}',
    palette_locked_note: '🔒 {n} blocs avancés à débloquer — cliquer pour tout voir',
    tab_main: '📋 Principal',
    tab_f1: '🧩 F1',
    tab_f2: '🧬 F2',
    ws_total: 'Total :',
    btn_undo: '↩️ Annuler',
    btn_exit_container: '↩️ Quitter le bloc',
    btn_clear: '🗑️ Vider',
    trash_hint: '🗑️ Déposez un bloc ici pour le supprimer',
    bottom_drop: '➕ Glissez un bloc ici ou cliquez pour ajouter en bas (hors boucle)',
    ws_empty_main: 'Espace vide ! Glissez ou cliquez sur des blocs pour commencer.',
    ws_empty_f1: 'Fonction F1 vide ! Ajoutez des actions répétées puis appelez F1.',
    ws_empty_f2: 'Fonction F2 vide ! Ajoutez des instructions puis appelez F2.',
    container_hint_sel: '✨ Ciblé — cliquez ou glissez un bloc ici',
    container_hint_idle: 'Glissez des blocs ici ou cliquez pour sélectionner',
    lbl_repeat: '🔁 Répéter',
    lbl_times: 'fois',
    lbl_if: '❓ Si',
    lbl_if_else: '⚖️ Si',
    branch_then: '✅ Alors (si vrai) :',
    branch_else: '❎ Sinon (else) :',

    win_title: 'Bravo, programmeur !',
    win_replay: '🔄 Optimiser',
    win_next: 'Niveau suivant ➡️',
    win_back_editor: '🛠️ Retour éditeur',
    win_all_done: '👑 60 niveaux réussis !',
    win_dual: '👑 Maîtrise double ! Code le plus court (≤ {par} blocs) ET exécution optimale (≤ {opt} ops) ⚡ !',
    win_fast: '⚡ Exécution optimale (3 étoiles) ! ({ops} ops). Réduis à ≤ {par} blocs pour la maîtrise double.',
    win_par: '🏆 Code le plus court (3 étoiles) ! (≤ {par} blocs). Pour ⚡, exécute en ≤ {opt} ops (actuellement {ops}).',
    win_par_noopt: '🏆 Code le plus court (3 étoiles) ! (≤ {par} blocs).',
    win_good: '💡 Super ! Obtiens 3 étoiles avec ≤ {par} blocs OU ≤ {opt} ops.',
    win_stat_blocks: 'Taille du code (blocs)',
    win_stat_ops: 'Efficacité (opérations)',
    win_stat_opt_blocks: '(Idéal ≤ {par})',
    win_stat_opt_ops: '(Min ≤ {opt})',
    win_stat_detail: 'Détail réel : <span class="font-black text-slate-800">{steps}</span> mouv./rotations + <span class="font-black text-amber-700">{checks}</span> tests = <span class="font-black text-indigo-700">{ops}</span> ops',
    win_stat_rule: 'Double défi (3 étoiles) : code le plus court (≤ {par} blocs) <strong>OU</strong> exécution la plus rapide (≤ {opt} ops)',
    win_autosaved: '💾 Sauvegarde automatique{who} — vous pouvez aussi exporter un fichier .TBOT.',

    map_title: '🗺️ Carte des 10 mondes (60 niveaux)',
    map_sub: 'Tous les niveaux sont accessibles librement — récolte 180 étoiles !',
    map_saved: '💾 Sauvé',
    map_blocks_par: '🧩 ≤ {par} blocs',

    badges_title: '🏅 Badges et réussites',

    acc_title: 'Compte joueur',
    acc_sub: 'Sauvegarde automatique indépendante par joueur dans le navigateur',
    acc_tab_login: '🔑 Connexion',
    acc_tab_reg: '✨ Nouveau joueur',
    acc_saved_on_device: 'Comptes enregistrés sur cet appareil :',
    acc_username: 'Nom d’utilisateur',
    acc_username_reg: 'Nom d’utilisateur (affiché dans le jeu)',
    acc_password: 'Mot de passe',
    acc_password_reg: 'Mot de passe (4 caractères minimum)',
    acc_password_confirm: 'Confirmer le mot de passe',
    acc_login_btn: '🚀 Se connecter',
    acc_reg_btn: '✨ Créer le compte et activer la sauvegarde',
    acc_migrate: 'Transférer la progression et les niveaux créés vers ce compte',
    acc_guest_btn: 'Continuer en invité',
    acc_import_tbot: '💾 Importer .TBOT',
    acc_tbot_btn: '💾 Exporter / Importer .TBOT',
    acc_logout_btn: 'Déconnexion',
    acc_rename_lbl: 'Modifier le nom affiché :',
    acc_save_btn: 'Enregistrer',
    acc_change_pass: '🔒 Changer le mot de passe',
    acc_update_pass: 'Mettre à jour',
    acc_delete_link: '🗑️ Supprimer ce compte du navigateur',
    acc_delete_warn: 'Supprimer ce compte et ses données locales ? Exportez d’abord un fichier .TBOT par sécurité.',
    acc_delete_yes: 'Oui, supprimer',
    acc_badge_cloud: 'Compte Cloud (Firebase)',
    acc_badge_local: 'Compte local',
    acc_cloud_box_title: 'Connexion Cloud (Firebase)',
    acc_logged_out_msg: 'Déconnexion réussie. Votre progression est sauvegardée.',
    cloud_reset_btn: 'Envoyer le lien de réinitialisation',
    cloud_reset_sent: 'Lien de réinitialisation envoyé à votre e-mail.',
    avatar_title: 'Photo de profil',
    avatar_upload_btn: 'Importer',
    avatar_remove_btn: 'Retirer',
    avatar_updated: 'Photo de profil mise à jour.',
    avatar_removed: 'Photo de profil retirée.',
    avatar_invalid: 'Veuillez choisir une image valide.',
    avatar_too_large: 'Image trop volumineuse, choisissez une image plus petite.',
    avatar_crop_title: 'Recadrer la photo',
    avatar_crop_hint: 'Faites glisser l’image dans le cercle et zoomez pour ajuster',
    avatar_crop_zoom: 'Zoom',
    avatar_crop_rotate: 'Pivoter 90°',
    avatar_crop_reset: 'Réinitialiser',
    avatar_crop_save: 'Appliquer',
    avatar_crop_cancel: 'Annuler',
    acc_cancel: 'Annuler',
    acc_stat_levels: 'Niveaux',
    acc_stat_stars: 'Étoiles',
    acc_stat_fast: 'Efficacité ⚡',
    acc_stat_custom: 'Mes niveaux',
    ph_login_user: 'Votre nom d’utilisateur',
    ph_reg_user: 'Ex : Lucas',
    ph_old_pass: 'Mot de passe actuel',
    ph_new_pass: 'Nouveau',
    ph_confirm_pass: 'Confirmer',

    ed_title: '🛠️ Éditeur avancé (18 éléments + BFS + partage)',
    ed_sub: 'Choisis un outil, clique sur la grille, vérifie la solution, sauvegarde ou partage ton niveau !',
    ed_size: 'Grille {n}×{n}',
    ed_clear: '🧹 Vider',
    ed_check: '✅ Vérifier',
    ed_export: '📤 Exporter',
    ed_import: '📥 Importer',
    ed_share: '🔗 Lien de partage',
    ed_play: '▶️ Tester',
    ed_library: '📚 Mes niveaux :',
    ed_name_ph: 'Nom du niveau (ex : Labyrinthe)',
    ed_save: '💾 Enregistrer',
    ed_export_all: '📤 Tout exporter',
    ed_import_file: '📥 Importer fichier',
    ed_dl_json: '⬇️ Télécharger JSON',
    ed_copy_text: '📋 Copier',
    ed_apply_import: 'Importer',
    ed_close: 'Fermer',
    ed_empty_lib: 'Aucun niveau enregistré — créez un niveau ou importez un fichier JSON.',

    tbot_title: '💾 Sauvegarde, restauration et rapports (<span dir="ltr" class="font-mono text-emerald-700">.TBOT</span>)',
    tbot_sub: 'Sauvegardez la progression, fusionnez les fichiers ou comparez une classe.',
    tbot_merge_btn: '🔀 Fusionner (garder le meilleur)',
    tbot_replace_btn: '♻️ Remplacer tout',
    tbot_save_title: 'Exporter la progression',
    tbot_save_sub: 'Enregistre niveaux, étoiles, solutions (F1/F2) et nom.',
    tbot_student_lbl: 'Nom de l’élève / joueur :',
    tbot_student_ph: 'Ex : Nadia Benali',
    tbot_file_lbl: 'Nom du fichier :',
    tbot_include_custom: 'Inclure mes niveaux personnalisés',
    tbot_dl_btn: 'Télécharger .TBOT',
    tbot_imp_title: 'Restaurer ou fusionner un fichier',
    tbot_imp_sub: 'Fusion intelligente pour conserver le meilleur score.',
    tbot_drop_main: 'Glissez un fichier .TBOT ici',
    tbot_drop_sub: 'ou cliquez pour parcourir',
    tbot_teacher_title: '🏫 Mode enseignant : comparer les élèves',
    tbot_teacher_sub: 'Sélectionnez plusieurs fichiers .TBOT pour afficher un classement.',
    tbot_teacher_btn: '📊 Importer fichiers élèves',
    tbot_sols_title: '📜 Niveaux réussis et solutions sauvegardées',
    tbot_stat_done: 'Niveaux réussis',
    tbot_stat_fast: 'Badges ⚡',
    tbot_stat_stars: 'Total étoiles',
    tbot_stat_resume: 'Reprise',
    tbot_empty_sols: 'Aucun niveau réussi — terminez le niveau 1 pour sauvegarder votre solution !',
    tbot_open_sol: '📂 Charger la solution',
    tbot_th_student: 'Élève',
    tbot_th_levels: 'Niveaux',
    tbot_th_stars: 'Étoiles',
    tbot_th_badges: 'Badges',
    tbot_th_date: 'Date',

    guide_title: '📖 Guide de jeu et logique',
    guide_sub: 'Apprends les algorithmes, boucles, conditions, fonctions F1/F2 et le timing.',
    guide_c1_t: 'Glissez les blocs librement',
    guide_c1_d: 'Utilisez Si...Sinon, F1/F2 et Annuler/Rétablir (Ctrl+Z / Ctrl+Y) pour construire votre programme.',
    guide_c2_t: 'Trajectoire et Python en direct',
    guide_c2_d: 'Lancez (Space) ou pas à pas (S), et ouvrez </> live pour suivre le code Python surligné.',
    guide_c3_t: 'Indices progressifs et 3 étoiles',
    guide_c3_d: '3 niveaux d’indices pour apprendre sans révéler la réponse, et un double défi pour 180 étoiles !',
    guide_legend_title: '🗺️ Légende des éléments du plateau',
    lg_1_t: 'Objectif et gemmes',
    lg_1_d: 'Récoltez toutes les gemmes du niveau puis rejoignez le drapeau.',
    lg_2_t: 'Fossé et bottes de saut',
    lg_2_d: 'Le saut sert uniquement à traverser les fossés d’eau 🌊 (verrouillé sans les bottes 🥾).',
    lg_3_t: 'Détours bouton et clé',
    lg_3_d: 'Empruntez le détour pour activer le bouton (laser) ou prendre la clé (porte).',
    lg_4_t: 'Portail, glace, fragile',
    lg_4_d: 'Le portail téléporte, la glace fait glisser jusqu’au bout, et la dalle fragile s’effondre.',
    lg_5_t: 'Pont tournant',
    lg_5_d: 'Pivote de 90° à chaque cycle. Utilisez ⏳ Attendre pour l’aligner puis traversez !',
    lg_6_t: 'Engrenage tournant',
    lg_6_d: 'Fait tourner le robot de 90° à droite à l’entrée et à chaque ⏳ Attendre dessus.',
    lg_7_t: 'Laser intermittent',
    lg_7_d: 'Alterne entre fermé et ouvert à chaque cycle (impossible de sauter au-dessus).',
    lg_8_t: 'Blocs d’attente',
    lg_8_d: '« Attendre » passe 1 cycle ; « Attendre voie libre » patiente devant les obstacles temporels.',
    lg_9_t: 'Ascenseurs et plateformes hautes',
    lg_9_d: 'Le cube rayé monte et descend à chaque cycle pour atteindre l’étage supérieur puis redescendre.',
    lg_10_t: 'Jetpack et aire d’atterrissage',
    lg_10_d: 'Prenez le jetpack pour voler au-dessus des murs/eau/lasers et atterrissez uniquement sur H.',

    ph_reg_pass: 'Entrez un mot de passe',
    ph_reg_confirm: 'Confirmez le mot de passe',
    ph_tbot_file: 'Ex : progression_nadia',

    tt_account: 'Se connecter ou créer un compte joueur',
    tt_fast_badge: 'Badges d’efficacité',
    tt_tbot: 'Sauvegarder, restaurer et comparer en .TBOT',
    tt_live_py: 'Visionneuse Python synchronisée',
    tt_py_modal: 'Aperçu complet du code Python',
    tt_badges: 'Badges et réussites',
    tt_sound: 'Couper/activer le son',
    tt_audio_menu: 'Paramètres audio et musique',
    tt_zoom_in: 'Zoom avant',
    tt_zoom_out: 'Zoom arrière',
    tt_cam_iso: 'Vue isométrique 3D',
    tt_cam_top: 'Vue de dessus',
    tt_cam_pov: 'Ce que voit le robot (vue subjective)',
    tt_cam_pip: 'Afficher la mini caméra du robot',
    tt_ops_box: 'Opérations exécutées (mouv. + rotations + tests) / minimum',
    tt_blocks_box: 'Taille du code (blocs utilisés / objectif de blocs) — indépendant des opérations',
    tt_undo: 'Annuler (Ctrl+Z)',
    tt_redo: 'Rétablir (Ctrl+Y)',
    tt_show_pass: 'Afficher/masquer',

    msg_empty_prog: 'Ajoutez d’abord des blocs dans le programme principal !',
    msg_blocked: 'Le chemin devant le robot est bloqué ! 🧱⚡',
    msg_fell_pit: 'Le robot est tombé dans le fossé d’eau ! 🌊',
    msg_fell_ice: 'Le robot a glissé dans le fossé d’eau ! ❄️🌊',
    msg_got_key: 'Bravo ! Clé dorée récupérée 🔑 — les portes sont ouvertes.',
    msg_got_boots: 'Bottes de saut activées ! 🥾 Vous pouvez sauter les fossés.',
    msg_got_jetpack: 'Jetpack activé ! 🚀 Utilisez « Décoller / Atterrir » pour voler.',
    msg_fly_locked: 'Jetpack requis ! 🚀 Ramassez-le d’abord.',
    msg_fly_on: 'Décollage ! 🛫 Vous volez au-dessus des obstacles.',
    msg_fly_off: 'Atterrissage réussi sur la plateforme H ! 🛬',
    msg_land_pad_only: 'Impossible d’atterrir ici ! Visez la plateforme H 🛬.',
    msg_land_before_goal: 'Vous êtes encore en vol ! Atterrissez sur H 🛬 avant le drapeau.',
    msg_jump_flying: 'Vous volez déjà — avancez ou atterrissez d’abord !',
    msg_laser_off: 'Lasers désactivés ! ⚡✅',
    msg_laser_on: 'Lasers réactivés !',
    msg_missing_gems: 'Drapeau atteint, mais il manque des gemmes ! 💎 ({c}/{t})',
    msg_not_reached: 'Programme terminé avant le drapeau 🏁 — ajustez vos blocs !',
    msg_steps_done: 'Toutes les étapes du programme sont terminées.',
    msg_loaded_sol: '💾 Solution sauvegardée chargée ({n} blocs) — vous pouvez la lancer ou la modifier.',
    msg_loaded_draft: '📝 Brouillon restauré automatiquement — reprenez où vous étiez.',
    msg_restored_sol: '📂 Solution sauvegardée du niveau {id} restaurée !',
    msg_solvable: '✅ Niveau soluble ! Plus court chemin : {s} ops — estimation code : ≤ {p} blocs.',
    msg_jump_locked: 'Saut verrouillé ! 🥾 Prenez d’abord les bottes dans le détour.',
    msg_jump_water_only: 'Le saut sert uniquement aux fossés d’eau ! 🌊 Utilisez « Avancer » sur la route.',
    msg_jump_wall: 'Impossible de sauter par-dessus un mur ! 🧱',
    msg_jump_laser: 'Impossible de sauter au-dessus du laser actif ! ⚡',
    msg_jump_door: 'Impossible de sauter au-dessus d’une porte verrouillée ! 🔒',
    msg_jump_spinner: 'Saut désactivé sur un engrenage ! ⚙️ Avancez simplement dessus.',
    msg_jump_bridge: 'Saut désactivé sur un pont tournant ! 🌉 Utilisez ⏳ Attendre.',
    msg_jump_ilaser: 'Saut désactivé sur le laser intermittent ! ⚡ Utilisez ⏳ Attendre.',
    msg_jump_rot_from: 'Saut désactivé depuis une case tournante ! 🌉⚙️',
    msg_jump_rot_land: 'Saut désactivé vers une case tournante ! 🌉⚙️',
    msg_jump_oob: 'Impossible de sauter hors du plateau !',
    msg_jump_land_oob: 'Case d’atterrissage hors du plateau !',
    msg_jump_land_blocked: 'Atterrissage bloqué !',
    profile_last_save: 'Dernière sauvegarde : {dt}',
    profile_autosave_on: 'Sauvegarde auto active',
    py_comment: '# Traduction du programme robot en Python',
    hint_t1_fallback: 'Suivez le chemin des yeux du robot au drapeau 🏁 et testez « ⏭️ Pas ».',
    hint_t2_loop: 'Cherchez un motif répétitif et placez-le dans « Répéter [N] fois ».',
    hint_t2_time: 'Utilisez « ⏳ Attendre » ou « ⌛ Attendre voie libre » pour synchroniser.',
    hint_t2_elev: 'Montez sur l’ascenseur bas et utilisez « Attendre voie libre » pour monter puis descendre.',
    hint_t2_fly: 'Prenez le jetpack 🚀 puis utilisez « Décoller / Atterrir » pour voler et vous poser sur H.',
    hint_t2_branch: 'Passez par le détour pour le bouton ou la clé puis reprenez le trajet.',
    hint_t2_ai: 'Essayez « Répéter jusqu’au but » avec « Avancer si possible » et « Si bloqué ».',
    hint_t2_seq: 'Découpez le trajet en segments : avancer, tourner, puis continuer.',

    header_home: 'Accueil',
    header_share: 'Partager',
    welcome_badge: '🎓 Présenté par Genius Academy',
    welcome_title: 'Aventure du Robot Programmeur',
    welcome_desc: 'Un jeu éducatif 3D pour apprendre les algorithmes et la logique par blocs visuels. 8 mondes, 40 niveaux, Python en direct et comptes locaux multi-utilisateurs sur le même ordinateur !',
    welcome_f1: '60 niveaux • 10 mondes',
    welcome_f2: 'Vue 3D Pro / 2D',
    welcome_f3: 'Python live + Éditeur',
    welcome_f4: 'Multi-utilisateurs local',
    welcome_auth_title: 'Connexion ou création de compte',
    welcome_auth_sub: 'Les identifiants et progrès sont sauvegardés sur cet ordinateur pour permettre à plusieurs joueurs d’y jouer.',
    welcome_enter_btn: '🚀 Commencer l’aventure',
    welcome_switch_btn: '🔄 Changer de compte',
    welcome_active_user: 'Connecté en tant que :',

    share_btn_win: '📤 Partager mon score',
    share_title: '📤 Partager mes progrès et mon niveau de pensée',
    share_sub: 'Téléchargez une carte de réussite (PNG) ou partagez votre niveau, étoiles, badges et évaluation logique !',
    share_dl_img: 'Télécharger (PNG)',
    share_copy_txt: 'Copier le texte',
    share_native: 'Partager',
    share_fb: 'Facebook',
    share_text_tpl: '🤖 Mon score sur « Robot Programmeur » (Genius Academy) :\n🏁 Niveau atteint : {reached}/60\n⭐ Étoiles : {stars}/180\n⚡ Badges d’efficacité : {fast}/60\n🏅 Badges : {badges}/14\n🧠 Niveau de pensée : {tier} ({score}/100)\n{summary}',
    think_title: '🧠 Évaluation de la pensée algorithmique',
    think_score_lbl: 'Score global',
    think_p_prog: 'Progression',
    think_p_code: 'Concision (3⭐)',
    think_p_eff: 'Efficacité (⚡)',
    think_p_create: 'Badges & Créativité',
    think_t1: 'Explorateur débutant',
    think_t2: 'Apprenti codeur',
    think_t3: 'Penseur logique',
    think_t4: 'Analyste algorithmique',
    think_t5: 'Architecte malin',
    think_t6: 'Génie du code 👑',
    think_s1: 'Beau départ ! Terminez les niveaux 1–5 pour maîtriser séquences et boucles.',
    think_s2: 'En progrès ! Utilisez des boucles pour réduire les blocs et viser 3 étoiles.',
    think_s3: 'Solide base logique ! Exploitez les conditions sans tests inutiles.',
    think_s4: 'Très bel équilibre entre code court et exécution efficace !',
    think_s5: 'Niveau avancé ! Perfectionnez F1/F2 et les énigmes de timing.',
    think_s6: 'Maîtrise exceptionnelle ! Digne d’un génie de Genius Academy !',

    countries_title: '🌍 Pays ayant visité le jeu',
    countries_note: 'Détection automatique du pays et drapeau réel sans intervention du joueur (synchro mondiale via Firebase)',
    countries_set_lbl: 'Choisir ou enregistrer votre pays :',
    countries_add_btn: '➕ Ajouter',
    countries_empty: 'Aucune visite enregistrée — sélectionnez votre pays ci-dessus.',
    countries_visits: '{n} visites',

    dev_title: '👨‍💻 À propos du développeur',
    dev_academy: 'أكاديمية العبقري — Genius Academy',
    dev_author: 'عبد الكريم محمد الطاهر — Abdelkrim Mohamed Tahar',
    dev_role: 'Conception et développement • Éducation au code',
    dev_fb: 'Visiter la page Facebook',
  },

  en: {
    doc_title: 'Programmer Robot Adventure — 60 Levels',
    app_title: 'Programmer Robot',
    app_subtitle: '60 levels • 10 worlds • F1/F2 • Live Python • Elevators • Flight • 3D',
    mode_play: 'Play',
    mode_editor: 'Level Editor',
    mode_editor_short: 'Editor',
    header_map: 'Map',
    header_login: 'Sign In',
    guest_suffix: '(guest)',
    autosave_ok: '✓ Saved',
    autosave_saving: '⏳ Saving...',
    live_btn: 'live',
    sound_vol: 'Sound volume',
    music_off: '🎵 Music: Off',
    music_on: '🎵 Music: On',

    hint_1: '💡 Hint (1/3)',
    hint_next: '💡 Next ({n}/3)',
    hint_hide: '💡 Hide hints',
    hint_label_1: 'Hint 1 (Idea)',
    hint_label_2: 'Hint 2 (Algorithm)',
    hint_label_3: 'Hint 3 (Optimal hint)',
    saved_sol_btn: '📂 My solution ({n} blocks)',
    back_editor: '↩️ Editor',
    world_label: 'World',
    level_badge: 'Level {id} / {total}',
    custom_world_badge: '🛠️ Custom Level',
    custom_level_badge: 'Editor',
    custom_level_desc: 'Program the robot to solve the puzzle you designed!',
    custom_default_title: 'My Custom Level',

    hud_tick: 'Tick',
    hud_gems: 'Gems',
    hud_key: 'Key',
    hud_key_yes: '🔑 Yes',
    hud_key_no: '🔑 No',
    hud_jump: 'Jump',
    hud_jump_ok: '🥾 Ready',
    hud_jump_lock: '🔒 Locked',
    hud_fly: 'Flight',
    hud_fly_air: '✈️ Flying',
    hud_fly_ready: '🚀 Ready',
    hud_fly_none: '—',
    hud_ops: 'Ops ⚡',
    hud_blocks: 'Blocks 🧩',
    hud_breakdown: '<span>🧩 Code: <strong class="text-indigo-700">{used}</strong> / ≤ {par} blocks</span> <span class="opacity-40">•</span> <span>⚡ Exec: <strong class="text-orange-700">{ops}</strong>{optPart} ops <span class="text-slate-500">({steps} moves + {checks} checks)</span></span>',

    view_3d: '🧊 3D Pro',
    view_2d: '▦ 2D Classic',
    cam_iso: '🎥 Tilt',
    cam_top: '⬇️ Top',
    cam_pov: '🤖 Robot',
    cam_pip: '👁️ Eye',
    cam_pov_badge: 'ROBOT EYE',
    pov_ahead: 'Ahead',
    pov_edge: 'Edge',
    pov_road: 'Path',
    pov_wall: 'Wall',
    pov_pit: 'Water',
    pov_goal: 'Goal Flag',
    pov_gem: 'Gem',
    pov_switch: 'Switch',
    pov_laser: 'Laser',
    pov_key: 'Key',
    pov_door: 'Door',
    pov_portal: 'Portal',
    pov_ice: 'Ice',
    pov_cracked: 'Cracked',
    pov_bridge: 'Bridge',
    pov_spinner: 'Spinner',
    pov_ilaser: 'Timer Laser',
    pov_boots: 'Jump Boots',
    pov_elevator: 'Elevator',
    pov_high_deck: 'High Deck',
    pov_jetpack: 'Jetpack',
    pov_landing: 'Landing Pad',

    btn_run: 'Run Program',
    btn_stop: 'Stop',
    btn_step: '⏭️ Step',
    btn_reset: '🔄 Reset',
    speed_slow: '🐢 Slow',
    speed_normal: '⚡ Normal',
    speed_fast: '🚀 Fast',
    kbd_run: 'Run',
    kbd_step: 'Step',
    kbd_reset: 'Reset',
    kbd_undo: 'Undo',

    live_py_title: '</> Live Python Code',
    py_modal_title: '</> Blocks Translated to Python',
    btn_copy: '📋 Copy',
    btn_copy_full: '📋 Copy Code',
    btn_copied: '✅ Copied!',
    btn_copy_fail: '⚠️ Failed',

    mview_both: '📱 Both',
    mview_palette: '🧱 Blocks',
    mview_workspace: '📋 Program',

    palette_title: '🧱 Block Palette',
    palette_all_shown: '🔓 All shown',
    palette_world: '🎯 World {w}',
    palette_locked_note: '🔒 {n} advanced blocks locked — click to show all',
    tab_main: '📋 Main',
    tab_f1: '🧩 F1',
    tab_f2: '🧬 F2',
    ws_total: 'Total:',
    btn_undo: '↩️ Undo',
    btn_exit_container: '↩️ Exit block',
    btn_clear: '🗑️ Clear',
    trash_hint: '🗑️ Drop block here to delete',
    bottom_drop: '➕ Drag a block here or click to append at bottom (outside loop)',
    ws_empty_main: 'Workspace is empty! Drag or click blocks to start coding.',
    ws_empty_f1: 'Function F1 is empty! Add reusable commands then call F1.',
    ws_empty_f2: 'Function F2 is empty! Add helper commands then call F2.',
    container_hint_sel: '✨ Selected — click or drag a block here',
    container_hint_idle: 'Drag blocks here or click to target this section',
    lbl_repeat: '🔁 Repeat',
    lbl_times: 'times',
    lbl_if: '❓ If',
    lbl_if_else: '⚖️ If',
    branch_then: '✅ Then (if true):',
    branch_else: '❎ Else:',

    win_title: 'Awesome, Coder!',
    win_replay: '🔄 Optimize',
    win_next: 'Next Level ➡️',
    win_back_editor: '🛠️ Back to Editor',
    win_all_done: '👑 All 60 levels cleared!',
    win_dual: '👑 Dual Mastery! Shortest code (≤ {par} blocks) AND optimal execution (≤ {opt} ops) ⚡!',
    win_fast: '⚡ Optimal execution (3 stars)! ({ops} ops). Shrink code to ≤ {par} blocks for dual mastery.',
    win_par: '🏆 Shortest code (3 stars)! (≤ {par} blocks). For ⚡, run in ≤ {opt} ops (currently {ops}).',
    win_par_noopt: '🏆 Shortest code (3 stars)! (≤ {par} blocks).',
    win_good: '💡 Great job! Earn 3 stars with ≤ {par} blocks OR ≤ {opt} ops.',
    win_stat_blocks: 'Code Size (Blocks)',
    win_stat_ops: 'Efficiency (Operations)',
    win_stat_opt_blocks: '(Par ≤ {par})',
    win_stat_opt_ops: '(Min ≤ {opt})',
    win_stat_detail: 'Actual ops: <span class="font-black text-slate-800">{steps}</span> moves/turns + <span class="font-black text-amber-700">{checks}</span> checks = <span class="font-black text-indigo-700">{ops}</span> ops',
    win_stat_rule: 'Dual challenge (3 stars): shortest code (≤ {par} blocks) <strong>OR</strong> fastest execution (≤ {opt} ops)',
    win_autosaved: '💾 Auto-saved{who} — you can also export a .TBOT backup file.',

    map_title: '🗺️ Ten Worlds Map (60 Levels)',
    map_sub: 'All levels are unlocked to try right away — collect 180 stars!',
    map_saved: '💾 Saved',
    map_blocks_par: '🧩 ≤ {par} blocks',

    badges_title: '🏅 Badges & Achievements',

    acc_title: 'Player Account',
    acc_sub: 'Separate auto-save per player in this browser',
    acc_tab_login: '🔑 Sign In',
    acc_tab_reg: '✨ New Player',
    acc_saved_on_device: 'Saved accounts on this device (click to fill):',
    acc_username: 'Username',
    acc_username_reg: 'Username (shown in game & exports)',
    acc_password: 'Password',
    acc_password_reg: 'Password (at least 4 characters)',
    acc_password_confirm: 'Confirm password',
    acc_login_btn: '🚀 Sign in',
    acc_reg_btn: '✨ Create account & enable auto-save',
    acc_migrate: 'Transfer current progress and custom levels to this account',
    acc_guest_btn: 'Continue as guest',
    acc_import_tbot: '💾 Import .TBOT',
    acc_tbot_btn: '💾 Export / Import .TBOT',
    acc_logout_btn: 'Sign out',
    acc_rename_lbl: 'Update display name:',
    acc_save_btn: 'Save',
    acc_change_pass: '🔒 Change password',
    acc_update_pass: 'Update password',
    acc_delete_link: '🗑️ Delete this account from browser',
    acc_delete_warn: 'Delete this account and its local data? Export a .TBOT file first if you want a backup.',
    acc_delete_yes: 'Yes, delete account',
    acc_badge_cloud: 'Cloud Account (Firebase)',
    acc_badge_local: 'Local Account',
    acc_cloud_box_title: 'Firebase Cloud Sign-In',
    acc_logged_out_msg: 'Signed out cleanly. Your progress is saved.',
    cloud_reset_btn: 'Send password reset email',
    cloud_reset_sent: 'Password reset link sent to your email.',
    avatar_title: 'Profile Picture',
    avatar_upload_btn: 'Upload Photo',
    avatar_remove_btn: 'Remove',
    avatar_updated: 'Profile picture updated.',
    avatar_removed: 'Profile picture removed.',
    avatar_invalid: 'Please select a valid image file.',
    avatar_too_large: 'Image is too large, please choose a smaller one.',
    avatar_crop_title: 'Adjust Photo Crop',
    avatar_crop_hint: 'Drag the photo inside the circle and zoom to frame it',
    avatar_crop_zoom: 'Zoom',
    avatar_crop_rotate: 'Rotate 90°',
    avatar_crop_reset: 'Reset',
    avatar_crop_save: 'Apply Photo',
    avatar_crop_cancel: 'Cancel',
    acc_cancel: 'Cancel',
    acc_stat_levels: 'Levels',
    acc_stat_stars: 'Stars',
    acc_stat_fast: 'Fast ⚡',
    acc_stat_custom: 'My Levels',
    ph_login_user: 'Enter your username',
    ph_reg_user: 'e.g. Alex',
    ph_old_pass: 'Current password',
    ph_new_pass: 'New',
    ph_confirm_pass: 'Confirm',

    ed_title: '🛠️ Advanced Level Editor (18 items + BFS + Share)',
    ed_sub: 'Pick a tool, click on the grid, verify solvability, save locally or share via link!',
    ed_size: '{n}×{n} Grid',
    ed_clear: '🧹 Clear',
    ed_check: '✅ Check',
    ed_export: '📤 Export',
    ed_import: '📥 Import',
    ed_share: '🔗 Share Link',
    ed_play: '▶️ Test Level',
    ed_library: '📚 My Levels:',
    ed_name_ph: 'Level name (e.g. Gear Maze)',
    ed_save: '💾 Save Level',
    ed_export_all: '📤 Export All',
    ed_import_file: '📥 Import File',
    ed_dl_json: '⬇️ Download JSON',
    ed_copy_text: '📋 Copy Text',
    ed_apply_import: 'Apply Import',
    ed_close: 'Close',
    ed_empty_lib: 'No saved levels yet — design one and save, or import a JSON level pack.',

    tbot_title: '💾 Save, Restore & Reports (<span dir="ltr" class="font-mono text-emerald-700">.TBOT</span>)',
    tbot_sub: 'Back up solved levels, merge saves, or compare a whole classroom.',
    tbot_merge_btn: '🔀 Merge (keep best)',
    tbot_replace_btn: '♻️ Replace all',
    tbot_save_title: 'Export Progress',
    tbot_save_sub: 'Saves levels, stars, solutions (F1/F2) & name.',
    tbot_student_lbl: 'Student / player name:',
    tbot_student_ph: 'e.g. Sarah Ali',
    tbot_file_lbl: 'Save file name:',
    tbot_include_custom: 'Include my custom levels in the file',
    tbot_dl_btn: 'Download .TBOT',
    tbot_imp_title: 'Restore or Merge Save',
    tbot_imp_sub: 'Smart merge keeps the best result for every level.',
    tbot_drop_main: 'Drag a .TBOT file here',
    tbot_drop_sub: 'or click to browse your device',
    tbot_teacher_title: '🏫 Teacher Mode: Compare Students',
    tbot_teacher_sub: 'Select multiple .TBOT files to view a sorted leaderboard.',
    tbot_teacher_btn: '📊 Import Student Files',
    tbot_sols_title: '📜 Completed Levels & Saved Solutions',
    tbot_stat_done: 'Completed',
    tbot_stat_fast: 'Fast Badges ⚡',
    tbot_stat_stars: 'Total Stars',
    tbot_stat_resume: 'Resume At',
    tbot_empty_sols: 'No completed levels yet — finish level 1 to save your solution automatically!',
    tbot_open_sol: '📂 Open Solution',
    tbot_th_student: 'Student',
    tbot_th_levels: 'Levels',
    tbot_th_stars: 'Stars',
    tbot_th_badges: 'Badges',
    tbot_th_date: 'Date',

    guide_title: '📖 Guide & Logic Programming',
    guide_sub: 'Learn algorithms, loops, conditionals, F1/F2 functions, and timing step by step.',
    guide_c1_t: 'Drag blocks & undo freely',
    guide_c1_d: 'Use If...Else, F1/F2, and Undo/Redo (Ctrl+Z / Ctrl+Y) to build algorithms safely.',
    guide_c2_t: 'Path trail & Live Python',
    guide_c2_d: 'Run (Space) or Step (S), and open </> live to watch Python lines highlight in sync.',
    guide_c3_t: '3-level hints & 3 stars',
    guide_c3_d: 'Progressive hints guide without spoiling, and dual challenges reward shortest code or fastest execution!',
    guide_legend_title: '🗺️ Board Elements Legend',
    lg_1_t: 'Goal & Gems',
    lg_1_d: 'Collect every gem in the level before reaching the flag.',
    lg_2_t: 'Water Gap & Jump Boots',
    lg_2_d: 'Jumping is strictly for crossing water gaps 🌊 (locked until you pick up 🥾).',
    lg_3_t: 'Switch & Key Branches',
    lg_3_d: 'Take side branches to toggle the switch (lasers off) or grab the key (doors open).',
    lg_4_t: 'Portal, Ice & Cracked',
    lg_4_d: 'Portals teleport instantly, ice slides to the end, and cracked tiles collapse behind you.',
    lg_5_t: 'Rotating Bridge',
    lg_5_d: 'Rotates 90° every tick. Use ⏳ Wait to align it before crossing!',
    lg_6_t: 'Rotating Gear',
    lg_6_d: 'Turns the robot 90° right when stepping on it and on every ⏳ Wait.',
    lg_7_t: 'Timed Laser',
    lg_7_d: 'Toggles between closed and open every tick (cannot jump over it).',
    lg_8_t: 'Wait Blocks',
    lg_8_d: '"Wait" advances 1 tick; "Wait until open" waits automatically before timed obstacles.',
    lg_9_t: 'Elevators & High Decks',
    lg_9_d: 'Striped lift cubes rise and lower each tick to carry the robot up to the sky deck and back down.',
    lg_10_t: 'Jetpack & Landing Pad',
    lg_10_d: 'Grab the jetpack to fly over walls, water & lasers, and land only on marked H pads.',

    ph_reg_pass: 'Enter a password',
    ph_reg_confirm: 'Re-enter password',
    ph_tbot_file: 'e.g. alex_progress',

    tt_account: 'Sign in or create a player account',
    tt_fast_badge: 'Efficiency badges',
    tt_tbot: 'Save, restore & compare .TBOT files',
    tt_live_py: 'Live synced Python viewer',
    tt_py_modal: 'Full Python code preview',
    tt_badges: 'Badges & achievements',
    tt_sound: 'Mute/unmute sound',
    tt_audio_menu: 'Audio & music settings',
    tt_zoom_in: 'Zoom in',
    tt_zoom_out: 'Zoom out',
    tt_cam_iso: 'Tilted 3D view',
    tt_cam_top: 'Top-down view',
    tt_cam_pov: 'First-person robot eye view',
    tt_cam_pip: 'Toggle mini robot eye camera PiP',
    tt_ops_box: 'Executed operations (moves + turns + condition checks) / minimum',
    tt_blocks_box: 'Code size (current blocks / optimal block par) — independent from ops',
    tt_undo: 'Undo (Ctrl+Z)',
    tt_redo: 'Redo (Ctrl+Y)',
    tt_show_pass: 'Show/hide',

    msg_empty_prog: 'Add some blocks to the main program first!',
    msg_blocked: 'The path ahead is blocked! 🧱⚡',
    msg_fell_pit: 'The robot fell into the water gap! 🌊',
    msg_fell_ice: 'The robot slid into the water gap! ❄️🌊',
    msg_got_key: 'Nice! Golden key collected 🔑 — locked doors are now open.',
    msg_got_boots: 'Jump boots activated! 🥾 You can now jump over water gaps.',
    msg_got_jetpack: 'Jetpack activated! 🚀 Use "Take Off / Land" to fly over obstacles.',
    msg_fly_locked: 'No jetpack yet! 🚀 Pick up the jetpack first.',
    msg_fly_on: 'Liftoff! 🛫 You are now flying over walls, water & lasers.',
    msg_fly_off: 'Touched down safely on the landing pad! 🛬',
    msg_land_pad_only: 'Cannot land here! Only land on a marked H pad 🛬.',
    msg_land_before_goal: 'You are still airborne! Land on an H pad 🛬 before reaching the goal.',
    msg_jump_flying: 'Already flying — move forward or land on an H pad first!',
    msg_laser_off: 'Laser gates disabled! ⚡✅',
    msg_laser_on: 'Lasers turned back on!',
    msg_missing_gems: 'Reached the flag, but some gems are missing! 💎 ({c}/{t})',
    msg_not_reached: 'Program ended before reaching the flag 🏁 — adjust your blocks!',
    msg_steps_done: 'All program steps finished.',
    msg_loaded_sol: '💾 Loaded your saved solution ({n} blocks) — run or edit it anytime.',
    msg_loaded_draft: '📝 Restored your auto-saved draft — pick up where you left off.',
    msg_restored_sol: '📂 Restored your saved solution for level {id}!',
    msg_solvable: '✅ Level is solvable! Shortest path: {s} ops — estimated par: ≤ {p} blocks.',
    msg_jump_locked: 'Jumping is locked! 🥾 Pick up the jump boots in the side branch first.',
    msg_jump_water_only: 'Jumping is only for water gaps! 🌊 Use "Move forward" on normal roads.',
    msg_jump_wall: 'Cannot jump over a wall! 🧱',
    msg_jump_laser: 'Cannot jump over an active laser! ⚡ Toggle the switch first.',
    msg_jump_door: 'Cannot jump over a locked door! 🔒 Grab the key first.',
    msg_jump_spinner: 'Jumping is disabled on gears! ⚙️ Walk across directly.',
    msg_jump_bridge: 'Jumping is disabled on rotating bridges! 🌉 Use ⏳ Wait to time it.',
    msg_jump_ilaser: 'Jumping is disabled on timed lasers! ⚡ Use ⏳ Wait to cross.',
    msg_jump_rot_from: 'Jumping is disabled from rotating tiles! 🌉⚙️',
    msg_jump_rot_land: 'Jumping is disabled onto rotating tiles! 🌉⚙️',
    msg_jump_oob: 'Cannot jump outside the board!',
    msg_jump_land_oob: 'Landing tile is outside the board!',
    msg_jump_land_blocked: 'Cannot jump here! Landing tile is blocked.',
    profile_last_save: 'Last auto-save: {dt}',
    profile_autosave_on: 'Auto-save enabled',
    py_comment: '# Robot program translated to Python',
    hint_t1_fallback: 'Trace the path from the robot to the flag 🏁 and try "⏭️ Step".',
    hint_t2_loop: 'Look for a repeating pattern and wrap it in a "Repeat [N] times" loop.',
    hint_t2_time: 'Use "⏳ Wait" or "⌛ Wait until open" to sync with timed obstacles.',
    hint_t2_elev: 'Step onto a lowered elevator, wait until aligned to ride up to the sky deck, then descend.',
    hint_t2_fly: 'Grab the jetpack 🚀, toggle flight to soar over obstacles, and land only on marked H pads.',
    hint_t2_branch: 'Take the side branch for the switch or key, then continue to the goal.',
    hint_t2_ai: 'Try "Repeat until goal" with "Move if open" and "If blocked ⬅ right/left".',
    hint_t2_seq: 'Break the solution into chunks: move, turn, then keep going toward the flag.',

    header_home: 'Home',
    header_share: 'Share',
    welcome_badge: '🎓 Presented by Genius Academy',
    welcome_title: 'Programmer Robot Adventure',
    welcome_desc: 'A 3D educational puzzle game teaching algorithms and logical thinking through visual blocks. 8 worlds, 40 levels, live Python translation, and multi-user local accounts on the same PC!',
    welcome_f1: '60 Levels • 10 Worlds',
    welcome_f2: 'Pro 3D / 2D View',
    welcome_f3: 'Live Python + Editor',
    welcome_f4: 'Multi-User Local Saves',
    welcome_auth_title: 'Sign In or Create Account',
    welcome_auth_sub: 'Credentials & progress are stored on this computer so multiple players can share it independently.',
    welcome_enter_btn: '🚀 Start Adventure',
    welcome_switch_btn: '🔄 Switch Account',
    welcome_active_user: 'Signed in as:',

    share_btn_win: '📤 Share Achievement',
    share_title: '📤 Share Progress & Thinking Level',
    share_sub: 'Download a polished achievement card (PNG) or share your level, stars, badges, and thinking score!',
    share_dl_img: 'Download Card (PNG)',
    share_copy_txt: 'Copy Share Text',
    share_native: 'Share',
    share_fb: 'Share on Facebook',
    share_text_tpl: '🤖 My progress in Programmer Robot Adventure (Genius Academy):\n🏁 Level Reached: {reached}/60\n⭐ Stars: {stars}/180\n⚡ Efficiency Badges: {fast}/60\n🏅 Achievement Badges: {badges}/14\n🧠 Thinking Level: {tier} ({score}/100)\n{summary}',
    think_title: '🧠 Algorithmic Thinking Evaluation',
    think_score_lbl: 'Overall Score',
    think_p_prog: 'Progression',
    think_p_code: 'Code Concision (3⭐)',
    think_p_eff: 'Execution Speed (⚡)',
    think_p_create: 'Badges & Creativity',
    think_t1: 'Explorer Beginner',
    think_t2: 'Promising Coder',
    think_t3: 'Logical Thinker',
    think_t4: 'Algorithm Analyst',
    think_t5: 'Smart Architect',
    think_t6: 'Coding Genius 👑',
    think_s1: 'Great start! Finish levels 1–5 to master sequences and loops.',
    think_s2: 'Steady progress! Use repeat loops to reduce blocks for 3 stars.',
    think_s3: 'Strong logic foundation! Use smart conditionals with fewer wasted checks.',
    think_s4: 'Awesome balance between concise code and efficient execution!',
    think_s5: 'Advanced skills! Challenge yourself with F1/F2 functions and timing puzzles.',
    think_s6: 'Master-level coding! Elegant and fast — true Genius Academy material!',

    countries_title: '🌍 Countries Visiting This Game',
    countries_note: 'Automatic country detection & real flags with zero player input (global sync via Firebase when enabled)',
    countries_set_lbl: 'Select or record your country:',
    countries_add_btn: '➕ Record',
    countries_empty: 'No visits recorded yet — select your country above.',
    countries_visits: '{n} visits',

    dev_title: '👨‍💻 About the Developer',
    dev_academy: 'أكاديمية العبقري — Genius Academy',
    dev_author: 'عبد الكريم محمد الطاهر — Abdelkrim Mohamed Tahar',
    dev_role: 'Game Design & Development • Coding Education',
    dev_fb: 'Visit Facebook Page',
  },
};

const I18N_WORLDS = {
  fr: {
    1: 'Monde 1 : Bases du mouvement',
    2: 'Monde 2 : Puissance des boucles',
    3: 'Monde 3 : Sauts, gemmes et détours',
    4: 'Monde 4 : Logique et IA',
    5: 'Monde 5 : Boutons, clés et portails',
    6: 'Monde 6 : Fonctions et défis',
    7: 'Monde 7 : Timing et ponts tournants',
    8: 'Monde 8 : Engrenages et temps',
    9: 'Monde 9 : Ascenseurs et plateformes',
    10: 'Monde 10 : Vol et Jetpack',
  },
  en: {
    1: 'World 1: Movement Basics',
    2: 'World 2: Power of Loops',
    3: 'World 3: Jumps, Gems & Branches',
    4: 'World 4: Logic & AI',
    5: 'World 5: Switches, Keys & Portals',
    6: 'World 6: Functions & Challenges',
    7: 'World 7: Timing & Rotating Bridges',
    8: 'World 8: Gears & Time Maze',
    9: 'World 9: Elevators & High Decks',
    10: 'World 10: Jetpack Flight & Helipads',
  },
};

const I18N_BADGES = {
  fr: {
    first_win: ['Jeune programmeur', 'Terminez votre premier niveau.'],
    starter_hero: ['Héros du départ', 'Terminez tout le Monde 1 (1–5).'],
    loop_master: ['Maître des boucles', 'Terminez tout le Monde 2 (6–10).'],
    gem_hunter: ['Chasseur de gemmes', 'Terminez tout le Monde 3 (11–15).'],
    ai_mind: ['Esprit algorithmique', 'Terminez tout le Monde 4 (16–20).'],
    portal_walker: ['Voyageur dimensionnel', 'Terminez tout le Monde 5 (21–25).'],
    func_master: ['Architecte des fonctions', 'Terminez tout le Monde 6 (26–30).'],
    time_lord: ['Maître du temps', 'Terminez tout le Monde 7 (31–35).'],
    editor_creator: ['Créateur de mondes', 'Sauvegardez ou testez un niveau créé.'],
    speed_demon: ['Ingénieur efficace', 'Obtenez le badge ⚡ dans 10 niveaux.'],
    perfectionist: ['Précision parfaite', 'Obtenez 3 étoiles dans 15 niveaux.'],
    grand_master: ['Légende du code', 'Terminez tout le Monde 8 (36–40).'],
    elevator_master: ['Ingénieur ascenseurs', 'Terminez tout le Monde 9 (41–50).'],
    sky_pilot: ['Pilote du ciel', 'Terminez tout le Monde 10 (51–60).'],
  },
  en: {
    first_win: ['Rising Coder', 'Complete your first level.'],
    starter_hero: ['Launch Hero', 'Clear all of World 1 (1–5).'],
    loop_master: ['Loop Master', 'Clear all of World 2 (6–10).'],
    gem_hunter: ['Gem Hunter', 'Clear all of World 3 (11–15).'],
    ai_mind: ['Algorithmic Mind', 'Clear all of World 4 (16–20).'],
    portal_walker: ['Portal Walker', 'Clear all of World 5 (21–25).'],
    func_master: ['Function Architect', 'Clear all of World 6 (26–30).'],
    time_lord: ['Time Lord', 'Clear all of World 7 (31–35).'],
    editor_creator: ['World Builder', 'Save or test a custom level.'],
    speed_demon: ['Efficiency Engineer', 'Earn the ⚡ badge in 10 levels.'],
    perfectionist: ['Perfectionist', 'Earn 3 stars in 15 levels.'],
    grand_master: ['Coding Legend', 'Clear all of World 8 (36–40).'],
    elevator_master: ['Elevator Engineer', 'Clear all of World 9 (41–50).'],
    sky_pilot: ['Sky Pilot', 'Clear all of World 10 (51–60).'],
  },
};

const I18N_PALETTE_GROUPS = {
  fr: ['🚀 Mouvement', '🧠 Logique et conditions', '⚡ Actions et timing', '🔁 Boucles et fonctions'],
  en: ['🚀 Motion', '🧠 Logic & Conditions', '⚡ Actions & Timing', '🔁 Loops & Functions'],
};

const I18N_BLOCKS = {
  fr: {
    move_forward: '⬆️ Avancer',
    turn_left: '↺ Tourner à gauche',
    turn_right: '↻ Tourner à droite',
    jump_forward: '🦘 Sauter en avant',
    move_if_possible: '🧭 Avancer si possible',
    if_blocked_right: '↪️ Si bloqué ⬅ droite',
    if_blocked_left: '↩️ Si bloqué ⬅ gauche',
    if_pit_jump: '🌊 Si fossé ⬅ sauter',
    if_cond: '❓ Si [condition]',
    if_else: '⚖️ Si [condition] ... sinon',
    toggle_switch: '🔘 Activer le bouton',
    wait: '⏳ Attendre (1 cycle)',
    wait_until_open: '⌛ Attendre voie libre',
    repeat: '🔁 Répéter [N] fois',
    repeat_until_goal: '🎯 Répéter jusqu’au but',
    call_f1: '🧩 Appeler F1',
    call_f2: '🧬 Appeler F2',
    fly_toggle: '🛫 Décoller / Atterrir',
  },
  en: {
    move_forward: '⬆️ Move forward',
    turn_left: '↺ Turn left',
    turn_right: '↻ Turn right',
    jump_forward: '🦘 Jump forward',
    move_if_possible: '🧭 Move if open',
    if_blocked_right: '↪️ If blocked ⬅ right',
    if_blocked_left: '↩️ If blocked ⬅ left',
    if_pit_jump: '🌊 If gap ⬅ jump',
    if_cond: '❓ If [condition]',
    if_else: '⚖️ If [condition] ... else',
    toggle_switch: '🔘 Toggle switch',
    wait: '⏳ Wait (1 tick)',
    wait_until_open: '⌛ Wait until open',
    repeat: '🔁 Repeat [N] times',
    repeat_until_goal: '🎯 Repeat until goal',
    call_f1: '🧩 Call F1',
    call_f2: '🧬 Call F2',
    fly_toggle: '🛫 Take Off / Land',
  },
};

const I18N_CONDS = {
  fr: {
    on_switch: 'Sur un bouton 🔘',
    on_spinner: 'Sur un engrenage ⚙️',
    blocked: 'Chemin bloqué 🧱',
    wall_ahead: 'Mur devant 🧱',
    pit: 'Fossé devant 🌊',
    path_open: 'Voie libre ✅',
    gem_ahead: 'Gemme devant 💎',
    has_key: 'Clé en main 🔑',
    can_jump: 'Saut actif 🥾',
    on_goal: 'Sur le drapeau 🏁',
    on_landing: 'Sur aire H 🛬',
    can_fly: 'Jetpack prêt 🚀',
    is_flying: 'En vol ✈️',
  },
  en: {
    on_switch: 'On switch 🔘',
    on_spinner: 'On gear ⚙',
    blocked: 'Path blocked 🧱',
    wall_ahead: 'Wall ahead 🧱',
    pit: 'Gap ahead 🌊',
    path_open: 'Path open ✅',
    gem_ahead: 'Gem ahead 💎',
    has_key: 'Has key 🔑',
    can_jump: 'Can jump 🥾',
    on_goal: 'At goal 🏁',
    on_landing: 'On H pad 🛬',
    can_fly: 'Jetpack ready 🚀',
    is_flying: 'Flying ✈️',
  },
};

const I18N_EDITOR_TOOLS = {
  fr: {
    0: '⬜ Chemin', 1: '🧱 Mur', 2: '🌊 Eau', 3: '🏁 But', 4: '💎 Gemme',
    5: '🔘 Bouton', 6: '⚡ Laser', 7: '🔑 Clé', 8: '🔒 Porte', 9: '🌀 Portail',
    10: '❄️ Glace', 11: '🟫 Fragile', 12: '🌉 Pont H', 13: '🌉 Pont V',
    14: '⚙️ Engrenage', 15: '🔴 Laser alt.', 16: '🟢 Laser inv.', 17: '🥾 Bottes', R: '🤖 Robot',
  },
  en: {
    0: '⬜ Road', 1: '🧱 Wall', 2: '🌊 Gap', 3: '🏁 Goal', 4: '💎 Gem',
    5: '🔘 Switch', 6: '⚡ Laser', 7: '🔑 Key', 8: '🔒 Door', 9: '🌀 Portal',
    10: '❄️ Ice', 11: '🟫 Cracked', 12: '🌉 Bridge H', 13: '🌉 Bridge V',
    14: '⚙️ Gear', 15: '🔴 Timed Laser', 16: '🟢 Inv. Laser', 17: '🥾 Boots', R: '🤖 Robot',
  },
};

const I18N_LEVELS = {
  fr: {
    1: ['Premier pas', 'Guidez le robot vers le drapeau 🏁 avec « Avancer ».'],
    2: ['Premier virage', 'Avancez puis tournez à gauche pour atteindre le but.'],
    3: ['Couloir zigzag', 'Utilisez gauche et droite pour traverser le couloir.'],
    4: ['Contourner le mur', 'Un mur bloque ! Passez par le haut pour atteindre le drapeau.'],
    5: ['Mini laboratoire', 'Testez vos mouvements pour sortir du laboratoire.'],
    6: ['Long pont', 'Utilisez une boucle « Répéter » au lieu de 5 blocs !'],
    7: ['Hors de la boucle !', 'Combinez « Répéter » et commandes externes, ou résolvez en 3 blocs !'],
    8: ['Escalier montant', 'Trouvez le motif répétitif pour monter l’escalier.'],
    9: ['Carré magique', 'Parcourez les 3 côtés du carré avec le moins de blocs !'],
    10: ['Spirale programmée', 'Parcourez la spirale jusqu’au drapeau avec un court algorithme.'],
    11: ['Saut de courage', 'Un fossé d’eau 🌊 ! Utilisez « Sauter en avant ».'],
    12: ['Course d’obstacles', 'Sautez par-dessus les fossés avec une boucle « Répéter ».'],
    13: ['Chasseur de gemmes 💎', 'Récoltez les 3 gemmes avant le drapeau !'],
    14: ['Pont fissuré 🟫', 'Les dalles fragiles s’effondrent derrière vous !'],
    15: ['Détour des bottes 🥾', 'Récupérez les bottes au nord puis sautez le fossé.'],
    16: ['Robot explorateur', 'Utilisez « Répéter jusqu’au but » en seulement 3 blocs !'],
    17: ['Couloir intelligent', 'Si un fossé est devant, sautez ; sinon avancez !'],
    18: ['Virages malins', 'Traversez les virages successifs jusqu’au drapeau !'],
    19: ['Spirale infinie', 'Un long labyrinthe résolu en seulement 3 blocs malins !'],
    20: ['Test IA malin', 'Combinez sauts, virages intelligents et gemmes !'],
    21: ['Détour du bouton ⚡', 'Entrez au nord pour activer le bouton 🔘 et couper le laser.'],
    22: ['Détour de la clé 🔑', 'Récupérez la clé au sud pour ouvrir la porte 🔒.'],
    23: ['Portail temporel 🌀', 'Entrez dans le portail pour atteindre l’île isolée !'],
    24: ['Glissade sur glace ❄️', 'Sur la glace vous glissez jusqu’au bout automatiquement !'],
    25: ['Pôle glacé ❄️🔑', 'Prenez la clé au nord avant le portail vers la porte !'],
    26: ['Première fonction 🧩', 'Montez l’escalier avec une boucle ou la fonction F1 !'],
    27: ['Arène double saut', 'Répétez le motif double saut + gauche !'],
    28: ['Bouton et clé 🔘🔑', 'Activez le bouton puis récupérez la clé !'],
    29: ['Labyrinthe dimensionnel', 'Dalles fragiles, portail, glace et saut vers le but !'],
    30: ['Défi des 3 détours 🏆', 'Bouton, clé, bottes, glace et gemme réunis !'],
    31: ['Premier pont tournant 🌉', 'Le pont pivote à chaque cycle. Utilisez « Attendre ».'],
    32: ['Laser intermittent ⚡', 'Synchronisez votre passage avec l’ouverture du laser.'],
    33: ['Deux ponts opposés', 'Ajustez le timing pour récolter la gemme et gagner.'],
    34: ['Clé du temps 🔑⏳', 'Traversez le laser puis le pont pour prendre la clé !'],
    35: ['Horloge des sauts 🥾🌉', 'Allez au sud chercher les bottes puis sautez vers le but !'],
    36: ['Premier engrenage ⚙️', 'L’engrenage vous tourne de 90° à droite automatiquement !'],
    37: ['Attendre sur l’engrenage', 'Attendez deux fois sur l’engrenage pour prendre la gemme !'],
    38: ['Engrenage et clé ⚙️🔑', 'Tournez sur l’engrenage vers la clé puis ouvrez la porte !'],
    39: ['Machine à remonter le temps', 'Laser, clé, portail et engrenage vers la porte !'],
    40: ['Maître du code et du temps 👑', 'Le défi ultime : ponts, engrenages, lasers, portail et bottes !'],
    41: ['Premier ascenseur 🛗', 'Montez sur le cube bas, attendez qu’il s’élève, traversez et descendez !'],
    42: ['Double pont céleste', 'Traversez deux étages séparés par des ascenseurs alternés.'],
    43: ['Ascenseur du virage', 'Montez, tournez vers le nord puis redescendez vers le drapeau.'],
    44: ['Balcon aux gemmes', 'Passez par l’étage supérieur puis descendez collecter les 2 gemmes.'],
    45: ['Ascenseur et portail 🌀', 'Traversez l’étage puis téléportez-vous vers la seconde tour !'],
    46: ['Clé après l’ascenseur 🔑', 'Descendez de la plateforme pour prendre la clé et ouvrir la porte.'],
    47: ['Bouton du dôme ⚡', 'Descendez activer le bouton pour couper le laser devant le but !'],
    48: ['Ascenseurs et laser', 'Synchronisez ascenseurs et laser intermittent jusqu’à la gemme.'],
    49: ['Ascenseur et bottes 🥾', 'Descendez prendre les bottes puis sautez le fossé !'],
    50: ['Grande tour 🛗🏆', 'Finale du Monde 9 : ascenseurs opposés, étage haut et gemme.'],
    51: ['Premier décollage 🚀', 'Prenez le jetpack et volez jusqu’à la plateforme H 🛬 !'],
    52: ['Vol au-dessus des murs', 'Les murs ne bloquent pas le vol — prenez la gemme et posez-vous !'],
    53: ['Vol intelligent 🚀', 'Ramassez les 3 gemmes en plein vol puis atterrissez sur H !'],
    54: ['Le laser ignore le ciel ⚡', 'Survolez les lasers et l’eau jusqu’à la zone H.'],
    55: ['Virage au-dessus du lac', 'Suivez un trajet aérien courbé avec 2 gemmes !'],
    56: ['Mission clé volante 🔑', 'Atterrissez sur l’île pour la clé puis revoler ouvrir la porte !'],
    57: ['Mission bouton aérien 🔘', 'Atterrissez couper le laser puis reprenez votre vol vers le but.'],
    58: ['Vol et glace ❄️', 'Posez-vous avant la glace pour glisser vers la gemme et le drapeau !'],
    59: ['Ascenseur et Jetpack 🛗🚀', 'Combinez les deux mondes : montez, descendez et envolez-vous !'],
    60: ['Empereur du ciel 👑🚀', 'Finale 60 : ascenseur, jetpack, murs, eau, gemmes et zone H !'],
  },
  en: {
    1: ['First Step', 'Use "Move forward" to guide the robot to the flag 🏁.'],
    2: ['First Turn', 'Move forward then turn left to reach the goal.'],
    3: ['Zigzag Corridor', 'Use left and right turns to cross the corridor.'],
    4: ['Around the Wall', 'A wall blocks the way! Go around from the top.'],
    5: ['Mini Lab Maze', 'Test your moves and turns to exit the lab.'],
    6: ['Long Bridge', 'Use a "Repeat" loop instead of 5 move blocks!'],
    7: ['Outside the Loop!', 'Combine a loop with outside commands, or solve in 3 blocks!'],
    8: ['Rising Stairs', 'Find the repeating pattern to climb the stairs.'],
    9: ['Magic Square', 'Travel all 3 sides of the square with fewest blocks!'],
    10: ['Coded Spiral', 'Navigate the spiral to the flag with a short algorithm.'],
    11: ['Leap of Courage', 'A water gap 🌊 blocks the path! Use "Jump forward".'],
    12: ['Hurdle Race', 'Jump over the consecutive gaps using a "Repeat" loop.'],
    13: ['Gem Hunter 💎', 'Collect all 3 gems before reaching the flag!'],
    14: ['Cracked Bridge 🟫', 'Cracked tiles collapse right behind you!'],
    15: ['Jump Boots Branch 🥾', 'Grab the boots to the north then jump the gap.'],
    16: ['Explorer Robot', 'Use "Repeat until goal" to finish in just 3 blocks!'],
    17: ['Smart Gap Path', 'Jump when a gap is ahead; otherwise move forward!'],
    18: ['Smart Corners', 'Navigate the turns automatically to the flag!'],
    19: ['Endless Spiral', 'A huge spiral solved with just 3 smart blocks!'],
    20: ['Smart AI Test', 'Combine smart jumping, turning, and gem collecting!'],
    21: ['Switch Branch ⚡', 'Head north to toggle the switch 🔘 and turn off the laser.'],
    22: ['Golden Key Branch 🔑', 'Pick up the key to the south to unlock the door 🔒.'],
    23: ['Time Portal 🌀', 'Step into the portal to warp to the isolated island!'],
    24: ['Ice Skating ❄️', 'On ice you slide automatically until the end!'],
    25: ['Frozen Branch ❄️🔑', 'Grab the key north before warping to the locked door!'],
    26: ['First Function 🧩', 'Climb the stairs using a loop or function F1!'],
    27: ['Double Jump Arena', 'Repeat the double-jump + left pattern!'],
    28: ['Switch & Key 🔘🔑', 'Two branches: hit the switch, then grab the key!'],
    29: ['Dimension Maze', 'Cracked tiles, portal, ice, and a final jump!'],
    30: ['Triple Branch Trial 🏆', 'Switch, key, boots, ice, and gem in one puzzle!'],
    31: ['First Rotating Bridge 🌉', 'The bridge turns 90° every tick. Use "Wait".'],
    32: ['Timed Laser ⚡', 'Time your move to slip through the blinking laser.'],
    33: ['Twin Bridges', 'Sync with two opposite bridges to grab the gem.'],
    34: ['Time Key Branch 🔑⏳', 'Cross the laser and bridge to fetch the key!'],
    35: ['Jump & Bridge Clock 🥾🌉', 'Head south for the boots then jump to the flag!'],
    36: ['First Gear Spinner ⚙️', 'Stepping on a gear turns you 90° right automatically!'],
    37: ['Wait on the Gear', 'Wait twice on the gear to face north and grab the gem!'],
    38: ['Gear & Key Branch ⚙️🔑', 'Spin on the gear to grab the key and unlock the door!'],
    39: ['Twin Time Machine', 'Timed laser, key, portal, and gear toward the door!'],
    40: ['Master of Code & Time 👑', 'Final challenge: bridges, gears, lasers, portal & boots!'],
    41: ['First Elevator 🛗', 'Board the low cube, wait to rise across the deck, then descend!'],
    42: ['Twin Sky Bridge', 'Cross two elevated decks linked by alternating lift cubes.'],
    43: ['Corner Elevator', 'Ride up, turn north on the upper deck, and descend to the flag!'],
    44: ['Gem Balcony', 'Ride across the sky deck then descend to grab both gems!'],
    45: ['Elevator & Portal 🌀', 'Cross the upper deck and warp to the second elevator tower!'],
    46: ['Key After the Lift 🔑', 'Ride up and descend to fetch the key and unlock the door!'],
    47: ['Dome Switch ⚡', 'Cross the deck, descend to hit the switch, and kill the laser!'],
    48: ['Lifts & Timed Laser', 'Sync moving elevators with the blinking laser to grab the gem.'],
    49: ['Lift & Jump Boots 🥾', 'Descend for jump boots then leap across the water gap!'],
    50: ['Grand Engineering Tower 🏆', 'World 9 finale: opposite lifts, high decks, gem & flag!'],
    51: ['First Liftoff 🚀', 'Grab the jetpack and fly over water to the H landing pad 🛬!'],
    52: ['Flying Over Walls', 'Walls cannot stop flight — snatch the aerial gem and land!'],
    53: ['Smart Flight 🚀', 'Collect all 3 gems in the air and land safely on H!'],
    54: ['Sky Above Lasers ⚡', 'Soar right over lasers and water straight to the H pad!'],
    55: ['Turn Over the Lake', 'Curve through the sky collecting 2 gems before landing!'],
    56: ['Flying Key Run 🔑', 'Land on the island to pick up the key, then fly to the door!'],
    57: ['Sky Switch Mission 🔘', 'Land to toggle the switch off, then fly to the gem & flag!'],
    58: ['Flight & Ice ❄️', 'Land right before the ice field to slide straight to the goal!'],
    59: ['Elevator & Jetpack 🛗🚀', 'Cross the upper deck, pick up the jetpack, and soar away!'],
    60: ['Sky & Time Emperor 👑🚀', 'Level 60 finale: lift, deck, jetpack, water, gems & H pad!'],
  },
};

function t(key, vars = {}) {
  const dict = I18N_UI[currentLang] || I18N_UI.ar;
  let str = dict[key] !== undefined ? dict[key] : (I18N_UI.ar[key] !== undefined ? I18N_UI.ar[key] : key);
  Object.entries(vars).forEach(([k, v]) => {
    str = str.replaceAll(`{${k}}`, String(v));
  });
  return str;
}

function getWorldName(world) {
  if (!world) return '';
  if (currentLang !== 'ar' && I18N_WORLDS[currentLang] && I18N_WORLDS[currentLang][world.id]) {
    return I18N_WORLDS[currentLang][world.id];
  }
  return world.name;
}

function getBadgeText(badge) {
  if (!badge) return { title: '', desc: '' };
  if (currentLang !== 'ar' && I18N_BADGES[currentLang] && I18N_BADGES[currentLang][badge.id]) {
    const [title, desc] = I18N_BADGES[currentLang][badge.id];
    return { title, desc };
  }
  return { title: badge.title, desc: badge.desc };
}

function getLevelText(level) {
  if (!level) return { title: '', desc: '', hint: '' };
  if (level.id === 'custom') {
    return { title: level.title || t('custom_default_title'), desc: t('custom_level_desc'), hint: '' };
  }
  if (currentLang !== 'ar' && I18N_LEVELS[currentLang] && I18N_LEVELS[currentLang][level.id]) {
    const [title, desc] = I18N_LEVELS[currentLang][level.id];
    const hint = currentLang === 'fr'
      ? `Objectif code : ≤ ${level.par} blocs (indépendant du nombre d’opérations).`
      : `Code par: ≤ ${level.par} blocks (independent from execution operations).`;
    return { title, desc, hint };
  }
  return { title: level.title, desc: level.desc, hint: level.hint || '' };
}

function getBlockLabel(type) {
  if (currentLang !== 'ar' && I18N_BLOCKS[currentLang] && I18N_BLOCKS[currentLang][type]) {
    return I18N_BLOCKS[currentLang][type];
  }
  return (BLOCK_META[type] && BLOCK_META[type].label) || type;
}

function getCondLabel(val) {
  if (currentLang !== 'ar' && I18N_CONDS[currentLang] && I18N_CONDS[currentLang][val]) {
    return I18N_CONDS[currentLang][val];
  }
  const found = CONDITION_OPTIONS.find((o) => o.value === val);
  return found ? found.label : val;
}

function getPaletteGroupTitle(idx, fallback) {
  if (currentLang !== 'ar' && I18N_PALETTE_GROUPS[currentLang] && I18N_PALETTE_GROUPS[currentLang][idx]) {
    return I18N_PALETTE_GROUPS[currentLang][idx];
  }
  return fallback;
}

function getEditorToolLabel(id, fallback) {
  if (currentLang !== 'ar' && I18N_EDITOR_TOOLS[currentLang] && I18N_EDITOR_TOOLS[currentLang][id]) {
    return I18N_EDITOR_TOOLS[currentLang][id];
  }
  return fallback;
}

const LANG_OPTIONS = [
  { code: 'ar', short: 'AR', name: 'العربية', flag: 'dz', emoji: '🇩🇿' },
  { code: 'fr', short: 'FR', name: 'Français', flag: 'fr', emoji: '🇫🇷' },
  { code: 'en', short: 'EN', name: 'English', flag: 'gb', emoji: '🇬🇧' },
  { code: 'zh', short: 'ZH', name: '中文', flag: 'cn', emoji: '🇨🇳' },
  { code: 'ja', short: 'JA', name: '日本語', flag: 'jp', emoji: '🇯🇵' },
  { code: 'tr', short: 'TR', name: 'Türkçe', flag: 'tr', emoji: '🇹🇷' },
];

function buildLangFlagImg(opt, sizeClass = 'w-6 h-4') {
  return `<img src="https://flagcdn.com/w40/${opt.flag}.png" srcset="https://flagcdn.com/w80/${opt.flag}.png 2x" alt="${opt.short}" class="${sizeClass} object-cover rounded-[3px] border border-slate-300/80 shadow-sm shrink-0" onerror="this.outerHTML='<span class=\\'text-sm leading-none\\'>${opt.emoji}</span>'" />`;
}

function renderLangSwitchers() {
  const cur = LANG_OPTIONS.find((l) => l.code === currentLang) || LANG_OPTIONS[0];
  const isRtl = currentLang === 'ar';

  const configs = [
    { btnId: 'lang-switcher-btn', menuId: 'lang-switcher-menu', compact: true },
    { btnId: 'welcome-lang-btn', menuId: 'welcome-lang-menu', compact: false },
  ];

  configs.forEach(({ btnId, menuId, compact }) => {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (btn) {
      btn.innerHTML = compact
        ? `${buildLangFlagImg(cur, 'w-5 h-3.5 sm:w-6 sm:h-4')}<span class="font-black text-slate-900">${cur.name}</span><span class="hidden sm:inline px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-black">${cur.short}</span><i data-lucide="chevron-down" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>`
        : `${buildLangFlagImg(cur, 'w-6 h-4')}<span class="font-black text-slate-900">${cur.name}</span><span class="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-black">${cur.short}</span><i data-lucide="chevron-down" class="w-4 h-4 text-slate-500 shrink-0"></i>`;
    }
    if (menu) {
      menu.style.left = isRtl ? '0' : 'auto';
      menu.style.right = isRtl ? 'auto' : '0';
      menu.innerHTML = LANG_OPTIONS.map((opt) => {
        const active = opt.code === currentLang;
        return `<button type="button" onclick="setLanguage('${opt.code}')" class="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs font-extrabold transition ${
          active
            ? 'bg-indigo-50 text-indigo-800 border border-indigo-200 shadow-sm'
            : 'text-slate-700 hover:bg-slate-100 border border-transparent'
        }">
          <span class="flex items-center gap-2.5 min-w-0">
            ${buildLangFlagImg(opt, 'w-6 h-4')}
            <span class="truncate">${opt.name}</span>
          </span>
          <span class="flex items-center gap-1 shrink-0">
            <span class="text-[10px] font-mono font-bold text-slate-400">${opt.short}</span>
            ${active ? '<i data-lucide="check" class="w-3.5 h-3.5 text-indigo-600"></i>' : ''}
          </span>
        </button>`;
      }).join('');
    }
  });
}

function toggleLangMenu(menuId, event) {
  if (event) event.stopPropagation();
  const target = document.getElementById(menuId);
  if (!target) return;
  const willOpen = target.classList.contains('hidden');
  closeAllLangMenus();
  if (willOpen) {
    renderLangSwitchers();
    target.classList.remove('hidden');
    if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  }
}

function closeAllLangMenus() {
  ['lang-switcher-menu', 'welcome-lang-menu'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.lang-switcher-wrap')) closeAllLangMenus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllLangMenus();
});

function applyTranslationsToDOM() {
  const isRtl = currentLang === 'ar';
  document.documentElement.lang = currentLang;
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  document.title = t('doc_title');

  const sel = document.getElementById('lang-select');
  if (sel && sel.value !== currentLang) sel.value = currentLang;
  const wsel = document.getElementById('welcome-lang-select');
  if (wsel && wsel.value !== currentLang) wsel.value = currentLang;
  renderLangSwitchers();

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    el.innerHTML = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  // خيارات حجم الشبكة في المحرر
  const sizeSel = document.getElementById('editor-grid-size');
  if (sizeSel) {
    Array.from(sizeSel.options).forEach((opt) => {
      opt.textContent = t('ed_size', { n: opt.value });
    });
  }

  // زر الموسيقى
  const musicBtn = document.getElementById('btn-music-toggle');
  if (musicBtn) {
    musicBtn.textContent = musicEnabled ? t('music_on') : t('music_off');
  }

  // عنوان المرحلة الحالية
  if (activeLevelData) {
    const lt = getLevelText(activeLevelData);
    const wBadge = document.getElementById('world-badge');
    const lBadge = document.getElementById('level-badge');
    const lTitle = document.getElementById('level-title');
    const lDesc = document.getElementById('level-desc');
    if (isCustomLevelActive) {
      if (wBadge) wBadge.textContent = t('custom_world_badge');
      if (lBadge) lBadge.textContent = t('custom_level_badge');
    } else {
      const world = WORLDS.find((w) => w.id === activeLevelData.world) || WORLDS[0];
      if (wBadge) wBadge.textContent = `${world.icon} ${getWorldName(world)}`;
      if (lBadge) lBadge.textContent = t('level_badge', { id: activeLevelData.id, total: LEVELS.length });
    }
    if (lTitle) lTitle.textContent = lt.title;
    if (lDesc) lDesc.textContent = lt.desc;
  }

  // زر التشغيل
  const runBtn = document.getElementById('btn-run');
  if (runBtn) {
    runBtn.innerHTML = isRunning
      ? `<span>⏹️</span><span>${t('btn_stop')}</span>`
      : `<span>▶️</span><span>${t('btn_run')}</span>`;
  }

  // زر الحل المحفوظ
  const restoreBtn = document.getElementById('btn-load-saved-solution');
  if (restoreBtn && activeLevelData && !isCustomLevelActive && savedSolutions[activeLevelData.id]) {
    const sol = savedSolutions[activeLevelData.id];
    const usedCount = sol.blocksUsed || (
      countBlocksRecursive(sol.mainBlocks || []) +
      countBlocksRecursive(sol.f1Blocks || []) +
      countBlocksRecursive(sol.f2Blocks || [])
    );
    restoreBtn.textContent = t('saved_sol_btn', { n: usedCount });
  }

  // إعادة تحديث المكونات الديناميكية
  if (typeof updatePlayerHeaderUI === 'function') updatePlayerHeaderUI();
  if (typeof updateHintBoxUI === 'function') updateHintBoxUI();
  if (typeof updateStatusHUD === 'function') updateStatusHUD();
  if (typeof renderPalette === 'function') renderPalette();
  if (typeof renderWorkspace === 'function') renderWorkspace();
  if (typeof renderEditorTools === 'function') renderEditorTools();
  if (typeof renderSavedCustomLevelsList === 'function') renderSavedCustomLevelsList();

  // تحديث النوافذ المفتوحة إن وجدت
  const mapModal = document.getElementById('level-map-modal');
  if (mapModal && !mapModal.classList.contains('hidden') && typeof openLevelMap === 'function') openLevelMap();
  const badgesModal = document.getElementById('badges-modal');
  if (badgesModal && !badgesModal.classList.contains('hidden') && typeof openBadgesModal === 'function') openBadgesModal();
  const tbotModal = document.getElementById('tbot-modal');
  if (tbotModal && !tbotModal.classList.contains('hidden') && typeof renderTbotModalContent === 'function') renderTbotModalContent();
  const accModal = document.getElementById('account-modal');
  if (accModal && !accModal.classList.contains('hidden') && typeof renderAccountModalContent === 'function') renderAccountModalContent();
  if (typeof renderVisitedCountriesPanels === 'function') renderVisitedCountriesPanels();
  if (typeof renderWelcomeAccountsList === 'function') renderWelcomeAccountsList();
  const shareModal = document.getElementById('share-progress-modal');
  if (shareModal && !shareModal.classList.contains('hidden') && typeof openShareProgressModal === 'function') openShareProgressModal();
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
}

function setLanguage(lang) {
  if (!['ar', 'fr', 'en', 'zh', 'ja', 'tr'].includes(lang)) return;
  currentLang = lang;
  safeSetStorage('robot_coder_v4_lang', lang);
  closeAllLangMenus();
  applyTranslationsToDOM();
  playSound('click');
}
