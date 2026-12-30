/*****************************************************************
 * محرك العرض ثلاثي الأبعاد الاحترافي (Three.js WebGL + بديل CSS 3D)
 * يدعم: جميع العناصر الـ 18، إضاءة وظلال ناعمة، روبوت متحرك،
 * مؤثرات جزيئات، تحكم كاميرا بالسحب والتقريب، ومحرر 3D بالـ Raycaster.
 *****************************************************************/
const WORLD_3D_THEMES = {
  1: { skyTop: 0x0f172a, skyBot: 0x1e3a8a, accent: 0x4f46e5, rim: 0x38bdf8, base: 0x1e293b, roadA: 0xf1f5f9, roadB: 0xe2e8f0, wall: 0x475569, wallCap: 0x64748b },
  2: { skyTop: 0x1c1917, skyBot: 0x78350f, accent: 0xf59e0b, rim: 0xfde047, base: 0x292524, roadA: 0xfef3c7, roadB: 0xfde68a, wall: 0x57534e, wallCap: 0x78716c },
  3: { skyTop: 0x082f49, skyBot: 0x0e7490, accent: 0x06b6d4, rim: 0x67e8f9, base: 0x0f172a, roadA: 0xecfeff, roadB: 0xcffafe, wall: 0x334155, wallCap: 0x475569 },
  4: { skyTop: 0x022c22, skyBot: 0x065f46, accent: 0x10b981, rim: 0x6ee7b7, base: 0x064e3b, roadA: 0xecfdf5, roadB: 0xd1fae5, wall: 0x1e3a34, wallCap: 0x2d554c },
  5: { skyTop: 0x2e1065, skyBot: 0x6b21a8, accent: 0xa855f7, rim: 0xe879f9, base: 0x1e1b4b, roadA: 0xfaf5ff, roadB: 0xf3e8ff, wall: 0x4c1d95, wallCap: 0x6d28d9 },
  6: { skyTop: 0x4c0519, skyBot: 0x881337, accent: 0xf43f5e, rim: 0xfda4af, base: 0x1f2937, roadA: 0xfff1f2, roadB: 0xffe4e6, wall: 0x4a2545, wallCap: 0x6b3563 },
  7: { skyTop: 0x431407, skyBot: 0x9a3412, accent: 0xf97316, rim: 0xfdba74, base: 0x1c1917, roadA: 0xfff7ed, roadB: 0xffedd5, wall: 0x523a2c, wallCap: 0x73523f },
  8: { skyTop: 0x020617, skyBot: 0x1e1b4b, accent: 0x6366f1, rim: 0xfacc15, base: 0x0f172a, roadA: 0xe2e8f0, roadB: 0xcbd5e1, wall: 0x312e81, wallCap: 0x4338ca },
  9: { skyTop: 0x042f2e, skyBot: 0x115e59, accent: 0xf59e0b, rim: 0x2dd4bf, base: 0x134e4a, roadA: 0xf0fdfa, roadB: 0xccfbf1, wall: 0x1f2937, wallCap: 0x374151 },
  10: { skyTop: 0x0c4a6e, skyBot: 0x0284c7, accent: 0x38bdf8, rim: 0xfb923c, base: 0x082f49, roadA: 0xf0f9ff, roadB: 0xe0f2fe, wall: 0x1e3a8a, wallCap: 0x2563eb },
  11: { skyTop: 0x1f0a1d, skyBot: 0x581c87, accent: 0xf43f5e, rim: 0x38bdf8, base: 0x18181b, roadA: 0xf8fafc, roadB: 0xe2e8f0, wall: 0x3f3f46, wallCap: 0xf43f5e },
  12: { skyTop: 0x1e1b4b, skyBot: 0x9f1239, accent: 0xf43f5e, rim: 0xfacc15, base: 0x0f172a, roadA: 0xf1f5f9, roadB: 0xe2e8f0, wall: 0x312e81, wallCap: 0xf43f5e },
  13: { skyTop: 0x2e1065, skyBot: 0xb45309, accent: 0xfacc15, rim: 0xf43f5e, base: 0x1c1917, roadA: 0xfffbeb, roadB: 0xfef3c7, wall: 0x4c1d95, wallCap: 0xfacc15 },
};

const r3d = {
  available: false,
  usingCssFallback: false,
  initialized: false,
  renderer: null,
  scene: null,
  camera: null,
  povCamera: null,
  pipEnabled: false,
  rootGroup: null,
  boardGroup: null,
  staticGroup: null,
  dynamicGroup: null,
  trailGroup: null,
  particlesGroup: null,
  skyParticles: null,
  robotGroup: null,
  robotContactShadow: null,
  contactShadowTex: null,
  robotInner: null,
  robotEyeL: null,
  robotEyeR: null,
  robotAntennaTip: null,
  robotWaitRing: null,
  robotThruster: null,
  robotJetFlames: null,
  robotBlasterMesh: null,
  robotY: 0,
  projectiles: [],
  elevatorTexLow: null,
  elevatorTexHigh: null,
  helipadTex: null,
  prevElevHeights: {},
  hoverRing: null,
  dirLight: null,
  rimLight: null,
  themeFog: null,
  animId: null,
  clock: 0,
  lastFrameTime: 0,

  // بيانات المشهد الحالي
  gridSignature: '',
  rows: 0,
  cols: 0,
  tileSize: 1,
  worldId: 1,
  theme: WORLD_3D_THEMES[1],
  tilePickables: [],
  animatedItems: [], // { kind, mesh, baseY, phase, targetRotY, extra }
  particles: [],     // { mesh, vx, vy, vz, life, maxLife, scale }
  beveledGeoCache: {},

  // حالة حركة الروبوت السلسة
  robotPos: { x: 0, y: 0, z: 0 },
  robotTarget: { x: 0, y: 0, z: 0 },
  robotRotY: 0,
  robotTargetRotY: 0,
  povYawOffset: 0,
  povPitchOffset: 0,
  targetPovYaw: 0,
  targetPovPitch: 0,
  povFov: 66,
  targetPovFov: 66,
  robotHasSnap: false,
  jumpAnim: { active: false, t: 0, duration: 0.34, startX: 0, startZ: 0, endX: 0, endZ: 0 },
  waitAnimTimer: 0,
  bounceAnim: 0,

  // الكاميرا التفاعلية (Orbit + Zoom بدون اعتماد على OrbitControls الخارجي)
  cam: {
    theta: 0.42,       // دوران أفقي
    phi: 0.82,         // ميل عمودي (0 = عمودي علوي تقريباً)
    radius: 9.2,       // المسافة
    targetTheta: 0.42,
    targetPhi: 0.82,
    targetRadius: 9.2,
    lookAt: { x: 0, y: 0.15, z: 0 },
    preset: 'iso',
  },

  // التحكم باللمس والفأرة
  pointer: {
    down: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
    pinchDist: 0,
  },
  raycaster: null,
  pointerNDC: null,
  envTextureReady: false,
  tileCache: {},
  lastLayoutKey: '',
  staticSig: '',
  dynamicSig: '',
  boardSig: '',
  canvasW: 380,
  canvasH: 380,
  lastCamFov: 38,
  lastPovAspect: 1.33,
  pipFrameCount: 0,
  shadowDirty: true,
  lastShadowRobotX: 0,
  lastShadowRobotZ: 0,
  sharedParticleGeo: null,
  sharedCoinGeo: null,
  sharedCoinInnerGeo: null,
  sharedCoinMat: null,
  sharedCoinInnerMat: null,
  sharedDroneHullGeo: null,
  sharedDroneHullMat: null,
  sharedDroneEyeGeo: null,
  sharedDroneEyeMat: null,
  sharedDroneRingGeo: null,
  sharedDroneRingMat: null,
  sharedDroneArmGeo: null,
  sharedDroneRotorGeo: null,
  sharedDroneRotorMat: null,
  prevBridgeAngles: {},
  prevDronePos: {},
  droneEntries: [],
  enemyEntries: [],
};

function canUseThreeWebGL() {
  if (typeof window === 'undefined' || !window.THREE) return false;
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

const STYLE_3D_OVERRIDES = {
  trees:     { skyTop: 0x064e3b, skyBot: 0x10b981, accent: 0x22c55e, rim: 0xbef264, base: 0x3f2e21, roadA: 0xdcfce7, roadB: 0xbbf7d0, wall: 0x166534, wallCap: 0x22c55e, wallProp: 'trees' },
  spikes:    { skyTop: 0x0f172a, skyBot: 0x334155, accent: 0xf43f5e, rim: 0xfb7185, base: 0x1e293b, roadA: 0xe2e8f0, roadB: 0xcbd5e1, wall: 0x334155, wallCap: 0xe11d48, wallProp: 'spikes' },
  cactus:    { skyTop: 0x78350f, skyBot: 0xf59e0b, accent: 0x16a34a, rim: 0xfef08a, base: 0x92400e, roadA: 0xfef3c7, roadB: 0xfde68a, wall: 0x15803d, wallCap: 0x22c55e, wallProp: 'cactus' },
  crystals:  { skyTop: 0x1e1b4b, skyBot: 0x4c1d95, accent: 0x22d3ee, rim: 0xe879f9, base: 0x1e1b4b, roadA: 0xe0e7ff, roadB: 0xc7d2fe, wall: 0x6d28d9, wallCap: 0x22d3ee, wallProp: 'crystals' },
  towers:    { skyTop: 0x1e293b, skyBot: 0x475569, accent: 0xf59e0b, rim: 0xfde047, base: 0x334155, roadA: 0xf1f5f9, roadB: 0xd6d3d1, wall: 0x64748b, wallCap: 0xb45309, wallProp: 'towers' },
  mushrooms: { skyTop: 0x3b0764, skyBot: 0x6b21a8, accent: 0xf43f5e, rim: 0xfde047, base: 0x2e1065, roadA: 0xd9f99d, roadB: 0xbef264, wall: 0x991b1b, wallCap: 0xef4444, wallProp: 'mushrooms' },
  bamboo:    { skyTop: 0x1a2e05, skyBot: 0x3f6212, accent: 0x84cc16, rim: 0xd9f99d, base: 0x365314, roadA: 0xf7fee7, roadB: 0xecfccb, wall: 0x4d7c0f, wallCap: 0xa3e635, wallProp: 'bamboo' },
  icebergs:  { skyTop: 0x082f49, skyBot: 0x0284c7, accent: 0x7dd3fc, rim: 0xe0f2fe, base: 0x0c4a6e, roadA: 0xf0f9ff, roadB: 0xbae6fd, wall: 0x38bdf8, wallCap: 0xffffff, wallProp: 'icebergs' },
  pyramids:  { skyTop: 0x451a03, skyBot: 0xb45309, accent: 0xfacc15, rim: 0xfef08a, base: 0x78350f, roadA: 0xfef3c7, roadB: 0xfde68a, wall: 0xd97706, wallCap: 0xfacc15, wallProp: 'pyramids' },
  pillars:   { skyTop: 0x1e293b, skyBot: 0x64748b, accent: 0xe2e8f0, rim: 0x93c5fd, base: 0x334155, roadA: 0xf8fafc, roadB: 0xe2e8f0, wall: 0xcbd5e1, wallCap: 0xf8fafc, wallProp: 'pillars' },
  lanterns:  { skyTop: 0x450a0a, skyBot: 0x991b1b, accent: 0xfbbf24, rim: 0xfef08a, base: 0x1c1917, roadA: 0xfef2f2, roadB: 0xfee2e2, wall: 0xb91c1c, wallCap: 0xfbbf24, wallProp: 'lanterns' },
  gears:     { skyTop: 0x1c1917, skyBot: 0x57534e, accent: 0xf59e0b, rim: 0xfdba74, base: 0x292524, roadA: 0xe7e5e4, roadB: 0xd6d3d1, wall: 0x78350f, wallCap: 0xf59e0b, wallProp: 'gears' },
  coral:     { skyTop: 0x083344, skyBot: 0x0e7490, accent: 0xfb7185, rim: 0x67e8f9, base: 0x164e63, roadA: 0xecfeff, roadB: 0xcffafe, wall: 0xf43f5e, wallCap: 0xfda4af, wallProp: 'coral' },
  totems:    { skyTop: 0x0f172a, skyBot: 0x134e4a, accent: 0x14b8a6, rim: 0xfacc15, base: 0x1e293b, roadA: 0xf0fdfa, roadB: 0xccfbf1, wall: 0x334155, wallCap: 0x14b8a6, wallProp: 'totems' },
  candy:     { skyTop: 0x4c1d95, skyBot: 0xec4899, accent: 0xf472b6, rim: 0xfde047, base: 0x831843, roadA: 0xfdf2f8, roadB: 0xfce7f3, wall: 0xdb2777, wallCap: 0xf472b6 },
  cyber:     { skyTop: 0x020617, skyBot: 0x0e7490, accent: 0x22d3ee, rim: 0xa855f7, base: 0x090d16, roadA: 0x0f172a, roadB: 0x1e293b, wall: 0x0891b2, wallCap: 0x22d3ee },
  lava:      { skyTop: 0x1c0a00, skyBot: 0x7c2d12, accent: 0xf97316, rim: 0xef4444, base: 0x27110a, roadA: 0x44403c, roadB: 0x292524, wall: 0x7f1d1d, wallCap: 0xf97316 },
  space:     { skyTop: 0x020617, skyBot: 0x312e81, accent: 0xa855f7, rim: 0x38bdf8, base: 0x0f0c29, roadA: 0x1e1b4b, roadB: 0x312e81, wall: 0x4c1d95, wallCap: 0x818cf8 },
  gold:      { skyTop: 0x1c1917, skyBot: 0x78350f, accent: 0xfacc15, rim: 0xfef08a, base: 0x292524, roadA: 0xfffbeb, roadB: 0xfef3c7, wall: 0x92400e, wallCap: 0xfacc15 },
};

function getActiveTheme() {
  const eqStyle = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.style) || 'auto';
  if (eqStyle !== 'auto' && STYLE_3D_OVERRIDES[eqStyle]) return STYLE_3D_OVERRIDES[eqStyle];
  const wId = (!isCustomLevelActive && activeLevelData && activeLevelData.world) ? activeLevelData.world : 5;
  return WORLD_3D_THEMES[wId] || WORLD_3D_THEMES[1];
}

function getRobotCosmeticColorHex() {
  if (typeof getCustomRobotHexColor === 'function') {
    const customHex = getCustomRobotHexColor(null);
    if (customHex !== null && customHex !== undefined) return customHex;
  }
  const cid = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.color) || 'indigo';
  if (typeof SHOP_CATALOG !== 'undefined' && Array.isArray(SHOP_CATALOG.colors)) {
    const found = SHOP_CATALOG.colors.find((c) => c.id === cid);
    if (found && found.hexNum != null) return found.hexNum;
  }
  return 0x4f46e5;
}

function applyCosmeticsTo3D() {
  if (!r3d.initialized || !r3d.rootGroup) return;
  if (r3d.robotGroup) {
    r3d.rootGroup.remove(r3d.robotGroup);
    clear3DGroup(r3d.robotGroup);
    r3d.robotGroup = null;
  }
  build3DRobot();
  r3d.robotHasSnap = false;
  r3d.staticSig = '';
  r3d.dynamicSig = '';
  const grid = getCurrentGridFor3D();
  if (grid && grid.length > 0) rebuild3DBoard(grid, true);
  sync3DRobot(false);
}

function cellToWorld(r, c, rows = r3d.rows, cols = r3d.cols) {
  return {
    x: c - (cols - 1) / 2,
    z: r - (rows - 1) / 2,
  };
}

function getCurrentGridFor3D() {
  return currentMode === 'editor' ? editorGrid : gridState;
}

function init3DEngine() {
  if (r3d.initialized && r3d.renderer) return true;
  if (typeof document !== 'undefined' && document.body && document.body.classList.contains('auth-gate-active')) {
    return false;
  }
  const host = document.getElementById('board-3d-wrap');
  const container = document.getElementById('board-container');
  if (!host) {
    console.error('[init3DEngine] Missing #board-3d-wrap');
    return false;
  }
  // نُظهر حاوية 3D قبل قياس أبعادها حتى لا تعود 0×0 بسبب class="hidden"
  if (typeof viewMode3D === 'undefined' || viewMode3D) {
    host.classList.remove('hidden');
  }

  if (!canUseThreeWebGL()) {
    console.error('[init3DEngine] WebGL / THREE.js unavailable on this browser');
    r3d.available = false;
    r3d.usingCssFallback = true;
    return false;
  }

  try {
    const THREE = window.THREE;
    const width = Math.max(240, host.clientWidth || (container ? container.clientWidth : 0) || 360);
    const height = Math.max(240, host.clientHeight || (container ? container.clientHeight : 0) || 360);

    const safeOpts = (typeof MobileWebGLGuard !== 'undefined' && typeof MobileWebGLGuard.getSafeRendererOptions === 'function')
      ? MobileWebGLGuard.getSafeRendererOptions()
      : { antialias: true, alpha: true, powerPreference: 'high-performance', maxPixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), enableShadows: true, maxShadowMapSize: 512 };

    const renderer = new THREE.WebGLRenderer({
      antialias: !!safeOpts.antialias,
      alpha: true,
      powerPreference: safeOpts.powerPreference || 'high-performance',
      preserveDrawingBuffer: false,
      stencil: false,
      depth: true,
    });
    renderer.setPixelRatio(safeOpts.maxPixelRatio || Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = safeOpts.enableShadows !== false;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    if (typeof MobileWebGLGuard !== 'undefined' && typeof MobileWebGLGuard.attachCanvasLifecycle === 'function') {
      MobileWebGLGuard.attachCanvasLifecycle(renderer.domElement);
    }
    r3d.canvasW = width;
    r3d.canvasH = height;
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }
    if (THREE.SRGBColorSpace && renderer.outputColorSpace !== undefined) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }

    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
    const povCamera = new THREE.PerspectiveCamera(64, 4 / 3, 0.08, 60);

    // إضاءة احترافية: سماء/أرض + شمس ناعمة مع ظلال + إضاءة حافة جمالية
    const hemi = new THREE.HemisphereLight(0xf0f9ff, 0xfef3c7, 0.95);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    dirLight.position.set(6.5, 11.5, 7.5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 512;
    dirLight.shadow.mapSize.height = 512;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 32;
    const d = 6.5;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 0.95, 22);
    rimLight.position.set(-6, 5, -6);
    scene.add(rimLight);

    const warmFill = new THREE.PointLight(0xfde68a, 0.45, 18);
    warmFill.position.set(6, 2.5, -4);
    scene.add(warmFill);

    // بيئة استوديو إجرائية خفيفة للانعكاسات المعدنية (PMREM) بدون أي ملفات خارجية
    if (THREE.PMREMGenerator && !r3d.envTextureReady) {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x0f172a);
        const envGeo1 = new THREE.PlaneGeometry(14, 14);
        const envMat1 = new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });
        const topPanel = new THREE.Mesh(envGeo1, envMat1);
        topPanel.position.set(0, 7, 0);
        topPanel.rotation.x = Math.PI / 2;
        const envGeo2 = new THREE.PlaneGeometry(10, 6);
        const envMat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide });
        const coolPanel = new THREE.Mesh(envGeo2, envMat2);
        coolPanel.position.set(-7, 3, -5);
        coolPanel.lookAt(0, 0, 0);
        const envGeo3 = new THREE.PlaneGeometry(10, 6);
        const envMat3 = new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide });
        const warmPanel = new THREE.Mesh(envGeo3, envMat3);
        warmPanel.position.set(7, 2.5, 4);
        warmPanel.lookAt(0, 0, 0);
        const envGeo4 = new THREE.PlaneGeometry(16, 16);
        const envMat4 = new THREE.MeshBasicMaterial({ color: 0x1e293b, side: THREE.DoubleSide });
        const botPanel = new THREE.Mesh(envGeo4, envMat4);
        botPanel.position.set(0, -6, 0);
        botPanel.rotation.x = -Math.PI / 2;
        envScene.add(topPanel, coolPanel, warmPanel, botPanel);
        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        r3d.envTextureReady = true;
        [envGeo1, envGeo2, envGeo3, envGeo4].forEach((g) => g.dispose());
        [envMat1, envMat2, envMat3, envMat4].forEach((m) => m.dispose());
        pmrem.dispose();
      } catch (_) {}
    }

    // مجموعات المشهد (مفصولة بين الثابت والمتحرك لتقليل إعادة البناء وزيادة 60FPS)
    const rootGroup = new THREE.Group();
    const staticGroup = new THREE.Group();
    const dynamicGroup = new THREE.Group();
    const trailGroup = new THREE.Group();
    const particlesGroup = new THREE.Group();
    rootGroup.add(staticGroup);
    rootGroup.add(dynamicGroup);
    rootGroup.add(trailGroup);
    rootGroup.add(particlesGroup);
    scene.add(rootGroup);

    // ظل تلامس أرضي ناعم ديناميكي أسفل الروبوت (يتمدد ويخف عند القفز والطيران)
    ensureSpecial3DTextures();
    const csGeo = new THREE.PlaneGeometry(0.96, 0.96);
    csGeo.rotateX(-Math.PI / 2);
    const csMat = new THREE.MeshBasicMaterial({
      map: r3d.contactShadowTex,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
    const robotContactShadow = new THREE.Mesh(csGeo, csMat);
    robotContactShadow.position.y = 0.025;
    robotContactShadow.renderOrder = 2;
    rootGroup.add(robotContactShadow);

    // حلقة تحديد المربع عند تمرير الفأرة في المحرر
    const hoverGeo = new THREE.RingGeometry(0.41, 0.49, 4);
    hoverGeo.rotateX(-Math.PI / 2);
    hoverGeo.rotateY(Math.PI / 4);
    const hoverMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    const hoverRing = new THREE.Mesh(hoverGeo, hoverMat);
    hoverRing.visible = false;
    hoverRing.position.y = 0.08;
    rootGroup.add(hoverRing);

    // جزيئات سماء خفيفة حول الجزيرة
    const skyGeo = new THREE.BufferGeometry();
    const skyCount = 90;
    const skyPos = new Float32Array(skyCount * 3);
    for (let i = 0; i < skyCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 5.2 + Math.random() * 6.5;
      skyPos[i * 3] = Math.cos(ang) * rad;
      skyPos[i * 3 + 1] = -2.2 + Math.random() * 8.5;
      skyPos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    skyGeo.setAttribute('position', new THREE.BufferAttribute(skyPos, 3));
    const skyMat = new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.08, transparent: true, opacity: 0.65 });
    const skyParticles = new THREE.Points(skyGeo, skyMat);
    scene.add(skyParticles);

    r3d.renderer = renderer;
    r3d.canvas = renderer.domElement;
    r3d.scene = scene;
    r3d.camera = camera;
    r3d.povCamera = povCamera;
    r3d.rootGroup = rootGroup;
    r3d.staticGroup = staticGroup;
    r3d.boardGroup = staticGroup;
    r3d.dynamicGroup = dynamicGroup;
    r3d.trailGroup = trailGroup;
    r3d.particlesGroup = particlesGroup;
    r3d.robotContactShadow = robotContactShadow;
    r3d.skyParticles = skyParticles;
    r3d.hoverRing = hoverRing;
    r3d.dirLight = dirLight;
    r3d.rimLight = rimLight;
    r3d.raycaster = new THREE.Raycaster();
    r3d.pointerNDC = new THREE.Vector2();

    build3DRobot();
    bind3DPointerControls(renderer.domElement);

    r3d.available = true;
    r3d.usingCssFallback = false;
    r3d.initialized = true;
    r3d.lastFrameTime = performance.now();
    start3DLoop();
    return true;
  } catch (err) {
    console.error('[init3DEngine] 3D WebGL init failed, falling back to CSS 3D:', err);
    r3d.available = false;
    r3d.usingCssFallback = true;
    return false;
  }
}

// --- إنشاء مجسم الروبوت ثلاثي الأبعاد ---
function build3DRobot() {
  const THREE = window.THREE;
  const g = new THREE.Group();
  const inner = new THREE.Group();
  g.add(inner);

  // توهج القاعدة السفلية (hover shadow / thruster)
  const thrusterGeo = new THREE.CircleGeometry(0.28, 24);
  thrusterGeo.rotateX(-Math.PI / 2);
  const thrusterMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  const thruster = new THREE.Mesh(thrusterGeo, thrusterMat);
  thruster.position.y = 0.03;
  g.add(thruster);

  // أرجل/قاعدة عائمة
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.14, 18), baseMat);
  base.position.y = 0.12;
  base.castShadow = true;
  inner.add(base);

  const eqModel = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.model) || 'classic';
  const eqAcc = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.accessory) || 'none';
  const customCfg = (typeof getActiveCustomRobotConfig === 'function') ? getActiveCustomRobotConfig() : null;
  const parseHex = (h, fb) => (typeof parseHexToInt === 'function' ? parseHexToInt(h, fb) : (h ? (parseInt(String(h).replace('#', ''), 16) || fb) : fb));
  const primaryHex = customCfg ? parseHex(customCfg.primary, 0x4f46e5) : getRobotCosmeticColorHex();
  const secondaryHex = customCfg ? parseHex(customCfg.secondary, 0x818cf8) : 0x818cf8;
  const accentHex = customCfg ? parseHex(customCfg.accent, 0xfacc15) : 0x38bdf8;
  const tipHex = customCfg ? accentHex : 0xfacc15;

  // الجسم الرئيسي حسب الاستوديو المخصّص أو نموذج المتجر المختار
  const bodyMat = new THREE.MeshStandardMaterial({
    color: customCfg ? (customCfg.head === 'ninja' ? 0x0f172a : primaryHex) : (eqModel === 'knight' ? 0xd97706 : (eqModel === 'ninja' ? 0x0f172a : (eqModel === 'astro' ? 0xf8fafc : primaryHex))),
    roughness: (!customCfg && eqModel === 'knight') ? 0.18 : 0.28,
    metalness: (!customCfg && (eqModel === 'knight' || eqModel === 'mecha')) ? 0.72 : 0.42,
  });

  if (customCfg) {
    if (customCfg.head === 'round') {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 22), bodyMat);
      orb.position.y = 0.44; orb.castShadow = true; inner.add(orb);
    } else if (customCfg.head === 'cube') {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.54), bodyMat);
      cube.position.y = 0.42; cube.castShadow = true; inner.add(cube);
    } else if (customCfg.head === 'visor') {
      const body = new THREE.Mesh(createRoundedBoxGeometry(0.56, 0.44, 0.56, 0.12), bodyMat);
      body.position.y = 0.42; body.castShadow = true; inner.add(body);
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.5), new THREE.MeshStandardMaterial({ color: secondaryHex, emissive: accentHex, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.15 }));
      vBar.position.set(0.25, 0.45, 0); inner.add(vBar);
    } else if (customCfg.head === 'ninja') {
      const body = new THREE.Mesh(createRoundedBoxGeometry(0.54, 0.46, 0.54, 0.11), bodyMat);
      body.position.y = 0.42; body.castShadow = true; inner.add(body);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.08, 0.57), new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.35 }));
      trim.position.y = 0.57; inner.add(trim);
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.055, 0.58), new THREE.MeshBasicMaterial({ color: accentHex }));
      band.position.y = 0.52; inner.add(band);
    } else if (customCfg.head === 'mecha') {
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.46, 6), bodyMat);
      chest.position.y = 0.42; chest.castShadow = true; inner.add(chest);
      [-0.32, 0.32].forEach((sz) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: secondaryHex, metalness: 0.65, roughness: 0.25 }));
        sh.position.set(0, 0.54, sz); inner.add(sh);
      });
    } else if (customCfg.head === 'dome') {
      const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.24, 20), new THREE.MeshStandardMaterial({ color: secondaryHex, metalness: 0.45, roughness: 0.3 }));
      domeBase.position.y = 0.3; domeBase.castShadow = true; inner.add(domeBase);
      const domeTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), bodyMat);
      domeTop.position.y = 0.42; domeTop.castShadow = true; inner.add(domeTop);
    } else {
      const body = new THREE.Mesh(createRoundedBoxGeometry(0.54, 0.46, 0.54, 0.09), bodyMat);
      body.position.y = 0.42; body.castShadow = true; body.receiveShadow = true; inner.add(body);
    }
  } else if (eqModel === 'round') {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.29, 22, 22), bodyMat);
    orb.position.y = 0.44;
    orb.castShadow = true;
    inner.add(orb);
  } else if (eqModel === 'cube') {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.54), bodyMat);
    cube.position.y = 0.42;
    cube.castShadow = true;
    inner.add(cube);
  } else if (eqModel === 'rover') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.5), bodyMat);
    chassis.position.y = 0.32;
    chassis.castShadow = true;
    inner.add(chassis);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.42), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.5 }));
    cabin.position.set(0.04, 0.54, 0);
    inner.add(cabin);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    [[-0.2, -0.27], [0.2, -0.27], [-0.2, 0.27], [0.2, 0.27]].forEach(([wx, wz]) => {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12), wheelMat);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(wx, 0.14, wz);
      inner.add(wh);
    });
  } else if (eqModel === 'mecha') {
    const chest = new THREE.Mesh(createRoundedBoxGeometry(0.62, 0.5, 0.62, 0.06), bodyMat);
    chest.position.y = 0.45; chest.castShadow = true; inner.add(chest);
    [-0.38, 0.38].forEach((sz) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.18), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 }));
      sh.position.set(0, 0.58, sz); inner.add(sh);
    });
  } else if (eqModel === 'spider') {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), bodyMat);
    body.position.y = 0.38; body.scale.set(1.15, 0.78, 1.0); body.castShadow = true; inner.add(body);
    [-1, 1].forEach((s) => {
      [-0.16, 0, 0.16].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.32, 0.05), baseMat);
        leg.position.set(lx, 0.22, s * 0.28); leg.rotation.x = s * 0.55; inner.add(leg);
      });
    });
  } else if (eqModel === 'dronebot') {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 16), bodyMat);
    hub.position.y = 0.48; hub.castShadow = true; inner.add(hub);
    [[-0.28,-0.28],[0.28,-0.28],[-0.28,0.28],[0.28,0.28]].forEach(([rx,rz]) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }));
      arm.position.set(rx, 0.62, rz); inner.add(arm);
    });
  } else if (eqModel === 'ufo') {
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.14, 20), bodyMat);
    saucer.position.y = 0.36; saucer.castShadow = true; inner.add(saucer);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
    dome.position.y = 0.42; inner.add(dome);
  } else if (eqModel === 'tank') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.28, 0.5), bodyMat);
    hull.position.y = 0.28; hull.castShadow = true; inner.add(hull);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 12), baseMat);
    turret.position.y = 0.5; inner.add(turret);
    const trk = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.12), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    [-0.28, 0.28].forEach((tz) => { const tk = trk.clone(); tk.position.set(0, 0.12, tz); inner.add(tk); });
  } else if (eqModel === 'rocketbot') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.56, 16), bodyMat);
    tube.position.y = 0.42; tube.castShadow = true; inner.add(tube);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 16), new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
    nose.position.y = 0.82; inner.add(nose);
  } else if (eqModel === 'dragon' || eqModel === 'phoenix') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), new THREE.MeshStandardMaterial({ color: eqModel === 'phoenix' ? 0xf97316 : 0x0f766e, emissive: eqModel === 'phoenix' ? 0xea580c : 0x10b981, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.25 }));
    core.position.y = 0.45; core.castShadow = true; inner.add(core);
    [-0.36, 0.36].forEach((wz) => {
      const wg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.05), new THREE.MeshBasicMaterial({ color: eqModel === 'phoenix' ? 0xfacc15 : 0x34d399 }));
      wg.position.set(-0.18, 0.52, wz); wg.rotation.y = wz < 0 ? 0.5 : -0.5; inner.add(wg);
    });
  } else if (eqModel === 'golem') {
    const block = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 }));
    block.position.y = 0.45; block.castShadow = true; inner.add(block);
  } else if (eqModel === 'samurai' || eqModel === 'pirate' || eqModel === 'wizardbot' || eqModel === 'cybercat') {
    const body = new THREE.Mesh(createRoundedBoxGeometry(0.54, 0.46, 0.54, 0.09), bodyMat);
    body.position.y = 0.42; body.castShadow = true; inner.add(body);
    if (eqModel === 'samurai') {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.52), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      crest.position.set(0.18, 0.72, 0); inner.add(crest);
    } else if (eqModel === 'pirate') {
      const hat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.64), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      hat.position.y = 0.72; inner.add(hat);
    } else if (eqModel === 'wizardbot') {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 14), new THREE.MeshStandardMaterial({ color: 0x6d28d9 }));
      cone.position.y = 0.86; inner.add(cone);
    } else if (eqModel === 'cybercat') {
      [-0.18, 0.18].forEach((ez) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
        ear.position.set(0, 0.72, ez); inner.add(ear);
      });
    }
  } else {
    const body = new THREE.Mesh(createRoundedBoxGeometry(0.54, 0.46, 0.54, 0.09), bodyMat);
    body.position.y = 0.42;
    body.castShadow = true;
    body.receiveShadow = true;
    inner.add(body);
  }

  // وشاح النينجا أو فيزر الفضاء (في حال لم يُفعّل الروبوت المخصّص)
  if (!customCfg && eqModel === 'ninja') {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), new THREE.MeshBasicMaterial({ color: 0xe11d48 }));
    band.position.y = 0.57;
    inner.add(band);
  } else if (!customCfg && eqModel === 'astro') {
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.1 }));
    visor.position.set(0.16, 0.45, 0);
    visor.scale.set(0.85, 0.85, 1.15);
    inner.add(visor);
  }

  // ياقة مضيئة
  const collarMat = new THREE.MeshStandardMaterial({ color: customCfg ? secondaryHex : 0xffffff, roughness: 0.35, metalness: 0.25 });
  const collar = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.06, 0.57), collarMat);
  collar.position.y = 0.22;
  inner.add(collar);

  // شاشة الوجه الأمامية (مواجهة +X)
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.38), screenMat);
  screen.position.set(0.26, 0.44, 0);
  inner.add(screen);

  // العينان المضيئتان (مطابقة لاستوديو الروبوت عند التفعيل)
  const eyeColorHex = (customCfg && customCfg.eyes === 'laser') ? 0xef4444 : accentHex;
  const eyeMat = new THREE.MeshStandardMaterial({ color: eyeColorHex, emissive: eyeColorHex, emissiveIntensity: 1.5, roughness: 0.1 });
  const eyeRadius = (customCfg && customCfg.eyes === 'big') ? 0.072 : 0.055;
  const eyeGeo = new THREE.SphereGeometry(eyeRadius, 14, 14);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.3, 0.45, -0.09);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.3, 0.45, 0.09);
  if (customCfg && customCfg.eyes === 'shades') {
    const shBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.38), new THREE.MeshStandardMaterial({ color: 0x020617, metalness: 0.95, roughness: 0.05 }));
    shBar.position.set(0.31, 0.45, 0);
    const shRim = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.024, 0.4), new THREE.MeshBasicMaterial({ color: secondaryHex }));
    shRim.position.set(0.315, 0.505, 0);
    eyeL.visible = false; eyeR.visible = false;
    inner.add(shBar, shRim);
  } else if (customCfg && customCfg.eyes === 'laser') {
    const lBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.34), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    lBar.position.set(0.31, 0.45, 0);
    eyeL.visible = false; eyeR.visible = false;
    inner.add(lBar);
  } else if (customCfg && customCfg.eyes === 'happy') {
    eyeL.scale.set(1, 0.5, 1.2); eyeR.scale.set(1, 0.5, 1.2);
    eyeL.position.y = 0.47; eyeR.position.y = 0.47;
  } else if (customCfg && customCfg.eyes === 'stars') {
    const stGeo = new THREE.OctahedronGeometry(0.062, 0);
    eyeL.geometry = stGeo; eyeR.geometry = stGeo;
  }
  inner.add(eyeL, eyeR);

  // سهم الاتجاه الذهبي الأمامي (واضح جداً!)
  const arrowMat = new THREE.MeshStandardMaterial({ color: customCfg ? accentHex : 0xfacc15, emissive: customCfg ? accentHex : 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.55 });
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), arrowMat);
  arrow.rotation.z = -Math.PI / 2;
  arrow.rotation.x = Math.PI / 4;
  arrow.position.set(0.39, 0.29, 0);
  arrow.castShadow = true;
  inner.add(arrow);

  // سماعتان / أكتاف جانبية
  const podMat = new THREE.MeshStandardMaterial({ color: secondaryHex, roughness: 0.32, metalness: 0.5 });
  const podGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16);
  podGeo.rotateX(Math.PI / 2);
  const podL = new THREE.Mesh(podGeo, podMat);
  podL.position.set(0, 0.43, -0.3);
  const podR = new THREE.Mesh(podGeo, podMat);
  podR.position.set(0, 0.43, 0.3);
  inner.add(podL, podR);

  // حقيبة ظهر صغيرة
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.3), podMat);
  pack.position.set(-0.3, 0.41, 0);
  pack.castShadow = true;
  inner.add(pack);

  // هوائي علوي بمصباح مضيء (يدعم أشكال الاستوديو المخصّص!)
  const stemMat = new THREE.MeshStandardMaterial({ color: customCfg ? secondaryHex : 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const tipMat = new THREE.MeshStandardMaterial({ color: tipHex, emissive: tipHex, emissiveIntensity: 1.4, roughness: 0.1 });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), tipMat);
  tip.position.set(0, 0.84, 0);
  if (customCfg && customCfg.antenna === 'none') {
    tip.visible = false;
    inner.add(tip);
  } else if (customCfg && customCfg.antenna === 'twin') {
    [-0.14, 0.14].forEach((az) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.22, 8), stemMat);
      st.position.set(0, 0.74, az); inner.add(st);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), tipMat);
      b.position.set(0, 0.86, az); inner.add(b);
    });
    tip.visible = false; inner.add(tip);
  } else if (customCfg && customCfg.antenna === 'crown') {
    const cMat = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.35, metalness: 0.82, roughness: 0.18 });
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.12, 8), cMat);
    cb.position.y = 0.7; inner.add(cb);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), cMat);
      sp.position.set(Math.cos(a) * 0.17, 0.82, Math.sin(a) * 0.17); inner.add(sp);
    }
    tip.visible = false; inner.add(tip);
  } else if (customCfg && customCfg.antenna === 'cat') {
    const earMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.3, metalness: 0.35 });
    const inEarMat = new THREE.MeshBasicMaterial({ color: accentHex });
    [-0.17, 0.17].forEach((cz) => {
      const er = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 4), earMat);
      er.position.set(0, 0.73, cz); inner.add(er);
      const ie = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), inEarMat);
      ie.position.set(0.03, 0.72, cz); inner.add(ie);
    });
    tip.visible = false; inner.add(tip);
  } else if (customCfg && customCfg.antenna === 'bolt') {
    const bMat = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.8, metalness: 0.4, roughness: 0.2 });
    const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 4), bMat);
    b1.position.set(0.02, 0.8, 0); b1.rotation.z = -0.35; inner.add(b1);
    tip.visible = false; inner.add(tip);
  } else {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.18, 10), stemMat);
    stem.position.set(0, 0.72, 0);
    inner.add(stem, tip);
  }

  // إكسسوارات المتجر ثلاثية الأبعاد
  if (eqAcc === 'crown') {
    const cMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.15 });
    const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.12, 8), cMat);
    crownBase.position.y = 0.72;
    inner.add(crownBase);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 6), cMat);
      spike.position.set(Math.cos(a) * 0.17, 0.84, Math.sin(a) * 0.17);
      inner.add(spike);
    }
  } else if (eqAcc === 'wizard') {
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.4 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.04, 18), hatMat);
    brim.position.y = 0.68;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 16), hatMat);
    cone.position.y = 0.9;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.71;
    inner.add(brim, cone, band);
  } else if (eqAcc === 'horns') {
    const hMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.25 });
    [-0.19, 0.19].forEach((hz) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 8), hMat);
      horn.position.set(0, 0.78, hz);
      horn.rotation.x = hz < 0 ? -0.45 : 0.45;
      inner.add(horn);
    });
  } else if (eqAcc === 'halo') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 24), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.92;
    inner.add(halo);
  } else if (eqAcc === 'shades') {
    const shMat = new THREE.MeshStandardMaterial({ color: 0x020617, metalness: 0.95, roughness: 0.05 });
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.4), shMat);
    glass.position.set(0.32, 0.46, 0);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.42), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    rim.position.set(0.325, 0.52, 0);
    inner.add(glass, rim);
  } else if (eqAcc === 'antenna') {
    [-0.14, 0.14].forEach((az) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.22, 8), baseMat);
      st.position.set(0, 0.75, az);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      b.position.set(0, 0.87, az);
      inner.add(st, b);
    });
  } else if (eqAcc === 'wings') {
    const wMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.55, transparent: true, opacity: 0.88 });
    [-0.36, 0.36].forEach((wz) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.05), wMat);
      wing.position.set(-0.22, 0.48, wz); wing.rotation.y = wz < 0 ? 0.5 : -0.5; wing.rotation.z = 0.25; inner.add(wing);
    });
  } else if (eqAcc === 'tophat') {
    const m = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 18), m); b.position.y = 0.68;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 16), m); t.position.y = 0.86;
    const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xe11d48 })); rb.position.y = 0.72;
    inner.add(b, t, rb);
  } else if (eqAcc === 'headphones') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 20, Math.PI), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    band.position.y = 0.52; band.rotation.y = Math.PI / 2; inner.add(band);
    [-0.32, 0.32].forEach((hz) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 12), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      cup.rotation.x = Math.PI / 2; cup.position.set(0, 0.45, hz); inner.add(cup);
    });
  } else if (eqAcc === 'cape') {
    const cp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.48), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.6 }));
    cp.position.set(-0.34, 0.38, 0); cp.rotation.z = 0.25; inner.add(cp);
  } else if (eqAcc === 'jetfins') {
    [-0.32, 0.32].forEach((fz) => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
      fin.position.set(-0.24, 0.46, fz); fin.rotation.z = 0.5; inner.add(fin);
    });
  } else if (eqAcc === 'scarf') {
    const sc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 20), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
    sc.rotation.x = Math.PI / 2; sc.position.y = 0.26; inner.add(sc);
  } else if (eqAcc === 'bow') {
    [-0.1, 0.1].forEach((bz) => {
      const bw = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), new THREE.MeshBasicMaterial({ color: 0xec4899 }));
      bw.position.set(0.12, 0.72, bz); bw.rotation.x = bz < 0 ? 1.2 : -1.2; inner.add(bw);
    });
  } else if (eqAcc === 'mohawk') {
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xfacc15 }));
      sp.position.set(i * 0.1, 0.76, 0); inner.add(sp);
    }
  } else if (eqAcc === 'visorpro') {
    const vr = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.46), new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.65 }));
    vr.position.set(0.32, 0.46, 0); inner.add(vr);
  } else if (eqAcc === 'catears') {
    [-0.18, 0.18].forEach((cz) => {
      const er = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.2, 4), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
      er.position.set(0, 0.76, cz); inner.add(er);
    });
  } else if (eqAcc === 'propeller') {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), baseMat); rod.position.y = 0.74;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.08), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); bl.position.y = 0.85;
    inner.add(rod, bl);
  } else if (eqAcc === 'shield') {
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, transparent: true, opacity: 0.82 }));
    sh.rotation.x = Math.PI / 2; sh.position.set(0.06, 0.42, -0.38); inner.add(sh);
  } else if (eqAcc === 'sword') {
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.04), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
    bd.position.set(-0.34, 0.68, 0.12); bd.rotation.x = 0.45; inner.add(bd);
  }

  // حلقة الانتظار الزمني ⏳
  const waitRingGeo = new THREE.TorusGeometry(0.38, 0.035, 10, 28);
  waitRingGeo.rotateX(Math.PI / 2);
  const waitRingMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });
  const waitRing = new THREE.Mesh(waitRingGeo, waitRingMat);
  waitRing.position.y = 0.76;
  waitRing.visible = false;
  g.add(waitRing);

  // لهب المحرك النفاث عند الطيران 🚀
  const flameGrp = new THREE.Group();
  const flameMatOuter = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
  const flameMatInner = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
  [-0.09, 0.09].forEach((fz) => {
    const fOut = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.36, 10), flameMatOuter);
    fOut.rotation.x = Math.PI;
    fOut.position.set(-0.28, 0.14, fz);
    const fIn = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 8), flameMatInner);
    fIn.rotation.x = Math.PI;
    fIn.position.set(-0.28, 0.19, fz);
    flameGrp.add(fOut, fIn);
  });
  const jetRingGeo = new THREE.TorusGeometry(0.3, 0.032, 8, 24);
  jetRingGeo.rotateX(Math.PI / 2);
  const jetRing = new THREE.Mesh(jetRingGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
  jetRing.position.y = 0.02;
  flameGrp.add(jetRing);
  flameGrp.visible = false;
  inner.add(flameGrp);

  // سلاح الليزر المثبّت على جانب الروبوت عند التقاطه 🔫
  const blasterGrp = new THREE.Group();
  const blBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.1, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 })
  );
  blBody.position.set(0.28, 0.36, 0.34);
  const blTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.12, 10),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  blTip.rotation.z = Math.PI / 2;
  blTip.position.set(0.46, 0.36, 0.34);
  blasterGrp.add(blBody, blTip);
  blasterGrp.visible = false;
  inner.add(blasterGrp);

  r3d.robotGroup = g;
  r3d.robotInner = inner;
  r3d.robotEyeL = eyeL;
  r3d.robotEyeR = eyeR;
  r3d.robotAntennaTip = tip;
  r3d.robotWaitRing = waitRing;
  r3d.robotThruster = thruster;
  r3d.robotJetFlames = flameGrp;
  r3d.robotBlasterMesh = blasterGrp;
  if (typeof buildRobotIdleProps === 'function') buildRobotIdleProps(THREE, inner, g);
  r3d.rootGroup.add(g);
  if (typeof ensureRobotFxPool === 'function') ensureRobotFxPool();
}

// --- خامات إجرائية مميزة للمصاعد ومنصة الهبوط وظل التلامس الأرضي (تعمل بدون إنترنت) ---
function ensureSpecial3DTextures() {
  if (r3d.elevatorTexLow && r3d.elevatorTexHigh && r3d.helipadTex && r3d.contactShadowTex) return;
  const THREE = window.THREE;

  const makeElevTex = (bg, stripe, border, label) => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = stripe; ctx.lineWidth = 14;
    for (let i = -128; i < 256; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
    }
    ctx.fillStyle = bg; ctx.globalAlpha = 0.88;
    ctx.fillRect(18, 18, 92, 92);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = border; ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 108, 108);
    ctx.fillStyle = border; ctx.font = 'bold 48px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, 64, 66);
    return new THREE.CanvasTexture(c);
  };

  if (!r3d.elevatorTexLow) r3d.elevatorTexLow = makeElevTex('#0f766e', '#2dd4bf', '#99f6e4', '▼');
  if (!r3d.elevatorTexHigh) r3d.elevatorTexHigh = makeElevTex('#b45309', '#facc15', '#fef08a', '▲');

  if (!r3d.helipadTex) {
    const hp = document.createElement('canvas');
    hp.width = 128; hp.height = 128;
    const hctx = hp.getContext('2d');
    hctx.fillStyle = '#0f172a'; hctx.fillRect(0, 0, 128, 128);
    hctx.strokeStyle = '#10b981'; hctx.lineWidth = 9;
    hctx.beginPath(); hctx.arc(64, 64, 50, 0, Math.PI * 2); hctx.stroke();
    hctx.strokeStyle = '#38bdf8'; hctx.lineWidth = 4;
    hctx.setLineDash([10, 8]);
    hctx.beginPath(); hctx.arc(64, 64, 38, 0, Math.PI * 2); hctx.stroke();
    hctx.setLineDash([]);
    hctx.fillStyle = '#6ee7b7'; hctx.font = '900 54px Arial, sans-serif';
    hctx.textAlign = 'center'; hctx.textBaseline = 'middle';
    hctx.fillText('H', 64, 68);
    r3d.helipadTex = new THREE.CanvasTexture(hp);
  }

  if (!r3d.contactShadowTex) {
    const sc = document.createElement('canvas');
    sc.width = 128; sc.height = 128;
    const sctx = sc.getContext('2d');
    const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.78)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.34)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0.0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 128, 128);
    r3d.contactShadowTex = new THREE.CanvasTexture(sc);
  }
}

// صندوق مشطوف الحواف مخبّأ مؤقتاً (Cached) لتحسين المظهر وتقليل إعادة البناء
function createBeveledBoxGeometry(w, h, d, r = 0.045) {
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r.toFixed(3)}`;
  if (!r3d.beveledGeoCache) r3d.beveledGeoCache = {};
  if (r3d.beveledGeoCache[key]) return r3d.beveledGeoCache[key];
  const geo = createRoundedBoxGeometry(w, h, d, r);
  r3d.beveledGeoCache[key] = geo;
  return geo;
}

// صندوق مستدير الحواف بسيط (fallback آمن على BoxGeometry إذا تعذر RoundedBox)
function createRoundedBoxGeometry(w, h, d, r = 0.06) {
  const THREE = window.THREE;
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -hh - r);
  shape.lineTo(hw, -hh - r);
  shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
  shape.lineTo(hw + r, hh);
  shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
  shape.lineTo(-hw, hh + r);
  shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
  shape.lineTo(-hw - r, -hh);
  shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d - r * 2,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: r * 0.6,
    bevelThickness: r,
  });
  geo.center();
  return geo;
}

// تنظيف آمن للمجموعات قبل إعادة البناء (يتخطى الهندسات والخامات المشتركة لمنع التسرب وإعادة الرفع)
function clear3DGroup(group) {
  if (!group) return;
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj.geometry && obj.geometry.dispose && !(obj.userData && obj.userData.sharedGeo)) obj.geometry.dispose();
      if (obj.material && !(obj.userData && obj.userData.sharedMat)) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m && m.dispose && m.dispose());
        else if (obj.material.dispose) obj.material.dispose();
      }
    });
  }
}

// --- بناء الطبقة الثابتة (تُبنى مرة واحدة لكل مرحلة/ثيم مع InstancedMesh لتقليل draw calls) ---
function compute3DStaticSignature(grid) {
  const eqStyle = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.style) || 'auto';
  const wId = (!isCustomLevelActive && activeLevelData && activeLevelData.world) ? activeLevelData.world : 5;
  let mask = '';
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = grid[r][c];
      if (v === 1) mask += 'W';
      else if (v === 2 || v === 12 || v === 13) mask += 'U';
      else if (v === 0 || v === 4 || v === 23 || v === 24) mask += 'R';
      else mask += 'X';
    }
    mask += '|';
  }
  return `${currentMode}:${isCustomLevelActive ? 'c' : (activeLevelData ? activeLevelData.id : 0)}:${wId}:${eqStyle}:${grid.length}x${grid[0].length}:${mask}`;
}

function compute3DDynamicSignature(grid) {
  const isEd = currentMode === 'editor';
  const activeTick = isEd ? 0 : tickCount;
  let hasTimed = false;
  let dynStr = '';
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = grid[r][c];
      if (v === 12 || v === 13 || v === 15 || v === 16 || v === 18 || v === 19 || v === 23 || v === 24) hasTimed = true;
      if (v !== 0 && v !== 1) dynStr += `${r},${c}:${v};`;
    }
  }
  const coinStr = (!isEd && typeof activeBoardCoins !== 'undefined' && activeBoardCoins) ? Array.from(activeBoardCoins).sort().join(';') : '';
  const deadStr = (!isEd && typeof destroyedDroneKeys !== 'undefined' && destroyedDroneKeys) ? Array.from(destroyedDroneKeys).sort().join(';') : '';
  const tPart = hasTimed ? `p${activeTick % 4}` : 'static';
  return `${r3d.staticSig}|${lasersOff ? 1 : 0}:${hasKey ? 1 : 0}:${tPart}:${coinStr}:${deadStr}:${dynStr}`;
}

function rebuild3DStatic(grid) {
  if (!r3d.initialized || !grid || grid.length === 0) return;
  const THREE = window.THREE;
  const rows = grid.length;
  const cols = grid[0].length;
  r3d.rows = rows;
  r3d.cols = cols;

  const wId = (!isCustomLevelActive && activeLevelData && activeLevelData.world) ? activeLevelData.world : 5;
  r3d.worldId = wId;
  r3d.theme = getActiveTheme();
  const th = r3d.theme;

  // تحديث إضاءة الحافة والضباب الخفيف المتناغم وخلفية الحاوية حسب العالم
  if (r3d.rimLight) r3d.rimLight.color.setHex(th.rim);
  if (THREE.FogExp2) {
    r3d.themeFog = new THREE.FogExp2(th.skyTop, 0.022);
    if (r3d.cam.preset !== 'pov') r3d.scene.fog = r3d.themeFog;
  }
  const container = document.getElementById('board-container');
  if (container && viewMode3D) {
    const topHex = '#' + th.skyTop.toString(16).padStart(6, '0');
    const botHex = '#' + th.skyBot.toString(16).padStart(6, '0');
    container.style.background = `radial-gradient(circle at 30% 20%, ${botHex} 0%, ${topHex} 88%)`;
  }

  clear3DGroup(r3d.staticGroup);
  r3d.tilePickables = [];

  // قاعدة الجزيرة العائمة مشطوفة الحواف
  const islandW = cols + 0.56;
  const islandD = rows + 0.56;
  const islandMat = new THREE.MeshStandardMaterial({ color: th.base, roughness: 0.58, metalness: 0.3, envMapIntensity: 0.55 });
  const island = new THREE.Mesh(createBeveledBoxGeometry(islandW, 0.56, islandD, 0.12), islandMat);
  island.userData = { sharedGeo: true };
  island.position.y = -0.36;
  island.receiveShadow = true;
  island.castShadow = true;
  r3d.staticGroup.add(island);

  // شريط إضاءة ملون يحيط بحافة الجزيرة
  const trimMat = new THREE.MeshStandardMaterial({ color: th.accent, emissive: th.accent, emissiveIntensity: 0.45, roughness: 0.32 });
  const trim = new THREE.Mesh(createBeveledBoxGeometry(islandW + 0.08, 0.09, islandD + 0.08, 0.03), trimMat);
  trim.userData = { sharedGeo: true };
  trim.position.y = -0.09;
  r3d.staticGroup.add(trim);

  // مستوى التقاط واحد سريع (O(1)) لمحرر 3D باستخدام Raycaster بدلاً من 64 صندوقاً
  const pickPlaneGeo = new THREE.PlaneGeometry(cols, rows);
  pickPlaneGeo.rotateX(-Math.PI / 2);
  const pickPlane = new THREE.Mesh(pickPlaneGeo, new THREE.MeshBasicMaterial({ visible: false }));
  pickPlane.position.y = 0.04;
  pickPlane.userData = { isBoardPlane: true, rows, cols };
  r3d.staticGroup.add(pickPlane);
  r3d.tilePickables.push(pickPlane);

  // فرز المربعات الثابتة لتجميعها عبر InstancedMesh (تقليل كبير في draw calls)
  const roadAPos = [];
  const roadBPos = [];
  const wallPos = [];
  const waterBedPos = [];
  const dummy = new THREE.Object3D();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = grid[r][c];
      const pos = cellToWorld(r, c, rows, cols);
      const checker = (r + c) % 2 === 0;
      if (t === 0 || t === 4) {
        (checker ? roadAPos : roadBPos).push(pos);
      } else if (t === 1) {
        if (th.wallProp) {
          roadAPos.push(pos);
          const propGrp = new THREE.Group();
          propGrp.position.set(pos.x, 0, pos.z);
          r3d.staticGroup.add(propGrp);
          buildWallProp3D(propGrp, th.wallProp, r, c, th, () => null);
        } else {
          wallPos.push(pos);
        }
      } else if (t === 2 || t === 12 || t === 13) {
        waterBedPos.push(pos);
      }
    }
  }

  // InstancedMesh للأرضيات المشطوفة (A / B)
  const slabGeo = createBeveledBoxGeometry(0.94, 0.16, 0.94, 0.035);
  const addInstancedSlabs = (list, colorHex) => {
    if (list.length === 0) return;
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.58, metalness: 0.1, envMapIntensity: 0.48 });
    const inst = new THREE.InstancedMesh(slabGeo, mat, list.length);
    inst.userData = { sharedGeo: true };
    inst.receiveShadow = true;
    inst.castShadow = false;
    for (let i = 0; i < list.length; i++) {
      dummy.position.set(list[i].x, -0.08, list[i].z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    r3d.staticGroup.add(inst);
  };
  addInstancedSlabs(roadAPos, th.roadA);
  addInstancedSlabs(roadBPos, th.roadB);

  // InstancedMesh للجدران الافتراضية المشطوفة (قاعدة + تاج + أخدود سفلي في 3 draw calls فقط)
  if (wallPos.length > 0) {
    const wGeo = createBeveledBoxGeometry(0.95, 0.78, 0.95, 0.045);
    const wMat = new THREE.MeshStandardMaterial({ color: th.wall, roughness: 0.62, metalness: 0.18, envMapIntensity: 0.52 });
    const wInst = new THREE.InstancedMesh(wGeo, wMat, wallPos.length);
    wInst.userData = { sharedGeo: true };
    wInst.castShadow = true;
    wInst.receiveShadow = true;

    const cGeo = createBeveledBoxGeometry(0.84, 0.1, 0.84, 0.03);
    const cMat = new THREE.MeshStandardMaterial({ color: th.wallCap, roughness: 0.48, metalness: 0.24, envMapIntensity: 0.58 });
    const cInst = new THREE.InstancedMesh(cGeo, cMat, wallPos.length);
    cInst.userData = { sharedGeo: true };
    cInst.castShadow = true;
    cInst.receiveShadow = true;

    const gGeo = new THREE.BoxGeometry(0.97, 0.06, 0.97);
    const gMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 });
    const gInst = new THREE.InstancedMesh(gGeo, gMat, wallPos.length);

    for (let i = 0; i < wallPos.length; i++) {
      dummy.position.set(wallPos[i].x, 0.31, wallPos[i].z);
      dummy.updateMatrix();
      wInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(wallPos[i].x, 0.73, wallPos[i].z);
      dummy.updateMatrix();
      cInst.setMatrixAt(i, dummy.matrix);
      dummy.position.set(wallPos[i].x, 0.02, wallPos[i].z);
      dummy.updateMatrix();
      gInst.setMatrixAt(i, dummy.matrix);
    }
    wInst.instanceMatrix.needsUpdate = true;
    cInst.instanceMatrix.needsUpdate = true;
    gInst.instanceMatrix.needsUpdate = true;
    r3d.staticGroup.add(wInst, cInst, gInst);
  }

  // InstancedMesh لقيعان المياه الداكنة
  if (waterBedPos.length > 0) {
    const bGeo = new THREE.BoxGeometry(0.94, 0.08, 0.94);
    const bMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.9 });
    const bInst = new THREE.InstancedMesh(bGeo, bMat, waterBedPos.length);
    bInst.receiveShadow = true;
    for (let i = 0; i < waterBedPos.length; i++) {
      dummy.position.set(waterBedPos[i].x, -0.16, waterBedPos[i].z);
      dummy.updateMatrix();
      bInst.setMatrixAt(i, dummy.matrix);
    }
    bInst.instanceMatrix.needsUpdate = true;
    r3d.staticGroup.add(bInst);
  }

  // ضبط مسافة الكاميرا تلقائياً فقط عند تغيّر المرحلة أو أبعاد الشبكة
  const maxDim = Math.max(rows, cols);
  const layoutKey = `${currentMode}:${isCustomLevelActive ? 'custom' : (activeLevelData ? activeLevelData.id : '0')}:${rows}x${cols}`;
  if (r3d.lastLayoutKey !== layoutKey) {
    r3d.lastLayoutKey = layoutKey;
    r3d.prevBridgeAngles = {};
    r3d.prevElevHeights = {};
    r3d.prevDronePos = {};
    if (r3d.cam.preset === 'top') {
      r3d.cam.targetRadius = maxDim * 1.48 + 1.2;
    } else {
      r3d.cam.targetRadius = maxDim * 1.56 + 1.4;
    }
  }
  r3d.dirLight.shadow.camera.left = -(maxDim * 0.8 + 1.5);
  r3d.dirLight.shadow.camera.right = (maxDim * 0.8 + 1.5);
  r3d.dirLight.shadow.camera.top = (maxDim * 0.8 + 1.5);
  r3d.dirLight.shadow.camera.bottom = -(maxDim * 0.8 + 1.5);
  r3d.dirLight.shadow.camera.updateProjectionMatrix();
}

// --- بناء الطبقة الديناميكية (تُحدَّث دون لمس الجدران أو الأرضيات الثابتة) ---
function rebuild3DDynamic(grid) {
  if (!r3d.initialized || !grid || grid.length === 0) return;
  const THREE = window.THREE;
  const rows = grid.length;
  const cols = grid[0].length;
  const th = r3d.theme || getActiveTheme();

  clear3DGroup(r3d.dynamicGroup);
  r3d.animatedItems = [];
  r3d.enemyEntries = [];

  const activeTick = currentMode === 'editor' ? 0 : tickCount;
  const isEd = currentMode === 'editor';

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = grid[r][c];
      if (t === 0 || t === 1) continue;
      const pos = cellToWorld(r, c, rows, cols);
      build3DTile(r, c, t, pos.x, pos.z, activeTick, isEd, th);
    }
  }

  // رسم الحراس الآليين المتحركين (Patrolling Quad-Rotor Drones) بهندسة وخامات مشتركة وحركة سلسة
  r3d.droneEntries = [];
  if (typeof getActiveDronePositions === 'function') {
    const drones = getActiveDronePositions(activeTick, grid);
    if (drones.length > 0) {
      if (!r3d.sharedDroneHullGeo) {
        r3d.sharedDroneHullGeo = new THREE.OctahedronGeometry(0.24, 1);
        r3d.sharedDroneHullMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.22, metalness: 0.85, envMapIntensity: 0.72 });
        r3d.sharedDroneEyeGeo = new THREE.SphereGeometry(0.095, 10, 10);
        r3d.sharedDroneEyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        r3d.sharedDroneRingGeo = new THREE.TorusGeometry(0.36, 0.028, 8, 20);
        r3d.sharedDroneRingMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 });
        r3d.sharedDroneArmGeo = new THREE.BoxGeometry(0.58, 0.04, 0.04);
        r3d.sharedDroneRotorGeo = new THREE.BoxGeometry(0.24, 0.015, 0.045);
        r3d.sharedDroneRotorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
      }
      drones.forEach((dr) => {
        const dp = cellToWorld(dr.r, dr.c, rows, cols);
        const dKey = `${dr.homeR},${dr.homeC}`;
        const prevD = r3d.prevDronePos[dKey];
        const startX = prevD ? prevD.x : dp.x;
        const startZ = prevD ? prevD.z : dp.z;
        r3d.prevDronePos[dKey] = { x: startX, z: startZ };

        const dg = new THREE.Group();
        dg.position.set(startX, 0.4, startZ);

        const hull = new THREE.Mesh(r3d.sharedDroneHullGeo, r3d.sharedDroneHullMat);
        hull.userData = { sharedGeo: true, sharedMat: true };
        hull.castShadow = true;
        dg.add(hull);

        // ذراعا الدرون المتقاطعتان + 4 مراوح دوّارة
        const armA = new THREE.Mesh(r3d.sharedDroneArmGeo, r3d.sharedDroneHullMat);
        armA.userData = { sharedGeo: true, sharedMat: true };
        armA.rotation.y = Math.PI / 4;
        armA.position.y = 0.08;
        const armB = new THREE.Mesh(r3d.sharedDroneArmGeo, r3d.sharedDroneHullMat);
        armB.userData = { sharedGeo: true, sharedMat: true };
        armB.rotation.y = -Math.PI / 4;
        armB.position.y = 0.08;
        dg.add(armA, armB);

        const rotors = [];
        [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([rx, rz]) => {
          const rotMesh = new THREE.Mesh(r3d.sharedDroneRotorGeo, r3d.sharedDroneRotorMat);
          rotMesh.userData = { sharedGeo: true, sharedMat: true };
          rotMesh.position.set(rx, 0.115, rz);
          dg.add(rotMesh);
          rotors.push(rotMesh);
        });

        const eye = new THREE.Mesh(r3d.sharedDroneEyeGeo, r3d.sharedDroneEyeMat);
        eye.userData = { sharedGeo: true, sharedMat: true };
        eye.position.set(0, 0.04, 0.2);
        dg.add(eye);

        const warnRing = new THREE.Mesh(r3d.sharedDroneRingGeo, r3d.sharedDroneRingMat);
        warnRing.userData = { sharedGeo: true, sharedMat: true };
        warnRing.rotation.x = Math.PI / 2;
        warnRing.position.y = -0.2;
        dg.add(warnRing);

        r3d.dynamicGroup.add(dg);
        r3d.droneEntries.push({
          key: dKey,
          mesh: dg,
          rotors,
          tx: dp.x,
          tz: dp.z,
          horiz: !!dr.horiz,
          phase: dr.homeR * 1.1 + dr.homeC * 0.8,
        });
      });
    }
  }

  // رسم القطع النقدية الذهبية الدوّارة بهندسة وخامات مشتركة 🪙
  if (!isEd && typeof activeBoardCoins !== 'undefined' && activeBoardCoins && activeBoardCoins.size > 0) {
    if (!r3d.sharedCoinGeo) {
      r3d.sharedCoinGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16);
      r3d.sharedCoinGeo.rotateX(Math.PI / 2);
      r3d.sharedCoinMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        metalness: 0.92,
        roughness: 0.14,
        envMapIntensity: 0.78,
      });
      r3d.sharedCoinInnerGeo = new THREE.TorusGeometry(0.14, 0.025, 6, 14);
      r3d.sharedCoinInnerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    }
    activeBoardCoins.forEach((key) => {
      const [cr, cc] = key.split(',').map(Number);
      if (Number.isNaN(cr) || Number.isNaN(cc)) return;
      const cp = cellToWorld(cr, cc, rows, cols);
      const cg = new THREE.Group();
      const tileV = grid[cr] ? grid[cr][cc] : 0;
      const baseH = tileV === 20 ? 1.18 : ((tileV === 1 || tileV === 2 || tileV === 23 || tileV === 24) ? 1.28 : 0.42);
      cg.position.set(cp.x, baseH, cp.z);
      const disc = new THREE.Mesh(r3d.sharedCoinGeo, r3d.sharedCoinMat);
      disc.userData = { sharedGeo: true, sharedMat: true };
      disc.castShadow = true;
      const rim = new THREE.Mesh(r3d.sharedCoinInnerGeo, r3d.sharedCoinInnerMat);
      rim.userData = { sharedGeo: true, sharedMat: true };
      cg.add(disc, rim);
      r3d.dynamicGroup.add(cg);
      r3d.animatedItems.push({ kind: 'floatSpin', mesh: cg, baseY: baseH, phase: cr * 0.9 + cc * 1.1 });
    });
  }

  r3d.shadowDirty = true;
  if (r3d.renderer && r3d.renderer.shadowMap) r3d.renderer.shadowMap.needsUpdate = true;
  sync3DTrail();
}

function rebuild3DBoard(grid, forceAll = false) {
  if (!r3d.initialized || !grid || grid.length === 0) return;
  const sSig = compute3DStaticSignature(grid);
  if (forceAll || sSig !== r3d.staticSig) {
    r3d.staticSig = sSig;
    rebuild3DStatic(grid);
  }
  r3d.dynamicSig = compute3DDynamicSignature(grid);
  rebuild3DDynamic(grid);
}

function buildWallProp3D(cellGroup, wallProp, r, c, th, addRoadBase) {
  const THREE = window.THREE;
  addRoadBase(th.roadA, 0.72, 0.05);
  if (wallProp === 'trees') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.13, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
    );
    trunk.position.y = 0.17;
    trunk.castShadow = true;
    const leaf1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.56, 8),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 })
    );
    leaf1.position.y = 0.52;
    leaf1.castShadow = true;
    const leaf2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.3, 0.46, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 })
    );
    leaf2.position.y = 0.84;
    leaf2.castShadow = true;
    cellGroup.add(trunk, leaf1, leaf2);
  } else if (wallProp === 'spikes') {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.12, 0.88),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 })
    );
    base.position.y = 0.06;
    cellGroup.add(base);
    const spMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0xbe123c, emissiveIntensity: 0.25, metalness: 0.92, roughness: 0.18 });
    [[0, 0, 0.82, 0.19], [-0.24, -0.24, 0.52, 0.13], [0.24, -0.24, 0.52, 0.13], [-0.24, 0.24, 0.52, 0.13], [0.24, 0.24, 0.52, 0.13]].forEach(([ox, oz, h, rad]) => {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4), spMat);
      sp.position.set(ox, 0.12 + h / 2, oz);
      sp.castShadow = true;
      cellGroup.add(sp);
    });
  } else if (wallProp === 'cactus') {
    const cMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.86, 10), cMat);
    stem.position.y = 0.43;
    stem.castShadow = true;
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 8), cMat);
    armL.position.set(-0.22, 0.52, 0);
    const armLJ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), cMat);
    armLJ.position.set(-0.14, 0.42, 0);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 8), cMat);
    armR.position.set(0.22, 0.62, 0);
    const armRJ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), cMat);
    armRJ.position.set(0.14, 0.52, 0);
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    flower.position.y = 0.89;
    cellGroup.add(stem, armL, armLJ, armR, armRJ, flower);
  } else if (wallProp === 'crystals') {
    const cMat1 = new THREE.MeshStandardMaterial({ color: 0x7c3aed, emissive: 0x6d28d9, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.9 });
    const cMat2 = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.6, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.9 });
    const main = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.05, 6), cMat1);
    main.position.y = 0.52; main.rotation.z = 0.08; main.castShadow = true;
    const s1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 5), cMat2);
    s1.position.set(-0.22, 0.32, 0.14); s1.rotation.z = 0.3;
    const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 5), cMat2);
    s2.position.set(0.22, 0.27, -0.14); s2.rotation.z = -0.28;
    cellGroup.add(main, s1, s2);
  } else if (wallProp === 'towers') {
    const stone = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.72, metalness: 0.15 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.86, 0.76), stone);
    body.position.y = 0.43; body.castShadow = true; body.receiveShadow = true;
    cellGroup.add(body);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 });
    [[-0.28, -0.28], [0.28, -0.28], [-0.28, 0.28], [0.28, 0.28]].forEach(([ox, oz]) => {
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.2), stone);
      bt.position.set(ox, 0.95, oz);
      cellGroup.add(bt);
    });
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 4), roofMat);
    spire.position.y = 1.06; spire.rotation.y = Math.PI / 4;
    cellGroup.add(spire);
  } else if (wallProp === 'mushrooms') {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.19, 0.5, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
    );
    stalk.position.y = 0.25; stalk.castShadow = true;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 })
    );
    cap.position.y = 0.44; cap.castShadow = true;
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [[0.18, 0.72, 0.15], [-0.2, 0.68, 0.1], [0, 0.74, -0.22]].forEach(([dx, dy, dz]) => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), dotMat);
      dot.position.set(dx, dy, dz);
      cellGroup.add(dot);
    });
    cellGroup.add(stalk, cap);
  } else if (wallProp === 'bamboo') {
    const bMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.55 });
    [[-0.18,-0.12,0.95],[0.18,0.14,0.78],[0.02,-0.18,0.88]].forEach(([bx,bz,bh]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, bh, 8), bMat);
      pole.position.set(bx, bh / 2, bz); pole.castShadow = true; cellGroup.add(pole);
    });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.1), new THREE.MeshBasicMaterial({ color: 0x84cc16 }));
    leaf.position.set(0.05, 0.75, 0); leaf.rotation.z = 0.4; cellGroup.add(leaf);
  } else if (wallProp === 'icebergs') {
    const iMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.25, roughness: 0.12, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.98, 5), iMat);
    m.position.y = 0.49; m.castShadow = true;
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 5), new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.15 }));
    s.position.set(0.2, 0.31, -0.15); cellGroup.add(m, s);
  } else if (wallProp === 'pyramids') {
    const py = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.88, 4), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.55, roughness: 0.3 }));
    py.position.y = 0.44; py.rotation.y = Math.PI / 4; py.castShadow = true;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 4), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    cap.position.y = 0.78; cap.rotation.y = Math.PI / 4; cellGroup.add(py, cap);
  } else if (wallProp === 'pillars') {
    const pMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.66), pMat); base.position.y = 0.07;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.72, 12), pMat); col.position.y = 0.5; col.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), pMat); top.position.y = 0.9; cellGroup.add(base, col, top);
  } else if (wallProp === 'lanterns') {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.65, 8), new THREE.MeshStandardMaterial({ color: 0x1c1917 })); post.position.y = 0.32;
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf59e0b, emissiveIntensity: 0.85 }));
    glow.position.y = 0.74; glow.scale.set(1, 0.82, 1);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0x1c1917 })); roof.position.y = 0.98;
    cellGroup.add(post, glow, roof);
  } else if (wallProp === 'gears') {
    const gMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.82, roughness: 0.25 });
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), gMat); disk.position.y = 0.28; disk.castShadow = true;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.82, 10), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85 })); post.position.y = 0.41;
    cellGroup.add(disk, post);
  } else if (wallProp === 'coral') {
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.6 })); c1.position.set(0, 0.38, 0);
    const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 8), new THREE.MeshStandardMaterial({ color: 0xfb7185 })); c2.position.set(-0.22, 0.46, 0.1); c2.rotation.z = 0.3;
    const c3 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.48, 8), new THREE.MeshStandardMaterial({ color: 0x2dd4bf })); c3.position.set(0.22, 0.42, -0.1); c3.rotation.z = -0.25;
    cellGroup.add(c1, c2, c3);
  } else if (wallProp === 'totems') {
    const stone = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.56), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })); stone.position.y = 0.46; stone.castShadow = true;
    const eye1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0x14b8a6 })); eye1.position.set(-0.14, 0.66, 0.29);
    const eye2 = eye1.clone(); eye2.position.x = 0.14;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), new THREE.MeshBasicMaterial({ color: 0xfacc15 })); crown.position.y = 0.94;
    cellGroup.add(stone, eye1, eye2, crown);
  }
}

function build3DTile(r, c, t, x, z, activeTick, isEd, th) {
  const THREE = window.THREE;
  const checker = (r + c) % 2 === 0;
  const cellGroup = new THREE.Group();
  cellGroup.position.set(x, 0, z);
  r3d.dynamicGroup.add(cellGroup);

  // الأرضية الافتراضية للمربع (مشطوفة الحواف ومخبأة هندسياً)
  const addRoadBase = (colorHex = checker ? th.roadA : th.roadB, roughness = 0.58, metalness = 0.1, yTop = 0.0) => {
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness, metalness, envMapIntensity: 0.48 });
    const slab = new THREE.Mesh(createBeveledBoxGeometry(0.94, 0.16, 0.94, 0.035), mat);
    slab.userData = { sharedGeo: true };
    slab.position.y = yTop - 0.08;
    slab.receiveShadow = true;
    slab.castShadow = false;
    cellGroup.add(slab);
    return slab;
  };

  const addWaterPool = () => {
    // طبقة ماء شفافة لامعة (القاع مجمّع ضمن staticGroup عبر InstancedMesh)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 0.72,
    });
    const water = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.92), waterMat);
    water.position.y = -0.09;
    water.receiveShadow = true;
    cellGroup.add(water);
    r3d.animatedItems.push({ kind: 'water', mesh: water, baseY: -0.09, phase: (r * 0.9 + c * 1.1) });
  };

  if (t === 0) {
    addRoadBase();
  } else if (t === 1) {
    if (th.wallProp) {
      buildWallProp3D(cellGroup, th.wallProp, r, c, th, addRoadBase);
    } else {
      // جدار معماري مجسّم بقاعدة وتاج
      const wallMat = new THREE.MeshStandardMaterial({ color: th.wall, roughness: 0.65, metalness: 0.15 });
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 0.95), wallMat);
      wall.position.y = 0.31;
      wall.castShadow = true;
      wall.receiveShadow = true;
      cellGroup.add(wall);

      const capMat = new THREE.MeshStandardMaterial({ color: th.wallCap, roughness: 0.5, metalness: 0.2 });
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.84), capMat);
      cap.position.y = 0.73;
      cap.castShadow = true;
      cap.receiveShadow = true;
      cellGroup.add(cap);

      // حافة زخرفية صغيرة
      const groove = new THREE.Mesh(
        new THREE.BoxGeometry(0.97, 0.06, 0.97),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.8 })
      );
      groove.position.y = 0.02;
      cellGroup.add(groove);
    }
  } else if (t === 2) {
    addWaterPool();
  } else if (t === 3) {
    // علم الهدف المتألق
    addRoadBase(0xdcfce7, 0.45, 0.1);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45, roughness: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 28), padMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    cellGroup.add(ring);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.05, 12), poleMat);
    pole.position.set(-0.2, 0.52, -0.2);
    pole.castShadow = true;
    cellGroup.add(pole);

    const knob = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 0.4, metalness: 0.8, roughness: 0.2 })
    );
    knob.position.set(-0.2, 1.06, -0.2);
    cellGroup.add(knob);

    const flagGeo = new THREE.PlaneGeometry(0.58, 0.38, 1, 1);
    flagGeo.translate(0.29, 0, 0);
    const curFlagTex = createLanguageFlagTexture(typeof currentLang !== 'undefined' ? currentLang : 'ar');
    const flagMat = new THREE.MeshStandardMaterial({
      map: curFlagTex,
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(-0.18, 0.85, -0.2);
    flag.castShadow = true;
    cellGroup.add(flag);
    r3d.animatedItems.push({ kind: 'flag', mesh: flag, ring, phase: 0 });
  } else if (t === 4) {
    // جوهرة ماسية طائرة دوّارة
    addRoadBase();
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.7,
      roughness: 0.08,
      metalness: 0.35,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), gemMat);
    gem.position.y = 0.44;
    gem.scale.set(0.85, 1.25, 0.85);
    gem.castShadow = true;
    cellGroup.add(gem);
    r3d.animatedItems.push({ kind: 'floatSpin', mesh: gem, baseY: 0.44, phase: r * 1.3 + c * 0.7 });
  } else if (t === 5) {
    // زر كهربائي لإطفاء الليزر
    addRoadBase(0xf3e8ff, 0.45, 0.1);
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.4, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.6 })
    );
    ped.position.y = 0.06;
    ped.castShadow = true;
    ped.receiveShadow = true;
    cellGroup.add(ped);

    const active = lasersOff && !isEd;
    const btnMat = new THREE.MeshStandardMaterial({
      color: active ? 0x22c55e : 0xa855f7,
      emissive: active ? 0x16a34a : 0x9333ea,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, active ? 0.06 : 0.14, 20), btnMat);
    btn.position.y = active ? 0.12 : 0.16;
    btn.castShadow = true;
    cellGroup.add(btn);
  } else if (t === 6) {
    // بوابة الليزر الكهربائية
    const off = lasersOff && !isEd;
    addRoadBase(off ? 0xecfdf5 : 0x450a0a, 0.45, 0.1);
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.75 });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.85, 10), pylonMat);
    p1.position.set(-0.37, 0.42, 0);
    p1.castShadow = true;
    const p2 = p1.clone();
    p2.position.set(0.37, 0.42, 0);
    cellGroup.add(p1, p2);

    if (!off) {
      const beamMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 2.2,
        transparent: true,
        opacity: 0.9,
      });
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), beamMat);
      b1.rotation.z = Math.PI / 2;
      b1.position.y = 0.28;
      const b2 = b1.clone();
      b2.position.y = 0.56;
      cellGroup.add(b1, b2);
      r3d.animatedItems.push({ kind: 'pulse', mesh: b1, phase: 0 });
      r3d.animatedItems.push({ kind: 'pulse', mesh: b2, phase: 1.5 });
    }
  } else if (t === 7) {
    // المفتاح الذهبي ثلاثي الأبعاد
    addRoadBase(0xfffbeb, 0.5, 0.1);
    const keyGrp = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.18,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 10, 20), goldMat);
    bow.position.set(-0.16, 0, 0);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.05), goldMat);
    shaft.position.set(0.1, 0, 0);
    const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.05), goldMat);
    tooth1.position.set(0.24, -0.06, 0);
    const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.05), goldMat);
    tooth2.position.set(0.15, -0.05, 0);
    keyGrp.add(bow, shaft, tooth1, tooth2);
    keyGrp.rotation.z = 0.35;
    keyGrp.position.y = 0.46;
    keyGrp.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    cellGroup.add(keyGrp);
    r3d.animatedItems.push({ kind: 'floatSpin', mesh: keyGrp, baseY: 0.46, phase: 0.8 });
  } else if (t === 8) {
    // باب مقفل بإطار خشبي/برونزي وقفل ذهبي
    const open = hasKey && !isEd;
    addRoadBase(open ? 0xecfdf5 : 0x78350f, 0.65, 0.1);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.55, metalness: 0.3 });
    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.22), frameMat);
    leftPost.position.set(-0.38, 0.46, 0);
    leftPost.castShadow = true;
    const rightPost = leftPost.clone();
    rightPost.position.set(0.38, 0.46, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, 0.24), frameMat);
    topBar.position.set(0, 0.88, 0);
    topBar.castShadow = true;
    cellGroup.add(leftPost, rightPost, topBar);

    if (!open) {
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.5, metalness: 0.35 });
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.78, 0.1), doorMat);
      panel.position.y = 0.4;
      panel.castShadow = true;
      cellGroup.add(panel);

      const lockMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.18, emissive: 0xd97706, emissiveIntensity: 0.25 });
      const lock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.16), lockMat);
      lock.position.set(0, 0.42, 0.03);
      cellGroup.add(lock);
    }
  } else if (t === 9) {
    // بوابة النقل الفوري 🌀
    addRoadBase(0xe0e7ff, 0.35, 0.2);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24),
      new THREE.MeshStandardMaterial({ color: 0x4f46e5, emissive: 0x7c3aed, emissiveIntensity: 1.2, transparent: true, opacity: 0.82 })
    );
    disc.position.y = 0.03;
    cellGroup.add(disc);

    const ringOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.05, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x6366f1, emissiveIntensity: 1.0 })
    );
    ringOuter.rotation.x = Math.PI / 2;
    ringOuter.position.y = 0.12;
    cellGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.035, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xc026d3, emissiveIntensity: 1.3 })
    );
    ringInner.position.y = 0.38;
    cellGroup.add(ringInner);
    r3d.animatedItems.push({ kind: 'portal', mesh: ringInner, disc, phase: r + c });
  } else if (t === 10) {
    // بلاط جليد لامع منزلق ❄️
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.18,
      roughness: 0.07,
      metalness: 0.28,
      transparent: true,
      opacity: 0.9,
    });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.16, 0.94), iceMat);
    slab.position.y = -0.07;
    slab.receiveShadow = true;
    cellGroup.add(slab);

    const shine = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.012, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })
    );
    shine.rotation.y = Math.PI / 4;
    shine.position.y = 0.018;
    cellGroup.add(shine);
  } else if (t === 11) {
    // بلاط متصدع سينهار خلف الروبوت
    addRoadBase(0xd6a67e, 0.85, 0.05);
    const crackMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
    const cr1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.015, 0.05), crackMat);
    cr1.rotation.y = 0.5;
    cr1.position.set(0, 0.012, 0);
    const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.015, 0.045), crackMat);
    cr2.rotation.y = -0.85;
    cr2.position.set(0.08, 0.012, -0.04);
    cellGroup.add(cr1, cr2);
  } else if (t === 12 || t === 13) {
    // الجسر الدوّار فوق الماء
    addWaterPool();
    const horiz = isBridgeHorizontal(t, activeTick);
    const targetAng = horiz ? 0 : Math.PI / 2;
    const bKey = `${r},${c}`;
    const startAng = r3d.prevBridgeAngles[bKey] !== undefined ? r3d.prevBridgeAngles[bKey] : targetAng;
    r3d.prevBridgeAngles[bKey] = targetAng;
    const bridgeGrp = new THREE.Group();
    bridgeGrp.position.y = 0.0;
    bridgeGrp.rotation.y = startAng;

    const pivot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.3 })
    );
    pivot.position.y = -0.06;
    cellGroup.add(pivot);

    const plankMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5, metalness: 0.12 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.48), plankMat);
    deck.position.y = 0.02;
    deck.castShadow = true;
    deck.receiveShadow = true;
    bridgeGrp.add(deck);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4, metalness: 0.45 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.06), railMat);
    r1.position.set(0, 0.1, -0.22);
    const r2 = r1.clone();
    r2.position.set(0, 0.1, 0.22);
    bridgeGrp.add(r1, r2);

    cellGroup.add(bridgeGrp);
    r3d.animatedItems.push({ kind: 'bridge', mesh: bridgeGrp, targetRotY: targetAng });
  } else if (t === 14) {
    // القرص الدوّار (الترس الميكانيكي ⚙️)
    addRoadBase(0xfef3c7, 0.45, 0.2);
    const gearGrp = new THREE.Group();
    const gearMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.72, roughness: 0.26 });
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 20), gearMat);
    wheel.position.y = 0.04;
    wheel.castShadow = true;
    wheel.receiveShadow = true;
    gearGrp.add(wheel);

    for (let k = 0; k < 8; k++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.11), gearMat);
      const a = (k / 8) * Math.PI * 2;
      tooth.position.set(Math.cos(a) * 0.39, 0.04, Math.sin(a) * 0.39);
      tooth.rotation.y = -a;
      tooth.castShadow = true;
      gearGrp.add(tooth);
    }

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.11, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.25 })
    );
    hub.position.y = 0.05;
    gearGrp.add(hub);
    cellGroup.add(gearGrp);
    r3d.animatedItems.push({ kind: 'spinner', mesh: gearGrp, phase: r * 0.5 + c * 0.5 });
  } else if (t === 15 || t === 16) {
    // الليزر المتقطع (يتبدل مع النبضات)
    const isOpen = isIntermittentLaserOpen(t, activeTick);
    addRoadBase(isOpen ? 0xdcfce7 : 0x450a0a, 0.45, 0.1);
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 });
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.82, 10), pylonMat);
    p1.position.set(-0.37, 0.41, 0);
    p1.castShadow = true;
    const p2 = p1.clone();
    p2.position.set(0.37, 0.41, 0);
    cellGroup.add(p1, p2);

    const lampMat = new THREE.MeshStandardMaterial({
      color: isOpen ? 0x22c55e : 0xef4444,
      emissive: isOpen ? 0x16a34a : 0xdc2626,
      emissiveIntensity: 1.8,
    });
    const l1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), lampMat);
    l1.position.set(-0.37, 0.84, 0);
    const l2 = l1.clone();
    l2.position.set(0.37, 0.84, 0);
    cellGroup.add(l1, l2);

    if (!isOpen) {
      const beamMat = new THREE.MeshStandardMaterial({
        color: 0xff3b5c,
        emissive: 0xe11d48,
        emissiveIntensity: 2.2,
        transparent: true,
        opacity: 0.9,
      });
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.72, 10), beamMat);
      b1.rotation.z = Math.PI / 2;
      b1.position.y = 0.28;
      const b2 = b1.clone();
      b2.position.y = 0.54;
      cellGroup.add(b1, b2);
      r3d.animatedItems.push({ kind: 'pulse', mesh: b1, phase: 0 });
      r3d.animatedItems.push({ kind: 'pulse', mesh: b2, phase: 1.2 });
    }
  } else if (t === 17) {
    // حذاء القفز 🥾 المجسّم
    addRoadBase(0xecfdf5, 0.45, 0.1);
    const bootGrp = new THREE.Group();
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.25,
    });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.3 });

    const makeBoot = (offsetZ) => {
      const b = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.14), bootMat);
      shaft.position.set(-0.04, 0.12, 0);
      const toe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.15), bootMat);
      toe.position.set(0.06, 0.03, 0);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.16), soleMat);
      sole.position.set(0.06, -0.05, 0);
      b.add(shaft, toe, sole);
      b.position.z = offsetZ;
      b.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      return b;
    };
    bootGrp.add(makeBoot(-0.11), makeBoot(0.11));
    bootGrp.position.y = 0.36;
    cellGroup.add(bootGrp);
    r3d.animatedItems.push({ kind: 'floatSpin', mesh: bootGrp, baseY: 0.36, phase: 0.3 });
  } else if (t === 18 || t === 19) {
    // مكعب مصعد متحرك يصعد وينزل بسطح معدني مخطط مميز جداً
    ensureSpecial3DTextures();
    const isHigh = isElevatorHigh(t, activeTick);
    const targetTopY = isHigh ? 0.78 : 0.0;
    const key = `${r},${c}`;
    const prevTopY = r3d.prevElevHeights[key] !== undefined ? r3d.prevElevHeights[key] : targetTopY;
    r3d.prevElevHeights[key] = targetTopY;

    // فتحة المصعد السفلية
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.08, 0.94),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 })
    );
    shaft.position.y = -0.14;
    cellGroup.add(shaft);

    // عمود هيدروليكي متمدد
    const piston = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.9, 12),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.75 })
    );
    piston.position.y = prevTopY * 0.5 - 0.1;
    cellGroup.add(piston);

    // المنصة المتحركة المميزة السطح
    const liftGrp = new THREE.Group();
    liftGrp.position.y = prevTopY;
    const sideMat = new THREE.MeshStandardMaterial({
      color: isHigh ? 0xd97706 : 0x0f766e,
      roughness: 0.35,
      metalness: 0.55,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: isHigh ? r3d.elevatorTexHigh : r3d.elevatorTexLow,
      emissive: isHigh ? 0xf59e0b : 0x14b8a6,
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.35,
    });
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.18, 0.92),
      [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
    );
    deck.position.y = -0.09;
    deck.castShadow = true;
    deck.receiveShadow = true;
    liftGrp.add(deck);

    // 4 مصابيح زاوية مضيئة توضح حالة المصعد
    const ledMat = new THREE.MeshBasicMaterial({ color: isHigh ? 0xfef08a : 0x5eead4 });
    [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([lx, lz]) => {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.08), ledMat);
      led.position.set(lx, 0.025, lz);
      liftGrp.add(led);
    });
    cellGroup.add(liftGrp);
    r3d.animatedItems.push({ kind: 'elevator', mesh: liftGrp, piston, targetY: targetTopY });
  } else if (t === 20) {
    // منصة علوية ثابتة (طابق ثانٍ y = 0.78)
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.78, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75, metalness: 0.25 })
    );
    pillar.position.y = 0.31;
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    cellGroup.add(pillar);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.94, 0.16, 0.94),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.35 })
    );
    slab.position.y = 0.7;
    slab.castShadow = true;
    slab.receiveShadow = true;
    cellGroup.add(slab);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.05, 0.96),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    trim.position.y = 0.77;
    cellGroup.add(trim);
  } else if (t === 21) {
    // محرك نفاث مجسّم 🚀
    addRoadBase(0xfff7ed, 0.4, 0.15);
    const pad = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.04, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316 })
    );
    pad.rotation.x = Math.PI / 2;
    pad.position.y = 0.03;
    cellGroup.add(pad);

    const jetGrp = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.55 });
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.65 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.5 });
    [-0.12, 0.12].forEach((ox) => {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.36, 12), hullMat);
      tank.position.x = ox;
      tank.castShadow = true;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.14, 12), noseMat);
      nose.position.set(ox, 0.25, 0);
      const glow = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 10), new THREE.MeshBasicMaterial({ color: 0x67e8f9 }));
      glow.rotation.x = Math.PI;
      glow.position.set(ox, -0.24, 0);
      jetGrp.add(tank, nose, glow);
    });
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.06), finMat);
    wing.position.y = -0.02;
    jetGrp.add(wing);
    jetGrp.position.y = 0.48;
    cellGroup.add(jetGrp);
    r3d.animatedItems.push({ kind: 'floatSpin', mesh: jetGrp, baseY: 0.48, phase: r + c });
  } else if (t === 22) {
    // منصة الهبوط المميزة (Helipad H) 🛬
    ensureSpecial3DTextures();
    addRoadBase(0x0f172a, 0.4, 0.2);
    const padTop = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.88),
      new THREE.MeshStandardMaterial({
        map: r3d.helipadTex,
        emissive: 0x10b981,
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    padTop.rotation.x = -Math.PI / 2;
    padTop.position.y = 0.015;
    cellGroup.add(padTop);

    const hRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.41, 0.032, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.9 })
    );
    hRing.rotation.x = Math.PI / 2;
    hRing.position.y = 0.04;
    cellGroup.add(hRing);
    r3d.animatedItems.push({ kind: 'flag', mesh: hRing, ring: hRing, phase: 0 });
  } else if (t === 23 || t === 24) {
    // مسار الحارس الآلي المتحرك (مخطط أحمر داكن)
    addRoadBase(0xffe4e6, 0.45, 0.12);
    const barGeo = t === 23 ? new THREE.BoxGeometry(0.86, 0.03, 0.12) : new THREE.BoxGeometry(0.12, 0.03, 0.86);
    const bar = new THREE.Mesh(barGeo, new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65 }));
    bar.position.y = 0.025;
    cellGroup.add(bar);
  } else if (t === 25) {
    // سلاح الليزر ثلاثي الأبعاد 🔫
    addRoadBase(0xfffbeb, 0.4, 0.2);
    const pad = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.038, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    pad.rotation.x = Math.PI / 2;
    pad.position.y = 0.03;
    cellGroup.add(pad);

    const wGrp = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.22 });
    const glow = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.14), metal);
    body.castShadow = true;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.12), new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 }));
    grip.position.set(-0.1, -0.14, 0);
    grip.rotation.z = -0.25;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 10), glow);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.3, 0.02, 0);
    wGrp.add(body, grip, barrel);
    wGrp.position.y = 0.44;
    cellGroup.add(wGrp);
    r3d.animatedItems.push({ kind: 'floatSpin', mesh: wGrp, baseY: 0.44, phase: r + c });
  } else if (t === 26) {
    // روبوت معادي حيّ يسد الطريق (يتنفس ويمسح برأسه ويتوهج قناعه الأحمر) 🤖🎯
    addRoadBase(0x450a0a, 0.55, 0.2);
    const eGrp = new THREE.Group();
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.28, metalness: 0.82, envMapIntensity: 0.72 });
    const baseTorso = new THREE.Mesh(createBeveledBoxGeometry(0.56, 0.34, 0.54, 0.05), armorMat);
    baseTorso.userData = { sharedGeo: true };
    baseTorso.position.y = 0.22;
    baseTorso.castShadow = true;
    const headGrp = new THREE.Group();
    headGrp.position.y = 0.48;
    const eHead = new THREE.Mesh(createBeveledBoxGeometry(0.46, 0.26, 0.44, 0.05), armorMat);
    eHead.userData = { sharedGeo: true };
    eHead.castShadow = true;
    const visorMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.6, roughness: 0.2 });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.06), visorMat);
    visor.position.set(0, 0.01, 0.22);
    const visorBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.06), visorMat);
    visorBack.position.set(0, 0.01, -0.22);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
    hornL.position.set(-0.16, 0.21, 0);
    const hornR = hornL.clone();
    hornR.position.x = 0.16;
    headGrp.add(eHead, visor, visorBack, hornL, hornR);
    const tgtRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.032, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.85 })
    );
    tgtRing.rotation.x = Math.PI / 2;
    tgtRing.position.y = 0.05;
    eGrp.add(baseTorso, headGrp, tgtRing);
    cellGroup.add(eGrp);
    r3d.enemyEntries.push({ body: eGrp, head: headGrp, visorMat, phase: r * 1.1 + c * 0.7 });
  } else {
    addRoadBase();
  }
}

// --- أثر خطوات الروبوت ثلاثي الأبعاد (يعيد استخدام نفس الهندسة والخامة لأقصى سرعة) ---
function sync3DTrail() {
  if (!r3d.initialized) return;
  const THREE = window.THREE;
  if (!r3d.trailDotGeo) {
    r3d.trailDotGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.025, 10);
  }
  if (!r3d.trailDotMat) {
    r3d.trailDotMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.68 });
  }
  while (r3d.trailGroup.children.length > 0) {
    r3d.trailGroup.remove(r3d.trailGroup.children[0]);
  }
  if (currentMode === 'editor' || !pathTrail || pathTrail.length < 2) return;

  pathTrail.forEach((pt) => {
    if (pt.r === robot.r && pt.c === robot.c) return;
    const p = cellToWorld(pt.r, pt.c);
    const dot = new THREE.Mesh(r3d.trailDotGeo, r3d.trailDotMat);
    dot.position.set(p.x, 0.022, p.z);
    r3d.trailGroup.add(dot);
  });
}

// --- مؤثرات الجزيئات ثلاثية الأبعاد ---
function trigger3DEffect(kind, r, c) {
  if (!viewMode3D || !r3d.available || !r3d.initialized) return;
  const THREE = window.THREE;
  const pos = cellToWorld(r != null ? r : robot.r, c != null ? c : robot.c);

  if (kind === 'jump') {
    r3d.jumpAnim.active = true;
    r3d.jumpAnim.t = 0;
    r3d.jumpAnim.duration = Math.max(0.22, Math.min(0.42, (runSpeedMs || 320) / 860));
    r3d.jumpAnim.startX = r3d.robotPos.x;
    r3d.jumpAnim.startZ = r3d.robotPos.z;
    r3d.jumpAnim.endX = pos.x;
    r3d.jumpAnim.endZ = pos.z;
  } else if (kind === 'portal') {
    // انتقال فوري ناعم عبر البوابة بدون انزلاق خاطئ عبر الجدران
    r3d.jumpAnim.active = false;
    r3d.robotPos.x = pos.x;
    r3d.robotPos.z = pos.z;
    r3d.robotTarget.x = pos.x;
    r3d.robotTarget.z = pos.z;
    r3d.bounceAnim = 1.0;
  } else if (kind === 'wait') {
    r3d.waitAnimTimer = 0.6;
  } else if (kind === 'turn') {
    r3d.bounceAnim = 1.0;
  }

  const palette = {
    coin: [0xfacc15, 0xfef08a, 0xf59e0b],
    gem: [0x22d3ee, 0x67e8f9, 0xffffff],
    key: [0xfacc15, 0xfde047, 0xf59e0b],
    boots: [0x10b981, 0x34d399, 0xfacc15, 0xffffff],
    jetpack: [0xf97316, 0x38bdf8, 0xfacc15, 0xffffff],
    weapon: [0xf43f5e, 0x22d3ee, 0xfacc15, 0xffffff],
    explode: [0xef4444, 0xf97316, 0xfacc15, 0x1e293b],
    laser_hit: [0x22d3ee, 0xfef08a],
    takeoff: [0xf97316, 0xfef08a, 0x38bdf8],
    land: [0x10b981, 0x6ee7b7, 0x38bdf8],
    portal: [0x818cf8, 0xe879f9, 0x38bdf8],
    switch: [0xa855f7, 0x22c55e, 0xffffff],
    win: [0xfacc15, 0x10b981, 0x38bdf8, 0xf43f5e, 0xa855f7],
    error: [0xf43f5e, 0xfb7185, 0xef4444],
    jump: [0x38bdf8, 0xe0f2fe],
  };
  const colors = palette[kind];
  if (!colors) return;

  if (!r3d.sharedParticleGeo) {
    r3d.sharedParticleGeo = new THREE.OctahedronGeometry(0.075, 0);
  }
  const isBigPop = kind === 'win' || kind === 'boots' || kind === 'key' || kind === 'gem' || kind === 'jetpack' || kind === 'weapon' || kind === 'explode' || kind === 'takeoff' || kind === 'land';
  const rawCount = kind === 'win' || kind === 'explode' ? 28 : (kind === 'boots' || kind === 'jetpack' || kind === 'weapon' || kind === 'takeoff' ? 20 : (kind === 'jump' || kind === 'coin' ? 10 : 14));
  const count = Math.max(0, Math.min(rawCount, 60 - r3d.particles.length));
  for (let i = 0; i < count; i++) {
    const col = colors[i % colors.length];
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(r3d.sharedParticleGeo, mat);
    mesh.userData = { sharedGeo: true };
    mesh.position.set(pos.x, 0.36 + Math.random() * 0.22, pos.z);
    const ang = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.35;
    const spd = (isBigPop ? 2.1 : 1.4) + Math.random() * 1.6;
    r3d.particlesGroup.add(mesh);
    r3d.particles.push({
      mesh,
      vx: Math.cos(ang) * spd,
      vy: (isBigPop ? 2.5 : 1.8) + Math.random() * 2.0,
      vz: Math.sin(ang) * spd,
      life: 0,
      maxLife: kind === 'win' ? 1.15 : (kind === 'boots' ? 0.9 : 0.68),
      scale: 1,
    });
  }
  if (kind === 'boots' || kind === 'key' || kind === 'gem' || kind === 'jetpack' || kind === 'weapon' || kind === 'explode' || kind === 'takeoff' || kind === 'land') {
    const ringGeo = new THREE.TorusGeometry(0.28, 0.05, 8, 28);
    const ringMat = new THREE.MeshBasicMaterial({ color: colors[0], transparent: true, opacity: 0.95 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(pos.x, 0.24, pos.z);
    r3d.particlesGroup.add(ring);
    r3d.particles.push({
      mesh: ring,
      vx: 0,
      vy: 1.9,
      vz: 0,
      life: 0,
      maxLife: 0.65,
      scale: 1,
    });
  }
}

function trigger3DProjectile(startR, startC, endR, endC) {
  if (!viewMode3D || !r3d.available || !r3d.initialized) return;
  const THREE = window.THREE;
  const sp = cellToWorld(startR, startC);
  const ep = cellToWorld(endR, endC);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  const startY = (r3d.robotY || 0) + 0.42;
  orb.position.set(sp.x, startY, sp.z);
  r3d.particlesGroup.add(orb);
  r3d.projectiles.push({
    mesh: orb, sx: sp.x, sz: sp.z, ex: ep.x, ez: ep.z, y: startY, t: 0, dur: 0.24,
  });
}

// --- مزامنة اللوحة والروبوت مع حالة المحرك (بدون إعادة بناء عند حركة الروبوت فقط لمنع التقطّع) ---
function compute3DBoardSignature(grid) {
  const isEd = currentMode === 'editor';
  const activeTick = isEd ? 0 : tickCount;
  let hasTimed = false;
  let gridStr = '';
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = grid[r][c];
      gridStr += v + ',';
      if (v === 12 || v === 13 || v === 15 || v === 16 || v === 18 || v === 19 || v === 23 || v === 24) hasTimed = true;
    }
    gridStr += '|';
  }
  const eqStyle = (typeof equippedCosmetics !== 'undefined' && equippedCosmetics && equippedCosmetics.style) || 'auto';
  const wId = (!isCustomLevelActive && activeLevelData && activeLevelData.world) ? activeLevelData.world : 5;
  const coinStr = (!isEd && typeof activeBoardCoins !== 'undefined' && activeBoardCoins) ? Array.from(activeBoardCoins).sort().join(';') : '';
  const deadStr = (!isEd && typeof destroyedDroneKeys !== 'undefined' && destroyedDroneKeys) ? Array.from(destroyedDroneKeys).sort().join(';') : '';
  const tPart = hasTimed ? `p${activeTick % 4}` : 'static';
  return `${currentMode}:${isCustomLevelActive ? 'c' : (activeLevelData ? activeLevelData.id : 0)}:${wId}:${eqStyle}:${lasersOff ? 1 : 0}:${hasKey ? 1 : 0}:${tPart}:${coinStr}:${deadStr}:${gridStr}`;
}

function sync3DBoard(forceRebuild = false) {
  if (!viewMode3D) {
    apply2DOr3DContainerClasses();
    return;
  }
  const grid = getCurrentGridFor3D();
  if (!grid || grid.length === 0) return;

  if (!r3d.initialized) init3DEngine();
  apply2DOr3DContainerClasses();

  if (!r3d.available) {
    syncCss3DFallback();
    return;
  }

  const sSig = compute3DStaticSignature(grid);
  if (forceRebuild || sSig !== r3d.staticSig) {
    r3d.staticSig = sSig;
    rebuild3DStatic(grid);
    r3d.dynamicSig = compute3DDynamicSignature(grid);
    rebuild3DDynamic(grid);
  } else {
    const dSig = compute3DDynamicSignature(grid);
    if (dSig !== r3d.dynamicSig) {
      r3d.dynamicSig = dSig;
      rebuild3DDynamic(grid);
    } else {
      sync3DTrail();
    }
  }
  sync3DRobot(true);
}

function sync3DRobot(allowSmooth = true) {
  if (!viewMode3D || !r3d.available || !r3d.initialized || !r3d.robotGroup) return;
  const grid = getCurrentGridFor3D();
  if (!grid || grid.length === 0) return;

  const rObj = currentMode === 'editor'
    ? { r: editorRobot.r, c: editorRobot.c, visualAngle: DIR_ANGLES[editorRobot.dir] }
    : robot;

  const wp = cellToWorld(rObj.r, rObj.c, grid.length, grid[0].length);
  const nextRotY = -(rObj.visualAngle * Math.PI) / 180;
  const movedOrTurned = Math.abs(wp.x - r3d.robotTarget.x) > 0.01 || Math.abs(wp.z - r3d.robotTarget.z) > 0.01 || Math.abs(nextRotY - r3d.robotTargetRotY) > 0.01;
  r3d.robotTarget.x = wp.x;
  r3d.robotTarget.z = wp.z;
  r3d.robotTargetRotY = nextRotY;

  // إعادة توجيه نظرة الرأس تدريجياً نحو الأمام عند حركة الروبوت أو دورانه
  if (movedOrTurned && !r3d.pointer.down) {
    r3d.targetPovYaw = 0;
    r3d.targetPovPitch = 0;
  }

  if (!r3d.robotHasSnap || !allowSmooth || currentMode === 'editor') {
    r3d.jumpAnim.active = false;
    r3d.robotPos.x = wp.x;
    r3d.robotPos.z = wp.z;
    r3d.robotRotY = r3d.robotTargetRotY;
    r3d._idleOffX = 0;
    r3d._idleOffZ = 0;
    r3d._idleYaw = null;
    r3d._idleBank = 0;
    if (r3d.robotGroup) {
      r3d.robotGroup.position.set(wp.x, r3d.robotY || 0, wp.z);
    }
    if (r3d.robotInner) {
      r3d.robotInner.rotation.y = r3d.robotRotY;
    }
    if (r3d.cam && r3d.cam.preset === 'follow') {
      r3d.cam.lookAt.set(wp.x, (r3d.robotY || 0) + 0.35, wp.z);
    }
    r3d.robotGroup.position.set(wp.x, 0, wp.z);
    r3d.robotInner.rotation.y = r3d.robotRotY;
    r3d.robotHasSnap = true;
  } else if (r3d.jumpAnim.active && (Math.abs(r3d.jumpAnim.endX - wp.x) > 0.05 || Math.abs(r3d.jumpAnim.endZ - wp.z) > 0.05)) {
    // في حال وصول خطوة جديدة قبل انتهاء القفزة السابقة نكمل بسلاسة بدون تقطّع
    r3d.jumpAnim.active = false;
  }
}

function dampVal(cur, target, lambda, dt) {
  return cur + (target - cur) * (1 - Math.exp(-lambda * dt));
}

// --- حلقة التحريك المستمرة 60FPS ---
function start3DLoop() {
  if (r3d.animId) return;
  const tick = (now) => {
    r3d.animId = requestAnimationFrame(tick);
    if (r3d.paused) return;
    if (typeof MobileWebGLGuard !== 'undefined' && !MobileWebGLGuard.shouldRender3DFrame()) return;
    if (!viewMode3D || !r3d.available || !r3d.initialized || !r3d.renderer) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - r3d.lastFrameTime) / 1000));
    r3d.lastFrameTime = now;
    r3d.clock += dt;

    // سرعة حركة متكيفة ورشيقة مع سرعة التشغيل المختارة وبدون تثاقل
    const spdScale = Math.max(0.75, Math.min(2.4, 320 / Math.max(110, runSpeedMs || 320)));
    const moveLambda = 18.5 * spdScale;
    const rotLambda = 20.0 * spdScale;

    // سلاسة حركة الروبوت وقفزه ودورانه وارتفاعه أولاً (تحديث الكاميرا بعدها مباشرة لمنع أي تأخير بإطار واحد!)
    const isEd = currentMode === 'editor';
    const baseElevY = (!isEd && typeof getRobotElevation === 'function')
      ? (getRobotElevation(tickCount) * 0.78)
      : (isEd && editorGrid && editorGrid[editorRobot.r] && editorGrid[editorRobot.r][editorRobot.c] === 20 ? 0.78 : 0);
    const flyTargetY = (!isEd && robot.flying) ? 1.32 : baseElevY;
    r3d.robotY = dampVal(r3d.robotY, flyTargetY, 11.5 * spdScale, dt);

    if (r3d.robotJetFlames) {
      const flyingNow = !isEd && !!robot.flying;
      r3d.robotJetFlames.visible = flyingNow;
      if (flyingNow) {
        const flick = 0.85 + Math.sin(r3d.clock * 28) * 0.22;
        r3d.robotJetFlames.scale.set(1, flick, 1);
      }
    }
    if (r3d.robotBlasterMesh) {
      r3d.robotBlasterMesh.visible = !isEd && !!weaponUnlocked;
    }

    let robotY = r3d.robotY;
    if (r3d.robotGroup && r3d.robotInner) {
      if (r3d.jumpAnim.active) {
        r3d.jumpAnim.t += dt;
        const p = Math.min(1, r3d.jumpAnim.t / r3d.jumpAnim.duration);
        const ease = p * p * (3 - 2 * p);
        r3d.robotPos.x = r3d.jumpAnim.startX + (r3d.jumpAnim.endX - r3d.jumpAnim.startX) * ease;
        r3d.robotPos.z = r3d.jumpAnim.startZ + (r3d.jumpAnim.endZ - r3d.jumpAnim.startZ) * ease;
        const arcY = r3d.robotY + Math.sin(p * Math.PI) * 0.95;
        robotY = arcY;
        r3d.robotGroup.position.set(r3d.robotPos.x, arcY, r3d.robotPos.z);
        r3d.robotInner.scale.set(1 - Math.sin(p * Math.PI) * 0.08, 1 + Math.sin(p * Math.PI) * 0.14, 1 - Math.sin(p * Math.PI) * 0.08);
        if (p >= 1) {
          r3d.jumpAnim.active = false;
          r3d.robotPos.x = r3d.robotTarget.x;
          r3d.robotPos.z = r3d.robotTarget.z;
          r3d.robotInner.scale.set(1, 1, 1);
          r3d.bounceAnim = 0.6;
        }
      } else {
        r3d.robotPos.x = dampVal(r3d.robotPos.x, r3d.robotTarget.x, moveLambda, dt);
        r3d.robotPos.z = dampVal(r3d.robotPos.z, r3d.robotTarget.z, moveLambda, dt);
        const bob = Math.sin(r3d.clock * 4.2) * ((!isEd && robot.flying) ? 0.055 : 0.02);
        robotY = r3d.robotY + bob;
        let squash = 0;
        if (r3d.bounceAnim > 0) {
          r3d.bounceAnim = Math.max(0, r3d.bounceAnim - dt * 4.5);
          squash = Math.sin(r3d.bounceAnim * Math.PI) * 0.1;
        }
        r3d.robotInner.scale.set(1 + squash * 0.5, 1 - squash * 0.4, 1 + squash * 0.5);
        r3d.robotGroup.position.set(r3d.robotPos.x, robotY, r3d.robotPos.z);
      }

      r3d.robotRotY = dampVal(r3d.robotRotY, r3d.robotTargetRotY, rotLambda, dt);
      r3d.robotInner.rotation.y = r3d.robotRotY;

      // انفجار الفشل أو حركات الظهور الـ 3 (emerge_ground / drop_sky / wind_assemble)
      const fxRes = (typeof updateRobotFx === 'function')
        ? updateRobotFx(dt, r3d.robotY)
        : { active: false, oy: 0 };

      // حركات الخمول العشوائية الـ 15 (تُلغى فوراً لحظة بدء التشغيل أو أثناء الانفجار/الظهور — وتعمل أيضاً في follow و POV!)
      const canPlayIdle = !fxRes.active && !isEd && !isRunning && !r3d.jumpAnim.active && !robot.flying;
      const idleOff = (typeof updateRobotIdleAnim === 'function')
        ? updateRobotIdleAnim(dt, robotY, canPlayIdle)
        : { ox: 0, oy: 0, oz: 0 };
      robotY += fxRes.active ? (fxRes.oy || 0) : idleOff.oy;
      r3d._idleOffX = fxRes.active ? 0 : idleOff.ox;
      r3d._idleOffZ = fxRes.active ? 0 : idleOff.oz;

      if (r3d.robotAntennaTip) {
        r3d.robotAntennaTip.material.emissiveIntensity = 1.0 + Math.sin(r3d.clock * 6) * 0.5;
      }
      if (r3d.robotThruster) {
        const pulse = 0.35 + Math.sin(r3d.clock * 7) * 0.12;
        r3d.robotThruster.material.opacity = pulse;
        const s = 0.92 + Math.sin(r3d.clock * 7) * 0.08;
        r3d.robotThruster.scale.set(s, s, s);
      }
      if (r3d.robotWaitRing) {
        if (r3d.waitAnimTimer > 0) {
          r3d.waitAnimTimer = Math.max(0, r3d.waitAnimTimer - dt);
          r3d.robotWaitRing.visible = true;
          r3d.robotWaitRing.material.opacity = Math.min(1, r3d.waitAnimTimer * 2);
          r3d.robotWaitRing.position.y = 0.78 + (0.6 - r3d.waitAnimTimer) * 0.4;
          r3d.robotWaitRing.scale.setScalar(0.9 + (0.6 - r3d.waitAnimTimer) * 0.5);
        } else {
          r3d.robotWaitRing.visible = false;
        }
      }
    }

    // تحديث ظل التلامس الأرضي الديناميكي (يتمدد ويخف تدريجياً أثناء القفز أو المصعد أو الطيران)
    if (r3d.robotContactShadow) {
      const showShadow = r3d.cam.preset !== 'pov';
      r3d.robotContactShadow.visible = showShadow;
      if (showShadow) {
        const groundY = Math.max(0, baseElevY);
        const hAbove = Math.max(0, robotY - groundY);
        r3d.robotContactShadow.position.set(r3d.robotPos.x + (r3d._idleOffX || 0), groundY + 0.025, r3d.robotPos.z + (r3d._idleOffZ || 0));
        const sScale = Math.min(1.95, 1.0 + hAbove * 0.58);
        r3d.robotContactShadow.scale.set(sScale, 1, sScale);
        r3d.robotContactShadow.material.opacity = Math.max(0.14, 0.56 - hAbove * 0.28);
      }
    }

    // تحريك الحراس الآليين (الدرونات) بانسيابية مع دوران المراوح ومناورة خفيفة أثناء التخطيط
    const isIdlePlan = !isEd && !isRunning && tickCount === 0;
    if (Array.isArray(r3d.droneEntries)) {
      for (const de of r3d.droneEntries) {
        const idleOff = isIdlePlan ? Math.sin(r3d.clock * 1.45 + de.phase) * 0.16 : 0;
        const goalX = de.tx + (de.horiz ? idleOff : 0);
        const goalZ = de.tz + (!de.horiz ? idleOff : 0);
        const cx = dampVal(de.mesh.position.x, goalX, 10.5 * spdScale, dt);
        const cz = dampVal(de.mesh.position.z, goalZ, 10.5 * spdScale, dt);
        de.mesh.position.set(cx, 0.4 + Math.sin(r3d.clock * 3.1 + de.phase) * 0.065, cz);
        de.mesh.rotation.y += dt * 1.1;
        // ميلان لطيف حسب اتجاه الحركة
        const vx = goalX - cx;
        const vz = goalZ - cz;
        de.mesh.rotation.z = dampVal(de.mesh.rotation.z, -vx * 0.42, 8, dt);
        de.mesh.rotation.x = dampVal(de.mesh.rotation.x, vz * 0.42, 8, dt);
        if (Array.isArray(de.rotors)) {
          const spin = dt * 26;
          for (let ri = 0; ri < de.rotors.length; ri++) {
            de.rotors[ri].rotation.y += (ri % 2 === 0 ? spin : -spin);
          }
        }
        if (r3d.prevDronePos[de.key]) {
          r3d.prevDronePos[de.key].x = cx;
          r3d.prevDronePos[de.key].z = cz;
        }
      }
    }

    // حيوية الروبوتات المعادية (تنفس هادئ ومسح بالرأس وتوهج القناع الأحمر)
    if (Array.isArray(r3d.enemyEntries)) {
      for (const en of r3d.enemyEntries) {
        const breath = 1 + Math.sin(r3d.clock * 2.6 + en.phase) * 0.032;
        en.body.scale.set(1, breath, 1);
        en.head.rotation.y = Math.sin(r3d.clock * 1.35 + en.phase) * 0.42;
        en.visorMat.emissiveIntensity = 1.45 + Math.sin(r3d.clock * 6.5 + en.phase) * 0.7;
      }
    }

    // تحريك العناصر الـ 18
    for (const item of r3d.animatedItems) {
      if (item.kind === 'floatSpin') {
        item.mesh.position.y = item.baseY + Math.sin(r3d.clock * 2.8 + item.phase) * 0.07;
        item.mesh.rotation.y += dt * 1.45;
      } else if (item.kind === 'water') {
        item.mesh.position.y = item.baseY + Math.sin(r3d.clock * 2.4 + item.phase) * 0.014;
      } else if (item.kind === 'flag') {
        item.mesh.rotation.y = Math.sin(r3d.clock * 4.5) * 0.16;
        if (item.ring) {
          const s = 0.94 + Math.sin(r3d.clock * 3.5) * 0.08;
          item.ring.scale.set(s, s, 1);
        }
      } else if (item.kind === 'portal') {
        item.mesh.rotation.y += dt * 2.4;
        item.mesh.rotation.z = Math.sin(r3d.clock * 2.0 + item.phase) * 0.25;
        if (item.disc) item.disc.rotation.y -= dt * 1.8;
      } else if (item.kind === 'spinner') {
        item.mesh.rotation.y += dt * 0.9;
      } else if (item.kind === 'bridge') {
        item.mesh.rotation.y += (item.targetRotY - item.mesh.rotation.y) * Math.min(1, dt * 10);
      } else if (item.kind === 'elevator') {
        item.mesh.position.y += (item.targetY - item.mesh.position.y) * Math.min(1, dt * 9);
        if (item.piston) {
          item.piston.position.y = item.mesh.position.y * 0.5 - 0.1;
          item.piston.scale.y = Math.max(0.15, (item.mesh.position.y + 0.15) / 0.9);
        }
      } else if (item.kind === 'pulse') {
        item.mesh.material.emissiveIntensity = 1.6 + Math.sin(r3d.clock * 8 + item.phase) * 0.8;
      }
    }

    // تحريك الجزيئات
    for (let i = r3d.particles.length - 1; i >= 0; i--) {
      const pt = r3d.particles[i];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        r3d.particlesGroup.remove(pt.mesh);
        if (pt.mesh.geometry && !(pt.mesh.userData && pt.mesh.userData.sharedGeo)) pt.mesh.geometry.dispose();
        if (pt.mesh.material && !(pt.mesh.userData && pt.mesh.userData.sharedMat)) pt.mesh.material.dispose();
        r3d.particles.splice(i, 1);
        continue;
      }
      pt.vy -= 5.8 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += dt * 5;
      pt.mesh.rotation.y += dt * 6;
      const frac = 1 - pt.life / pt.maxLife;
      pt.mesh.material.opacity = frac;
      pt.mesh.scale.setScalar(0.5 + frac * 0.7);
    }

    // تحريك مقذوفات الليزر 🔫
    if (Array.isArray(r3d.projectiles)) {
      for (let i = r3d.projectiles.length - 1; i >= 0; i--) {
        const pr = r3d.projectiles[i];
        pr.t += dt;
        const p = Math.min(1, pr.t / pr.dur);
        pr.mesh.position.set(pr.sx + (pr.ex - pr.sx) * p, pr.y, pr.sz + (pr.ez - pr.sz) * p);
        pr.mesh.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.6);
        if (p >= 1) {
          r3d.particlesGroup.remove(pr.mesh);
          if (pr.mesh.geometry) pr.mesh.geometry.dispose();
          if (pr.mesh.material) pr.mesh.material.dispose();
          r3d.projectiles.splice(i, 1);
        }
      }
    }

    // دوران جزيئات السماء بهدوء
    if (r3d.skyParticles) {
      r3d.skyParticles.rotation.y += dt * 0.04;
    }

    // تحديث روبوت الشبح الشفاف وأصوات/مؤثرات الروبوت وكاميرا النصر السينمائية
    if (typeof updateGhost3D === 'function') updateGhost3D(dt);
    if (typeof RobotVoices !== 'undefined' && typeof RobotVoices.updateVfx === 'function') RobotVoices.updateVfx(dt);
    if (typeof ExpressiveAudio !== 'undefined' && typeof ExpressiveAudio.update3D === 'function') ExpressiveAudio.update3D(dt, r3d);
    if (typeof updateVictoryOrbit3D === 'function') updateVictoryOrbit3D(dt);

    // تحديث الكاميرات مباشرةً بعد تحديث حركة الروبوت والخمول لضمان صفر تأخير (POV / PiP / Follow)!
    const livePosX = r3d.robotGroup ? r3d.robotGroup.position.x : (r3d.robotPos.x + (r3d._idleOffX || 0));
    const livePosY = r3d.robotGroup ? r3d.robotGroup.position.y : robotY;
    const livePosZ = r3d.robotGroup ? r3d.robotGroup.position.z : (r3d.robotPos.z + (r3d._idleOffZ || 0));
    const c = r3d.cam;
    if (c.preset === 'follow') {
      c.lookAt.x = dampVal(c.lookAt.x, livePosX, 12.0, dt);
      c.lookAt.y = dampVal(c.lookAt.y, livePosY + 0.35, 12.0, dt);
      c.lookAt.z = dampVal(c.lookAt.z, livePosZ, 12.0, dt);
    } else if (c.preset !== 'pov') {
      c.lookAt.x = dampVal(c.lookAt.x, 0, 5.5, dt);
      c.lookAt.y = dampVal(c.lookAt.y, 0.15, 5.5, dt);
      c.lookAt.z = dampVal(c.lookAt.z, 0, 5.5, dt);
    }
    c.theta = dampVal(c.theta, c.targetTheta, 9.5, dt);
    c.phi = dampVal(c.phi, c.targetPhi, 9.5, dt);
    c.radius = dampVal(c.radius, c.targetRadius, 9.5, dt);
    const sinPhi = Math.sin(c.phi);
    r3d.camera.position.set(
      c.lookAt.x + c.radius * sinPhi * Math.sin(c.theta),
      c.lookAt.y + c.radius * Math.cos(c.phi),
      c.lookAt.z + c.radius * sinPhi * Math.cos(c.theta)
    );
    r3d.camera.lookAt(c.lookAt.x, c.lookAt.y, c.lookAt.z);

    // حساب موقع واتجاه عين الروبوت من الموقع والدوران الحيّين الفعليين (POV & PiP)
    const activeRobotX = livePosX;
    const activeRobotZ = livePosZ;
    const activeYaw = (typeof r3d._idleYaw === 'number')
      ? r3d._idleYaw
      : (r3d.robotInner ? r3d.robotInner.rotation.y : r3d.robotRotY);
    const fx = Math.cos(activeYaw);
    const fz = -Math.sin(activeYaw);
    const eyeX = activeRobotX + fx * 0.14;
    const eyeY = livePosY + 0.58;
    const eyeZ = activeRobotZ + fz * 0.14;
    const lookX = activeRobotX + fx * 2.5;
    const lookY = livePosY + 0.28;
    const lookZ = activeRobotZ + fz * 2.5;

    // تنعيم التفاتة الرأس الحرة في وضع POV فقط (لا يغيّر اتجاه الروبوت أو المنطق أبداً)
    r3d.povYawOffset = dampVal(r3d.povYawOffset, r3d.targetPovYaw, 12.0, dt);
    r3d.povPitchOffset = dampVal(r3d.povPitchOffset, r3d.targetPovPitch, 12.0, dt);

    const fullW = Math.max(1, r3d.canvasW || 380);
    const fullH = Math.max(1, r3d.canvasH || 380);

    // تحديث خريطة الظلال فقط عند تحرك الروبوت لمسافة ملموسة أو إعادة البناء
    if (r3d.shadowDirty || Math.abs(r3d.robotPos.x - r3d.lastShadowRobotX) > 0.08 || Math.abs(r3d.robotPos.z - r3d.lastShadowRobotZ) > 0.08) {
      r3d.shadowDirty = false;
      r3d.lastShadowRobotX = r3d.robotPos.x;
      r3d.lastShadowRobotZ = r3d.robotPos.z;
      r3d.renderer.shadowMap.needsUpdate = true;
    }

    if (r3d.cam.preset === 'pov') {
      r3d.povFov = dampVal(r3d.povFov, r3d.targetPovFov, 12.0, dt);
      if (Math.abs(r3d.lastCamFov - r3d.povFov) > 0.08) {
        r3d.lastCamFov = r3d.povFov;
        r3d.camera.fov = r3d.povFov;
        r3d.camera.updateProjectionMatrix();
      }
      const headYaw = activeYaw + r3d.povYawOffset;
      const cosPitch = Math.cos(r3d.povPitchOffset);
      const povLookX = eyeX + Math.cos(headYaw) * cosPitch * 2.5;
      const povLookY = eyeY - 0.26 + Math.sin(r3d.povPitchOffset) * 2.5;
      const povLookZ = eyeZ - Math.sin(headYaw) * cosPitch * 2.5;
      r3d.scene.fog = null;
      r3d.camera.position.set(eyeX, eyeY, eyeZ);
      const bank = r3d._idleBank || 0;
      r3d.camera.up.set(Math.sin(bank) * Math.sin(headYaw), Math.cos(bank), Math.sin(bank) * Math.cos(headYaw));
      r3d.camera.lookAt(povLookX, povLookY, povLookZ);
      if (r3d.robotGroup) r3d.robotGroup.visible = false;
      if (r3d.robotContactShadow) r3d.robotContactShadow.visible = false;
      r3d.renderer.setScissorTest(false);
      r3d.renderer.setViewport(0, 0, fullW, fullH);
      r3d.renderer.render(r3d.scene, r3d.camera);
    } else {
      r3d.camera.up.set(0, 1, 0);
      if (r3d.lastCamFov !== 38) {
        r3d.lastCamFov = 38;
        r3d.camera.fov = 38;
        r3d.camera.updateProjectionMatrix();
      }
      r3d.scene.fog = r3d.themeFog || null;
      if (r3d.robotGroup) r3d.robotGroup.visible = true;
      r3d.renderer.setScissorTest(false);
      r3d.renderer.setViewport(0, 0, fullW, fullH);
      r3d.renderer.render(r3d.scene, r3d.camera);

      // نافذة «عين الروبوت» المصغّرة (تعمل كل إطار بدون وميض وبأقل حمل لعدم إعادة حساب الظلال أو الإسقاط)
      if (r3d.pipEnabled && r3d.povCamera) {
        const pipW = Math.min(156, Math.max(108, Math.round(fullW * 0.36)));
        const pipH = Math.round(pipW * 0.72);
        const pad = 10;
        const pipX = pad;
        const pipY = fullH - pipH - pad;
        const nextAspect = pipW / pipH;
        if (Math.abs(r3d.lastPovAspect - nextAspect) > 0.01) {
          r3d.lastPovAspect = nextAspect;
          r3d.povCamera.aspect = nextAspect;
          r3d.povCamera.updateProjectionMatrix();
        }
        const bank = r3d._idleBank || 0;
        r3d.povCamera.position.set(eyeX, eyeY, eyeZ);
        r3d.povCamera.up.set(Math.sin(bank) * Math.sin(activeYaw), Math.cos(bank), Math.sin(bank) * Math.cos(activeYaw));
        r3d.povCamera.lookAt(lookX, lookY, lookZ);
        const savedFog = r3d.scene.fog;
        r3d.scene.fog = null;
        if (r3d.robotGroup) r3d.robotGroup.visible = false;
        r3d.renderer.setScissorTest(true);
        r3d.renderer.setScissor(pipX, pipY, pipW, pipH);
        r3d.renderer.setViewport(pipX, pipY, pipW, pipH);
        r3d.renderer.clearDepth();
        r3d.renderer.render(r3d.scene, r3d.povCamera);
        r3d.renderer.setScissorTest(false);
        r3d.renderer.setViewport(0, 0, fullW, fullH);
        if (r3d.robotGroup) r3d.robotGroup.visible = true;
        r3d.scene.fog = savedFog;
      }
    }
    // نسخ الإطار المرسوم فوراً إلى نافذة Document PiP (Mirror Canvas) بدون أي شاشات سوداء أو فقدان WebGL!
    if (typeof renderPipMirrorFrameNow === 'function') renderPipMirrorFrameNow();
  };
  r3d.animId = requestAnimationFrame(tick);
}

// --- التحكم بالكاميرا (فأرة + لمس) + Raycaster للمحرر في 3D ---
function bind3DPointerControls(dom) {
  const getLocalNDC = (clientX, clientY) => {
    const rect = dom.getBoundingClientRect();
    r3d.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    r3d.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  };

  const pickCell = (clientX, clientY) => {
    if (!r3d.raycaster || r3d.tilePickables.length === 0) return null;
    getLocalNDC(clientX, clientY);
    r3d.raycaster.setFromCamera(r3d.pointerNDC, r3d.camera);
    const hits = r3d.raycaster.intersectObjects(r3d.tilePickables, false);
    if (hits.length === 0) return null;
    const ud = hits[0].object.userData;
    if (ud && ud.isBoardPlane) {
      const pt = hits[0].point;
      const cc = Math.round(pt.x + (ud.cols - 1) / 2);
      const rr = Math.round(pt.z + (ud.rows - 1) / 2);
      if (rr < 0 || rr >= ud.rows || cc < 0 || cc >= ud.cols) return null;
      return { r: rr, c: cc };
    }
    return ud;
  };

  dom.addEventListener('pointerdown', (e) => {
    r3d.pointer.down = true;
    r3d.pointer.startX = e.clientX;
    r3d.pointer.startY = e.clientY;
    r3d.pointer.lastX = e.clientX;
    r3d.pointer.lastY = e.clientY;
    r3d.pointer.moved = 0;
    dom.style.cursor = 'grabbing';
    try { dom.setPointerCapture(e.pointerId); } catch (_) {}
  });

  dom.addEventListener('pointermove', (e) => {
    if (r3d.pointer.down) {
      const dx = e.clientX - r3d.pointer.lastX;
      const dy = e.clientY - r3d.pointer.lastY;
      r3d.pointer.lastX = e.clientX;
      r3d.pointer.lastY = e.clientY;
      r3d.pointer.moved += Math.abs(dx) + Math.abs(dy);
      if (r3d.cam.preset === 'pov') {
        const sens = 0.0045;
        const maxYaw = Math.PI * 0.65;
        const maxPitch = 0.55;
        r3d.targetPovYaw = Math.max(-maxYaw, Math.min(maxYaw, r3d.targetPovYaw - dx * sens));
        r3d.targetPovPitch = Math.max(-maxPitch, Math.min(maxPitch, r3d.targetPovPitch - dy * sens));
        return;
      }
      r3d.cam.targetTheta -= dx * 0.0085;
      r3d.cam.targetPhi = Math.max(0.22, Math.min(1.22, r3d.cam.targetPhi - dy * 0.0075));
      if (r3d.hoverRing) r3d.hoverRing.visible = false;
    } else if (currentMode === 'editor' && r3d.hoverRing) {
      const cell = pickCell(e.clientX, e.clientY);
      if (cell) {
        const p = cellToWorld(cell.r, cell.c);
        r3d.hoverRing.position.set(p.x, 0.09, p.z);
        r3d.hoverRing.visible = true;
      } else {
        r3d.hoverRing.visible = false;
      }
    }
  });

  dom.addEventListener('pointerup', (e) => {
    const wasClick = r3d.pointer.moved < 8;
    r3d.pointer.down = false;
    dom.style.cursor = currentMode === 'editor' ? 'pointer' : 'grab';
    try { dom.releasePointerCapture(e.pointerId); } catch (_) {}

    if (wasClick && currentMode === 'editor') {
      const cell = pickCell(e.clientX, e.clientY);
      if (cell) onEditorCellClick(cell.r, cell.c);
    }
  });

  dom.addEventListener('pointerleave', () => {
    r3d.pointer.down = false;
    if (r3d.hoverRing) r3d.hoverRing.visible = false;
    dom.style.cursor = 'grab';
  });

  dom.addEventListener('dblclick', () => {
    if (r3d.cam.preset === 'pov') resetPovLook(true);
  });

  dom.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (r3d.cam.preset === 'pov') {
      r3d.targetPovFov = Math.max(28, Math.min(82, r3d.targetPovFov + e.deltaY * 0.035));
      return;
    }
    const delta = e.deltaY * 0.004;
    r3d.cam.targetRadius = Math.max(4.6, Math.min(18, r3d.cam.targetRadius + delta));
  }, { passive: false });
}

function resetPovLook(playAudio = false) {
  r3d.targetPovYaw = 0;
  r3d.targetPovPitch = 0;
  r3d.targetPovFov = 66;
  if (playAudio && typeof playSound === 'function') playSound('click');
}

// --- أزرار التحكم في الكاميرا والتبديل بين 2D / 3D + كاميرا الروبوت ---
function setCamera3DPreset(preset = 'iso') {
  const maxDim = Math.max(r3d.rows || 5, r3d.cols || 5);
  r3d.cam.preset = preset;
  r3d.targetPovYaw = 0;
  r3d.targetPovPitch = 0;
  if (preset === 'top') {
    r3d.cam.targetTheta = 0;
    r3d.cam.targetPhi = 0.24;
    r3d.cam.targetRadius = maxDim * 1.48 + 1.2;
  } else if (preset === 'iso') {
    r3d.cam.targetTheta = 0.42;
    r3d.cam.targetPhi = 0.82;
    r3d.cam.targetRadius = maxDim * 1.56 + 1.4;
  }
  updateCameraPresetButtonsUI();
  updateRobotPovHud();
  playSound('click');
}

function toggleRobotPipCam() {
  r3d.pipEnabled = !r3d.pipEnabled;
  if (r3d.pipEnabled && r3d.cam.preset === 'pov') {
    r3d.cam.preset = 'iso';
  }
  updateCameraPresetButtonsUI();
  updateRobotPovHud();
  playSound('click');
}

function updateCameraPresetButtonsUI() {
  const p = r3d.cam.preset;
  const activeCls = 'px-2 py-1 rounded-lg bg-indigo-600 text-white border border-indigo-700 text-[10px] font-extrabold transition shadow-sm';
  const idleCls = 'px-2 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-800 border border-slate-200 text-[10px] font-extrabold transition';
  const bIso = document.getElementById('btn-cam-iso');
  const bTop = document.getElementById('btn-cam-top');
  const bPov = document.getElementById('btn-cam-pov');
  const bPip = document.getElementById('btn-cam-pip');
  if (bIso) bIso.className = p === 'iso' ? activeCls : idleCls;
  if (bTop) bTop.className = p === 'top' ? activeCls : idleCls;
  if (bPov) bPov.className = p === 'pov' ? activeCls : idleCls;
  if (bPip) {
    bPip.className = (r3d.pipEnabled && p !== 'pov')
      ? 'px-2 py-1 rounded-lg bg-emerald-600 text-white border border-emerald-700 text-[10px] font-extrabold transition shadow-sm'
      : idleCls;
  }
}

function getRobotFrontSensorLabel() {
  const grid = getCurrentGridFor3D();
  if (!grid || !grid.length) return '';
  const rObj = currentMode === 'editor' ? editorRobot : robot;
  const d = DIR_DELTAS[rObj.dir] || { dr: 0, dc: 1 };
  const nr = rObj.r + d.dr;
  const nc = rObj.c + d.dc;
  const dirLabels = {
    ar: ['شرق E', 'جنوب S', 'غرب W', 'شمال N'],
    fr: ['Est E', 'Sud S', 'Ouest W', 'Nord N'],
    en: ['East E', 'South S', 'West W', 'North N'],
    zh: ['东 E', '南 S', '西 W', '北 N'],
    ja: ['東 E', '南 S', '西 W', '北 N'],
    tr: ['Doğu E', 'Güney S', 'Batı W', 'Kuzey N'],
  };
  const dLbl = (dirLabels[currentLang] || dirLabels.en)[rObj.dir] || '';
  if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) {
    return `${dLbl} • ${t('pov_edge')}`;
  }
  const tc = grid[nr][nc];
  const tileKeys = {
    0: 'pov_road', 1: 'pov_wall', 2: 'pov_pit', 3: 'pov_goal', 4: 'pov_gem',
    5: 'pov_switch', 6: lasersOff ? 'pov_road' : 'pov_laser',
    7: 'pov_key', 8: hasKey ? 'pov_road' : 'pov_door',
    9: 'pov_portal', 10: 'pov_ice', 11: 'pov_cracked',
    12: 'pov_bridge', 13: 'pov_bridge', 14: 'pov_spinner',
    15: 'pov_ilaser', 16: 'pov_ilaser', 17: 'pov_boots',
    18: 'pov_elevator', 19: 'pov_elevator', 20: 'pov_high_deck',
    21: 'pov_jetpack', 22: 'pov_landing',
    23: 'pov_drone', 24: 'pov_drone',
    25: 'pov_weapon', 26: 'pov_enemy',
  };
  const seen = t(tileKeys[tc] || 'pov_road');
  return `${dLbl} • ${t('pov_ahead')}: ${seen}`;
}

function updateRobotPovHud() {
  const hud = document.getElementById('robot-pov-hud');
  const hudTxt = document.getElementById('robot-pov-status');
  const pip = document.getElementById('robot-pip-frame');
  const pipLbl = document.getElementById('robot-pip-label');
  const active3D = viewMode3D && r3d.available;
  const isPov = active3D && r3d.cam.preset === 'pov';
  const showPip = active3D && !isPov && r3d.pipEnabled;

  if (hud) hud.classList.toggle('hidden', !isPov);
  if (hudTxt && isPov) hudTxt.textContent = getRobotFrontSensorLabel();

  if (pip) {
    pip.classList.toggle('hidden', !showPip);
    if (showPip) {
      const host = document.getElementById('board-3d-wrap');
      const fullW = Math.max(200, (host && host.clientWidth) || 380);
      const pipW = Math.min(156, Math.max(108, Math.round(fullW * 0.36)));
      const pipH = Math.round(pipW * 0.72);
      pip.style.width = `${pipW}px`;
      pip.style.height = `${pipH}px`;
      pip.style.left = '10px';
      pip.style.top = '10px';
      if (pipLbl) pipLbl.textContent = getRobotFrontSensorLabel();
    }
  }
}

function zoom3DCamera(delta) {
  if (r3d.cam.preset === 'pov') {
    r3d.targetPovFov = Math.max(28, Math.min(82, r3d.targetPovFov + delta * 6));
    return;
  }
  r3d.cam.targetRadius = Math.max(4.6, Math.min(18, r3d.cam.targetRadius + delta));
}

function isWebGL3DActive() {
  return Boolean(
    viewMode3D &&
    typeof r3d !== 'undefined' &&
    r3d.initialized === true &&
    r3d.available &&
    !r3d.usingCssFallback &&
    r3d.renderer &&
    r3d.canvas &&
    r3d.canvas.parentElement
  );
}

function sync2DRobotSpriteVisibility() {
  const hide2d = isWebGL3DActive();
  if (typeof MobileWebGLGuard !== 'undefined' && typeof MobileWebGLGuard.sync2DSpriteVisibility === 'function') {
    MobileWebGLGuard.sync2DSpriteVisibility(hide2d);
    return;
  }
  const sprite2d = document.getElementById('robot-sprite');
  if (!sprite2d) return;
  if (hide2d) {
    sprite2d.classList.add('hidden');
    sprite2d.setAttribute('data-hidden-3d', '1');
    sprite2d.style.display = 'none';
    sprite2d.style.visibility = 'hidden';
  } else {
    sprite2d.classList.remove('hidden');
    sprite2d.removeAttribute('data-hidden-3d');
    sprite2d.style.display = '';
    sprite2d.style.visibility = '';
  }
}

window.isWebGL3DActive = isWebGL3DActive;
window.sync2DRobotSpriteVisibility = sync2DRobotSpriteVisibility;

function apply2DOr3DContainerClasses() {
  const container = document.getElementById('board-container');
  const board2d = document.getElementById('game-board');
  const sprite2d = document.getElementById('robot-sprite');
  const wrap3d = document.getElementById('board-3d-wrap');
  const camBar = document.getElementById('camera-3d-controls');
  const btn3d = document.getElementById('btn-view-3d');
  const btn2d = document.getElementById('btn-view-2d');
  if (!container || !board2d || !sprite2d) return;

  if (btn3d && btn2d) {
    btn3d.className = viewMode3D
      ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-indigo-600 text-white shadow-sm transition'
      : 'px-2.5 py-1 rounded-lg text-[11px] font-black text-slate-600 hover:text-slate-900 transition';
    btn2d.className = !viewMode3D
      ? 'px-2.5 py-1 rounded-lg text-[11px] font-black bg-indigo-600 text-white shadow-sm transition'
      : 'px-2.5 py-1 rounded-lg text-[11px] font-black text-slate-600 hover:text-slate-900 transition';
  }

  if (viewMode3D) {
    if (r3d.available && !r3d.usingCssFallback) {
      container.classList.remove('board-css3d-mode');
      board2d.classList.add('hidden');
      if (wrap3d) wrap3d.classList.remove('hidden');
      if (camBar) camBar.classList.remove('hidden');
    } else {
      // بديل CSS 3D Isometric تلقائي إذا تعذر WebGL أو التحميل بدون إنترنت
      container.classList.add('board-css3d-mode');
      container.style.background = '';
      board2d.classList.remove('hidden');
      if (wrap3d) wrap3d.classList.add('hidden');
      if (camBar) camBar.classList.add('hidden');
    }
  } else {
    container.classList.remove('board-css3d-mode');
    container.style.background = '';
    board2d.classList.remove('hidden');
    if (wrap3d) wrap3d.classList.add('hidden');
    if (camBar) camBar.classList.add('hidden');
  }
  sync2DRobotSpriteVisibility();
  if (typeof updateRobotPovHud === 'function') updateRobotPovHud();
}

function syncCss3DFallback() {
  const container = document.getElementById('board-container');
  if (container) container.classList.toggle('board-css3d-mode', viewMode3D && !r3d.available);
}

function setViewMode3D(enabled) {
  viewMode3D = !!enabled;
  safeSetStorage('robot_coder_v4_view3d', viewMode3D);
  if (viewMode3D && !r3d.initialized) init3DEngine();
  apply2DOr3DContainerClasses();
  if (viewMode3D && r3d.available) {
    resize3DRenderer();
    sync3DBoard();
  } else {
    if (typeof renderGrid === 'function') renderGrid();
    const grid = getCurrentGridFor3D();
    if (grid && grid.length > 0) positionRobotSprite(grid.length, grid[0].length);
  }
  playSound('click');
}

function resize3DRenderer() {
  sync2DRobotSpriteVisibility();
  if (!r3d.available || !r3d.initialized || !r3d.renderer || !r3d.camera) return;
  const host = document.getElementById('board-3d-wrap');
  if (!host) return;
  const width = Math.max(200, host.clientWidth || 380);
  const height = Math.max(200, host.clientHeight || 380);
  r3d.canvasW = width;
  r3d.canvasH = height;
  r3d.camera.aspect = width / height;
  r3d.camera.updateProjectionMatrix();
  r3d.renderer.setSize(width, height);
  r3d.shadowDirty = true;
}

function init3DView() {
  if (viewMode3D) {
    init3DEngine();
  }
  apply2DOr3DContainerClasses();
  if (viewMode3D && r3d.available) {
    resize3DRenderer();
    sync3DBoard();
  }
  updateCameraPresetButtonsUI();
  updateRobotPovHud();
}

// ================================================================
// أعلام اللغات الإجرائية لعلم الهدف 🏁 (CanvasTexture — 0KB بدون صور خارجية)
// ================================================================
const LANG_FLAG_EMOJI_MAP = {
  ar: '🇩🇿',
  fr: '🇫🇷',
  en: '🇺🇸',
  de: '🇩🇪',
  ja: '🇯🇵',
  zh: '🇨🇳',
  tr: '🇹🇷',
};

const _langFlagTexCache = {};

function drawFivePointStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawFlagByCountryISO(ctx, iso, W, H) {
  const c = String(iso || '').toUpperCase();
  if (c === 'DZ') {
    ctx.fillStyle = '#006233'; ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 2, 0, W / 2, H);
    ctx.fillStyle = '#d21034'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2 + 5.5, H / 2, 17.5, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    ctx.fillStyle = '#006233'; ctx.beginPath(); ctx.arc(W / 2 + 5.5, H / 2, 17.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    drawFivePointStar(ctx, W / 2 + 12, H / 2, 9, 3.6, '#d21034');
  } else if (c === 'MA') {
    ctx.fillStyle = '#c1272d'; ctx.fillRect(0, 0, W, H);
    drawFivePointStar(ctx, W / 2, H / 2, 18, 7.5, '#006233');
  } else if (c === 'TN') {
    ctx.fillStyle = '#e70013'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e70013'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(W / 2 + 4, H / 2, 12, 0, Math.PI * 2); ctx.fill();
    drawFivePointStar(ctx, W / 2 + 7, H / 2, 7.5, 3, '#e70013');
  } else if (c === 'EG') {
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, W, H / 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#000000'; ctx.fillRect(0, (H * 2) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#c09300'; ctx.fillRect(W / 2 - 5, H / 2 - 7, 10, 14);
  } else if (c === 'SA') {
    ctx.fillStyle = '#006c35'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(26, H * 0.62, W - 52, 5);
    ctx.font = 'bold 20px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('لا إله إلا الله', W / 2, H * 0.45);
  } else if (c === 'AE') {
    ctx.fillStyle = '#00732f'; ctx.fillRect(0, 0, W, H / 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#000000'; ctx.fillRect(0, (H * 2) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#ff0000'; ctx.fillRect(0, 0, W * 0.28, H);
  } else if (c === 'IQ') {
    ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, W, H / 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#000000'; ctx.fillRect(0, (H * 2) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#007a3d'; ctx.font = 'bold 18px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('الله أكبر', W / 2, H / 2 + 6);
  } else if (c === 'JO') {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H / 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#007a3d'; ctx.fillRect(0, (H * 2) / 3, W, H / 3 + 1);
    ctx.fillStyle = '#ce1126'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.42, H / 2); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    drawFivePointStar(ctx, 18, H / 2, 7, 2.8, '#ffffff');
  } else if (c === 'FR') {
    ctx.fillStyle = '#0055a4'; ctx.fillRect(0, 0, W / 3, H);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 3, 0, W / 3, H);
    ctx.fillStyle = '#ef4135'; ctx.fillRect((W * 2) / 3, 0, W / 3 + 1, H);
  } else if (c === 'US') {
    const sh = H / 13;
    for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff'; ctx.fillRect(0, i * sh, W, sh + 0.6); }
    ctx.fillStyle = '#3c3b6e'; ctx.fillRect(0, 0, W * 0.46, sh * 7);
    for (let r = 0; r < 5; r++) for (let cl = 0; cl < 6; cl++) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(5 + cl * 9.5, 4.5 + r * 8.6, 1.5, 0, Math.PI * 2); ctx.fill(); }
  } else if (c === 'GB') {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(W,H); ctx.moveTo(W,0); ctx.lineTo(0,H); ctx.stroke();
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(W,H); ctx.moveTo(W,0); ctx.lineTo(0,H); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(W/2 - 11, 0, 22, H); ctx.fillRect(0, H/2 - 11, W, 22);
    ctx.fillStyle = '#c8102e'; ctx.fillRect(W/2 - 6, 0, 12, H); ctx.fillRect(0, H/2 - 6, W, 12);
  } else if (c === 'DE') {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H / 3);
    ctx.fillStyle = '#dd0000'; ctx.fillRect(0, H / 3, W, H / 3);
    ctx.fillStyle = '#ffce00'; ctx.fillRect(0, (H * 2) / 3, W, H / 3 + 1);
  } else if (c === 'JP') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#bc002d'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 23, 0, Math.PI * 2); ctx.fill();
  } else if (c === 'CN') {
    ctx.fillStyle = '#de2910'; ctx.fillRect(0, 0, W, H);
    drawFivePointStar(ctx, 22, 22, 12, 4.6, '#ffde00');
    drawFivePointStar(ctx, 41, 10, 4.2, 1.6, '#ffde00');
    drawFivePointStar(ctx, 47, 19, 4.2, 1.6, '#ffde00');
    drawFivePointStar(ctx, 47, 30, 4.2, 1.6, '#ffde00');
    drawFivePointStar(ctx, 40, 39, 4.2, 1.6, '#ffde00');
  } else if (c === 'TR') {
    ctx.fillStyle = '#e30a17'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(48, H / 2, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e30a17'; ctx.beginPath(); ctx.arc(54, H / 2, 17.6, 0, Math.PI * 2); ctx.fill();
    drawFivePointStar(ctx, 74, H / 2, 9.5, 3.8, '#ffffff');
  } else {
    // رسم علم أي دولة أخرى تلقائياً عبر إيموجي المؤشر الإقليمي
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, W, H);
    ctx.font = '56px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(isoToFlagEmoji(c), W / 2, H / 2 + 4);
  }
}

const COUNTRY_CODE_KEY = 'robot_coder_country_code';
const GOAL_FLAG_MODE_KEY = 'robot_coder_goal_flag_mode';
const LANG_TO_ISO = { ar: 'DZ', fr: 'FR', en: 'US', de: 'DE', ja: 'JP', zh: 'CN', tr: 'TR' };

function isoToFlagEmoji(iso) {
  const c = String(iso || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '🏁';
  return String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1));
}

function getGoalFlagMode() {
  try { return localStorage.getItem(GOAL_FLAG_MODE_KEY) === 'lang' ? 'lang' : 'country'; } catch (_) { return 'country'; }
}

function toggleGoalFlagMode() {
  const next = getGoalFlagMode() === 'country' ? 'lang' : 'country';
  try { localStorage.setItem(GOAL_FLAG_MODE_KEY, next); } catch (_) {}
  refreshGoalFlagTextures();
  if (typeof renderGrid === 'function') renderGrid();
  if (typeof renderMenuDrawerDynamic === 'function') renderMenuDrawerDynamic();
  return next;
}

function getEffectiveFlagISO(lang = (typeof currentLang !== 'undefined' ? currentLang : 'ar')) {
  if (getGoalFlagMode() === 'country') {
    try {
      const cached = localStorage.getItem(COUNTRY_CODE_KEY);
      if (cached && /^[A-Z]{2}$/.test(cached)) return cached;
    } catch (_) {}
  }
  return LANG_TO_ISO[lang] || 'DZ';
}

function detectPlayerCountryCode() {
  try {
    const cached = localStorage.getItem(COUNTRY_CODE_KEY);
    if (cached && /^[A-Z]{2}$/.test(cached)) return Promise.resolve(cached);
  } catch (_) {}
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(null);
  const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 3000) : null;
  if (typeof window !== 'undefined' && typeof window.maybeAutoSelectLanguageByCountry === 'function') {
    try {
      const cached = localStorage.getItem(COUNTRY_CODE_KEY);
      if (cached && /^[A-Z]{2}$/.test(cached)) window.maybeAutoSelectLanguageByCountry(cached);
    } catch (_) {}
  }
  return fetch('https://api.country.is/', ctrl ? { signal: ctrl.signal } : {})
    .then((r) => (r && r.ok ? r.json() : null))
    .then((data) => {
      if (timer) clearTimeout(timer);
      const code = data && data.country ? String(data.country).toUpperCase() : '';
      if (/^[A-Z]{2}$/.test(code)) {
        try { localStorage.setItem(COUNTRY_CODE_KEY, code); } catch (_) {}
        if (typeof window !== 'undefined' && typeof window.maybeAutoSelectLanguageByCountry === 'function') {
          window.maybeAutoSelectLanguageByCountry(code);
        }
        refreshGoalFlagTextures();
        if (typeof renderGrid === 'function') renderGrid();
        return code;
      }
      return null;
    })
    .catch(() => { if (timer) clearTimeout(timer); return null; });
}

function createLanguageFlagTexture(lang = 'ar') {
  const iso = getEffectiveFlagISO(lang);
  if (_langFlagTexCache[iso]) return _langFlagTexCache[iso];
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 84;
  const ctx = cv.getContext('2d');
  drawFlagByCountryISO(ctx, iso, 128, 84);
  ctx.strokeStyle = 'rgba(15,23,42,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 126, 82);

  if (typeof window !== 'undefined' && window.THREE && window.THREE.CanvasTexture) {
    const tex = new window.THREE.CanvasTexture(cv);
    if (window.THREE.SRGBColorSpace) tex.colorSpace = window.THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    _langFlagTexCache[iso] = tex;
    return tex;
  }
  return cv;
}

function getGoalFlagEmoji(lang = (typeof currentLang !== 'undefined' ? currentLang : 'ar')) {
  const iso = getEffectiveFlagISO(lang);
  return isoToFlagEmoji(iso);
}

window.detectPlayerCountryCode = detectPlayerCountryCode;
window.getGoalFlagMode = getGoalFlagMode;
window.toggleGoalFlagMode = toggleGoalFlagMode;
window.isoToFlagEmoji = isoToFlagEmoji;
window.getEffectiveFlagISO = getEffectiveFlagISO;

if (typeof window !== 'undefined') {
  setTimeout(() => { try { detectPlayerCountryCode(); } catch (_) {} }, 1800);
}

function refreshGoalFlagTextures() {
  if (typeof r3d === 'undefined' || !Array.isArray(r3d.animatedItems)) return;
  const lang = typeof currentLang !== 'undefined' ? currentLang : 'ar';
  const tex = createLanguageFlagTexture(lang);
  r3d.animatedItems.forEach((it) => {
    if (it && it.kind === 'flag' && it.mesh && it.mesh.material) {
      it.mesh.material.map = tex;
      it.mesh.material.needsUpdate = true;
    }
  });
}

window.setViewMode = (mode) => setViewMode3D(mode === '3d');
window.createLanguageFlagTexture = createLanguageFlagTexture;
window.getGoalFlagEmoji = getGoalFlagEmoji;
window.refreshGoalFlagTextures = refreshGoalFlagTextures;

// تسجيل دورة حياة WebGL للهواتف ومنع استهلاك الذاكرة خلف شاشة الدخول
if (typeof document !== 'undefined' && typeof MobileWebGLGuard !== 'undefined') {
  const bindGuard = () => {
    MobileWebGLGuard.register({
      onBoot3D: () => {
        if (!viewMode3D) {
          sync2DRobotSpriteVisibility();
          return true;
        }
        const ok = init3DEngine();
        apply2DOr3DContainerClasses();
        if (ok) {
          resize3DRenderer();
          sync3DBoard();
        }
        return ok;
      },
      onResize3D: () => resize3DRenderer(),
      onPause3D: () => { r3d.paused = true; },
      onResume3D: () => {
        r3d.paused = false;
        r3d.lastFrameTime = performance.now();
        if (viewMode3D && r3d.initialized && r3d.available) {
          resize3DRenderer();
          sync3DBoard();
        }
      },
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindGuard);
  else bindGuard();
}
