/*****************************************************************
 * نظام القطع النقدية 🪙، متجر التخصيص ثلاثي الأبعاد 🛍️،
 * وضع التعليم متعدد الحلول 🎓، وتقرير تقييم المهارات البرمجية.
 *****************************************************************/
const SHOP_CATALOG = {
  models: [
    { id: 'classic', cost: 0, icon: '🤖', ar: 'روبوت كلاسيكي', en: 'Classic Bot', fr: 'Robot classique', de: 'Klassik-Bot', ja: 'クラシック', zh: '经典机器人', tr: 'Klasik Robot' },
    { id: 'cube', cost: 0, icon: '🟦', ar: 'روبوت مكعّب', en: 'Cubic Bot', fr: 'Robot cube', de: 'Würfel-Bot', ja: 'キューブ', zh: '方块机器人', tr: 'Küp Robot' },
    { id: 'round', cost: 0, icon: '⚪', ar: 'روبوت كروي', en: 'Orb Bot', fr: 'Robot sphère', de: 'Kugel-Bot', ja: 'オーブ', zh: '球形机器人', tr: 'Küre Robot' },
    { id: 'rover', cost: 0, icon: '🚜', ar: 'مستكشف بعجلات', en: 'Wheel Rover', fr: 'Rover à roues', de: 'Rad-Rover', ja: 'ローバー', zh: '轮式探测车', tr: 'Tekerlekli Rover' },
    { id: 'ninja', cost: 60, icon: '🥷', ar: 'روبوت النينجا', en: 'Ninja Bot', fr: 'Robot Ninja', de: 'Ninja-Bot', ja: 'ニンジャ', zh: '忍者机器人', tr: 'Ninja Robot' },
    { id: 'knight', cost: 80, icon: '🛡️', ar: 'الفارس الذهبي', en: 'Golden Knight', fr: 'Chevalier d’or', de: 'Goldritter', ja: '黄金ナイト', zh: '黄金骑士', tr: 'Altın Şövalye' },
    { id: 'astro', cost: 95, icon: '🧑‍🚀', ar: 'رائد الفضاء', en: 'Astro Bot', fr: 'Astronaute', de: 'Astro-Bot', ja: 'アストロ', zh: '宇航机器人', tr: 'Astronot Bot' },
    { id: 'mecha', cost: 130, icon: '🦾', ar: 'ميكا عملاق', en: 'Titan Mecha', fr: 'Titan Mecha', de: 'Titan-Mecha', ja: 'タイタンメカ', zh: '泰坦机甲', tr: 'Titan Meka' },
    { id: 'spider', cost: 100, icon: '🕷️', ar: 'عنكبوت آلي', en: 'Spider Bot', fr: 'Robot araignée', de: 'Spinnen-Bot', ja: 'スパイダー', zh: '蜘蛛机器人', tr: 'Örümcek Bot' },
    { id: 'dronebot', cost: 110, icon: '🛸', ar: 'درون طائر', en: 'Aero Drone', fr: 'Aéro-Drone', de: 'Aero-Drohne', ja: 'エアドローン', zh: '飞行无人机', tr: 'Hava Dronu' },
    { id: 'samurai', cost: 140, icon: '⚔️', ar: 'ساموراي آلي', en: 'Cyber Samurai', fr: 'Samouraï cyber', de: 'Cyber-Samurai', ja: '侍サイバー', zh: '赛博武士', tr: 'Siber Samuray' },
    { id: 'pirate', cost: 115, icon: '🏴‍☠️', ar: 'قرصان المجرة', en: 'Space Pirate', fr: 'Pirate spatial', de: 'Weltraumpirat', ja: '宇宙海賊', zh: '星际海盗', tr: 'Uzay Korsanı' },
    { id: 'cybercat', cost: 105, icon: '🐱', ar: 'قط سيبراني', en: 'Cyber Cat', fr: 'Chat cyber', de: 'Cyber-Katze', ja: 'サイバー猫', zh: '赛博猫', tr: 'Siber Kedi' },
    { id: 'tank', cost: 125, icon: '🛡️', ar: 'دبابة مدرّعة', en: 'Armor Tank', fr: 'Char blindé', de: 'Panzer-Bot', ja: 'タンクロボ', zh: '装甲坦克', tr: 'Zırhlı Tank' },
    { id: 'dragon', cost: 170, icon: '🐉', ar: 'تنين الحديد', en: 'Iron Dragon', fr: 'Dragon de fer', de: 'Eisendrache', ja: '鉄の竜', zh: '铁甲神龙', tr: 'Demir Ejder' },
    { id: 'rocketbot', cost: 145, icon: '🚀', ar: 'روبوت صاروخي', en: 'Rocket Bot', fr: 'Robot fusée', de: 'Raketen-Bot', ja: 'ロケット', zh: '火箭机器人', tr: 'Roket Bot' },
    { id: 'ufo', cost: 155, icon: '👽', ar: 'طبق فضائي', en: 'UFO Saucer', fr: 'Soucoupe OVNI', de: 'UFO-Bot', ja: 'UFOロボ', zh: '飞碟机器人', tr: 'UFO Bot' },
    { id: 'golem', cost: 160, icon: '🗿', ar: 'غولم صخري', en: 'Stone Golem', fr: 'Golem pierre', de: 'Stein-Golem', ja: 'ゴーレム', zh: '岩石魔像', tr: 'Taş Golem' },
    { id: 'wizardbot', cost: 150, icon: '🧙', ar: 'ساحر النجوم', en: 'Star Wizard', fr: 'Mage stellaire', de: 'Sternenmagier', ja: '星詠み魔導', zh: '星辰法师', tr: 'Yıldız Büyücü' },
    { id: 'phoenix', cost: 220, icon: '🔥', ar: 'طائر العنقاء', en: 'Phoenix Core', fr: 'Phénix cyber', de: 'Phönix-Bot', ja: 'フェニックス', zh: '烈焰凤凰', tr: 'Anka Bot' },
  ],
  colors: [
    { id: 'indigo', cost: 0, hex: '#4f46e5', hexNum: 0x4f46e5, ar: 'نيلي ملكي', en: 'Royal Indigo', fr: 'Indigo', de: 'Indigo', ja: 'インディゴ', zh: '皇家靛', tr: 'İndigo' },
    { id: 'emerald', cost: 35, hex: '#10b981', hexNum: 0x10b981, ar: 'زمردي', en: 'Emerald', fr: 'Émeraude', de: 'Smaragd', ja: 'エメラルド', zh: '翡翠绿', tr: 'Zümrüt' },
    { id: 'crimson', cost: 40, hex: '#e11d48', hexNum: 0xe11d48, ar: 'قرمزي ناري', en: 'Crimson', fr: 'Carmin', de: 'Karminrot', ja: 'クリムゾン', zh: '绯红', tr: 'Kızıl' },
    { id: 'amber', cost: 45, hex: '#f59e0b', hexNum: 0xf59e0b, ar: 'ذهبي مشرق', en: 'Solar Gold', fr: 'Or solaire', de: 'Sonnengold', ja: 'ゴールド', zh: '耀日金', tr: 'Altın' },
    { id: 'cyan', cost: 50, hex: '#06b6d4', hexNum: 0x06b6d4, ar: 'سماوي نيون', en: 'Neon Cyan', fr: 'Cyan néon', de: 'Neon-Cyan', ja: 'シアン', zh: '霓虹青', tr: 'Neon Camgöbeği' },
    { id: 'violet', cost: 60, hex: '#7c3aed', hexNum: 0x7c3aed, ar: 'بنفسجي سيبراني', en: 'Cyber Violet', fr: 'Violet cyber', de: 'Cyber-Violett', ja: 'バイオレット', zh: '赛博紫', tr: 'Siber Mor' },
    { id: 'rose', cost: 65, hex: '#ec4899', hexNum: 0xec4899, ar: 'وردي متوهج', en: 'Rose Quartz', fr: 'Rose éclat', de: 'Rosenquarz', ja: 'ローズ', zh: '玫瑰粉', tr: 'Gül Rengi' },
    { id: 'obsidian', cost: 90, hex: '#1e293b', hexNum: 0x1e293b, ar: 'أسود تيتانيوم', en: 'Obsidian', fr: 'Titane noir', de: 'Obsidian', ja: 'オブシディアン', zh: '黑曜石', tr: 'Obsidyen' },
  ],
  accessories: [
    { id: 'none', cost: 0, icon: '⊘', ar: 'بدون إكسسوار', en: 'None', fr: 'Aucun', de: 'Keins', ja: 'なし', zh: '无', tr: 'Yok' },
    { id: 'antenna', cost: 0, icon: '📡', ar: 'هوائي مزدوج', en: 'Twin Antenna', fr: 'Double antenne', de: 'Doppelantenne', ja: 'ツインアンテナ', zh: '双天线', tr: 'Çift Anten' },
    { id: 'shades', cost: 40, icon: '🕶️', ar: 'نظارة ذكية', en: 'Cyber Shades', fr: 'Lunettes cyber', de: 'Cyber-Brille', ja: 'サングラス', zh: '赛博墨镜', tr: 'Siber Gözlük' },
    { id: 'crown', cost: 70, icon: '👑', ar: 'تاج العبقري', en: 'Genius Crown', fr: 'Couronne', de: 'Genie-Krone', ja: '王冠', zh: '天才皇冠', tr: 'Dahi Tacı' },
    { id: 'wizard', cost: 75, icon: '🧙', ar: 'قبعة الساحر', en: 'Wizard Hat', fr: 'Chapeau magique', de: 'Zauberhut', ja: '魔法の帽子', zh: '法师帽', tr: 'Büyücü Şapkası' },
    { id: 'horns', cost: 80, icon: '⚡', ar: 'قرون الطاقة', en: 'Power Horns', fr: 'Cornes énergie', de: 'Energiehörner', ja: 'パワーホーン', zh: '能量角', tr: 'Enerji Boynuzu' },
    { id: 'halo', cost: 95, icon: '😇', ar: 'هالة مضيئة', en: 'Energy Halo', fr: 'Auréole', de: 'Heiligenschein', ja: 'ヘイロー', zh: '能量光环', tr: 'Enerji Hale' },
    { id: 'wings', cost: 120, icon: '🪽', ar: 'أجنحة رقمية', en: 'Cyber Wings', fr: 'Ailes cyber', de: 'Cyber-Flügel', ja: 'サイバーウイング', zh: '数字之翼', tr: 'Siber Kanat' },
    { id: 'tophat', cost: 65, icon: '🎩', ar: 'قبعة كلاسيكية', en: 'Top Hat', fr: 'Haut-de-forme', de: 'Zylinder', ja: 'シルクハット', zh: '礼帽', tr: 'Silindir Şapka' },
    { id: 'headphones', cost: 55, icon: '🎧', ar: 'سماعات DJ', en: 'DJ Headphones', fr: 'Casque DJ', de: 'DJ-Kopfhörer', ja: 'ヘッドホン', zh: 'DJ耳机', tr: 'DJ Kulaklık' },
    { id: 'cape', cost: 90, icon: '🦸', ar: 'عباءة الأبطال', en: 'Hero Cape', fr: 'Cape de héros', de: 'Helden-Umhang', ja: 'ヒーローマント', zh: '英雄披风', tr: 'Kahraman Pelerini' },
    { id: 'jetfins', cost: 100, icon: '🚀', ar: 'زعانف صاروخية', en: 'Jet Fins', fr: 'Ailerons jet', de: 'Jet-Flossen', ja: 'ジェットフィン', zh: '火箭翼', tr: 'Jet Kanatçık' },
    { id: 'scarf', cost: 50, icon: '🧣', ar: 'وشاح الشتاء', en: 'Turbo Scarf', fr: 'Écharpe turbo', de: 'Turbo-Schal', ja: 'マフラー', zh: '涡轮围巾', tr: 'Turbo Atkı' },
    { id: 'bow', cost: 45, icon: '🎀', ar: 'فيونكة مضيئة', en: 'Neon Bow', fr: 'Nœud néon', de: 'Neon-Schleife', ja: 'リボン', zh: '霓虹蝴蝶结', tr: 'Neon Fiyonk' },
    { id: 'mohawk', cost: 70, icon: '🔥', ar: 'عرف بانك ناري', en: 'Flame Mohawk', fr: 'Crête feu', de: 'Flammen-Iro', ja: 'モヒカン', zh: '火焰鸡冠', tr: 'Alev Mohawk' },
    { id: 'visorpro', cost: 85, icon: '🥽', ar: 'منظار VR متطور', en: 'VR Visor Pro', fr: 'Visière VR', de: 'VR-Visier', ja: 'VRバイザー', zh: 'VR护目镜', tr: 'VR Vizör' },
    { id: 'catears', cost: 60, icon: '🐾', ar: 'أذنا قط نيون', en: 'Neon Cat Ears', fr: 'Oreilles chat', de: 'Katzenohren', ja: 'ネコミミ', zh: '霓虹猫耳', tr: 'Kedi Kulağı' },
    { id: 'propeller', cost: 65, icon: '🚁', ar: 'مروحة قبعة', en: 'Rotor Cap', fr: 'Hélice', de: 'Propeller', ja: 'プロペラ', zh: '竹蜻蜓', tr: 'Pervane' },
    { id: 'shield', cost: 110, icon: '🛡️', ar: 'درع الطاقة', en: 'Energy Shield', fr: 'Bouclier', de: 'Energieschild', ja: 'エナジー盾', zh: '能量盾', tr: 'Enerji Kalkanı' },
    { id: 'sword', cost: 130, icon: '🗡️', ar: 'سيف ليزر ظهري', en: 'Laser Blade', fr: 'Sabre laser', de: 'Laserschwert', ja: '光剣', zh: '光刃', tr: 'Işın Kılıcı' },
  ],
  styles: [
    { id: 'auto', cost: 0, swatch: 'linear-gradient(135deg,#4f46e5,#0ea5e9)', icon: '🧱', ar: 'تلقائي (مكعبات)', en: 'Auto (Cubes)', fr: 'Auto (blocs)', de: 'Auto (Würfel)', ja: '自動（ブロック）', zh: '自动（方块）', tr: 'Otomatik' },
    { id: 'trees', cost: 60, swatch: 'linear-gradient(135deg,#15803d,#86efac)', icon: '🌲', ar: 'غابة أشجار', en: 'Pine Forest', fr: 'Forêt de sapins', de: 'Kiefernwald', ja: '森の木々', zh: '松林树木', tr: 'Çam Ormanı' },
    { id: 'spikes', cost: 70, swatch: 'linear-gradient(135deg,#334155,#f43f5e)', icon: '⚡', ar: 'أشواك معدنية', en: 'Iron Spikes', fr: 'Pointes métal', de: 'Eisenstacheln', ja: 'メタルスパイク', zh: '金属尖刺', tr: 'Metal Diken' },
    { id: 'cactus', cost: 65, swatch: 'linear-gradient(135deg,#ca8a04,#22c55e)', icon: '🌵', ar: 'واحة صبار', en: 'Desert Cactus', fr: 'Oasis cactus', de: 'Wüstenkaktus', ja: 'サボテン', zh: '沙漠仙人掌', tr: 'Çöl Kaktüsü' },
    { id: 'crystals', cost: 85, swatch: 'linear-gradient(135deg,#6d28d9,#22d3ee)', icon: '💎', ar: 'بلورات كريستال', en: 'Crystal Spires', fr: 'Cristaux', de: 'Kristalle', ja: 'クリスタル', zh: '水晶簇', tr: 'Kristal Kule' },
    { id: 'towers', cost: 95, swatch: 'linear-gradient(135deg,#475569,#f59e0b)', icon: '🏰', ar: 'أبراج قلعة', en: 'Castle Towers', fr: 'Tours château', de: 'Burgtürme', ja: '城の塔', zh: '城堡高塔', tr: 'Kale Kulesi' },
    { id: 'mushrooms', cost: 80, swatch: 'linear-gradient(135deg,#dc2626,#fef08a)', icon: '🍄', ar: 'فطر سحري', en: 'Giant Shrooms', fr: 'Champignons', de: 'Riesenpilze', ja: '巨大キノコ', zh: '巨型蘑菇', tr: 'Dev Mantar' },
    { id: 'bamboo', cost: 75, swatch: 'linear-gradient(135deg,#4d7c0f,#bef264)', icon: '🎋', ar: 'غابة خيزران', en: 'Bamboo Grove', fr: 'Bambouseraie', de: 'Bambuswald', ja: '竹林', zh: '翠竹林', tr: 'Bambu Korusu' },
    { id: 'icebergs', cost: 90, swatch: 'linear-gradient(135deg,#0284c7,#e0f2fe)', icon: '🧊', ar: 'جبال جليدية', en: 'Icebergs', fr: 'Icebergs', de: 'Eisberge', ja: '氷山', zh: '冰山奇境', tr: 'Buzdağı' },
    { id: 'pyramids', cost: 105, swatch: 'linear-gradient(135deg,#b45309,#fde047)', icon: '🔺', ar: 'أهرامات ذهبية', en: 'Gold Pyramids', fr: 'Pyramides d’or', de: 'Pyramiden', ja: 'ピラミッド', zh: '黄金金字塔', tr: 'Altın Piramit' },
    { id: 'pillars', cost: 100, swatch: 'linear-gradient(135deg,#cbd5e1,#64748b)', icon: '🏛️', ar: 'أعمدة إغريقية', en: 'Marble Pillars', fr: 'Colonnes marbre', de: 'Marmorsäulen', ja: '大理石の柱', zh: '大理石柱', tr: 'Mermer Sütun' },
    { id: 'lanterns', cost: 110, swatch: 'linear-gradient(135deg,#991b1b,#fbbf24)', icon: '🏮', ar: 'فوانيس مضيئة', en: 'Neon Lanterns', fr: 'Lanternes', de: 'Laternen', ja: '提灯ライト', zh: '霓虹灯笼', tr: 'Neon Fener' },
    { id: 'gears', cost: 115, swatch: 'linear-gradient(135deg,#78350f,#d97706)', icon: '⚙️', ar: 'تروس صناعية', en: 'Steel Gears', fr: 'Engrenages', de: 'Zahnräder', ja: '歯車工場', zh: '钢铁齿轮', tr: 'Çelik Dişli' },
    { id: 'coral', cost: 95, swatch: 'linear-gradient(135deg,#0369a1,#fb7185)', icon: '🪸', ar: 'شعاب مرجانية', en: 'Ocean Coral', fr: 'Récif corail', de: 'Korallenriff', ja: 'サンゴ礁', zh: '深海珊瑚', tr: 'Mercan Kayası' },
    { id: 'totems', cost: 120, swatch: 'linear-gradient(135deg,#1e1b4b,#14b8a6)', icon: '🗿', ar: 'تماثيل أثرية', en: 'Ancient Totems', fr: 'Totems antiques', de: 'Alte Totems', ja: '古代トーテム', zh: '远古图腾', tr: 'Antik Totem' },
    { id: 'candy', cost: 60, swatch: 'linear-gradient(135deg,#f472b6,#fde047)', icon: '🍬', ar: 'مكعبات حلوى', en: 'Candy Blocks', fr: 'Blocs pastel', de: 'Süßigkeiten', ja: 'キャンディ', zh: '糖果方块', tr: 'Şeker Blok' },
    { id: 'cyber', cost: 90, swatch: 'linear-gradient(135deg,#0f172a,#22d3ee)', icon: '💠', ar: 'شبكة نيون', en: 'Cyber Neon', fr: 'Grille néon', de: 'Cyber-Neon', ja: 'サイバーネオン', zh: '赛博霓虹', tr: 'Siber Neon' },
    { id: 'lava', cost: 110, swatch: 'linear-gradient(135deg,#450a0a,#f97316)', icon: '🌋', ar: 'بركان وحمم', en: 'Volcanic Lava', fr: 'Lave volcanique', de: 'Vulkanlava', ja: '溶岩', zh: '熔岩火山', tr: 'Lav Dünyası' },
    { id: 'space', cost: 130, swatch: 'linear-gradient(135deg,#1e1b4b,#a855f7)', icon: '🌌', ar: 'مجرة زجاجية', en: 'Galaxy Glass', fr: 'Galaxie verre', de: 'Galaxie-Glas', ja: 'ギャラクシー', zh: '星河琉璃', tr: 'Galaksi Cam' },
    { id: 'gold', cost: 180, swatch: 'linear-gradient(135deg,#78350f,#facc15)', icon: '👑', ar: 'رخام وذهب', en: 'Royal Gold', fr: 'Marbre & Or', de: 'Königsgold', ja: 'ロイヤルゴールド', zh: '皇家金砖', tr: 'Altın Mermer' },
  ],
};

let currentShopTab = 'models';

function getDefaultOwnedItems() {
  return ['model:classic', 'model:cube', 'model:round', 'model:rover', 'color:indigo', 'acc:none', 'acc:antenna', 'style:auto'];
}

function getDefaultEquippedCosmetics() {
  return { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' };
}

function ensureCosmeticsInitialized() {
  if (!Array.isArray(ownedItems)) ownedItems = getDefaultOwnedItems();
  getDefaultOwnedItems().forEach((k) => {
    if (!ownedItems.includes(k)) ownedItems.push(k);
  });
  if (!equippedCosmetics || typeof equippedCosmetics !== 'object') {
    equippedCosmetics = getDefaultEquippedCosmetics();
  }
  if (!equippedCosmetics.model) equippedCosmetics.model = 'classic';
  if (!equippedCosmetics.color) equippedCosmetics.color = 'indigo';
  if (!equippedCosmetics.accessory) equippedCosmetics.accessory = 'none';
  if (!equippedCosmetics.style) equippedCosmetics.style = 'auto';
  if (!Number.isFinite(Number(coins))) coins = 0;
  if (!levelCoinRewards || typeof levelCoinRewards !== 'object') levelCoinRewards = {};
  if (!collectedBoardCoinsMap || typeof collectedBoardCoinsMap !== 'object') collectedBoardCoinsMap = {};
  if (!blockRecords || typeof blockRecords !== 'object') blockRecords = {};
  if (!completedTracks || typeof completedTracks !== 'object') completedTracks = {};
  if (!Array.isArray(usedBlockTypes)) usedBlockTypes = [];
}

function getShopItemName(item) {
  return item[currentLang] || item.en || item.ar;
}

function getShopKeyPrefix(tab) {
  if (tab === 'models') return 'model';
  if (tab === 'colors') return 'color';
  if (tab === 'accessories') return 'acc';
  return 'style';
}

function getEquippedKeyForTab(tab) {
  if (tab === 'models') return 'model';
  if (tab === 'colors') return 'color';
  if (tab === 'accessories') return 'accessory';
  return 'style';
}

function updateCoinsHeaderUI() {
  ensureCosmeticsInitialized();
  const el = document.getElementById('header-coins-badge');
  if (el) el.textContent = String(coins);
  const modalBal = document.getElementById('shop-coins-balance');
  if (modalBal) modalBal.textContent = String(coins);
}

function addCoins(amount, reason = '') {
  ensureCosmeticsInitialized();
  const delta = Math.max(0, Math.round(Number(amount) || 0));
  if (delta <= 0) return 0;
  coins += delta;
  updateCoinsHeaderUI();
  scheduleAutoSave({ includeDraft: false });
  if (reason) showToast(`+${delta} 🪙 ${reason}`, 2100);
  return delta;
}

function openShopModal(tab = null) {
  ensureCosmeticsInitialized();
  if (tab) currentShopTab = tab;
  renderShopModal();
  const modal = document.getElementById('shop-modal');
  if (modal) modal.classList.remove('hidden');
  if (typeof refreshLucideIcons === 'function') refreshLucideIcons();
  playSound('click');
}

function closeShopModal() {
  const modal = document.getElementById('shop-modal');
  if (modal) modal.classList.add('hidden');
}

function switchShopTab(tab) {
  currentShopTab = tab;
  renderShopModal();
  playSound('click');
}

function renderShopModal() {
  ensureCosmeticsInitialized();
  updateCoinsHeaderUI();
  ['models', 'colors', 'accessories', 'styles'].forEach((tb) => {
    const btn = document.getElementById(`shop-tab-${tb}`);
    if (!btn) return;
    btn.className = tb === currentShopTab
      ? 'flex-1 py-2 px-2 rounded-xl text-xs font-black bg-white text-indigo-700 shadow-sm transition whitespace-nowrap'
      : 'flex-1 py-2 px-2 rounded-xl text-xs font-black text-slate-600 hover:text-slate-900 transition whitespace-nowrap';
  });

  const grid = document.getElementById('shop-items-grid');
  if (!grid) return;
  grid.innerHTML = '';

  // قسم نماذج الروبوت المخصّصة (مصدر حقيقة واحد داخل المتجر — متعارض تبادلياً مع نماذج المتجر القياسية)
  if (typeof ensureCustomRobotsInitialized === 'function') ensureCustomRobotsInitialized();
  let customSec = document.getElementById('shop-custom-robots-section');
  if (!customSec && grid.parentNode) {
    customSec = document.createElement('div');
    customSec.id = 'shop-custom-robots-section';
    customSec.className = 'mb-3 p-3 rounded-2xl bg-gradient-to-l from-indigo-50/80 to-purple-50/80 border border-indigo-200 space-y-2.5';
    grid.parentNode.insertBefore(customSec, grid);
  }
  const hasCustomOverride = (typeof equippedCustomRobotId !== 'undefined' && !!equippedCustomRobotId);
  if (customSec) {
    if (currentShopTab === 'models') {
      customSec.classList.remove('hidden');
      const customList = (typeof myCustomRobots !== 'undefined' && Array.isArray(myCustomRobots)) ? myCustomRobots : [];
      const cardsHtml = customList.length > 0
        ? `<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">${customList.map((cr) => {
            const isEq = hasCustomOverride && equippedCustomRobotId === cr.id;
            const imgSrc = cr.avatarDataUrl || (typeof getCustomRobotDataUrl === 'function' ? getCustomRobotDataUrl(cr.config) : '');
            return `
              <div class="p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1.5 transition ${isEq ? 'bg-indigo-50 border-indigo-500 shadow-md' : 'bg-white border-slate-200'}">
                <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(cr.name || '')}" class="w-12 h-12 rounded-2xl border border-slate-200 shadow-sm bg-slate-900" />
                <div class="text-xs font-black text-slate-900 truncate w-full">${escapeHtml(cr.name || 'Custom Bot')}</div>
                ${isEq
                  ? `<span class="w-full py-1 px-2 rounded-xl bg-indigo-600 text-white text-[10px] font-black">${t('shop_equipped')}</span>`
                  : `<button type="button" onclick="equipCustomRobotById('${escapeHtml(cr.id)}')" class="w-full py-1 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black transition">${t('shop_equip')}</button>`}
                <div class="w-full grid grid-cols-3 gap-1">
                  <button type="button" onclick="openRobotStudioModal('${escapeHtml(cr.id)}')" title="${escapeHtml(t('studio_edit_btn'))}" class="py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 text-[11px] font-black transition">✏️</button>
                  <button type="button" onclick="shareCustomRobotToCommunity('${escapeHtml(cr.id)}')" title="${escapeHtml(t('studio_share_btn'))}" class="py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 text-[11px] font-black transition">🌐</button>
                  <button type="button" onclick="deleteCustomRobot('${escapeHtml(cr.id)}')" title="${escapeHtml(t('studio_del_btn'))}" class="py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-black transition">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}</div>`
        : `<div class="text-[11px] font-bold text-slate-500 text-center py-2">${t('studio_my_empty')}</div>`;
      customSec.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-black text-indigo-950">${t('studio_my_title')}</div>
          <button type="button" onclick="openRobotStudioModal(null)" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black shadow-sm transition">${t('studio_create_new')}</button>
        </div>
        ${cardsHtml}
      `;
    } else {
      customSec.classList.add('hidden');
    }
  }

  const list = SHOP_CATALOG[currentShopTab] || [];
  const prefix = getShopKeyPrefix(currentShopTab);
  const eqKey = getEquippedKeyForTab(currentShopTab);

  list.forEach((item) => {
    const fullId = `${prefix}:${item.id}`;
    const owned = ownedItems.includes(fullId) || item.cost === 0;
    const equipped = (currentShopTab === 'models' && hasCustomOverride) ? false : (equippedCosmetics[eqKey] === item.id);
    const canAfford = coins >= item.cost;

    const card = document.createElement('div');
    card.className = `p-3 rounded-2xl border-2 transition flex flex-col items-center text-center gap-2 ${
      equipped
        ? 'bg-indigo-50/80 border-indigo-500 shadow-md'
        : owned
          ? 'bg-white border-emerald-200 hover:border-emerald-400'
          : 'bg-slate-50 border-slate-200'
    }`;

    let visual = '';
    if (currentShopTab === 'colors') {
      visual = `<div class="w-12 h-12 rounded-full border-4 border-white shadow-md" style="background:${item.hex}"></div>`;
    } else if (currentShopTab === 'styles') {
      visual = `<div class="w-14 h-12 rounded-xl border-2 border-white shadow-md flex items-center justify-center text-2xl" style="background:${item.swatch}">${item.icon || '🧱'}</div>`;
    } else {
      visual = `<div class="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-2xl shadow-sm">${item.icon}</div>`;
    }

    let actionBtn = '';
    if (equipped) {
      actionBtn = `<span class="w-full py-1.5 px-2 rounded-xl bg-indigo-600 text-white text-[11px] font-black">${t('shop_equipped')}</span>`;
    } else if (owned) {
      actionBtn = `<button type="button" onclick="buyOrEquipShopItem('${currentShopTab}','${item.id}')" class="w-full py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black transition">${t('shop_equip')}</button>`;
    } else {
      actionBtn = `<button type="button" onclick="buyOrEquipShopItem('${currentShopTab}','${item.id}')" ${canAfford ? '' : 'disabled'} class="w-full py-1.5 px-2 rounded-xl ${canAfford ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-slate-200 text-slate-500'} text-[11px] font-black transition">${item.cost} 🪙</button>`;
    }

    const freeBadge = item.cost === 0 && !equipped ? `<span class="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[9px] font-black">${t('shop_free')}</span>` : '';
    card.innerHTML = `${visual}<div class="text-xs font-black text-slate-800 leading-tight">${escapeHtml(getShopItemName(item))}</div>${freeBadge}${actionBtn}`;
    grid.appendChild(card);
  });
}

function buyOrEquipShopItem(tab, itemId) {
  ensureCosmeticsInitialized();
  const list = SHOP_CATALOG[tab] || [];
  const item = list.find((i) => i.id === itemId);
  if (!item) return;

  const prefix = getShopKeyPrefix(tab);
  const eqKey = getEquippedKeyForTab(tab);
  const fullId = `${prefix}:${itemId}`;

  if (!ownedItems.includes(fullId) && item.cost > 0) {
    if (coins < item.cost) {
      showToast(t('shop_not_enough'), 1800);
      playSound('error');
      return;
    }
    coins -= item.cost;
    ownedItems.push(fullId);
    playSound('win');
    showToast(`${t('shop_bought')}: ${getShopItemName(item)}`, 2000);
  } else {
    playSound('click');
  }

  equippedCosmetics[eqKey] = itemId;
  // عند تجهيز نموذج قياسي من المتجر، نلغي تجاوز الروبوت المخصّص فوراً (مصدر حقيقة واحد!)
  if (tab === 'models' && typeof clearCustomRobotOverride === 'function') {
    clearCustomRobotOverride({ skip3D: true });
  }
  flushAutoSave({ includeDraft: false });
  updateCoinsHeaderUI();
  renderShopModal();

  if (typeof applyCosmeticsTo3D === 'function') applyCosmeticsTo3D();
  if (typeof applyCustomRobotTo2D === 'function') applyCustomRobotTo2D();
  if (typeof sync3DBoard === 'function') sync3DBoard();
}

// --- وضع التعليم متعدد الحلول (Learning Mode) ---
const LEARNING_TRACKS_DEF = [
  { id: 'seq', icon: '➡️', blocks: ['move_forward', 'turn_left', 'turn_right'] },
  { id: 'loops', icon: '🔁', blocks: ['move_forward', 'turn_left', 'turn_right', 'repeat'] },
  { id: 'ai', icon: '🧠', blocks: ['repeat_until_goal', 'move_if_possible', 'if_blocked_right', 'if_blocked_left', 'if_pit_jump', 'if_cond', 'if_else', 'turn_left', 'turn_right'] },
  { id: 'func', icon: '🧩', blocks: ['move_forward', 'turn_left', 'turn_right', 'call_f1', 'call_f2', 'repeat'] },
  { id: 'time', icon: '⏳', blocks: ['move_forward', 'turn_left', 'turn_right', 'wait', 'wait_until_open', 'repeat', 'repeat_until_goal', 'if_cond'] },
];

function getRequiredLevelActionBlocks(level) {
  if (!level || !level.grid) return [];
  const flat = level.grid.flat();
  const req = [];
  if (flat.includes(2)) { req.push('jump_forward', 'if_pit_jump'); }
  if (flat.includes(5)) { req.push('toggle_switch'); }
  if (flat.includes(12) || flat.includes(13) || flat.includes(15) || flat.includes(16) || flat.includes(18) || flat.includes(19) || flat.includes(20)) {
    req.push('wait', 'wait_until_open');
  }
  if (flat.includes(14)) { req.push('wait'); }
  if (flat.includes(21) || flat.includes(22)) { req.push('fly_toggle'); }
  if (flat.includes(25) || flat.includes(26)) { req.push('fire_weapon'); }
  return req;
}

function getAvailableLearningTracks(level) {
  if (!level || !level.grid) return LEARNING_TRACKS_DEF.slice(0, 4);
  const flat = level.grid.flat();
  const hasTimed = flat.some((t) => [12, 13, 14, 15, 16, 18, 19, 20].includes(t));
  const out = LEARNING_TRACKS_DEF.filter((tr) => tr.id !== 'time' || hasTimed);
  return out;
}

function getAllowedBlocksForCurrentTrack() {
  if (!learningModeActive || !activeLevelData) return null;
  const tr = LEARNING_TRACKS_DEF.find((x) => x.id === activeLearningTrack);
  if (!tr) return null;
  const allowed = new Set([...tr.blocks, ...getRequiredLevelActionBlocks(activeLevelData)]);
  return allowed;
}

function isBlockAllowedInLearningMode(blockType) {
  const allowed = getAllowedBlocksForCurrentTrack();
  if (!allowed) return true;
  return allowed.has(blockType);
}

function toggleLearningMode() {
  learningModeActive = !learningModeActive;
  if (learningModeActive && activeLevelData) {
    const avail = getAvailableLearningTracks(activeLevelData);
    if (!avail.some((a) => a.id === activeLearningTrack)) {
      activeLearningTrack = avail[0].id;
    }
  }
  renderLearningModeBar();
  renderPalette();
  playSound('click');
}

function selectLearningTrack(trackId) {
  activeLearningTrack = trackId;
  learningModeActive = true;
  renderLearningModeBar();
  renderPalette();
  playSound('click');
}

function renderLearningModeBar() {
  const btn = document.getElementById('btn-learning-mode');
  const bar = document.getElementById('learning-mode-bar');
  if (btn) {
    btn.className = learningModeActive
      ? 'px-2.5 sm:px-3 py-1.5 rounded-xl bg-teal-600 text-white border border-teal-700 text-[11px] sm:text-xs font-black shadow-sm transition inline-flex items-center gap-1'
      : 'px-2.5 sm:px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-[11px] sm:text-xs font-extrabold transition inline-flex items-center gap-1';
  }
  if (!bar) return;
  if (!learningModeActive || isCustomLevelActive || !activeLevelData) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  const tracks = getAvailableLearningTracks(activeLevelData);
  const doneList = (completedTracks && completedTracks[activeLevelData.id]) || [];

  const trackBtns = tracks.map((tr) => {
    const active = tr.id === activeLearningTrack;
    const isDone = doneList.includes(tr.id);
    return `<button type="button" onclick="selectLearningTrack('${tr.id}')" class="px-2.5 py-1 rounded-xl text-[11px] font-extrabold border transition inline-flex items-center gap-1 ${
      active
        ? 'bg-teal-600 text-white border-teal-700 shadow-sm'
        : isDone
          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
          : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'
    }"><span>${tr.icon}</span><span>${t('learn_tr_' + tr.id)}</span>${isDone ? '<span class="text-[10px]">✓</span>' : ''}</button>`;
  }).join('');

  bar.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="text-[11px] font-black text-teal-900">${t('learn_bar_title')}</div>
      <div class="text-[10px] font-bold text-teal-700">${t('learn_bar_bonus', { n: doneList.length, total: tracks.length })}</div>
    </div>
    <div class="flex flex-wrap gap-1.5 pt-1">${trackBtns}</div>
    <div class="text-[10px] font-semibold text-teal-800 pt-0.5">${t('learn_desc_' + activeLearningTrack)}</div>
  `;
}

// --- تحليل تنوع اللبنات ومهارات اللاعب البرمجية ---
function collectUsedBlockTypes(list, set = new Set()) {
  if (!Array.isArray(list)) return set;
  list.forEach((b) => {
    if (!b) return;
    if (b.type) set.add(b.type);
    if (Array.isArray(b.children)) collectUsedBlockTypes(b.children, set);
    if (Array.isArray(b.elseChildren)) collectUsedBlockTypes(b.elseChildren, set);
  });
  return set;
}

function buildPlayerSkillReport() {
  ensureCosmeticsInitialized();
  const typeSet = new Set(usedBlockTypes || []);
  Object.values(savedSolutions || {}).forEach((sol) => {
    collectUsedBlockTypes(sol.mainBlocks, typeSet);
    collectUsedBlockTypes(sol.f1Blocks, typeSet);
    collectUsedBlockTypes(sol.f2Blocks, typeSet);
  });

  const skills = [
    { id: 'seq', label: t('sk_seq'), mastered: typeSet.has('move_forward') || typeSet.has('turn_left') || typeSet.has('turn_right') },
    { id: 'loops', label: t('sk_loops'), mastered: typeSet.has('repeat') },
    { id: 'ai', label: t('sk_ai'), mastered: typeSet.has('repeat_until_goal') || typeSet.has('if_cond') || typeSet.has('if_else') || typeSet.has('move_if_possible') || typeSet.has('if_blocked_right') || typeSet.has('if_blocked_left') || typeSet.has('if_pit_jump') },
    { id: 'func', label: t('sk_func'), mastered: typeSet.has('call_f1') || typeSet.has('call_f2') },
    { id: 'time', label: t('sk_time'), mastered: typeSet.has('wait') || typeSet.has('wait_until_open') },
    { id: 'fly', label: t('sk_fly'), mastered: typeSet.has('fly_toggle') },
    { id: 'weapon', label: t('sk_weapon'), mastered: typeSet.has('fire_weapon') },
  ];

  const masteredCount = skills.filter((s) => s.mastered).length;
  const missing = skills.filter((s) => !s.mastered);
  const multiSolvedLevels = Object.values(completedTracks || {}).filter((arr) => Array.isArray(arr) && arr.length >= 2).length;

  let advice = t('sk_advice_all');
  if (missing.length > 0) {
    advice = t('sk_advice_next', { skill: missing[0].label });
  }
  return { skills, masteredCount, totalSkills: skills.length, diversityPct: Math.round((masteredCount / skills.length) * 100), multiSolvedLevels, advice };
}
