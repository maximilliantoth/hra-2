import * as THREE from 'three';

// 3D interaktívna mapa dedinky (pohľad zhora mierne nabok) s domami, stromami, parkom a obchodným centrom!

const WORLD_POSITIONS = [
  { x: -18, z: 12 },   // 1 Chata
  { x: -9, z: 11 },    // 2 Chata
  { x: -1, z: 12 },    // 3 Tehlový dom
  { x: 8, z: 10 },     // 4 Vila
  { x: 17, z: 11 },    // 5 Tehlový dom
  { x: 16, z: 0 },     // 6 Chata
  { x: 6, z: -4 },     // 7 Tehlový dom
  { x: -4, z: -3 },    // 8 Chata
  { x: -15, z: -1 },   // 9 Vila
  { x: -1, z: -15 },   // 10 OBCHODNÉ CENTRUM
  // Cesta „Levels“ za rázcestím: Levely 11–20!
  { x: 18, z: -76 },   // 11 Chata
  { x: 8, z: -85 },    // 12 Dom
  { x: -4, z: -90 },   // 13 Vila
  { x: 14, z: -99 },   // 14 Chata
  { x: 4, z: -108 },   // 15 Dom
  { x: -9, z: -112 },  // 16 Vila
  { x: 13, z: -120 },  // 17 Chata
  { x: 1, z: -128 },   // 18 Dom
  { x: -11, z: -134 }, // 19 Vila
  { x: 0, z: -151 },   // 20 LETISKO!
];

function std(color, roughness = 0.78, metalness = 0.0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function makePineTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 6), std(0x4a2f1b, 0.9));
  trunk.position.y = 0.45;
  g.add(trunk);

  const green1 = std(0x14532d, 0.85);
  const green2 = std(0x166534, 0.85);
  const snow = std(0xf8fafc, 0.92);

  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.8, 7), green1);
  c1.position.y = 1.5;
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.88, 1.5, 7), green2);
  c2.position.y = 2.45;
  c2.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.85, 7), snow);
  cap.position.y = 3.2;

  g.add(c1, c2, cap);
  g.scale.setScalar(scale);
  return g;
}

function makeStreetLamp() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.7, 6), std(0x1e293b, 0.5, 0.6));
  pole.position.y = 1.35;
  g.add(pole);

  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  bulb.position.y = 2.82;
  g.add(bulb);
  return g;
}

function makeBench() {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.52), std(0x7c4322, 0.8));
  seat.position.y = 0.45;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.1), std(0x7c4322, 0.8));
  back.position.set(0, 0.72, -0.22);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.48), std(0x1e293b, 0.6));
  legL.position.set(-0.68, 0.22, 0);
  const legR = legL.clone();
  legR.position.x = 0.68;
  g.add(seat, back, legL, legR);
  return g;
}

function make3DBuilding(style, unlocked) {
  const g = new THREE.Group();
  const winMat = new THREE.MeshBasicMaterial({ color: unlocked ? 0xfde047 : 0x334155 });

  if (style === 'wood') {
    // 3D drevená chata
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.4), std(0x7c4322, 0.82));
    walls.position.y = 1.2;
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2.1, 4), std(0xf8fafc, 0.9));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.08, 1, 0.88);
    roof.position.y = 3.3;
    roof.castShadow = true;
    g.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.55), std(0x64748b, 0.85));
    chimney.position.set(1.2, 3.6, -0.4);
    g.add(chimney);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.1), std(0x451a03, 0.8));
    door.position.set(0, 0.72, 1.72);
    g.add(door);

    [-1.2, 1.2].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 0.08), winMat);
      w.position.set(wx, 1.4, 1.72);
      g.add(w);
    });
  } else if (style === 'villa') {
    // 3D luxusná biela vila so zlatými oknami
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 4.0), std(0xf8fafc, 0.35));
    base.position.y = 1.3;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 3.0), std(0xf8fafc, 0.35));
    upper.position.set(0, 3.55, -0.2);
    upper.castShadow = true;
    g.add(upper);

    const goldMat = std(0xfbbf24, 0.25, 0.8);
    const trim1 = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.24, 4.25), goldMat);
    trim1.position.y = 2.62;
    const trim2 = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.22, 3.25), goldMat);
    trim2.position.set(0, 4.55, -0.2);
    g.add(trim1, trim2);

    // Zlaté okná
    [-1.8, 1.8].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.25, 0.1), winMat);
      w.position.set(wx, 1.35, 2.02);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.38, 0.06), goldMat);
      frame.position.set(wx, 1.35, 1.99);
      g.add(frame, w);
    });
    [-1.0, 0, 1.0].forEach((wx) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.9, 0.1), winMat);
      w.position.set(wx, 3.55, 1.32);
      g.add(w);
    });

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.75, 0.12), std(0x78350f, 0.5));
    door.position.set(0, 0.88, 2.02);
    g.add(door);
  } else if (style === 'mall') {
    // 3D OBROVSKÉ DVOJPOSCHODOVÉ OBCHODNÉ CENTRUM (Level 10!)
    const hall = new THREE.Mesh(new THREE.BoxGeometry(17.5, 7.2, 8.4), std(0xe2e8f0, 0.38));
    hall.position.y = 3.6;
    hall.castShadow = true;
    hall.receiveShadow = true;
    g.add(hall);

    // Pás medzi poschodiami
    const midBand = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.45, 8.8), std(0x1e293b, 0.45));
    midBand.position.y = 3.65;
    g.add(midBand);

    // Tmavá strešná rímsa a svietiaci neónový pruh
    const roofBorder = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.75, 9.0), std(0x0f172a, 0.42));
    roofBorder.position.y = 7.35;
    g.add(roofBorder);

    const neon = new THREE.Mesh(
      new THREE.BoxGeometry(18.35, 0.32, 9.15),
      new THREE.MeshBasicMaterial({ color: unlocked ? 0x38bdf8 : 0x475569 })
    );
    neon.position.y = 6.95;
    g.add(neon);

    // Veľký sklenený svetlík na streche
    const skylight = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.85, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: unlocked ? 0.55 : 0.05 })
    );
    skylight.position.y = 8.05;
    g.add(skylight);

    // Prízemné výklady a hlavný vchod
    const entrance = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 0.16), winMat);
    entrance.position.set(0, 1.5, 4.22);
    g.add(entrance);
    [-5.6, 5.6].forEach((wx) => {
      const shopWin = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.16), winMat);
      shopWin.position.set(wx, 1.65, 4.22);
      g.add(shopWin);
    });

    // Druhé poschodie — veľké presklené okná
    [-5.6, 0, 5.6].forEach((wx) => {
      const upWin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.3, 0.16), winMat);
      upWin.position.set(wx, 5.35, 4.22);
      g.add(upWin);
    });

    // Zlatý nápis / znak na streche
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.65, 0.45), std(0x1e3a8a, 0.4));
    signBoard.position.set(0, 8.6, 3.6);
    const signTrim = new THREE.Mesh(
      new THREE.BoxGeometry(8.45, 0.22, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    signTrim.position.set(0, 9.45, 3.6);
    g.add(signBoard, signTrim);
  } else if (style === 'airport') {
    // 3D LETISKO (Level 20!) — terminál, riadiaca veža a pristávacia dráha!
    const terminal = new THREE.Mesh(new THREE.BoxGeometry(19.5, 5.4, 8.8), std(0xf1f5f9, 0.35));
    terminal.position.y = 2.7;
    terminal.castShadow = true;
    terminal.receiveShadow = true;
    g.add(terminal);

    // Zaoblená/vyvýšená strecha terminálu
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.65, 9.6), std(0x0c4a6e, 0.4));
    roof.position.y = 5.6;
    g.add(roof);

    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(20.5, 0.3, 9.7),
      new THREE.MeshBasicMaterial({ color: unlocked ? 0x38bdf8 : 0x475569 })
    );
    stripe.position.y = 5.15;
    g.add(stripe);

    // Presklená hala spredu
    [-6.2, 0, 6.2].forEach((wx) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(5.1, 3.2, 0.16), winMat);
      glass.position.set(wx, 2.2, 4.44);
      g.add(glass);
    });

    // Riadiaca veža (Air Traffic Control Tower!)
    const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 10.5, 10), std(0xe2e8f0, 0.4));
    towerBase.position.set(8.2, 5.25, -2.5);
    towerBase.castShadow = true;
    const towerCabin = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 1.4, 2.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: unlocked ? 0.55 : 0.08 })
    );
    towerCabin.position.set(8.2, 11.2, -2.5);
    const towerRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.35, 10), std(0x0f172a, 0.4));
    towerRoof.position.set(8.2, 12.4, -2.5);
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    beacon.position.set(8.2, 12.9, -2.5);
    g.add(towerBase, towerCabin, towerRoof, beacon);

    // Pristávacia dráha so svetielkami za terminálom
    const runway = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 4.2), std(0x0f172a, 0.9));
    runway.position.set(0, 0.06, -7.2);
    g.add(runway);
    for (let rx = -11; rx <= 11; rx += 4.4) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.25), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
      dash.position.set(rx, 0.08, -7.2);
      g.add(dash);
    }
  } else {
    // 3D tehlový rodinný dom
    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.0, 3.6), std(0xa84232, 0.85));
    walls.position.y = 1.5;
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 2.2, 4), std(0xf8fafc, 0.9));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.12, 1, 0.9);
    roof.position.y = 4.0;
    roof.castShadow = true;
    g.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.6, 0.55), std(0x7f1d1d, 0.85));
    chimney.position.set(1.3, 4.2, -0.3);
    g.add(chimney);

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.5, 0.1), std(0x451a03, 0.8));
    door.position.set(0, 0.75, 1.82);
    g.add(door);

    [[-1.3, 1.15], [1.3, 1.15], [-1.3, 2.25], [1.3, 2.25]].forEach(([wx, wy]) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 0.08), winMat);
      w.position.set(wx, wy, 1.82);
      g.add(w);
    });
  }

  return g;
}

export function createVillageMap3D(container, labelsLayer, levels, getProgress, onSelectLevel) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b3b20);
  scene.fog = new THREE.Fog(0x0b3b20, 46, 95);

  // Pohľad zhora mierne nabok (3D diorama dedinky!)
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.5, 180);
  camera.position.set(0, 29, 36);
  camera.lookAt(0, 0.5, -2.5);

  const ambient = new THREE.AmbientLight(0xd1fae5, 0.62);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xfef9c3, 1.05);
  sun.position.set(22, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.left = -36;
  sun.shadow.camera.right = 36;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  scene.add(sun);

  // Zasnežený zelený základ dedinky (celá mapa až po letisko 20!)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 270), std(0x166534, 0.92));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -78;
  ground.receiveShadow = true;
  scene.add(ground);

  // Zasnežené ostrovčeky / park v strede
  const parkSnow = new THREE.Mesh(new THREE.CircleGeometry(9.5, 28), std(0xe2e8f0, 0.92));
  parkSnow.rotation.x = -Math.PI / 2;
  parkSnow.position.set(0.5, 0.03, 3.8);
  parkSnow.receiveShadow = true;
  scene.add(parkSnow);

  // Zamrznuté jazierko v parku
  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(3.7, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.25 })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(0.5, 0.06, 3.8);
  scene.add(pond);

  // Lavičky a lampy v parku
  [[-4.8, 3.8, Math.PI / 2], [5.8, 3.8, -Math.PI / 2]].forEach(([bx, bz, ry]) => {
    const bench = makeBench();
    bench.position.set(bx, 0.04, bz);
    bench.rotation.y = ry;
    scene.add(bench);
  });

  [[-4.5, 7.6], [5.5, 7.6], [-4.5, 0.2], [5.5, 0.2], [-8.5, -9.5], [7.5, -9.5]].forEach(([lx, lz]) => {
    const lamp = makeStreetLamp();
    lamp.position.set(lx, 0.03, lz);
    scene.add(lamp);
  });

  // Cesta spájajúca 10 budov + pokračovanie hore do kopcov (pre scrollovanie a budúce levely!)
  const roadPts = [
    ...WORLD_POSITIONS.map((p) => new THREE.Vector3(p.x, 0.05, p.z + 2.2)),
    new THREE.Vector3(-1, 0.05, -23),
    new THREE.Vector3(7, 0.05, -29),
    new THREE.Vector3(2, 0.05, -36),
    new THREE.Vector3(-8, 0.05, -43),
    new THREE.Vector3(-2, 0.05, -51),
    new THREE.Vector3(6, 0.05, -58),
  ];
  const curve = new THREE.CatmullRomCurve3(roadPts);
  const roadGeo = new THREE.TubeGeometry(curve, 140, 1.35, 6, false);
  roadGeo.scale(1, 0.05, 1);
  const road = new THREE.Mesh(roadGeo, std(0x475569, 0.88));
  road.position.y = 0.04;
  scene.add(road);

  // Zasnežený les a lampy aj pozdĺž hornej cesty (nad obchodným centrom)
  const upperTrees = [
    [-14, -26, 1.2], [-18, -32, 1.3], [-12, -38, 1.15], [-16, -45, 1.25], [-10, -54, 1.1],
    [13, -24, 1.15], [16, -31, 1.3], [11, -38, 1.2], [14, -46, 1.25], [13, -55, 1.15],
    [-4, -31, 0.95], [5, -41, 1.0], [-14, -58, 1.35], [2, -62, 1.2],
  ];
  upperTrees.forEach(([tx, tz, ts]) => {
    const t = makePineTree(ts);
    t.position.set(tx, 0, tz);
    scene.add(t);
  });

  [[4, -28], [-6, -41], [4, -54]].forEach(([lx, lz]) => {
    const lamp = makeStreetLamp();
    lamp.position.set(lx, 0.03, lz);
    scene.add(lamp);
  });

  // Rozdvojenie cesty na konci: vľavo „Side Quests“, vpravo „Levels“!
  const leftBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6, 0.05, -58),
    new THREE.Vector3(-2, 0.05, -63),
    new THREE.Vector3(-12, 0.05, -70),
    new THREE.Vector3(-18, 0.05, -79),
  ]);
  const leftBranchGeo = new THREE.TubeGeometry(leftBranchCurve, 40, 1.25, 6, false);
  leftBranchGeo.scale(1, 0.05, 1);
  const leftBranch = new THREE.Mesh(leftBranchGeo, std(0x4c1d95, 0.85));
  leftBranch.position.y = 0.04;
  scene.add(leftBranch);

  const rightBranchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6, 0.05, -58),
    new THREE.Vector3(14, 0.05, -65),
    ...WORLD_POSITIONS.slice(10).map((p) => new THREE.Vector3(p.x, 0.05, p.z + 2.2)),
  ]);
  const rightBranchGeo = new THREE.TubeGeometry(rightBranchCurve, 120, 1.25, 6, false);
  rightBranchGeo.scale(1, 0.05, 1);
  const rightBranch = new THREE.Mesh(rightBranchGeo, std(0x1e3a8a, 0.85));
  rightBranch.position.y = 0.04;
  scene.add(rightBranch);

  // 3D rázcestník pri rozdvojení ciest
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 8), std(0x5c3a21, 0.85));
  signPost.position.set(6, 2.1, -60.5);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.72, 0.2), std(0x6d28d9, 0.55));
  leftArm.position.set(4.3, 3.6, -60.5);
  leftArm.rotation.y = 0.18;
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.2), std(0x0284c7, 0.55));
  rightArm.position.set(7.7, 2.9, -60.5);
  rightArm.rotation.y = -0.18;
  scene.add(signPost, leftArm, rightArm);

  // Stromy pozdĺž hornej cesty k letisku (Levely 11–20)
  [
    [-22, -72, 1.25], [-14, -78, 1.15], [-6, -72, 1.05],
    [14, -75, 1.15], [22, -79, 1.25], [30, -72, 1.2],
    [-18, -94, 1.25], [24, -95, 1.2], [-20, -110, 1.3], [22, -115, 1.15],
    [-18, -128, 1.2], [20, -134, 1.25], [-20, -148, 1.3], [20, -148, 1.3],
  ].forEach(([tx, tz, ts]) => {
    const t = makePineTree(ts);
    t.position.set(tx, 0, tz);
    scene.add(t);
  });

  // Štítky „Side Quests“ a „Levels“ pri oboch cestách
  const staticLabels = [];
  function createSignLabel(text, className, x, y, z) {
    const el = document.createElement('div');
    el.className = `map3d-label road-sign ${className}`;
    el.innerHTML = `<strong>${text}</strong><span>Čoskoro</span>`;
    labelsLayer.appendChild(el);
    staticLabels.push({ el, pos: new THREE.Vector3(x, y, z) });
  }

  // Les a stromy okolo celej dedinky
  const treeCoords = [
    [-25, 16, 1.15], [-23, 8, 1.0], [-24, 1, 1.25], [-22, -7, 1.1], [-18, -12, 1.3],
    [-13, -15, 1.2], [-10, -11, 0.95], [9, -12, 1.15], [14, -14, 1.3], [19, -9, 1.1],
    [23, -3, 1.25], [24, 6, 1.15], [22, 14, 1.0], [13, 16, 1.05], [4, 16, 0.95],
    [-5, 17, 1.1], [-14, 17, 1.0], [-7, 4.5, 0.85], [7.8, 3.2, 0.9], [-10, 4.5, 0.9],
    [11, 4.2, 0.85], [-1, 8.2, 0.8], [-11, -7.5, 0.95], [11, -6.8, 0.95],
  ];
  treeCoords.forEach(([tx, tz, ts]) => {
    const t = makePineTree(ts);
    t.position.set(tx, 0, tz);
    scene.add(t);
  });

  // Padajúci 3D sneh nad celou dedinkou aj cestou k letisku
  const snowCount = 420;
  const sPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (Math.random() - 0.5) * 72;
    sPos[i * 3 + 1] = Math.random() * 24;
    sPos[i * 3 + 2] = Math.random() * -190 + 24;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const snow = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, transparent: true, opacity: 0.78 })
  );
  scene.add(snow);

  // Interaktívne 3D budovy
  let buildingsGroup = new THREE.Group();
  scene.add(buildingsGroup);
  let clickable = [];
  let labelEls = [];
  let hoveredIdx = -1;

  function rebuild() {
    scene.remove(buildingsGroup);
    buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    labelsLayer.innerHTML = '';
    staticLabels.length = 0;
    clickable = [];
    labelEls = [];

    createSignLabel('⬅ Side Quests', 'sign-side', -9, 3.6, -66);
    createSignLabel('Levels ➡', 'sign-levels', 19, 3.6, -66);

    const progress = getProgress();

    levels.forEach((level, idx) => {
      const pos = WORLD_POSITIONS[idx];
      const unlocked = level.id <= progress.unlocked;
      const stars = progress.stars[level.id] || 0;
      const style = level.style || 'brick';
      const giftCount = level.grid.reduce((acc, r) => acc + (r.match(/G/g) || []).length, 0);
      const guardCount = level.guards.length;

      const mesh = make3DBuilding(style, unlocked);
      mesh.position.set(pos.x, 0, pos.z);
      if (style === 'mall') mesh.rotation.y = 0;
      else mesh.rotation.y = (idx % 2 === 0 ? 0.14 : -0.14);
      mesh.userData = { levelIndex: idx, unlocked };
      buildingsGroup.add(mesh);
      clickable.push(mesh);

      // HTML štítok priamo nad 3D budovou
      const label = document.createElement('button');
      label.className = 'map3d-label';
      if (!unlocked) label.classList.add('locked');
      else if (stars > 0) label.classList.add('completed');
      else label.classList.add('unlocked');
      if (style === 'mall') label.classList.add('mall');

      const typeLabel = style === 'airport' ? 'Letisko' : style === 'mall' ? 'Obchodné centrum' : style === 'wood' ? 'Chata' : style === 'villa' ? 'Vila' : 'Dom';
      const starText = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : unlocked ? '☆☆☆' : '🔒';
      label.innerHTML = `
        <strong>${typeLabel} ${level.id}</strong>
        <span>🎁 ${giftCount} · 👀 ${guardCount} · ${starText}</span>
      `;
      label.addEventListener('click', () => {
        if (unlocked) onSelectLevel(idx);
      });
      labelsLayer.appendChild(label);
      labelEls.push({ el: label, pos: new THREE.Vector3(pos.x, style === 'airport' ? 13.5 : style === 'mall' ? 10.2 : 4.9, pos.z) });
    });
  }

  function resize() {
    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  // Raycaster pre kliknutie priamo na 3D budovu
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function hitTest(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickable, true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && obj.userData.levelIndex === undefined) obj = obj.parent;
    return obj ? obj.userData : null;
  }

  renderer.domElement.addEventListener('mousemove', (e) => {
    const hit = hitTest(e);
    hoveredIdx = hit && hit.unlocked ? hit.levelIndex : -1;
    renderer.domElement.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'default';
  });

  renderer.domElement.addEventListener('click', (e) => {
    const hit = hitTest(e);
    if (hit && hit.unlocked) {
      onSelectLevel(hit.levelIndex);
    }
  });

  // Scrollovanie / posun kamery po ceste hore (od obchodného centra vyššie!)
  let scrollZ = 0;        // 0 = dedinka, záporné = vyššie po ceste (až po -46)
  let targetScrollZ = 0;
  let isPanning = false;
  let lastPanY = 0;

  function clampScroll(val) {
    return Math.max(-150, Math.min(4, val));
  }

  renderer.domElement.addEventListener('wheel', (e) => {
    e.preventDefault();
    targetScrollZ = clampScroll(targetScrollZ + e.deltaY * 0.045);
  }, { passive: false });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    isPanning = true;
    lastPanY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isPanning) return;
    const dy = e.clientY - lastPanY;
    lastPanY = e.clientY;
    targetScrollZ = clampScroll(targetScrollZ - dy * 0.09);
  });

  window.addEventListener('pointerup', () => {
    isPanning = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      targetScrollZ = clampScroll(targetScrollZ - 3.2);
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      targetScrollZ = clampScroll(targetScrollZ + 3.2);
    }
  });

  function update(dt, now) {
    resize();

    // Plynulé scrollovanie hore/dole pozdĺž cesty
    scrollZ += (targetScrollZ - scrollZ) * Math.min(1, dt * 8);

    // Jemné vznášanie nad dedinkou + posun hore po ceste
    camera.position.x = Math.sin(now * 0.00022) * 2.2;
    camera.position.y = 29;
    camera.position.z = 36 + scrollZ;
    camera.lookAt(0, 0.5, -2.5 + scrollZ);

    // Zvýraznenie budovy pri prejdení myšou
    clickable.forEach((m, idx) => {
      const targetScale = idx === hoveredIdx ? 1.09 : 1.0;
      m.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, dt * 10));
    });

    // Padajúci sneh
    const arr = snow.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] -= dt * 2.2;
      if (arr[i + 1] < 0) arr[i + 1] = 24;
    }
    snow.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);

    // Premieta 3D pozície štítkov nad každú budovu aj rázcestník na obrazovku
    const w = container.clientWidth;
    const h = container.clientHeight;
    [...labelEls, ...staticLabels].forEach(({ el, pos }) => {
      const proj = pos.clone().project(camera);
      if (proj.z > 1 || proj.z < -1) {
        el.style.display = 'none';
        return;
      }
      el.style.display = '';
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      el.style.left = `${sx}px`;
      el.style.top = `${sy}px`;
    });
  }

  rebuild();
  resize();

  return { rebuild, update, resize };
}
