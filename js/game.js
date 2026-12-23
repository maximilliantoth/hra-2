import * as THREE from 'three';
import { LEVELS } from './levels.js?v=43';
import { sound } from './sound.js?v=43';
import { createWallTexture, createWindowViewTexture } from './textures.js?v=43';
import { createFurnitureByIndex, createFurnitureByKind, createMallShelf, createCheckoutCounter, createMallDisplay } from './furniture.js?v=43';
import { createCharacter } from './characters.js?v=43';
import { createVillageMap3D } from './map3d.js?v=43';
import { createSantaQuest } from './santa_quest.js?v=43';

const TILE = 5.5;
const PLAYER_RADIUS = 0.55;
const STAND_EYE_Y = 1.72;
const SNEAK_EYE_Y = 1.02;
const WALK_SPEED = 7.5;
const SNEAK_SPEED = 4.2;
const SPRINT_SPEED = 11.8;
const MAX_SNEAK_TIME = 20.0;
const MAX_SPRINT_TIME = 5.0;
const STORAGE_KEY = 'grinch_stealth_progress_v1';

// ====== STAV HRY (Game State) ======
const state = {
  screen: 'map', // 'map' | 'game'
  levelIndex: 0,
  playing: false,
  ended: false,
  elapsed: 0,
  giftsCollected: 0,
  giftsTotal: 0,
  detection: 0, // 0..1
  noise: 0, // 0..1
  stepTimer: 0,
  yaw: 0,
  pitch: -0.05,
  sneaking: false,
  sprinting: false,
  sneakStamina: MAX_SNEAK_TIME,
  sprintStamina: MAX_SPRINT_TIME,
  hiding: false,
  hideTimer: 0,
  hideCooldown: 0,
  hideSpot: null,
  monsterActive: false,
  monsterTimer: 0,
  monsterChomped: false,
  draggingLook: false,
  lastPointerX: 0,
  lastPointerY: 0,
  keys: new Set(),
  progress: loadProgress(),
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const stars = parsed.stars || {};
      let unlocked = parsed.unlocked || 1;
      // Ak hráč už predtým prešiel napr. Level 10, automaticky odomkni aj ďalší nový level (11)!
      for (const [idStr, count] of Object.entries(stars)) {
        const idNum = Number(idStr);
        if (count > 0 && idNum + 1 > unlocked) {
          unlocked = idNum + 1;
        }
      }
      return {
        unlocked: Math.max(1, Math.min(LEVELS.length, unlocked)),
        stars,
      };
    }
  } catch {
    // ak localStorage nie je dostupný, použijeme default
  }
  return { unlocked: 1, stars: {} };
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch {
    // ignoruj chybu ukladania
  }
}

// ====== DOM ELEMENTY ======
const mapScreen = document.getElementById('map-screen');
const gameScreen = document.getElementById('game-screen');
const santaScreen = document.getElementById('santa-screen');
const sqContainer = document.getElementById('sq-container');
const map3dContainer = document.getElementById('map3d-container');
const map3dLabels = document.getElementById('map3d-labels');
const housesContainer = document.getElementById('houses-container');
let villageMap = null;
let santaQuest = null;
const completedCountEl = document.getElementById('completed-count');
const totalStarsEl = document.getElementById('total-stars');
const btnResetProgress = document.getElementById('btn-reset-progress');

const gameContainer = document.getElementById('game-container');
const hudLevelName = document.getElementById('hud-level-name');
const hudGifts = document.getElementById('hud-gifts');
const hudTimer = document.getElementById('hud-timer');
const hudMode = document.getElementById('hud-mode');
const hudModeText = document.getElementById('hud-mode-text');
const hudMessage = document.getElementById('hud-message');
const hidePrompt = document.getElementById('hide-prompt');
const noiseBar = document.getElementById('noise-bar');
const detectionBar = document.getElementById('detection-bar');
const sneakBar = document.getElementById('sneak-bar');
const sprintBar = document.getElementById('sprint-bar');
const sneakSecEl = document.getElementById('sneak-sec');
const sprintSecEl = document.getElementById('sprint-sec');
const dangerVignette = document.getElementById('danger-vignette');
const sneakVignette = document.getElementById('sneak-vignette');
const monsterChomp = document.getElementById('monster-chomp');
const minimap = document.getElementById('minimap');
const minimapCtx = minimap.getContext('2d');

const startOverlay = document.getElementById('start-overlay');
const overlayLevelTitle = document.getElementById('overlay-level-title');
const overlayLevelDesc = document.getElementById('overlay-level-desc');
const caughtOverlay = document.getElementById('caught-overlay');
const monsterOverlay = document.getElementById('monster-overlay');
const winOverlay = document.getElementById('win-overlay');
const winStarsEl = document.getElementById('win-stars');
const winSummaryEl = document.getElementById('win-summary');
const btnNextLevel = document.getElementById('btn-next-level');

// ====== MAPA 10 DOMOV ======
function getHouseSvg(style, locked) {
  const winFill = locked ? '#334155' : '#fde047';
  const winGlow = locked ? '' : 'filter="drop-shadow(0 0 4px rgba(253,224,71,0.85))"';

  if (style === 'wood') {
    // Drevená chata s komínom, dymom a zasneženou strechou
    return `
      <svg class="house-svg" viewBox="0 0 110 82" aria-hidden="true">
        <rect x="74" y="14" width="12" height="22" fill="#64748b" rx="2"/>
        <circle cx="81" cy="9" r="4" fill="rgba(255,255,255,0.45)"/>
        <circle cx="86" cy="4" r="3" fill="rgba(255,255,255,0.3)"/>
        <rect x="18" y="38" width="74" height="36" rx="3" fill="#7c4322" stroke="#451a03" stroke-width="2"/>
        <line x1="18" y1="47" x2="92" y2="47" stroke="#5c2f16" stroke-width="2"/>
        <line x1="18" y1="56" x2="92" y2="56" stroke="#5c2f16" stroke-width="2"/>
        <line x1="18" y1="65" x2="92" y2="65" stroke="#5c2f16" stroke-width="2"/>
        <polygon points="8,42 55,12 102,42" fill="#451a03"/>
        <path d="M8,42 L55,12 L102,42 L95,45 L55,20 L15,45 Z" fill="#f8fafc"/>
        <rect x="47" y="50" width="16" height="24" rx="2" fill="#451a03"/>
        <circle cx="59" cy="63" r="1.8" fill="#fbbf24"/>
        <rect x="25" y="47" width="15" height="14" rx="2" fill="${winFill}" stroke="#451a03" stroke-width="2" ${winGlow}/>
        <rect x="70" y="47" width="15" height="14" rx="2" fill="${winFill}" stroke="#451a03" stroke-width="2" ${winGlow}/>
        <polygon points="4,74 12,48 20,74" fill="#15803d"/>
        <rect x="10" y="72" width="4" height="5" fill="#451a03"/>
        <ellipse cx="55" cy="76" rx="48" ry="5" fill="rgba(241,245,249,0.75)"/>
      </svg>
    `;
  }

  if (style === 'villa') {
    // Luxusná biela vila so zlatými oknami, stĺpmi a balkónom
    return `
      <svg class="house-svg" viewBox="0 0 116 82" aria-hidden="true">
        <rect x="10" y="34" width="96" height="40" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="24" y="16" width="68" height="22" rx="2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <rect x="20" y="12" width="76" height="6" rx="2" fill="#d97706"/>
        <rect x="6" y="31" width="104" height="5" rx="2" fill="#fbbf24"/>
        <rect x="30" y="21" width="14" height="12" rx="1" fill="${winFill}" stroke="#f59e0b" stroke-width="2.2" ${winGlow}/>
        <rect x="51" y="21" width="14" height="12" rx="1" fill="${winFill}" stroke="#f59e0b" stroke-width="2.2" ${winGlow}/>
        <rect x="72" y="21" width="14" height="12" rx="1" fill="${winFill}" stroke="#f59e0b" stroke-width="2.2" ${winGlow}/>
        <rect x="18" y="42" width="18" height="20" rx="1" fill="${winFill}" stroke="#f59e0b" stroke-width="2.2" ${winGlow}/>
        <rect x="80" y="42" width="18" height="20" rx="1" fill="${winFill}" stroke="#f59e0b" stroke-width="2.2" ${winGlow}/>
        <rect x="44" y="44" width="28" height="30" rx="2" fill="#e2e8f0" stroke="#f59e0b" stroke-width="2"/>
        <rect x="48" y="48" width="20" height="26" rx="1" fill="${locked ? '#475569' : '#78350f'}"/>
        <rect x="42" y="44" width="5" height="30" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <rect x="69" y="44" width="5" height="30" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
        <ellipse cx="58" cy="76" rx="52" ry="5" fill="rgba(241,245,249,0.8)"/>
      </svg>
    `;
  }

  // 'brick' — klasický dvojpodlažný tehlový rodinný dom
  return `
    <svg class="house-svg" viewBox="0 0 110 82" aria-hidden="true">
      <rect x="72" y="14" width="11" height="22" fill="#7f1d1d" rx="1"/>
      <rect x="18" y="34" width="74" height="40" rx="2" fill="#a84232" stroke="#7f1d1d" stroke-width="2"/>
      <line x1="18" y1="47" x2="92" y2="47" stroke="#d6d3d1" stroke-width="1" opacity="0.5"/>
      <line x1="18" y1="60" x2="92" y2="60" stroke="#d6d3d1" stroke-width="1" opacity="0.5"/>
      <polygon points="10,36 55,10 100,36" fill="#334155"/>
      <path d="M10,36 L55,10 L100,36 L94,39 L55,17 L16,39 Z" fill="#f8fafc"/>
      <rect x="25" y="41" width="15" height="12" rx="1" fill="${winFill}" stroke="#f8fafc" stroke-width="2" ${winGlow}/>
      <rect x="70" y="41" width="15" height="12" rx="1" fill="${winFill}" stroke="#f8fafc" stroke-width="2" ${winGlow}/>
      <rect x="25" y="57" width="15" height="11" rx="1" fill="${winFill}" stroke="#f8fafc" stroke-width="2" ${winGlow}/>
      <rect x="70" y="57" width="15" height="11" rx="1" fill="${winFill}" stroke="#f8fafc" stroke-width="2" ${winGlow}/>
      <rect x="47" y="52" width="16" height="22" rx="2" fill="#451a03" stroke="#f8fafc" stroke-width="1.5"/>
      <circle cx="59" cy="64" r="1.6" fill="#fbbf24"/>
      <ellipse cx="55" cy="76" rx="48" ry="5" fill="rgba(241,245,249,0.75)"/>
    </svg>
  `;
}

function renderMap() {
  housesContainer.innerHTML = '';
  let completed = 0;
  let totalStars = 0;

  LEVELS.forEach((level) => {
    const stars = state.progress.stars[level.id] || 0;
    if (stars > 0) completed++;
    totalStars += stars;
  });

  completedCountEl.textContent = String(completed);
  totalStarsEl.textContent = String(totalStars);

  if (villageMap) {
    villageMap.rebuild();
  }
}

function countChars(grid, ch) {
  let n = 0;
  for (const row of grid) {
    for (const c of row) if (c === ch) n++;
  }
  return n;
}

function showMapScreen() {
  exitPointerLock();
  state.screen = 'map';
  state.playing = false;
  state.keys.clear();
  gameScreen.classList.remove('active');
  santaScreen.classList.remove('active');
  mapScreen.classList.add('active');
  renderMap();
}

function openSantaQuest() {
  exitPointerLock();
  state.screen = 'santa';
  state.playing = false;
  state.keys.clear();
  mapScreen.classList.remove('active');
  gameScreen.classList.remove('active');
  santaScreen.classList.add('active');
  if (!santaQuest) {
    santaQuest = createSantaQuest(sqContainer, showMapScreen);
  } else {
    santaQuest.resetQuest();
  }
}

document.getElementById('btn-sq-play').addEventListener('click', () => {
  if (santaQuest) santaQuest.startPlay();
});
document.getElementById('btn-sq-retry').addEventListener('click', () => {
  if (santaQuest) {
    santaQuest.resetQuest();
    santaQuest.startPlay();
  }
});
document.getElementById('btn-sq-map').addEventListener('click', () => {
  if (santaQuest) santaQuest.exit();
  else showMapScreen();
});
document.getElementById('btn-sq-start-map').addEventListener('click', showMapScreen);
document.getElementById('btn-sq-end-map').addEventListener('click', showMapScreen);

// ====== THREE.JS SCÉNA ======
let renderer, scene, camera;
let levelGroup = null;
let currentLevel = null;
let solidBoxes = [];
let gifts = [];
let trees = [];
let hideSpots = [];
let doors = [];
let guards = [];
let exitDoor = null;
let monster = null;
let playerPos = new THREE.Vector3();
let playerLight = null;
let playerLightTarget = null;
let snowPoints = null;

function initThree() {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  gameContainer.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b2e1a);
  scene.fog = new THREE.Fog(0x0b2e1a, 24, 90);

  camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.rotation.order = 'YXZ';

  window.addEventListener('resize', () => {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Klik na 3D scénu uzamkne myš, keď sme v hre
  renderer.domElement.addEventListener('mousedown', (e) => {
    if (state.screen !== 'game' || !state.playing || state.ended) return;
    sound.ensureContext();
    if (document.pointerLockElement !== renderer.domElement) {
      if (renderer.domElement.requestPointerLock) {
        Promise.resolve(renderer.domElement.requestPointerLock()).catch(() => {});
      }
      state.draggingLook = true;
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
    }
  });
}

function tileToWorld(gx, gz) {
  return {
    x: (gx + 0.5) * TILE,
    z: (gz + 0.5) * TILE,
  };
}

function buildLevel(level) {
  if (levelGroup) {
    scene.remove(levelGroup);
  }
  levelGroup = new THREE.Group();
  scene.add(levelGroup);

  currentLevel = level;
  solidBoxes = [];
  gifts = [];
  trees = [];
  hideSpots = [];
  doors = [];
  guards = [];
  exitDoor = null;
  monster = null;

  const rows = level.grid.length;
  const cols = level.grid[0].length;
  const worldW = cols * TILE;
  const worldH = rows * TILE;

  // Svetlá: v obchodnom centre extra hustá tma — strážcu uvidíš až zblízka!
  const isMall = level.style === 'mall';
  scene.background = new THREE.Color(isMall ? 0x03060c : 0x0b2e1a);
  scene.fog = new THREE.Fog(isMall ? 0x03060c : 0x0b2e1a, isMall ? 4.5 : 24, isMall ? 15.5 : 90);

  const ambient = new THREE.AmbientLight(isMall ? 0x64748b : 0x94a3b8, isMall ? 0.05 : 0.2);
  levelGroup.add(ambient);

  const moonLight = new THREE.DirectionalLight(0xc7d2fe, isMall ? 0.06 : 0.26);
  moonLight.position.set(worldW * 0.4, 18, worldH + 10);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  levelGroup.add(moonLight);

  const warmLight = new THREE.PointLight(0xffd27d, isMall ? 0.1 : 0.55, worldW * 1.8);
  warmLight.position.set(worldW / 2, 5.6, worldH / 2);
  levelGroup.add(warmLight);

  // Hráčova baterka so skutočným 3D tieňom (v obchodnom centre krátky dosah!)
  playerLight = new THREE.SpotLight(
    0xfffbeb,
    isMall ? 3.2 : 3.8,
    isMall ? 13.5 : 34,
    isMall ? Math.PI * 0.24 : Math.PI * 0.34,
    0.55,
    isMall ? 1.4 : 1.1
  );
  playerLight.castShadow = true;
  playerLight.shadow.mapSize.width = 1024;
  playerLight.shadow.mapSize.height = 1024;
  playerLight.shadow.bias = -0.0005;
  playerLightTarget = new THREE.Object3D();
  levelGroup.add(playerLight, playerLightTarget);
  playerLight.target = playerLightTarget;

  // Sneh okolo domu
  const snowGeo = new THREE.PlaneGeometry(worldW + 40, worldH + 40);
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
  const snowGround = new THREE.Mesh(snowGeo, snowMat);
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.set(worldW / 2, -0.05, worldH / 2);
  snowGround.receiveShadow = true;
  levelGroup.add(snowGround);

  // Drevená podlaha domu
  const floorGeo = new THREE.BoxGeometry(worldW - 0.1, 0.1, worldH - 0.1);
  const floorMat = new THREE.MeshStandardMaterial({ color: level.floorColor, roughness: 0.78 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(worldW / 2, 0, worldH / 2);
  floor.receiveShadow = true;
  levelGroup.add(floor);

  // Strop s jemným svetlom
  const ceilingGeo = new THREE.PlaneGeometry(worldW, worldH);
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.95,
    side: THREE.DoubleSide,
  });
  const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(worldW / 2, 6.2, worldH / 2);
  levelGroup.add(ceiling);

  // Materiály (steny podľa typu domu: drevo / tehla / biela luxusná vila)
  const houseStyle = level.style || 'brick';
  const houseView = level.view || 'forest';
  const wallTex = createWallTexture(houseStyle);
  const windowViewTex = createWindowViewTexture(houseView);

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: houseStyle === 'villa' ? 0.35 : 0.78,
    metalness: houseStyle === 'villa' ? 0.08 : 0.0,
  });
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: houseStyle === 'villa' ? 0xd97706 : houseStyle === 'wood' ? 0x451a03 : 0x334155,
    roughness: houseStyle === 'villa' ? 0.3 : 0.65,
    metalness: houseStyle === 'villa' ? 0.65 : 0.0,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: houseStyle === 'villa' ? 0xfbbf24 : houseStyle === 'wood' ? 0x5c3a21 : 0xf1f5f9,
    roughness: houseStyle === 'villa' ? 0.25 : 0.6,
    metalness: houseStyle === 'villa' ? 0.75 : 0.05,
  });
  const windowGlassMat = new THREE.MeshBasicMaterial({ map: windowViewTex });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63, roughness: 0.8 });
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.9 });
  let furnitureCounter = 0;

  const isInsideFloor = (xIdx, zIdx) => {
    if (zIdx < 0 || zIdx >= rows || xIdx < 0 || xIdx >= cols) return false;
    return level.grid[zIdx][xIdx] !== '#';
  };

  function addWindow(wx, wz, rotY) {
    const winGroup = new THREE.Group();
    const wWidth = 2.8;
    const wHeight = 2.5;

    // Sklo s výhľadom (les / hory / mesto / jazero)
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(wWidth, wHeight), windowGlassMat);
    winGroup.add(pane);

    // Rám okna (zlatý vo vile, drevený v chate, biely v tehlovom dome)
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(wWidth + 0.3, 0.18, 0.18), frameMat);
    topBar.position.y = wHeight / 2 + 0.07;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(wWidth + 0.38, 0.22, 0.3), frameMat);
    botBar.position.set(0, -wHeight / 2 - 0.07, 0.06);
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, wHeight + 0.18, 0.18), frameMat);
    leftBar.position.x = -wWidth / 2 - 0.07;
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, wHeight + 0.18, 0.18), frameMat);
    rightBar.position.x = wWidth / 2 + 0.07;

    // Mriežka na okne
    const midV = new THREE.Mesh(new THREE.BoxGeometry(0.09, wHeight, 0.09), frameMat);
    midV.position.z = 0.03;
    const midH = new THREE.Mesh(new THREE.BoxGeometry(wWidth, 0.09, 0.09), frameMat);
    midH.position.z = 0.03;

    winGroup.add(topBar, botBar, leftBar, rightBar, midV, midH);
    winGroup.position.set(wx, 2.95, wz);
    winGroup.rotation.y = rotY;
    levelGroup.add(winGroup);
  }

  for (let gz = 0; gz < rows; gz++) {
    for (let gx = 0; gx < cols; gx++) {
      const ch = level.grid[gz][gx];
      const { x, z } = tileToWorld(gx, gz);

      if (ch === '#') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(TILE, 6.2, TILE), wallMat);
        wall.position.set(x, 3.1, z);
        wall.castShadow = true;
        wall.receiveShadow = true;
        levelGroup.add(wall);

        // Spodná lišta pri podlahe
        const trim = new THREE.Mesh(new THREE.BoxGeometry(TILE + 0.05, 0.28, TILE + 0.05), baseboardMat);
        trim.position.set(x, 0.14, z);
        levelGroup.add(trim);

        // Horná lišta pri strope (crown molding)
        const crown = new THREE.Mesh(new THREE.BoxGeometry(TILE + 0.06, 0.24, TILE + 0.06), baseboardMat);
        crown.position.set(x, 6.08, z);
        levelGroup.add(crown);

        addSolidBox(x, z, TILE / 2, TILE / 2, true, true);

        // Okná s výhľadom na vonkajších stenách (smerom do miestnosti)
        if ((gx + gz) % 2 === 1) {
          if (gz === 0 && isInsideFloor(gx, 1)) {
            addWindow(x, z + TILE / 2 + 0.06, 0);
          } else if (gz === rows - 1 && isInsideFloor(gx, rows - 2)) {
            addWindow(x, z - TILE / 2 - 0.06, Math.PI);
          } else if (gx === 0 && isInsideFloor(1, gz)) {
            addWindow(x + TILE / 2 + 0.06, z, Math.PI / 2);
          } else if (gx === cols - 1 && isInsideFloor(cols - 2, gz)) {
            addWindow(x - TILE / 2 - 0.06, z, -Math.PI / 2);
          }
        }
      } else if (ch === 'D') {
        // Vchodové dvere (štart + únikový východ)
        const doorMat = new THREE.MeshStandardMaterial({
          color: 0x7f1d1d,
          emissive: 0x220000,
          emissiveIntensity: 0.4,
          roughness: 0.6,
        });
        const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.92, 3.0, 0.3), doorMat);
        doorMesh.position.set(x, 1.5, z + TILE * 0.35);
        levelGroup.add(doorMesh);

        // Svetelný maják (svieti zeleno keď máš všetky darčeky)
        const beaconMat = new THREE.MeshBasicMaterial({
          color: 0x22c55e,
          transparent: true,
          opacity: 0.0,
        });
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 3.2, 16, 1, true), beaconMat);
        beacon.position.set(x, 1.6, z - 0.8);
        levelGroup.add(beacon);

        const doorLight = new THREE.PointLight(0x4ade80, 0, 10);
        doorLight.position.set(x, 1.8, z - 0.8);
        levelGroup.add(doorLight);

        exitDoor = {
          x,
          z: z - 0.6,
          gx,
          gz,
          doorMat,
          beaconMat,
          doorLight,
        };

        // Hráč začína pred dverami smerom do domu
        playerPos.set(x, STAND_EYE_Y, z - TILE * 0.82);
        state.yaw = 0; // pozerá na -Z (do domu)
        state.pitch = -0.04;
      } else if (ch === 'G') {
        gifts.push(createGift(x, z));
      } else if (ch === 'T') {
        const treeGroup = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.8, 8), trunkMat);
        trunk.position.y = 0.4;
        treeGroup.add(trunk);

        const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.5, 9), treeMat);
        c1.position.y = 1.25;
        treeGroup.add(c1);

        const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.78, 1.3, 9), treeMat);
        c2.position.y = 2.05;
        treeGroup.add(c2);

        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.2),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
        );
        star.position.y = 2.85;
        treeGroup.add(star);

        // Pár farebných ozdôb
        const ornamentColors = [0xef4444, 0xfbbf24, 0x38bdf8];
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 8, 8),
            new THREE.MeshStandardMaterial({
              color: ornamentColors[i % ornamentColors.length],
              emissive: ornamentColors[i % ornamentColors.length],
              emissiveIntensity: 0.45,
            })
          );
          orb.position.set(Math.cos(ang) * 0.72, 1.05 + (i % 2) * 0.55, Math.sin(ang) * 0.72);
          treeGroup.add(orb);
        }

        treeGroup.position.set(x, 0, z);
        treeGroup.scale.set(1.35, 1.35, 1.35);
        levelGroup.add(treeGroup);
        trees.push({ x, z, group: treeGroup });
        hideSpots.push({ x, z, kind: 'tree', label: 'pod stromček', inside: 'pod stromčekom', eyeY: 0.82, radius: 3.9 });
        addSolidBox(x, z, 0.9, 0.9, true);
      } else if (ch === 'B' || ch === 'S' || ch === 'K' || ch === 'E' || ch === 'W' || ch === 'P') {
        // V obchodnom centre (mall) a na letisku (airport) použijeme regály, pokladnice a pulty!
        if (houseStyle === 'mall' || houseStyle === 'airport') {
          let mallMesh;
          let hideKind = null;
          if (ch === 'W') {
            mallMesh = createCheckoutCounter();
          } else if (ch === 'E') {
            mallMesh = createMallDisplay();
          } else {
            mallMesh = createMallShelf();
            hideKind = 'shelf';
          }
          mallMesh.scale.set(1.25, 1.25, 1.25);
          mallMesh.position.set(x, 0, z);
          levelGroup.add(mallMesh);
          addSolidBox(x, z, ch === 'W' ? 1.85 : ch === 'E' ? 1.75 : 2.6, ch === 'W' ? 0.72 : ch === 'E' ? 1.15 : 0.72, true);
          if (hideKind === 'shelf') {
            hideSpots.push({
              x,
              z,
              kind: 'wardrobe',
              label: 'za regál',
              inside: 'za regálom',
              eyeY: 1.08,
              radius: 3.9,
            });
          }
          continue;
        }

        const kindMap = { S: 'sofa', K: 'kitchen', E: 'dining', W: 'bathroom', P: 'bedroom' };
        const { kind, mesh } = ch === 'B'
          ? createFurnitureByIndex(furnitureCounter++, houseStyle)
          : createFurnitureByKind(kindMap[ch], houseStyle);

        // Zväčši nábytok, aby pekne vyplnil veľké miestnosti
        mesh.scale.set(1.45, 1.32, 1.45);

        // Otoč a pritlač nábytok priamo k najbližšej stene (okrem jedálenského stola)!
        let fx = x;
        let fz = z;
        let rotY = 0;
        const wallDist = kind === 'bedroom' ? 1.05 : kind === 'bathroom' ? 1.2 : 1.55;
        if (kind !== 'dining') {
          if (gz > 0 && level.grid[gz - 1][gx] === '#') {
            rotY = 0; // chrbát ku severnej stene (-Z)
            fz = z - wallDist;
          } else if (gz < rows - 1 && level.grid[gz + 1][gx] === '#') {
            rotY = Math.PI; // chrbát k južnej stene (+Z)
            fz = z + wallDist;
          } else if (gx > 0 && level.grid[gz][gx - 1] === '#') {
            rotY = Math.PI / 2; // chrbát k západnej stene (-X)
            fx = x - wallDist;
          } else if (gx < cols - 1 && level.grid[gz][gx + 1] === '#') {
            rotY = -Math.PI / 2; // chrbát k východnej stene (+X)
            fx = x + wallDist;
          }
        }

        mesh.position.set(fx, 0, fz);
        mesh.rotation.y = rotY;
        levelGroup.add(mesh);
        addSolidBox(fx, fz, kind === 'dining' ? 1.55 : 1.9, kind === 'dining' ? 1.15 : 1.3, true);

        // Úkryty v spálni: posteľ a skriňa!
        if (kind === 'bedroom') {
          hideSpots.push({
            x: fx,
            z: fz,
            kind: 'bed',
            label: 'pod posteľ',
            inside: 'pod posteľou',
            eyeY: 0.56,
            radius: 4.1,
          });
          // Skriňa je na ľavej strane zostavy spálne (lokálne x = -1.75 * 1.45)
          const offX = -2.2 * Math.cos(rotY);
          const offZ = 2.2 * Math.sin(rotY);
          hideSpots.push({
            x: fx + offX,
            z: fz + offZ,
            kind: 'wardrobe',
            label: 'do skrine',
            inside: 'v skrini',
            eyeY: 1.45,
            radius: 3.7,
          });
        }
      }
    }
  }

  // Dvere medzi izbami — automaticky v každom priechode medzi dvoma stenami!
  const doorFrameMat = new THREE.MeshStandardMaterial({
    color: houseStyle === 'villa' ? 0xfbbf24 : 0x3b2314,
    roughness: houseStyle === 'villa' ? 0.3 : 0.75,
    metalness: houseStyle === 'villa' ? 0.6 : 0.0,
  });
  const doorLeafMat = new THREE.MeshStandardMaterial({
    color: houseStyle === 'villa' ? 0xf1f5f9 : houseStyle === 'wood' ? 0x7c4322 : 0x6b3a24,
    roughness: 0.6,
  });
  const knobMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

  const isWallCell = (xIdx, zIdx) =>
    zIdx >= 0 && zIdx < rows && xIdx >= 0 && xIdx < cols && level.grid[zIdx][xIdx] === '#';
  const isOpenCell = (xIdx, zIdx) =>
    zIdx >= 0 && zIdx < rows && xIdx >= 0 && xIdx < cols && (level.grid[zIdx][xIdx] === '.' || level.grid[zIdx][xIdx] === 'G');

  function addInteriorDoor(cx, cz, horizontal) {
    const doorwayGroup = new THREE.Group();
    const doorW = TILE - 0.5;
    const doorH = 3.6;

    // Zárubňa (rám dverí)
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.28, doorH + 0.15, 0.45), doorFrameMat);
    postL.position.set(-doorW / 2 - 0.12, (doorH + 0.15) / 2, 0);
    const postR = postL.clone();
    postR.position.x = doorW / 2 + 0.12;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.52, 0.28, 0.48), doorFrameMat);
    lintel.position.set(0, doorH + 0.14, 0);
    // Výplň nad zárubňou po strop
    const headerWall = new THREE.Mesh(new THREE.BoxGeometry(TILE, 6.2 - doorH - 0.2, 0.42), wallMat);
    headerWall.position.set(0, doorH + 0.2 + (6.2 - doorH - 0.2) / 2, 0);
    doorwayGroup.add(postL, postR, lintel, headerWall);

    // Krídlo dverí na pánte (otáča sa okolo ľavého okraja!)
    const pivot = new THREE.Group();
    pivot.position.set(-doorW / 2, 0, 0);

    const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.16), doorLeafMat);
    leaf.position.set(doorW / 2, doorH / 2, 0);
    leaf.castShadow = true;
    leaf.receiveShadow = true;
    pivot.add(leaf);

    // Zlatá kľučka z oboch strán
    const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), knobMat);
    knob1.position.set(doorW - 0.45, 1.5, 0.14);
    const knob2 = knob1.clone();
    knob2.position.z = -0.14;
    pivot.add(knob1, knob2);

    doorwayGroup.add(pivot);
    doorwayGroup.position.set(cx, 0, cz);
    doorwayGroup.rotation.y = horizontal ? 0 : Math.PI / 2;
    levelGroup.add(doorwayGroup);

    doors.push({
      x: cx,
      z: cz,
      pivot,
      angle: 0,
      targetAngle: 0,
      openTimer: 0,
      isOpen: false,
      horizontal,
    });
  }

  for (let gz = 1; gz < rows - 1; gz++) {
    for (let gx = 1; gx < cols - 1; gx++) {
      if (!isOpenCell(gx, gz)) continue;
      // Nenechávaj dvere hneď priamo na mieste, kde sa objavíš
      if (isWallCell(gx - 1, gz) && isWallCell(gx + 1, gz) && isOpenCell(gx, gz - 1) && isOpenCell(gx, gz + 1)) {
        const { x, z } = tileToWorld(gx, gz);
        addInteriorDoor(x, z, true);
      } else if (isWallCell(gx, gz - 1) && isWallCell(gx, gz + 1) && isOpenCell(gx - 1, gz) && isOpenCell(gx + 1, gz)) {
        const { x, z } = tileToWorld(gx, gz);
        addInteriorDoor(x, z, false);
      }
    }
  }

  // Obyvatelia domu (strážcovia)
  level.guards.forEach((gDef) => {
    guards.push(createGuard(gDef));
  });

  // Padajúci sneh okolo okolia
  const snowCount = 160;
  const positions = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    positions[i * 3] = Math.random() * (worldW + 24) - 12;
    positions[i * 3 + 1] = Math.random() * 12;
    positions[i * 3 + 2] = Math.random() * (worldH + 24) - 12;
  }
  const snowParticlesGeo = new THREE.BufferGeometry();
  snowParticlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  snowPoints = new THREE.Points(
    snowParticlesGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.14, transparent: true, opacity: 0.65 })
  );
  levelGroup.add(snowPoints);

  state.giftsTotal = gifts.length;
  state.giftsCollected = 0;
  state.elapsed = 0;
  state.detection = 0;
  state.noise = 0;
  state.hiding = false;
  state.hideTimer = 0;
  state.hideCooldown = 0;
  state.hideSpot = null;
  state.sneakStamina = MAX_SNEAK_TIME;
  state.sprintStamina = MAX_SPRINT_TIME;
  state.sprinting = false;
  state.sneaking = false;
  state.ended = false;
  state.monsterActive = false;
  state.monsterTimer = 0;
  state.monsterChomped = false;
  monsterChomp.classList.add('hidden');
  monsterChomp.classList.remove('bite');
  hidePrompt.classList.add('hidden');
  updateHud();
}

function addSolidBox(cx, cz, halfW, halfD, blocksSight, isWall = false) {
  solidBoxes.push({
    minX: cx - halfW,
    maxX: cx + halfW,
    minZ: cz - halfD,
    maxZ: cz + halfD,
    blocksSight,
    isWall,
  });
}

function createGift(x, z) {
  const palette = [0xef4444, 0x3b82f6, 0x22c55e, 0xa855f7, 0xf59e0b];
  const color = palette[Math.floor(Math.random() * palette.length)];

  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.25,
    roughness: 0.4,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xfacc15,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.76), boxMat);
  cube.castShadow = true;
  group.add(cube);

  const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.76, 0.14), ribbonMat);
  const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.76, 0.8), ribbonMat);
  group.add(ribbon1, ribbon2);

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 12), ribbonMat);
  bow.rotation.x = Math.PI / 2;
  bow.position.y = 0.42;
  group.add(bow);

  group.position.set(x, 0.48, z);
  levelGroup.add(group);

  return { x, z, group, collected: false, phase: Math.random() * Math.PI * 2 };
}

function createGuard(def) {
  const start = tileToWorld(def.path[0][0], def.path[0][1]);
  const type = def.type || 'man';
  const { group, parts } = createCharacter(type);

  // Viditeľný zorný kužeľ na zemi (vision cone ako v Robbery Bob!)
  const scaledViewDist = def.viewDist * 1.4;
  const coneGeo = new THREE.CircleGeometry(
    scaledViewDist,
    24,
    -def.viewAngle,
    def.viewAngle * 2
  );
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.rotation.x = -Math.PI / 2;
  cone.rotation.z = -Math.PI / 2; // smer +Z v lokálnom priestore
  cone.position.y = 0.08;
  group.add(cone);

  group.position.set(start.x, 0, start.z);
  levelGroup.add(group);

  const waypoints = def.path.map(([gx, gz]) => tileToWorld(gx, gz));

  return {
    group,
    parts,
    coneMat,
    walkPhase: Math.random() * Math.PI * 2,
    x: start.x,
    z: start.z,
    angle: 0, // 0 znamená smer +Z
    speed: def.speed * 1.25,
    viewDist: scaledViewDist,
    viewAngle: def.viewAngle,
    waypoints,
    wpIndex: waypoints.length > 1 ? 1 : 0,
    alerted: false,
    chasing: false,
    chaseLostTimer: 0,
    lastKnownPlayer: null,
    investigateTimer: 0,
    investigateTarget: null,
  };
}

// ====== SPUSTENIE LEVELU ======
function startLevel(index) {
  state.levelIndex = index;
  const level = LEVELS[index];
  state.screen = 'game';
  state.playing = false;
  state.ended = false;
  state.keys.clear();

  mapScreen.classList.remove('active');
  gameScreen.classList.add('active');
  caughtOverlay.classList.add('hidden');
  monsterOverlay.classList.add('hidden');
  winOverlay.classList.add('hidden');
  startOverlay.classList.remove('hidden');
  hudMessage.classList.add('hidden');

  overlayLevelTitle.textContent = level.name;
  overlayLevelDesc.textContent = level.desc;
  hudLevelName.textContent = level.name;

  buildLevel(level);
  renderer.render(scene, camera);
}

function resumePlay() {
  startOverlay.classList.add('hidden');
  state.playing = true;
  sound.ensureContext();
  if (renderer.domElement.requestPointerLock) {
    try {
      Promise.resolve(renderer.domElement.requestPointerLock()).catch(() => {});
    } catch {
      // fallback drag-to-look zostáva funkčný
    }
  }
}

function exitPointerLock() {
  if (document.pointerLockElement && document.exitPointerLock) {
    document.exitPointerLock();
  }
}

// ====== KOLÍZIE A VIDITEĽNOSŤ ======
function resolveCircleCollisions(x, z, radius) {
  let nx = x;
  let nz = z;
  for (const box of solidBoxes) {
    const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        nx += radius;
      }
    }
  }
  return { x: nx, z: nz };
}

function hasLineOfSight(x1, z1, x2, z2, wallsOnly = false) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const dist = Math.hypot(dx, dz);
  const steps = Math.max(2, Math.ceil(dist / 0.35));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + dx * t;
    const pz = z1 + dz * t;
    for (const box of solidBoxes) {
      if (!box.blocksSight) continue;
      if (wallsOnly && !box.isWall) continue;
      if (px >= box.minX && px <= box.maxX && pz >= box.minZ && pz <= box.maxZ) {
        return false;
      }
    }
  }
  return true;
}

// Výpočet viditeľnosti z pohľadu hráča pre tieň za rohmi stien (raycasting)
function castWallRay(ox, oz, angle, maxDist = 45) {
  const step = 0.45;
  const dx = Math.cos(angle);
  const dz = Math.sin(angle);
  for (let d = 0.5; d <= maxDist; d += step) {
    const px = ox + dx * d;
    const pz = oz + dz * d;
    for (const box of solidBoxes) {
      if (!box.isWall) continue;
      if (px >= box.minX && px <= box.maxX && pz >= box.minZ && pz <= box.maxZ) {
        return { x: px, z: pz };
      }
    }
  }
  return { x: ox + dx * maxDist, z: oz + dz * maxDist };
}

// ====== VSTUPY (Klávesnica + Myš) ======
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  state.keys.add(e.code);

  if (e.code === 'Escape' && state.screen === 'game' && !state.ended) {
    state.playing = false;
    state.keys.clear();
    startOverlay.classList.remove('hidden');
  }

  // E = schovať sa / vyjsť spod vianočného stromčeka (max 10 s)
  if (e.code === 'KeyE' && state.screen === 'game' && state.playing && !state.ended) {
    toggleTreeHide();
  }
});

window.addEventListener('keyup', (e) => {
  state.keys.delete(e.code);
});

window.addEventListener('mousemove', (e) => {
  if (state.screen !== 'game' || !state.playing || state.ended) return;
  const sensitivity = 0.0024;
  if (document.pointerLockElement === renderer.domElement) {
    state.yaw -= e.movementX * sensitivity;
    state.pitch -= e.movementY * sensitivity;
  } else if (state.draggingLook) {
    const dx = e.clientX - state.lastPointerX;
    const dy = e.clientY - state.lastPointerY;
    state.lastPointerX = e.clientX;
    state.lastPointerY = e.clientY;
    state.yaw -= dx * sensitivity * 1.6;
    state.pitch -= dy * sensitivity * 1.4;
  }
  state.pitch = Math.max(-0.85, Math.min(0.65, state.pitch));
});

window.addEventListener('mouseup', () => {
  state.draggingLook = false;
});

// Tlačidlá UI
document.getElementById('btn-play').addEventListener('click', resumePlay);
document.getElementById('btn-overlay-map').addEventListener('click', showMapScreen);
document.getElementById('btn-hud-map').addEventListener('click', showMapScreen);
document.getElementById('btn-retry').addEventListener('click', () => {
  startLevel(state.levelIndex);
  resumePlay();
});
document.getElementById('btn-caught-map').addEventListener('click', showMapScreen);
document.getElementById('btn-monster-retry').addEventListener('click', () => {
  startLevel(state.levelIndex);
  resumePlay();
});
document.getElementById('btn-monster-map').addEventListener('click', showMapScreen);
document.getElementById('btn-win-retry').addEventListener('click', () => {
  startLevel(state.levelIndex);
  resumePlay();
});
document.getElementById('btn-win-map').addEventListener('click', showMapScreen);
btnNextLevel.addEventListener('click', () => {
  const nextIdx = state.levelIndex + 1;
  if (nextIdx < LEVELS.length) {
    startLevel(nextIdx);
    resumePlay();
  } else {
    showMapScreen();
  }
});

btnResetProgress.addEventListener('click', () => {
  state.progress = { unlocked: 1, stars: {} };
  saveProgress();
  renderMap();
});

// ====== HLAVNÝ HERNÝ CYKLUS (Game Loop) ======
let lastTime = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.screen === 'map' && villageMap) {
    villageMap.update(dt, now);
  } else if (state.screen === 'santa' && santaQuest) {
    santaQuest.update(dt, now);
  } else if (state.screen === 'game' && currentLevel) {
    if (state.monsterActive) {
      updateMonsterCutscene(dt, now);
    } else if (state.playing && !state.ended) {
      updatePlayer(dt);
      updateDoors(dt);
      updateGifts(dt, now);
      updateGuards(dt);
      updateExit();
      state.elapsed += dt;
      updateHud();
    } else {
      // Jemná animácia darčekov aj pred štartom
      updateGifts(dt, now, true);
    }

    if (snowPoints) {
      const posArr = snowPoints.geometry.attributes.position.array;
      for (let i = 0; i < posArr.length; i += 3) {
        posArr[i + 1] -= dt * 1.4;
        if (posArr[i + 1] < 0) posArr[i + 1] = 12;
      }
      snowPoints.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
    drawMinimap();
  }
}

function findNearbyHideSpot() {
  let best = null;
  let bestDist = Infinity;
  for (const s of hideSpots) {
    const d = Math.hypot(playerPos.x - s.x, playerPos.z - s.z);
    if (d < s.radius && d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

function toggleTreeHide() {
  if (state.hiding) {
    exitTreeHide();
    return;
  }
  if (state.hideCooldown > 0) return;
  const near = findNearbyHideSpot();
  if (!near) return;

  state.hiding = true;
  state.hideTimer = 10.0;
  state.hideSpot = near;
  state.detection = 0;
  state.noise = 0;
  // Úkryt zmätie prenasledovateľov — stratia ťa!
  for (const g of guards) {
    if (g.chasing) {
      g.chasing = false;
      g.chaseLostTimer = 0;
      g.lastKnownPlayer = null;
      g.investigateTimer = 1.8;
      g.investigateTarget = { x: g.waypoints[g.wpIndex].x, z: g.waypoints[g.wpIndex].z };
    }
  }
  sound.hide();
}

function exitTreeHide() {
  if (!state.hiding) return;
  state.hiding = false;
  state.hideTimer = 0;
  state.hideSpot = null;
  state.hideCooldown = 2.0;
  sound.unhide();
}

function updatePlayer(dt) {
  // Záložné otáčanie šípkami ← →
  if (state.keys.has('ArrowLeft')) state.yaw += dt * 2.2;
  if (state.keys.has('ArrowRight')) state.yaw -= dt * 2.2;

  if (state.hideCooldown > 0) {
    state.hideCooldown = Math.max(0, state.hideCooldown - dt);
  }

  // Ak si schovaný (pod stromčekom, v skrini alebo pod posteľou — max 10 s)
  if (state.hiding && state.hideSpot) {
    state.hideTimer -= dt;
    state.noise = 0;
    state.detection = Math.max(0, state.detection - dt * 2.2);
    playerPos.y += (state.hideSpot.eyeY - playerPos.y) * Math.min(1, dt * 10);
    camera.position.copy(playerPos);
    camera.rotation.y = state.yaw;
    camera.rotation.x = state.pitch;

    const icon = state.hideSpot.kind === 'tree' ? '🎄' : state.hideSpot.kind === 'wardrobe' ? '🚪' : '🛏️';
    hidePrompt.classList.remove('hidden');
    hidePrompt.textContent = `${icon} Schovaný ${state.hideSpot.inside}: ${Math.max(0, state.hideTimer).toFixed(1)} s  (E = vyjsť)`;

    if (state.hideTimer <= 0) {
      exitTreeHide();
    }
    return;
  }

  // Zobraz nápovedu pri stromčeku, skrini alebo posteli
  const nearSpot = findNearbyHideSpot();
  if (nearSpot && state.hideCooldown <= 0) {
    const icon = nearSpot.kind === 'tree' ? '🎄' : nearSpot.kind === 'wardrobe' ? '🚪' : '🛏️';
    hidePrompt.classList.remove('hidden');
    hidePrompt.textContent = `${icon} Stlač E — schovať sa ${nearSpot.label} (10 s)`;
  } else if (nearSpot && state.hideCooldown > 0) {
    hidePrompt.classList.remove('hidden');
    hidePrompt.textContent = `Úkryt sa zotavuje: ${state.hideCooldown.toFixed(1)} s`;
  } else {
    hidePrompt.classList.add('hidden');
  }

  const wantSneak = state.keys.has('ShiftLeft') || state.keys.has('ShiftRight');
  const wantSprint = state.keys.has('Space');

  const forwardX = -Math.sin(state.yaw);
  const forwardZ = -Math.cos(state.yaw);
  const rightX = Math.cos(state.yaw);
  const rightZ = -Math.sin(state.yaw);

  let moveX = 0;
  let moveZ = 0;
  if (state.keys.has('KeyW') || state.keys.has('ArrowUp')) {
    moveX += forwardX;
    moveZ += forwardZ;
  }
  if (state.keys.has('KeyS') || state.keys.has('ArrowDown')) {
    moveX -= forwardX;
    moveZ -= forwardZ;
  }
  if (state.keys.has('KeyD')) {
    moveX += rightX;
    moveZ += rightZ;
  }
  if (state.keys.has('KeyA')) {
    moveX -= rightX;
    moveZ -= rightZ;
  }

  const mag = Math.hypot(moveX, moveZ);
  const moving = mag > 0.01;

  // Čupenie (Shift) — max 20 sekúnd, potom sa pomaly dobíja
  let sneaking = false;
  if (wantSneak && state.sneakStamina > 0.05) {
    sneaking = true;
    state.sneakStamina = Math.max(0, state.sneakStamina - dt);
  } else if (!wantSneak) {
    state.sneakStamina = Math.min(MAX_SNEAK_TIME, state.sneakStamina + dt * 2.5);
  }

  // Šprint (Space / medzerník) — max 5 sekúnd, rýchly ale veľmi hlučný!
  let sprinting = false;
  if (!sneaking && wantSprint && moving && state.sprintStamina > 0.05) {
    sprinting = true;
    state.sprintStamina = Math.max(0, state.sprintStamina - dt);
  } else if (!wantSprint) {
    state.sprintStamina = Math.min(MAX_SPRINT_TIME, state.sprintStamina + dt * 1.1);
  }

  state.sneaking = sneaking;
  state.sprinting = sprinting;

  if (moving) {
    moveX /= mag;
    moveZ /= mag;
    const speed = sprinting ? SPRINT_SPEED : sneaking ? SNEAK_SPEED : WALK_SPEED;
    const resolved = resolveCircleCollisions(
      playerPos.x + moveX * speed * dt,
      playerPos.z + moveZ * speed * dt,
      PLAYER_RADIUS
    );
    playerPos.x = resolved.x;
    playerPos.z = resolved.z;

    // Zvuk krokov & hluk
    state.stepTimer -= dt;
    if (state.stepTimer <= 0) {
      sound.step(sneaking);
      state.stepTimer = sprinting ? 0.2 : sneaking ? 0.48 : 0.31;
    }
    const targetNoise = sprinting ? 1.0 : sneaking ? 0.16 : 0.72;
    state.noise += (targetNoise - state.noise) * Math.min(1, dt * 8);
  } else {
    state.noise = Math.max(0, state.noise - dt * 2.5);
  }

  // Dynamický uhol pohľadu (FOV) pri šprinte
  const targetFov = sprinting ? 80 : 72;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 9);
    camera.updateProjectionMatrix();
  }

  // Plynulé zníženie kamery v Sneaky mode
  const targetY = sneaking ? SNEAK_EYE_Y : STAND_EYE_Y;
  playerPos.y += (targetY - playerPos.y) * Math.min(1, dt * 10);

  camera.position.copy(playerPos);
  camera.rotation.y = state.yaw;
  camera.rotation.x = state.pitch;

  // Aktualizuj hráčovu baterku v smere pohľadu (vrhá skutočné 3D tiene za rohy stien)
  if (playerLight && playerLightTarget) {
    playerLight.position.set(playerPos.x, playerPos.y - 0.1, playerPos.z);
    const dirX = -Math.sin(state.yaw) * Math.cos(state.pitch);
    const dirY = Math.sin(state.pitch);
    const dirZ = -Math.cos(state.yaw) * Math.cos(state.pitch);
    playerLightTarget.position.set(
      playerPos.x + dirX * 10,
      playerPos.y + dirY * 10,
      playerPos.z + dirZ * 10
    );
  }
}

function updateDoors(dt) {
  for (const door of doors) {
    // Otvor dvere, keď do nich narazí hráč alebo obyvateľ domu
    let pushDir = 0;
    const pDist = Math.hypot(playerPos.x - door.x, playerPos.z - door.z);
    if (pDist < 2.6) {
      const delta = door.horizontal ? playerPos.z - door.z : playerPos.x - door.x;
      pushDir = delta >= 0 ? -1 : 1;
    } else {
      for (const g of guards) {
        const gDist = Math.hypot(g.x - door.x, g.z - door.z);
        if (gDist < 2.6) {
          const delta = door.horizontal ? g.z - door.z : g.x - door.x;
          pushDir = delta >= 0 ? -1 : 1;
          break;
        }
      }
    }

    if (pushDir !== 0) {
      if (!door.isOpen) {
        door.isOpen = true;
        sound.door();
      }
      door.targetAngle = pushDir * (Math.PI * 0.54);
      door.openTimer = 2.6;
    } else if (door.openTimer > 0) {
      door.openTimer -= dt;
      if (door.openTimer <= 0) {
        door.isOpen = false;
        door.targetAngle = 0;
      }
    }

    door.angle += (door.targetAngle - door.angle) * Math.min(1, dt * 8.5);
    door.pivot.rotation.y = door.angle;
  }
}

function updateGifts(dt, now, visualOnly = false) {
  for (const gift of gifts) {
    if (gift.collected) continue;
    gift.group.rotation.y += dt * 1.6;
    gift.group.position.y = 0.48 + Math.sin(now * 0.003 + gift.phase) * 0.1;

    if (!visualOnly) {
      const dist = Math.hypot(playerPos.x - gift.x, playerPos.z - gift.z);
      if (dist < 1.85) {
        gift.collected = true;
        gift.group.visible = false;
        state.giftsCollected++;
        if (state.giftsCollected >= state.giftsTotal) {
          sound.allGifts();
          showBanner('Máš všetky darčeky! Utekaj ku vchodovým dverám! 🚪');
        } else {
          sound.gift();
        }
      }
    }
  }
}

function updateGuards(dt) {
  let anyChasing = false;

  for (const g of guards) {
    const toPx = playerPos.x - g.x;
    const toPz = playerPos.z - g.z;
    const pDist = Math.hypot(toPx, toPz);
    const effectiveRange = state.sneaking ? g.viewDist * 0.85 : g.viewDist;

    // Reakcia na hluk (šprint je počuť z väčšej diaľky!)
    const hearRange = state.sprinting ? 13.0 : 9.5;
    if (!state.hiding && state.noise > 0.5 && pDist < hearRange && !g.chasing) {
      if (hasLineOfSight(g.x, g.z, playerPos.x, playerPos.z)) {
        g.investigateTarget = { x: playerPos.x, z: playerPos.z };
        g.investigateTimer = 2.0;
        sound.alert();
      }
    }

    // Detekcia hráča v zornom kuželi (ak nie si schovaný!)
    let seesPlayer = false;
    if (!state.hiding && pDist < effectiveRange) {
      const angleToPlayer = Math.atan2(toPx, toPz);
      let aDiff = angleToPlayer - g.angle;
      while (aDiff > Math.PI) aDiff -= Math.PI * 2;
      while (aDiff < -Math.PI) aDiff += Math.PI * 2;

      if (Math.abs(aDiff) < g.viewAngle || pDist < 2.2) {
        if (hasLineOfSight(g.x, g.z, playerPos.x, playerPos.z)) {
          seesPlayer = true;
        }
      }
    }

    // Ak si ťa všimne, ZAČNE ŤA NAHÁŇAŤ! Prežiješ iba ak sa schováš (E)!
    if (seesPlayer) {
      if (!g.chasing) {
        sound.alert();
        showBanner('POZOR! Naháňajú ťa! Schovaj sa (E): stromček / skriňa / posteľ!');
      }
      g.chasing = true;
      g.alerted = true;
      g.chaseLostTimer = 0;
      g.lastKnownPlayer = { x: playerPos.x, z: playerPos.z };
    } else if (g.chasing) {
      if (state.hiding) {
        g.chasing = false;
        g.alerted = false;
      } else {
        g.chaseLostTimer += dt;
        // Stále beží za poslednou známou pozíciou, kým sa neschováš
        if (pDist < 18) g.lastKnownPlayer = { x: playerPos.x, z: playerPos.z };
      }
    }

    // Cieľ pohybu: naháňačka / vyšetrovanie / hliadka
    let target = g.waypoints[g.wpIndex];
    if (g.chasing && g.lastKnownPlayer) {
      target = g.lastKnownPlayer;
      anyChasing = true;
    } else if (g.investigateTimer > 0 && g.investigateTarget) {
      target = g.investigateTarget;
      g.investigateTimer -= dt;
      if (g.investigateTimer <= 0) {
        g.investigateTarget = null;
      }
    }

    const dx = target.x - g.x;
    const dz = target.z - g.z;
    const d = Math.hypot(dx, dz);

    if (d < 0.25) {
      if (!g.chasing && !g.investigateTarget && g.waypoints.length > 1) {
        g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
      }
    } else {
      const targetAngle = Math.atan2(dx, dz);
      let diff = targetAngle - g.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      g.angle += diff * Math.min(1, dt * (g.chasing ? 7.5 : 4.5));

      const moveSpeed = g.chasing ? g.speed * 1.52 : g.alerted ? g.speed * 1.18 : g.speed;
      const next = resolveCircleCollisions(
        g.x + (dx / d) * moveSpeed * dt,
        g.z + (dz / d) * moveSpeed * dt,
        0.48
      );
      g.x = next.x;
      g.z = next.z;
    }

    g.group.position.set(g.x, 0, g.z);
    g.group.rotation.y = g.angle;

    // Tieň za rohmi stien (+ v tme obchodného centra vidíš strážcu len zblízka!)
    const maxSight = currentLevel.style === 'mall' ? 11.2 : 999;
    const visibleToPlayer = pDist < maxSight && hasLineOfSight(playerPos.x, playerPos.z, g.x, g.z, true);
    g.visibleToPlayer = visibleToPlayer;
    g.group.visible = visibleToPlayer;

    // Plynulá animácia chôdze / behu (hojdanie rúk a nôh)
    if (g.parts) {
      g.walkPhase += dt * (g.chasing ? 12.5 : g.alerted ? 9.0 : 5.5);
      const swing = Math.sin(g.walkPhase) * (d < 0.25 ? 0.05 : g.chasing ? 0.72 : 0.45);
      g.parts.leftLeg.rotation.x = swing;
      g.parts.rightLeg.rotation.x = -swing;
      g.parts.leftArm.rotation.x = -swing * 0.85;
      g.parts.rightArm.rotation.x = swing * 0.85;
    }

    // Farba zorného kužeľa
    if (g.chasing) {
      g.coneMat.color.setHex(0xef4444);
      g.coneMat.opacity = 0.46;
      // Ak ťa pri naháňačke chytí (a nie si schovaný), prehral si!
      if (!state.hiding && pDist < 1.55) {
        triggerCaught();
        return;
      }
    } else if (g.investigateTimer > 0) {
      g.coneMat.color.setHex(0xf97316);
      g.coneMat.opacity = 0.3;
    } else {
      g.coneMat.color.setHex(0xfacc15);
      g.coneMat.opacity = 0.2;
      g.alerted = false;
    }
  }

  if (anyChasing) {
    state.detection = Math.min(1, state.detection + dt * 2.2);
  } else {
    state.detection = Math.max(0, state.detection - dt * 0.8);
    if (state.giftsCollected < state.giftsTotal && !hudMessage.classList.contains('hidden')) {
      hudMessage.classList.add('hidden');
    }
  }
}

function updateExit() {
  if (!exitDoor) return;
  const ready = state.giftsCollected >= state.giftsTotal;
  const d = Math.hypot(playerPos.x - exitDoor.x, playerPos.z - exitDoor.z);

  if (ready) {
    exitDoor.doorMat.emissive.setHex(0x22c55e);
    exitDoor.doorMat.emissiveIntensity = 0.9;
    exitDoor.beaconMat.opacity = 0.35;
    exitDoor.doorLight.intensity = 2.2;

    if (d < 2.4) {
      triggerWin();
    }
  } else if (state.elapsed > 2.2 && d < 1.85 && !state.monsterActive) {
    // Ak vyjdeš von bez všetkých darčekov → ZJE ŤA PRÍŠERA!
    startMonsterCutscene();
  }
}

function createScaryMonster() {
  const g = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x1e0826, roughness: 0.9 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff1a1a });
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x050008 });
  const toothMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Telo príšery
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 1.8), furMat);
  body.position.y = 1.6;
  g.add(body);

  // Obrovská hlava
  const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.0, 1.9), furMat);
  head.position.set(0, 3.2, 0.25);
  g.add(head);

  // Rohy
  [-0.85, 0.85].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.25, 7), hornMat);
    horn.position.set(hx, 4.45, 0.1);
    horn.rotation.z = hx < 0 ? 0.35 : -0.35;
    g.add(horn);
  });

  // Žiariace červené oči
  [-0.55, 0.55].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), eyeMat);
    eye.position.set(ex, 3.55, 1.15);
    g.add(eye);
  });

  // Ústa a pohyblivá spodná čeľusť so zubami
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.3), mouthMat);
  mouth.position.set(0, 2.75, 1.12);
  g.add(mouth);

  const upperJaw = new THREE.Group();
  upperJaw.position.set(0, 3.12, 1.22);
  for (let i = -3; i <= 3; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 4), toothMat);
    t.rotation.x = Math.PI;
    t.position.set(i * 0.21, -0.15, 0);
    upperJaw.add(t);
  }
  g.add(upperJaw);

  const lowerJaw = new THREE.Group();
  lowerJaw.position.set(0, 2.38, 1.22);
  for (let i = -3; i <= 3; i++) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), toothMat);
    t.position.set(i * 0.21, 0.14, 0);
    lowerJaw.add(t);
  }
  g.add(lowerJaw);

  // Ruky s pazúrmi natiahnuté dopredu
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 2.5, 8), furMat);
  armL.rotation.x = Math.PI * 0.42;
  armL.position.set(-1.6, 2.5, 1.25);
  const armR = armL.clone();
  armR.position.x = 1.6;
  g.add(armL, armR);

  // Vlastné červené svetlo príšery
  const mLight = new THREE.PointLight(0xff2222, 4.5, 16);
  mLight.position.set(0, 3.2, 2.4);
  g.add(mLight);

  return { group: g, upperJaw, lowerJaw, armL, armR };
}

function startMonsterCutscene() {
  state.playing = false;
  state.monsterActive = true;
  state.monsterTimer = 0;
  state.monsterChomped = false;
  exitPointerLock();
  hidePrompt.classList.add('hidden');
  showBanner('NIEČO ŤA ČAKÁ VONKU... 👹');

  monster = createScaryMonster();
  // Postav príšeru tesne pred vchodové dvere smerom k hráčovi
  const startZ = exitDoor.z - 6.8;
  monster.group.position.set(exitDoor.x, -1.8, startZ);
  monster.group.rotation.y = 0;
  levelGroup.add(monster.group);

  sound.roar();
}

function updateMonsterCutscene(dt, now) {
  state.monsterTimer += dt;
  const t = state.monsterTimer;

  // Príšera sa zdvihne zo zeme a vrhne priamo ku kamere!
  if (monster) {
    const rise = Math.min(1, t / 0.55);
    const lunge = Math.min(1, Math.max(0, (t - 0.35) / 1.1));
    monster.group.position.y = -1.8 + rise * 1.8;
    monster.group.position.z = (exitDoor.z - 6.8) + lunge * 5.2;

    // Chňapanie čeľusťami a mávanie rukami
    const chompAnim = Math.abs(Math.sin(now * 0.022));
    monster.upperJaw.position.y = 3.12 + chompAnim * 0.25;
    monster.lowerJaw.position.y = 2.38 - chompAnim * 0.42;
    monster.armL.rotation.z = Math.sin(now * 0.018) * 0.35;
    monster.armR.rotation.z = -Math.sin(now * 0.018) * 0.35;

    // Kamera sa otočí priamo na príšeru a trasie sa!
    const shake = t > 0.35 ? 0.14 : 0.04;
    camera.position.set(
      exitDoor.x + (Math.random() - 0.5) * shake,
      1.95 + (Math.random() - 0.5) * shake,
      exitDoor.z + 0.85
    );
    camera.lookAt(monster.group.position.x, monster.group.position.y + 3.0, monster.group.position.z);
  }

  // Dramatické zahryznutie zubami cez celú obrazovku!
  if (t >= 1.45 && !state.monsterChomped) {
    state.monsterChomped = true;
    monsterChomp.classList.remove('hidden');
    requestAnimationFrame(() => monsterChomp.classList.add('bite'));
    sound.chomp();
  }

  if (t >= 2.15) {
    state.monsterActive = false;
    state.ended = true;
    state.playing = false;
    hidePrompt.classList.add('hidden');
    hudMessage.classList.add('hidden');
    monsterOverlay.classList.remove('hidden');
  }
}

function showBanner(text) {
  hudMessage.textContent = text;
  hudMessage.classList.remove('hidden');
}

function triggerCaught() {
  state.ended = true;
  state.playing = false;
  state.hiding = false;
  hidePrompt.classList.add('hidden');
  exitPointerLock();
  sound.caught();
  caughtOverlay.classList.remove('hidden');
}

function triggerWin() {
  state.ended = true;
  state.playing = false;
  state.hiding = false;
  hidePrompt.classList.add('hidden');
  exitPointerLock();
  sound.win();

  const level = currentLevel;
  let stars = 1;
  if (state.elapsed <= level.targetTime * 1.4) stars = 2;
  if (state.elapsed <= level.targetTime) stars = 3;

  const prev = state.progress.stars[level.id] || 0;
  if (stars > prev) state.progress.stars[level.id] = stars;
  if (level.id < LEVELS.length && state.progress.unlocked < level.id + 1) {
    state.progress.unlocked = level.id + 1;
  }
  saveProgress();

  winStarsEl.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  winSummaryEl.textContent = `Čas: ${formatTime(state.elapsed)} (cieľ pre 3★: ${formatTime(level.targetTime)})`;
  btnNextLevel.textContent = state.levelIndex + 1 < LEVELS.length ? 'Ďalší dom →' : 'Späť na mapu';
  winOverlay.classList.remove('hidden');
}

function formatTime(sec) {
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function updateHud() {
  hudGifts.textContent = `${state.giftsCollected} / ${state.giftsTotal}`;
  hudTimer.textContent = formatTime(state.elapsed);
  noiseBar.style.width = `${Math.round(state.noise * 100)}%`;
  detectionBar.style.width = `${Math.round(state.detection * 100)}%`;
  sneakBar.style.width = `${Math.round((state.sneakStamina / MAX_SNEAK_TIME) * 100)}%`;
  sprintBar.style.width = `${Math.round((state.sprintStamina / MAX_SPRINT_TIME) * 100)}%`;
  sneakSecEl.textContent = `${state.sneakStamina.toFixed(1)}s`;
  sprintSecEl.textContent = `${state.sprintStamina.toFixed(1)}s`;
  dangerVignette.style.opacity = String(state.detection * 0.95);
  sneakVignette.style.opacity = state.hiding ? '0.95' : state.sneaking ? '0.65' : '0';

  hudMode.classList.remove('sneaking', 'sprinting');
  if (state.hiding && state.hideSpot) {
    hudMode.classList.add('sneaking');
    hudModeText.textContent = `SCHOVANÝ ${state.hideSpot.inside.toUpperCase()} (${Math.max(0, state.hideTimer).toFixed(1)} s)`;
  } else if (state.sprinting) {
    hudMode.classList.add('sprinting');
    hudModeText.textContent = `ŠPRINT! (${state.sprintStamina.toFixed(1)} s — veľmi hlučný)`;
  } else if (state.sneaking) {
    hudMode.classList.add('sneaking');
    hudModeText.textContent = `ČUPENIE / SNEAKY (${state.sneakStamina.toFixed(1)} s)`;
  } else {
    hudModeText.textContent = 'Chôdza — SHIFT čupenie (20 s) · SPACE šprint (5 s)';
  }
}

// ====== MINIMAPA / RADAR ======
function drawMinimap() {
  const w = minimap.width;
  const h = minimap.height;
  minimapCtx.clearRect(0, 0, w, h);
  if (!currentLevel) return;

  const rows = currentLevel.grid.length;
  const cols = currentLevel.grid[0].length;
  const scale = Math.min((w - 16) / (cols * TILE), (h - 16) / (rows * TILE));
  const offX = (w - cols * TILE * scale) / 2;
  const offZ = (h - rows * TILE * scale) / 2;

  const tx = (x) => offX + x * scale;
  const tz = (z) => offZ + z * scale;

  // Dlaždice
  for (let gz = 0; gz < rows; gz++) {
    for (let gx = 0; gx < cols; gx++) {
      const ch = currentLevel.grid[gz][gx];
      const rx = tx(gx * TILE);
      const rz = tz(gz * TILE);
      const rs = TILE * scale;
      if (ch === '#') {
        minimapCtx.fillStyle = '#475569';
        minimapCtx.fillRect(rx, rz, rs, rs);
      } else if (ch === 'D') {
        minimapCtx.fillStyle = state.giftsCollected >= state.giftsTotal ? '#22c55e' : '#ef4444';
        minimapCtx.fillRect(rx, rz, rs, rs);
      } else {
        minimapCtx.fillStyle = 'rgba(30, 41, 59, 0.85)';
        minimapCtx.fillRect(rx, rz, rs, rs);
        if (ch === 'T') {
          minimapCtx.fillStyle = '#15803d';
          minimapCtx.beginPath();
          minimapCtx.arc(rx + rs / 2, rz + rs / 2, rs * 0.3, 0, Math.PI * 2);
          minimapCtx.fill();
        } else if (ch === 'B' || ch === 'S' || ch === 'K' || ch === 'E' || ch === 'W' || ch === 'P') {
          minimapCtx.fillStyle = '#8d6e63';
          minimapCtx.fillRect(rx + rs * 0.25, rz + rs * 0.25, rs * 0.5, rs * 0.5);
        }
      }
    }
  }

  // Darčeky
  minimapCtx.fillStyle = '#fbbf24';
  for (const gift of gifts) {
    if (gift.collected) continue;
    minimapCtx.beginPath();
    minimapCtx.arc(tx(gift.x), tz(gift.z), 3.4, 0, Math.PI * 2);
    minimapCtx.fill();
  }

  // Strážcovia a zorné kužele (zobraziť len ak nie sú schovaní v tieni za stenou!)
  for (const g of guards) {
    if (!g.visibleToPlayer) continue;
    const gx = tx(g.x);
    const gz = tz(g.z);
    const centerAng = Math.atan2(Math.cos(g.angle), Math.sin(g.angle));
    minimapCtx.fillStyle = g.alerted ? 'rgba(239,68,68,0.38)' : 'rgba(250,204,21,0.22)';
    minimapCtx.beginPath();
    minimapCtx.moveTo(gx, gz);
    minimapCtx.arc(gx, gz, g.viewDist * scale, centerAng - g.viewAngle, centerAng + g.viewAngle);
    minimapCtx.closePath();
    minimapCtx.fill();

    minimapCtx.fillStyle = '#ef4444';
    minimapCtx.beginPath();
    minimapCtx.arc(gx, gz, 3.8, 0, Math.PI * 2);
    minimapCtx.fill();
  }

  // Tieň za rohmi stien (fog of war) na minimape
  const px = tx(playerPos.x);
  const pz = tz(playerPos.z);
  const rays = 64;
  minimapCtx.save();
  minimapCtx.beginPath();
  minimapCtx.rect(0, 0, w, h);
  for (let i = 0; i < rays; i++) {
    const ang = (i / rays) * Math.PI * 2;
    const hit = castWallRay(playerPos.x, playerPos.z, ang);
    if (i === 0) minimapCtx.moveTo(tx(hit.x), tz(hit.z));
    else minimapCtx.lineTo(tx(hit.x), tz(hit.z));
  }
  minimapCtx.closePath();
  minimapCtx.fillStyle = 'rgba(3, 12, 7, 0.72)';
  minimapCtx.fill('evenodd');
  minimapCtx.restore();

  // Hráč (Grinch - zelená šípka)
  minimapCtx.save();
  minimapCtx.translate(px, pz);
  minimapCtx.rotate(-state.yaw);
  minimapCtx.fillStyle = '#4ade80';
  minimapCtx.beginPath();
  minimapCtx.moveTo(0, -6);
  minimapCtx.lineTo(4.5, 5);
  minimapCtx.lineTo(-4.5, 5);
  minimapCtx.closePath();
  minimapCtx.fill();
  minimapCtx.restore();
}

// Štart aplikácie — 3D dedinka na mape + 3D herná scéna
renderMap();
try {
  villageMap = createVillageMap3D(
    map3dContainer,
    map3dLabels,
    LEVELS,
    () => state.progress,
    (idx) => {
      sound.ensureContext();
      startLevel(idx);
    },
    () => {
      sound.ensureContext();
      openSantaQuest();
    }
  );
  initThree();
} catch (err) {
  console.error('Chyba pri štarte 3D (Three.js):', err);
}
requestAnimationFrame(animate);
