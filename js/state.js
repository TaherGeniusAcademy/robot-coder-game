/*****************************************************************
 * متغيرات حالة اللعبة المشتركة وسجلات التراجع والإعادة (Undo/Redo)
 *****************************************************************/
let currentMode = 'play';
let isCustomLevelActive = false;
let usedSolutionViewer = false;
let solutionViewedForLevel = false;
let viewedSolutionSignatures = [];
let currentLevelIndex = 0;
let activeLevelData = null;

let progress = safeGetStorage('robot_coder_v4_progress', {});
let fastRecords = safeGetStorage('robot_coder_v4_fast', {});
let blockRecords = safeGetStorage('robot_coder_v5_block_records', {});
let completedTracks = safeGetStorage('robot_coder_v5_tracks', {});
let usedBlockTypes = safeGetStorage('robot_coder_v5_used_blocks', []);
let earnedBadges = safeGetStorage('robot_coder_v4_badges', []);
let savedSolutions = safeGetStorage('robot_coder_v4_solutions', {});
let savedCustomLevels = safeGetStorage('robot_coder_v4_custom_levels', []);
let savedDrafts = safeGetStorage('robot_coder_v5_guest_drafts', {});
let coins = Number(safeGetStorage('robot_coder_v5_coins', 0)) || 0;
let levelCoinRewards = safeGetStorage('robot_coder_v5_coin_rewards', {});
let collectedBoardCoinsMap = safeGetStorage('robot_coder_v5_board_coins', {});
let ownedItems = safeGetStorage('robot_coder_v5_owned', ['model:classic','model:cube','model:round','model:rover','color:indigo','acc:none','acc:antenna','style:auto']);
let equippedCosmetics = safeGetStorage('robot_coder_v5_equipped', { model: 'classic', color: 'indigo', accessory: 'none', style: 'auto' });
let myCustomRobots = safeGetStorage('robot_coder_v5_my_custom_robots', []);
let equippedCustomRobotId = safeGetStorage('robot_coder_v5_equipped_custom_robot', null);
let learningModeActive = false;
let activeLearningTrack = 'seq';
let studentName = safeGetStorage('robot_coder_v4_student_name', '');
let playerAvatar = safeGetStorage('robot_coder_v5_guest_avatar', '');
let activeUsername = '';
let lastSavedLevelIndex = safeGetStorage('robot_coder_v5_guest_last_level', 0);
let lastAutoSaveTime = null;
let unlockAllBlocks = safeGetStorage('robot_coder_v4_unlock_all', true);
let viewMode3D = safeGetStorage('robot_coder_v4_view3d', true);
const optimalOpsCache = {};

let gridState = [];
let robot = { r: 0, c: 0, dir: 0, visualAngle: 0, flying: false };
let pathTrail = []; // أثر خطوات الروبوت أثناء التشغيل
let collectedGems = 0;
let totalGems = 0;
let lasersOff = false;
let hasKey = false;
let levelHasJumpBoots = false;
let jumpUnlocked = true;
let levelHasJetpack = false;
let jetpackUnlocked = false;
let levelHasWeapon = false;
let weaponUnlocked = false;
let activeBoardCoins = new Set();
let totalBoardCoins = 0;
let collectedBoardCoinsRun = 0;
let destroyedDroneKeys = new Set();
let stepCount = 0;
let checkCount = 0;
let opsCount = 0;
let tickCount = 0;

let mainBlocks = [];
let f1Blocks = [];
let f2Blocks = [];
let activeTab = 'main';
let activeContainerId = null;
let activeBranch = 'children'; // 'children' أو 'elseChildren' للّبنة if_else
let blockIdCounter = 1;

// التراجع والإعادة لساحة البرمجة
let wsUndoStack = [];
let wsRedoStack = [];

// التلميح المتدرج
let currentHintStage = 0; // 0 مغلق، 1..3 مستويات التلميح

// عارض Python الحي
let livePythonOpen = false;
let currentPythonLineMap = {};

// التنفيذ
let isRunning = false;
let stopRequested = false;
let runSpeedMs = 320;
let currentExecutingBlockId = null;
let stepGenerator = null;

// متغيرات السحب والإفلات (الفأرة + اللمس للهاتف)
let dragPayload = null;
let touchGhostEl = null;
let activeTouchDropTarget = null;
let mobileViewMode = 'both';
let toastTimer = null;

// متغيرات استيراد .TBOT المعلّق (للاختيار بين دمج أو استبدال)
let pendingTbotImport = null;

// متغيرات محرر المراحل + التراجع/الإعادة
let editorSize = 6;
let editorGrid = [];
let editorRobot = { r: 0, c: 0, dir: 0 };
let selectedEditorTool = 0;
let editorUndoStack = [];
let editorRedoStack = [];
