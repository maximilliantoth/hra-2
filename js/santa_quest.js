import * as THREE from 'three';
import { sound } from './sound.js?v=43';

// SIDE QUEST: Santov dom — 3D prestrelka na 2 poschodiach so širokými schodmi!
// Ľavé tlačidlo myši = streľba, pravé = mierenie (ADS), WASD = pohyb, Esc = pauza.

const FLOOR_H = 5.0;
const HALL_W = 28;
const HALL_D = 26;
const STAIR_X_MIN = -3.0;
const STAIR_X_MAX = 3.0;
const STAIR_Z_START = 4.5;  // spodok schodov (y = 0)
const STAIR_Z_END = -4.5;   // vrch schodov (y = FLOOR_H)
const MAX_HP = 10;
const BEST_SCORE_KEY = 'grinch_santa_highscore_v1';

function loadBestScore() {
  try {
    return Math.max(0, Number(localStorage.getItem(BEST_SCORE_KEY)) || 0);
  } catch {
    return 0;
  }
}

function saveBestScore(val) {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(val));
  } catch {
    // ignoruj chybu ukladania
  }
}

function std(color, roughness = 0.72, metalness = 0.0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createDetailedGun() {
  const gun = new THREE.Group();
  const steelMat = std(0x1e293b, 0.3, 0.8);
  const darkMat = std(0x0f172a, 0.45, 0.6);
  const goldMat = std(0xfbbf24, 0.22, 0.88);
  const redMat = std(0xdc2626, 0.45, 0.15);
  const woodMat = std(0x7c4322, 0.75);
  const whiteMat = std(0xf8fafc, 0.4);

  // Hlavné telo zbrane (receiver)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.62), steelMat);
  body.position.set(0, 0, -0.18);
  gun.add(body);

  // Zlatá horná koľajnica (Picatinny rail)
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.48), goldMat);
  rail.position.set(0, 0.105, -0.16);
  gun.add(rail);

  // Hlaveň v štýle candy-cane (červeno-biela s kovovým koncom)
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.56, 12), redMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.02, -0.72);
  gun.add(barrel);

  // Biele prúžky na hlavni
  [-0.54, -0.68, -0.82].forEach((bz) => {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.045, 12), whiteMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.02, bz);
    gun.add(ring);
  });

  // Úsťová brzda / tlmič na konci hlavne
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.12, 12), goldMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, 0.02, -1.02);
  gun.add(muzzle);

  // Pažba a rukoväť (drevo)
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.13), woodMat);
  grip.position.set(0, -0.16, 0.02);
  grip.rotation.x = 0.26;
  gun.add(grip);

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.34), woodMat);
  stock.position.set(0, -0.04, 0.26);
  gun.add(stock);

  // Zásobník
  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.12), darkMat);
  mag.position.set(0, -0.18, -0.26);
  mag.rotation.x = -0.15;
  gun.add(mag);

  // Kolimátor / zameriavač (Red-Dot Scope)
  const scopeBase = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.16), darkMat);
  scopeBase.position.set(0, 0.135, -0.12);
  const scopeFrame = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), steelMat);
  scopeFrame.position.set(0, 0.195, -0.12);
  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  dot.position.set(0, 0.195, -0.12);
  gun.add(scopeBase, scopeFrame, dot);

  // Svietiaci výboj na konci hlavne (muzzle flash)
  const flash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 })
  );
  flash.position.set(0, 0.02, -1.14);
  flash.visible = false;
  gun.add(flash);

  // Zelená predná pažba s bočnými svietiacimi pásikmi
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.34), std(0x15803d, 0.55));
  guard.position.set(0, -0.01, -0.58);
  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.135, 0.025, 0.24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  glowBar.position.set(0, 0.02, -0.58);
  gun.add(guard, glowBar);

  return { group: gun, flash };
}

function createElf() {
  const g = new THREE.Group();
  const tunicMat = std(0x16a34a, 0.72);
  const redMat = std(0xdc2626, 0.65);
  const goldMat = std(0xfbbf24, 0.25, 0.85);
  const skinMat = std(0xfcd5b5, 0.62);
  const bootMat = std(0x451a03, 0.75);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.55, 8), redMat);
  leftLeg.position.set(-0.14, 0.28, 0);
  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.14;
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.32), bootMat);
  bootL.position.set(-0.14, 0.07, 0.06);
  const bootR = bootL.clone();
  bootR.position.x = 0.14;
  g.add(leftLeg, rightLeg, bootL, bootR);

  // Telo (zelená elfia tunika + opasok so zlatou prackou)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.82, 10), tunicMat);
  torso.position.y = 0.86;
  torso.castShadow = true;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 10), std(0x0f172a, 0.6));
  belt.position.y = 0.72;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.06), goldMat);
  buckle.position.set(0, 0.72, 0.32);
  g.add(torso, belt, buckle);

  // Ruky
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.52, 8), tunicMat);
  armL.position.set(-0.38, 1.02, 0);
  const armR = armL.clone();
  armR.position.x = 0.38;
  g.add(armL, armR);

  // Hlava + špicaté uši + oči + elfia čiapka so zvončekom
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), skinMat);
  head.position.y = 1.5;
  head.castShadow = true;
  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), skinMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.32, 1.52, 0);
  const earR = earL.clone();
  earR.rotation.z = -Math.PI / 2;
  earR.position.x = 0.32;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), eyeMat);
  eyeL.position.set(-0.09, 1.54, 0.23);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.65, 10), tunicMat);
  hat.position.y = 1.98;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 6, 12), redMat);
  brim.rotation.x = Math.PI / 2;
  brim.position.y = 1.68;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), goldMat);
  bell.position.y = 2.32;
  g.add(head, earL, earR, eyeL, eyeR, hat, brim, bell);

  return { group: g, armL, armR, leftLeg, rightLeg };
}

function getFloorHeightAt(x, z, currentY) {
  // Široké schody vedúce na 2. poschodie!
  if (x >= STAIR_X_MIN && x <= STAIR_X_MAX && z <= STAIR_Z_START && z >= STAIR_Z_END) {
    const t = (STAIR_Z_START - z) / (STAIR_Z_START - STAIR_Z_END);
    return Math.max(0, Math.min(FLOOR_H, t * FLOOR_H));
  }
  // 2. poschodie — galéria po bokoch a vzadu
  if (z <= -4.5 && currentY >= FLOOR_H * 0.55) {
    return FLOOR_H;
  }
  if ((Math.abs(x) >= 8.2) && z <= 4.5 && currentY >= FLOOR_H * 0.55) {
    return FLOOR_H;
  }
  return 0;
}

export function createSantaQuest(container, onExitToMap) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b0b12);
  scene.fog = new THREE.Fog(0x1b0b12, 22, 65);

  const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.08, 120);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  // Zbraň pripevnená ku kamere (view model)
  const gun = createDetailedGun();
  gun.group.position.set(0.32, -0.26, -0.45);
  camera.add(gun.group);

  // Svetlá vo vianočnej dielni
  scene.add(new THREE.AmbientLight(0xfef3c7, 0.65));
  const keyLight = new THREE.DirectionalLight(0xfffbeb, 0.9);
  keyLight.position.set(10, 18, 12);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const fireLight = new THREE.PointLight(0xf97316, 2.4, 22);
  fireLight.position.set(0, 2.2, -HALL_D / 2 + 2.5);
  scene.add(fireLight);

  const upperLight = new THREE.PointLight(0xfde68a, 1.8, 28);
  upperLight.position.set(0, FLOOR_H + 4.5, -6);
  scene.add(upperLight);

  // ====== 2-POSCHODOVÝ SANTOV DOM ======
  const wallMat = std(0x991b1b, 0.8);
  const woodFloorMat = std(0x6b4226, 0.78);
  const carpetMat = std(0xdc2626, 0.92);
  const goldMat = std(0xfbbf24, 0.25, 0.85);
  const whiteTrim = std(0xf8fafc, 0.8);

  // Zoznam pevných povrchov (steny + podlaha 2. poschodia), cez ktoré elfovia NESMÚ hádzať!
  const blockers = [];

  // Prízemie
  const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, 0.3, HALL_D), woodFloorMat);
  groundFloor.position.y = -0.15;
  groundFloor.receiveShadow = true;
  scene.add(groundFloor);
  blockers.push(groundFloor);

  // Červený vianočný koberec v strede prízemia
  const centerRug = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.06, 7.2), carpetMat);
  centerRug.position.set(0, 0.03, 7.8);
  scene.add(centerRug);

  // Vonkajšie steny (výška 11 m na 2 poschodia)
  const wallH = 11;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, wallH, 0.6), wallMat);
  backWall.position.set(0, wallH / 2, -HALL_D / 2);
  const frontWall = backWall.clone();
  frontWall.position.z = HALL_D / 2;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, wallH, HALL_D), wallMat);
  leftWall.position.set(-HALL_W / 2, wallH / 2, 0);
  const rightWall = leftWall.clone();
  rightWall.position.x = HALL_W / 2;
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALL_W, HALL_D), std(0x3b1e14, 0.9));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = wallH;
  scene.add(backWall, frontWall, leftWall, rightWall, ceiling);
  blockers.push(backWall, frontWall, leftWall, rightWall);

  // Veľký krištáľový/zlatý luster visiaci zo stropu
  const chandelier = new THREE.Group();
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), goldMat);
  chain.position.y = wallH - 1.1;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 8, 24), goldMat);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.y = wallH - 2.3;
  chandelier.add(chain, wheel);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    bulb.position.set(Math.cos(a) * 2.1, wallH - 2.1, Math.sin(a) * 2.1);
    chandelier.add(bulb);
  }
  scene.add(chandelier);

  // Svietiace vianočné okná na bočných stenách (s mriežkou a zlatým rámom)
  const nightWinMat = new THREE.MeshBasicMaterial({ color: 0x0c4a6e });
  [-1, 1].forEach((side) => {
    [-7.5, 0, 7.5].forEach((wz) => {
      [2.6, FLOOR_H + 2.7].forEach((wy) => {
        const wFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 3.0), goldMat);
        wFrame.position.set(side * (HALL_W / 2 - 0.32), wy, wz);
        const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 2.6), nightWinMat);
        wPane.position.set(side * (HALL_W / 2 - 0.32), wy, wz);
        scene.add(wFrame, wPane);
      });
    });
  });

  // 2. poschodie — zadná galéria + bočné balkóny!
  const upperBack = new THREE.Mesh(new THREE.BoxGeometry(HALL_W, 0.55, 8.5), woodFloorMat);
  upperBack.position.set(0, FLOOR_H - 0.27, -HALL_D / 2 + 4.25);
  upperBack.receiveShadow = true;
  scene.add(upperBack);
  blockers.push(upperBack);

  const lightColors = [0xef4444, 0xfde047, 0x22c55e, 0x38bdf8];
  [-1, 1].forEach((side) => {
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 9.2), woodFloorMat);
    balcony.position.set(side * (HALL_W / 2 - 2.8), FLOOR_H - 0.27, -0.1);
    balcony.receiveShadow = true;
    scene.add(balcony);
    blockers.push(balcony);

    // Zlaté zábradlie na balkóne + vianočné svetielka
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 9.2), goldMat);
    rail.position.set(side * (HALL_W / 2 - 5.5), FLOOR_H + 0.58, -0.1);
    scene.add(rail);

    for (let i = -4; i <= 4; i++) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshBasicMaterial({ color: lightColors[(i + 4) % lightColors.length] })
      );
      bulb.position.set(side * (HALL_W / 2 - 5.38), FLOOR_H + 1.05, i * 1.05);
      scene.add(bulb);
    }
  });

  // Zábradlie na zadnej galérii (medzera uprostred pre schody!) + svetielka
  [-8.6, 8.6].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.15, 0.18), goldMat);
    rail.position.set(rx, FLOOR_H + 0.58, STAIR_Z_END);
    scene.add(rail);

    for (let i = -4; i <= 4; i++) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshBasicMaterial({ color: lightColors[(i + 5) % lightColors.length] })
      );
      bulb.position.set(rx + i * 1.15, FLOOR_H + 1.05, STAIR_Z_END + 0.14);
      scene.add(bulb);
    }
  });

  // ŠIROKÉ SCHODY na 2. poschodie (width = 6.0 m!)
  const stepCount = 18;
  const stairLen = STAIR_Z_START - STAIR_Z_END;
  for (let i = 0; i < stepCount; i++) {
    const t = i / (stepCount - 1);
    const stepH = (FLOOR_H / stepCount);
    const stepD = stairLen / stepCount;
    const step = new THREE.Mesh(new THREE.BoxGeometry(6.0, stepH * (i + 1), stepD + 0.05), woodFloorMat);
    step.position.set(0, (stepH * (i + 1)) / 2, STAIR_Z_START - i * stepD - stepD / 2);
    step.receiveShadow = true;
    step.castShadow = true;
    scene.add(step);

    // Červený koberec na strede schodov
    const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, stepD + 0.08), carpetMat);
    runner.position.set(0, stepH * (i + 1) + 0.02, step.position.z);
    scene.add(runner);
  }
  // Zábradlia popri schodoch
  [-3.05, 3.05].forEach((sx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, Math.hypot(stairLen, FLOOR_H) + 0.4), goldMat);
    rail.position.set(sx, FLOOR_H / 2 + 1.0, (STAIR_Z_START + STAIR_Z_END) / 2);
    rail.rotation.x = -Math.atan2(FLOOR_H, stairLen);
    scene.add(rail);
  });

  // Krb na prízemí + vianočné ponožky
  const fireplace = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 1.8), std(0x64748b, 0.9));
  fireplace.position.set(0, 1.7, -HALL_D / 2 + 1.1);
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.28, 2.1), std(0x5c3a21, 0.8));
  mantle.position.set(0, 3.45, -HALL_D / 2 + 1.2);
  const fireCore = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.8, 1.2),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  fireCore.position.set(0, 1.0, -HALL_D / 2 + 1.5);
  scene.add(fireplace, mantle, fireCore);
  [-1.6, -0.5, 0.5, 1.6].forEach((sx, idx) => {
    const sock = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.72, 0.16),
      std(idx % 2 === 0 ? 0xdc2626 : 0x16a34a, 0.85)
    );
    sock.position.set(sx, 2.95, -HALL_D / 2 + 2.15);
    scene.add(sock);
  });

  // Obrovský vianočný stromček s ozdobami a kopou darčekov na prízemí vľavo
  const tree = new THREE.Group();
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 3.3, 14), std(0x15803d, 0.85));
  c1.position.y = 1.8;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.6, 14), std(0x16a34a, 0.85));
  c2.position.y = 3.5;
  const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.8, 14), std(0x22c55e, 0.85));
  c3.position.y = 4.9;
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), goldMat);
  star.position.y = 6.0;
  tree.add(c1, c2, c3, star);
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ color: lightColors[i % lightColors.length] })
    );
    const ry = 1.4 + (i % 3) * 1.1;
    const rr = 1.8 - (i % 3) * 0.45;
    orb.position.set(Math.cos(ang) * rr, ry, Math.sin(ang) * rr);
    tree.add(orb);
  }
  tree.position.set(-9.5, 0, 6.2);
  scene.add(tree);

  // Kopy farebných darčekov okolo stromčeka
  [[-11.3, 7.6, 0xef4444], [-8.0, 8.0, 0x3b82f6], [-10.8, 4.4, 0xfbbf24], [-7.4, 5.2, 0xa855f7]].forEach(([gx, gz, col]) => {
    const gift = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), std(col, 0.45));
    gift.position.set(gx, 0.42, gz);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.16), goldMat);
    rib.position.set(gx, 0.42, gz);
    scene.add(gift, rib);
  });

  // Regály na hračky na 2. poschodí
  [[-8.5, -11.6, FLOOR_H], [-2.5, -11.6, FLOOR_H], [3.5, -11.6, FLOOR_H]].forEach(([sx, sz, sy]) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 1.0), std(0x5c3a21, 0.82));
    rack.position.set(sx, sy + 1.5, sz);
    scene.add(rack);
    blockers.push(rack);
    for (let i = -1; i <= 1; i++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.7, 0.65),
        std(lightColors[(i + 2) % lightColors.length], 0.48)
      );
      box.position.set(sx + i * 1.2, sy + 1.2, sz + 0.55);
      scene.add(box);
    }
  });

  // Santova veľká posteľ na 2. poschodí
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 4.2), carpetMat);
  bed.position.set(9.5, FLOOR_H + 0.45, -HALL_D / 2 + 3.2);
  const bedHead = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.35), goldMat);
  bedHead.position.set(9.5, FLOOR_H + 0.95, -HALL_D / 2 + 1.2);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 0.9), whiteTrim);
  pillow.position.set(9.5, FLOOR_H + 1.05, -HALL_D / 2 + 1.9);
  scene.add(bed, bedHead, pillow);

  // Pracovné stoly s hračkami
  [[-9.5, -2.5, 0], [9.5, 4.2, 0], [-9.2, -9.2, FLOOR_H]].forEach(([bx, bz, by]) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.1, 1.8), std(0x7c4322, 0.8));
    bench.position.set(bx, by + 0.55, bz);
    scene.add(bench);
  });

  // ====== STAV QUESTU ======
  let active = false;
  let ended = false;
  let hp = MAX_HP;
  let score = 0;
  let bestScore = loadBestScore();
  let yaw = 0;
  let pitch = 0;
  let aiming = false;
  let shootCooldown = 0;
  let recoil = 0;
  let flashTimer = 0;
  let playerPos = new THREE.Vector3(0, 1.85, 10.5);
  let playerFloorY = 0;
  const keys = new Set();
  const elves = [];
  const projectiles = []; // hračky, ktoré hádžu elfovia!
  const tracers = [];     // projektily z tvojej zbrane

  // UI prvky
  const hpEl = document.getElementById('sq-hp');
  const hpBar = document.getElementById('sq-hp-bar');
  const scoreEl = document.getElementById('sq-score');
  const bestEl = document.getElementById('sq-best');
  const hurtFlash = document.getElementById('sq-hurt');
  const endOverlay = document.getElementById('sq-end-overlay');
  const endTitle = document.getElementById('sq-end-title');
  const endDesc = document.getElementById('sq-end-desc');
  const startOverlay = document.getElementById('sq-start-overlay');

  function spawnElves() {
    elves.forEach((e) => scene.remove(e.group));
    elves.length = 0;
    projectiles.forEach((p) => scene.remove(p.mesh));
    projectiles.length = 0;

    const spots = [
      // Prízemie
      [-7.5, 0, 2.0], [7.5, 0, 1.5], [-5.2, 0, -2.5], [5.5, 0, -3.0], [0, 0, 0.5],
      [-10.2, 0, -6.5], [10.2, 0, -6.5],
      // 2. poschodie (balkón a galéria)
      [-8.5, FLOOR_H, -6.8], [-3.8, FLOOR_H, -7.8], [3.8, FLOOR_H, -7.8],
      [8.5, FLOOR_H, -6.8], [-11.2, FLOOR_H, 0.5], [11.2, FLOOR_H, 0.5],
    ];

    spots.forEach(([ex, ey, ez]) => {
      const elf = createElf();
      elf.group.position.set(ex, ey, ez);
      scene.add(elf.group);
      elves.push({
        ...elf,
        homeX: ex,
        homeZ: ez,
        moveRange: 2.2 + Math.random() * 1.6,
        moveSpeed: 1.1 + Math.random() * 0.9,
        x: ex,
        y: ey,
        z: ez,
        hp: 1, // na 1 zásah!
        alive: true,
        respawnTimer: 0,
        throwTimer: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
      });
    });
  }

  function updateHud() {
    if (hpEl) hpEl.textContent = `${hp} / ${MAX_HP}`;
    if (hpBar) hpBar.style.width = `${(hp / MAX_HP) * 100}%`;
    if (scoreEl) scoreEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(bestScore);
  }

  function resetQuest() {
    hp = MAX_HP;
    score = 0;
    ended = false;
    yaw = 0;
    pitch = 0;
    aiming = false;
    playerFloorY = 0;
    playerPos.set(0, 1.85, 10.5);
    spawnElves();
    updateHud();
    endOverlay.classList.add('hidden');
    startOverlay.classList.remove('hidden');
  }

  function startPlay() {
    active = true;
    startOverlay.classList.add('hidden');
    sound.ensureContext();
    if (renderer.domElement.requestPointerLock) {
      Promise.resolve(renderer.domElement.requestPointerLock()).catch(() => {});
    }
  }

  function shoot() {
    if (!active || ended || shootCooldown > 0) return;
    shootCooldown = 0.22;
    recoil = 0.14;
    flashTimer = 0.06;
    gun.flash.visible = true;
    sound.shoot();

    // Tracer guľka smerom k stredu krížika
    const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation).normalize();
    const tracer = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    tracer.position.copy(camera.position).addScaledVector(dir, 1.1);
    scene.add(tracer);
    tracers.push({ mesh: tracer, vel: dir.clone().multiplyScalar(52), life: 0.9 });

    // Raycast zásah elfa!
    const rc = new THREE.Raycaster(camera.position, dir, 0.2, 60);
    const aliveMeshes = elves.filter((e) => e.alive).map((e) => e.group);
    const hits = rc.intersectObjects(aliveMeshes, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      const target = elves.find((e) => {
        if (!e.alive) return false;
        let cur = obj;
        while (cur) {
          if (cur === e.group) return true;
          cur = cur.parent;
        }
        return false;
      });
      if (target) {
        target.hp -= 1;
        sound.elfHit();
        if (target.hp <= 0) {
          target.alive = false;
          target.group.visible = false;
          target.respawnTimer = 3.0 + Math.random() * 2.5;
          score += 1;
          if (score > bestScore) {
            bestScore = score;
            saveBestScore(bestScore);
          }
          updateHud();
        }
      }
    }
  }

  function hasClearShot(fromPos, toPos) {
    const dir = new THREE.Vector3().subVectors(toPos, fromPos);
    const dist = dir.length();
    if (dist < 0.2) return true;
    dir.normalize();
    const rc = new THREE.Raycaster(fromPos, dir, 0.25, dist - 0.35);
    return rc.intersectObjects(blockers, false).length === 0;
  }

  function throwToy(elf) {
    const start = new THREE.Vector3(elf.x, elf.y + 1.45, elf.z);
    // Nehádž hračku cez podlahu ani cez stenu!
    if (!hasClearShot(start, camera.position)) return;

    const toyColors = [0xef4444, 0xfbbf24, 0x3b82f6, 0xa855f7, 0x22c55e];
    const toyGeo = Math.random() > 0.5
      ? new THREE.BoxGeometry(0.45, 0.45, 0.45)
      : new THREE.SphereGeometry(0.28, 10, 10);
    const toy = new THREE.Mesh(toyGeo, std(toyColors[Math.floor(Math.random() * toyColors.length)], 0.4));
    toy.position.copy(start);
    scene.add(toy);

    const dir = new THREE.Vector3().subVectors(camera.position, start).normalize();
    projectiles.push({ mesh: toy, vel: dir.multiplyScalar(14.5), life: 3.5 });
  }

  // Ovládanie
  const onKeyDown = (e) => {
    if (!active && e.code !== 'Escape') return;
    keys.add(e.code);
    if (e.code === 'Escape') {
      active = false;
      if (document.exitPointerLock) document.exitPointerLock();
      startOverlay.classList.remove('hidden');
    }
  };
  const onKeyUp = (e) => keys.delete(e.code);
  const onMouseMove = (e) => {
    if (!active || ended) return;
    const sens = aiming ? 0.0014 : 0.0024;
    if (document.pointerLockElement === renderer.domElement) {
      yaw -= e.movementX * sens;
      pitch = Math.max(-0.9, Math.min(0.85, pitch - e.movementY * sens));
    }
  };
  const onMouseDown = (e) => {
    if (!active || ended) return;
    if (e.button === 0) {
      if (document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) {
        Promise.resolve(renderer.domElement.requestPointerLock()).catch(() => {});
      }
      shoot();
    } else if (e.button === 2) {
      aiming = true;
    }
  };
  const onMouseUp = (e) => {
    if (e.button === 2) aiming = false;
  };
  const onContext = (e) => e.preventDefault();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousemove', onMouseMove);
  renderer.domElement.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  renderer.domElement.addEventListener('contextmenu', onContext);

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', resize);

  function update(dt, now) {
    if (active && !ended) {
      if (keys.has('ArrowLeft')) yaw += dt * 2.1;
      if (keys.has('ArrowRight')) yaw -= dt * 2.1;

      const speed = aiming ? 4.2 : 7.8;
      const fx = -Math.sin(yaw);
      const fz = -Math.cos(yaw);
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      let mx = 0;
      let mz = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) { mx += fx; mz += fz; }
      if (keys.has('KeyS') || keys.has('ArrowDown')) { mx -= fx; mz -= fz; }
      if (keys.has('KeyD')) { mx += rx; mz += rz; }
      if (keys.has('KeyA')) { mx -= rx; mz -= rz; }
      const mag = Math.hypot(mx, mz);
      if (mag > 0.01) {
        playerPos.x += (mx / mag) * speed * dt;
        playerPos.z += (mz / mag) * speed * dt;
      }

      // Hranice domu
      playerPos.x = Math.max(-HALL_W / 2 + 1.0, Math.min(HALL_W / 2 - 1.0, playerPos.x));
      playerPos.z = Math.max(-HALL_D / 2 + 1.0, Math.min(HALL_D / 2 - 1.0, playerPos.z));

      const targetFloor = getFloorHeightAt(playerPos.x, playerPos.z, playerFloorY);
      playerFloorY += (targetFloor - playerFloorY) * Math.min(1, dt * 10);
      playerPos.y = playerFloorY + 1.85;

      camera.position.copy(playerPos);
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      // Plynulé mierenie pravým tlačidlom (ADS)
      const targetFov = aiming ? 46 : 72;
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 12);
      camera.updateProjectionMatrix();

      recoil = Math.max(0, recoil - dt * 0.9);
      const bob = mag > 0.01 && !aiming ? Math.sin(now * 0.012) * 0.018 : 0;
      const gx = aiming ? 0 : 0.32;
      const gy = aiming ? -0.195 : -0.26 + bob;
      const gz = (aiming ? -0.34 : -0.45) + recoil;
      gun.group.position.lerp(new THREE.Vector3(gx, gy, gz), Math.min(1, dt * 14));
      gun.group.rotation.x = recoil * 0.85;

      shootCooldown = Math.max(0, shootCooldown - dt);
      if (flashTimer > 0) {
        flashTimer -= dt;
        if (flashTimer <= 0) gun.flash.visible = false;
      }

      // Elfovia sa HÝBU, pozerajú na teba, hádžu hračky (len keď vidia!) a po 1 zásahu sa RESPAWNUJÚ!
      for (const elf of elves) {
        if (!elf.alive) {
          elf.respawnTimer -= dt;
          if (elf.respawnTimer <= 0) {
            elf.alive = true;
            elf.hp = 1;
            elf.group.visible = true;
            elf.throwTimer = 1.6 + Math.random() * 2.2;
          }
          continue;
        }
        // Plynulý pohyb doľava/doprava po poschodí
        elf.phase += dt * elf.moveSpeed;
        elf.x = Math.max(-HALL_W / 2 + 1.4, Math.min(HALL_W / 2 - 1.4, elf.homeX + Math.sin(elf.phase) * elf.moveRange));
        elf.group.position.set(elf.x, elf.y, elf.z);
        elf.group.lookAt(playerPos.x, elf.y, playerPos.z);

        const legSwing = Math.sin(elf.phase * 4.5) * 0.45;
        elf.leftLeg.rotation.x = legSwing;
        elf.rightLeg.rotation.x = -legSwing;
        elf.armL.rotation.x = -legSwing * 0.8;
        elf.armR.rotation.x = legSwing * 0.8;

        elf.throwTimer -= dt;
        if (elf.throwTimer <= 0) {
          throwToy(elf);
          elf.throwTimer = 2.4 + Math.random() * 2.2;
        }
      }

      // Letiace hračky od elfov (zničia sa keď narazia do podlahy alebo steny!)
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        const prevPos = p.mesh.position.clone();
        const stepVec = p.vel.clone().multiplyScalar(dt);
        const stepLen = stepVec.length();
        if (stepLen > 0.01) {
          const hitCheck = new THREE.Raycaster(prevPos, stepVec.clone().normalize(), 0, stepLen + 0.15);
          if (hitCheck.intersectObjects(blockers, false).length > 0) {
            scene.remove(p.mesh);
            projectiles.splice(i, 1);
            continue;
          }
        }
        p.mesh.position.add(stepVec);
        p.mesh.rotation.x += dt * 6;
        p.mesh.rotation.y += dt * 5;
        p.life -= dt;
        const d = p.mesh.position.distanceTo(camera.position);
        if (d < 0.85) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
          hp = Math.max(0, hp - 1);
          sound.toyHit();
          updateHud();
          if (hurtFlash) {
            hurtFlash.style.opacity = '0.85';
            setTimeout(() => { hurtFlash.style.opacity = '0'; }, 180);
          }
          if (hp <= 0) {
            ended = true;
            active = false;
            if (document.exitPointerLock) document.exitPointerLock();
            const isNewRecord = score > 0 && score === bestScore;
            endTitle.textContent = isNewRecord ? 'ZOMREL SI — NOVÝ REKORD! 🏆' : 'ZOMREL SI!';
            endDesc.textContent = `Tvoje skóre: ${score} elfov · Najlepší rekord: ${bestScore} elfov`;
            endOverlay.classList.remove('hidden');
          }
        } else if (p.life <= 0) {
          scene.remove(p.mesh);
          projectiles.splice(i, 1);
        }
      }

      // Tracery z tvojej zbrane
      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        t.mesh.position.addScaledVector(t.vel, dt);
        t.life -= dt;
        if (t.life <= 0) {
          scene.remove(t.mesh);
          tracers.splice(i, 1);
        }
      }
    }

    fireLight.intensity = 2.1 + Math.sin(now * 0.015) * 0.45;
    renderer.render(scene, camera);
  }

  resetQuest();

  return {
    resetQuest,
    startPlay,
    update,
    exit: () => {
      active = false;
      if (document.exitPointerLock) document.exitPointerLock();
      onExitToMap();
    },
  };
}
