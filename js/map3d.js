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
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.0, 10), std(0x4a2f1b, 0.92));
  trunk.position.y = 0.5;
  trunk.castShadow = true;
  g.add(trunk);

  const green1 = std(0x14532d, 0.84);
  const green2 = std(0x166534, 0.82);
  const green3 = std(0x15803d, 0.8);
  const snow = std(0xf8fafc, 0.9);

  // Hladšie 3-poschodové vrstvy ihličia + zasnežené špičky
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.22, 1.55, 14), green1);
  c1.position.y = 1.45;
  c1.castShadow = true;
  const s1 = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.55, 14), snow);
  s1.position.y = 2.02;

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.96, 1.4, 14), green2);
  c2.position.y = 2.38;
  c2.castShadow = true;
  const s2 = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.48, 14), snow);
  s2.position.y = 2.9;

  const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.25, 14), green3);
  c3.position.y = 3.22;
  c3.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.65, 14), snow);
  cap.position.y = 3.62;

  g.add(c1, s1, c2, s2, c3, cap);
  g.scale.setScalar(scale);
  return g;
}

function makeBush(color = 0x166534, radius = 0.45) {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), std(color, 0.85));
  main.scale.set(1.15, 0.82, 1.05);
  main.position.y = radius * 0.65;
  main.castShadow = true;
  const snow = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.72, 10, 8), std(0xf8fafc, 0.92));
  snow.scale.set(1.1, 0.38, 1.0);
  snow.position.y = radius * 1.15;
  g.add(main, snow);
  return g;
}

function makeSnowman() {
  const g = new THREE.Group();
  const snow = std(0xf8fafc, 0.85);
  const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), snow);
  b1.position.y = 0.34;
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), snow);
  b2.position.y = 0.82;
  const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), snow);
  b3.position.y = 1.18;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 14), std(0xef4444, 0.8));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.02;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 8), std(0xf97316, 0.7));
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.18, 0.22);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.22, 10), std(0x1e293b, 0.8));
  hat.position.y = 1.42;
  g.add(b1, b2, b3, scarf, nose, hat);
  return g;
}

function makeSmokeStack(x, y, z) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.65, roughness: 1 });
  [[0, 0, 0, 0.28], [0.16, 0.45, -0.05, 0.34], [0.35, 0.92, -0.1, 0.4]].forEach(([ox, oy, oz, r]) => {
    const p = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mat);
    p.position.set(x + ox, y + oy, z + oz);
    g.add(p);
  });
  return g;
}

function makeFramedWindow(w, h, winMat, frameMat) {
  const wg = new THREE.Group();
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), winMat);
  wg.add(pane);
  const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.1, 0.14), frameMat);
  top.position.y = h / 2 + 0.02;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.12, 0.2), frameMat);
  bot.position.set(0, -h / 2 - 0.02, 0.04);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, h + 0.1, 0.14), frameMat);
  left.position.x = -w / 2 - 0.04;
  const right = left.clone();
  right.position.x = w / 2 + 0.04;
  const midV = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.12), frameMat);
  const midH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, 0.12), frameMat);
  wg.add(top, bot, left, right, midV, midH);
  return wg;
}

function makeGabledRoof(width, depth, height, roofMat, snowMat) {
  const rg = new THREE.Group();
  const slopeLen = Math.hypot(width / 2 + 0.55, height);
  const angle = Math.atan2(height, width / 2 + 0.55);

  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.22, depth + 0.9), roofMat);
    panel.position.set(side * (width / 4 + 0.15), height / 2, 0);
    panel.rotation.z = -side * angle;
    panel.castShadow = true;
    rg.add(panel);

    // Vrstva snehu na streche
    const snowLayer = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.96, 0.14, depth + 0.72), snowMat);
    snowLayer.position.set(side * (width / 4 + 0.15), height / 2 + 0.15, 0);
    snowLayer.rotation.z = -side * angle;
    rg.add(snowLayer);
  });

  // Hrebeň strechy
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, depth + 0.94, 8), snowMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.y = height + 0.06;
  rg.add(ridge);

  return rg;
}

function makeGardenYard(w, d, fenceColor, style = 'brick') {
  const yard = new THREE.Group();
  // Zasnežený trávnik záhrady
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.1, d),
    std(style === 'villa' ? 0xe2e8f0 : 0xf1f5f9, 0.94)
  );
  lawn.position.y = 0.05;
  lawn.receiveShadow = true;
  yard.add(lawn);

  // Kamenný chodník od vchodových dverí k ceste
  for (let i = 0; i < 3; i++) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.1, 10), std(0x64748b, 0.85));
    stone.position.set((i % 2 === 0 ? -0.1 : 0.1), 0.11, d / 2 - 0.5 - i * 0.85);
    yard.add(stone);
  }

  // Plot okolo záhrady (medzera spredu pre bráničku)
  const fenceMat = std(fenceColor, style === 'villa' ? 0.35 : 0.78, style === 'villa' ? 0.65 : 0);
  const fh = style === 'villa' ? 0.92 : 0.62;

  const backRail = new THREE.Mesh(new THREE.BoxGeometry(w, fh * 0.65, 0.14), fenceMat);
  backRail.position.set(0, fh * 0.38, -d / 2 + 0.08);
  yard.add(backRail);

  [-1, 1].forEach((side) => {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, fh * 0.65, d), fenceMat);
    sideRail.position.set(side * (w / 2 - 0.08), fh * 0.38, 0);
    yard.add(sideRail);

    // Predná časť plotu s bráničkou v strede
    const frontSeg = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, fh * 0.65, 0.14), fenceMat);
    frontSeg.position.set(side * (w * 0.33), fh * 0.38, d / 2 - 0.08);
    yard.add(frontSeg);

    // Stĺpiky pri bráničke
    const gatePost = new THREE.Mesh(new THREE.BoxGeometry(0.24, fh + 0.25, 0.24), fenceMat);
    gatePost.position.set(side * (w * 0.15), (fh + 0.25) / 2, d / 2 - 0.08);
    yard.add(gatePost);
    if (style === 'villa') {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), std(0xfbbf24, 0.2, 0.85));
      ball.position.set(side * (w * 0.15), fh + 0.36, d / 2 - 0.08);
      yard.add(ball);
    }
  });

  return yard;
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
    // DETAILNÁ 3D DREVENÁ CHATA SO ZÁHRADOU, VERANDOU, SNEHULIAKOM A STROMAMI
    g.add(makeGardenYard(7.2, 6.2, 0x5c3a21, 'wood'));

    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.4), std(0x7c4322, 0.84));
    walls.position.set(0, 1.28, -0.35);
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    // Drevené trámy na stenách (zrubový vzhľad)
    for (let ly = 0.45; ly <= 2.15; ly += 0.42) {
      const log = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.14, 3.62), std(0x5c2f16, 0.88));
      log.position.set(0, ly, -0.35);
      g.add(log);
    }

    // Sedlová zasnežená strecha
    const roof = makeGabledRoof(4.3, 3.6, 1.75, std(0x451a03, 0.88), std(0xf8fafc, 0.92));
    roof.position.set(0, 2.45, -0.35);
    g.add(roof);

    // Kamenný komín s dymom
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.85, 0.65), std(0x64748b, 0.88));
    chimney.position.set(1.2, 3.55, -0.8);
    g.add(chimney, makeSmokeStack(1.2, 4.65, -0.8));

    // Drevená veranda so strieškou a lampášom
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 1.15), std(0x5c3a21, 0.85));
    deck.position.set(0, 0.18, 1.85);
    g.add(deck);
    [-1.1, 1.1].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.65, 8), std(0x451a03, 0.8));
      post.position.set(px, 1.0, 2.25);
      g.add(post);
    });
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.16, 1.25), std(0xf8fafc, 0.9));
    porchRoof.position.set(0, 1.85, 1.85);
    porchRoof.rotation.x = 0.16;
    g.add(porchRoof);

    // Dvere a rámčekové okná
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.55, 0.12), std(0x3b2314, 0.8));
    door.position.set(0, 0.88, 1.38);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    lantern.position.set(0.68, 1.45, 1.48);
    g.add(door, lantern);

    [-1.3, 1.3].forEach((wx) => {
      const win = makeFramedWindow(0.86, 0.82, winMat, std(0x451a03, 0.8));
      win.position.set(wx, 1.48, 1.38);
      g.add(win);
    });

    // Kopa dreva vedľa chaty
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), std(0x6b3f22, 0.9));
        log.rotation.x = Math.PI / 2;
        log.position.set(2.35 + c * 0.2, 0.2 + r * 0.18, -0.35);
        g.add(log);
      }
    }

    // Stromčeky, kríky a snehuliak v záhrade!
    const t1 = makePineTree(0.72);
    t1.position.set(-2.75, 0.08, -1.6);
    const t2 = makePineTree(0.58);
    t2.position.set(2.75, 0.08, -1.7);
    const sm = makeSnowman();
    sm.position.set(-2.3, 0.08, 1.75);
    const bush = makeBush(0x15803d, 0.36);
    bush.position.set(2.35, 0.08, 1.65);
    g.add(t1, t2, sm, bush);
  } else if (style === 'villa') {
    // DETAILNÁ 3D LUXUSNÁ BIELA VILA SO ZLATÝM PLOTOM, FONTÁNOU A ZÁHRADOU
    g.add(makeGardenYard(8.4, 7.0, 0x1e293b, 'villa'));

    const whiteMat = std(0xf8fafc, 0.32);
    const goldMat = std(0xfbbf24, 0.22, 0.85);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 4.0), whiteMat);
    base.position.set(0, 1.38, -0.4);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.0, 3.1), whiteMat);
    upper.position.set(0, 3.65, -0.6);
    upper.castShadow = true;
    g.add(upper);

    // Zlaté rímsy a balustráda balkóna
    const trim1 = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.24, 4.3), goldMat);
    trim1.position.set(0, 2.68, -0.4);
    const trim2 = new THREE.Mesh(new THREE.BoxGeometry(4.35, 0.24, 3.35), goldMat);
    trim2.position.set(0, 4.68, -0.6);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.36, 0.1), goldMat);
    rail.position.set(0, 2.98, 1.65);
    g.add(trim1, trim2, rail);

    // Mramorové stĺpy pri vchode
    [-1.05, 1.05].forEach((cx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.55, 12), whiteMat);
      col.position.set(cx, 1.38, 1.82);
      g.add(col);
    });

    // Zlaté rámčekové okná
    [-1.85, 1.85].forEach((wx) => {
      const win = makeFramedWindow(1.12, 1.35, winMat, goldMat);
      win.position.set(wx, 1.45, 1.63);
      g.add(win);
    });
    [-1.15, 0, 1.15].forEach((wx) => {
      const win = makeFramedWindow(0.75, 0.96, winMat, goldMat);
      win.position.set(wx, 3.65, 0.98);
      g.add(win);
    });

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 0.14), std(0x451a03, 0.45));
    door.position.set(0, 1.0, 1.63);
    g.add(door);

    // Luxusná záhrada: tvarované kríky, stromčeky a malé zamrznuté jazierko / fontána
    const fountainBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.25, 16), std(0xcbd5e1, 0.45));
    fountainBase.position.set(-2.65, 0.2, 2.15);
    const fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.7, 0.28, 16),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.3 })
    );
    fountainWater.position.set(-2.65, 0.22, 2.15);
    g.add(fountainBase, fountainWater);

    const t1 = makePineTree(0.78);
    t1.position.set(-3.3, 0.08, -1.7);
    const t2 = makePineTree(0.78);
    t2.position.set(3.3, 0.08, -1.7);
    const b1 = makeBush(0x14532d, 0.42);
    b1.position.set(2.55, 0.08, 2.15);
    const b2 = makeBush(0x166534, 0.35);
    b2.position.set(1.65, 0.08, 2.3);
    g.add(t1, t2, b1, b2);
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
    // DETAILNÝ 3D TEHLOVÝ RODINNÝ DOM S BIELYM PLOTOM, ZÁHRADOU A VIKIEROM
    g.add(makeGardenYard(7.4, 6.4, 0xf8fafc, 'brick'));

    // Kamenný základ
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 3.8), std(0x64748b, 0.88));
    foundation.position.set(0, 0.24, -0.35);
    g.add(foundation);

    const walls = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.0, 3.6), std(0xa84232, 0.86));
    walls.position.set(0, 1.82, -0.35);
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    // Sedlová zasnežená strecha + komín s dymom
    const roof = makeGabledRoof(4.75, 3.8, 2.0, std(0x334155, 0.82), std(0xf8fafc, 0.92));
    roof.position.set(0, 3.3, -0.35);
    g.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.9, 0.62), std(0x7f1d1d, 0.88));
    chimney.position.set(1.35, 4.45, -0.75);
    g.add(chimney, makeSmokeStack(1.35, 5.55, -0.75));

    // Malá strieška nad vchodom + lampáš
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 0.85), std(0x334155, 0.8));
    hood.position.set(0, 2.02, 1.8);
    hood.rotation.x = 0.2;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.62, 0.12), std(0x451a03, 0.78));
    door.position.set(0, 1.05, 1.47);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
    lantern.position.set(0.66, 1.6, 1.56);
    g.add(hood, door, lantern);

    // Biele rámčekové okná na dvoch poschodiach
    [[-1.35, 1.32], [1.35, 1.32], [-1.35, 2.58], [1.35, 2.58]].forEach(([wx, wy]) => {
      const win = makeFramedWindow(0.84, 0.72, winMat, std(0xf8fafc, 0.65));
      win.position.set(wx, wy, 1.48);
      g.add(win);
    });

    // Stromy a kríky v záhrade
    const t1 = makePineTree(0.68);
    t1.position.set(-2.9, 0.08, -1.65);
    const t2 = makePineTree(0.55);
    t2.position.set(2.9, 0.08, -1.55);
    const b1 = makeBush(0x15803d, 0.4);
    b1.position.set(-2.15, 0.08, 1.9);
    const b2 = makeBush(0x166534, 0.36);
    b2.position.set(2.15, 0.08, 1.9);
    g.add(t1, t2, b1, b2);
  }

  return g;
}

export function createVillageMap3D(container, labelsLayer, levels, getProgress, onSelectLevel, onSelectSantaQuest) {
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

  // NOVÁ ČISTÁ CESTA — vedie popred ploty a bráničky, NIKDY nejde cez domy ani záhrady!
  const roadPts = [
    // Spodný rad: Chata 1 až Dom 5 (popred ploty)
    new THREE.Vector3(-21, 0.04, 17.2),
    new THREE.Vector3(-9, 0.04, 16.8),
    new THREE.Vector3(0, 0.04, 17.2),
    new THREE.Vector3(9, 0.04, 16.6),
    new THREE.Vector3(19, 0.04, 17.2),
    // Pravá zákruta okolo Domu 5 a Chaty 6
    new THREE.Vector3(23.2, 0.04, 12.0),
    new THREE.Vector3(23.2, 0.04, 4.5),
    new THREE.Vector3(22.2, 0.04, -5.0),
    // Popred Obchodné centrum 10 (z = -15, predná stena z = -10.8)
    new THREE.Vector3(14, 0.04, -8.5),
    new THREE.Vector3(0, 0.04, -8.8),
    new THREE.Vector3(-12, 0.04, -8.5),
    // Výjazd popri obchodnom centre smerom hore na Levely 11–20
    new THREE.Vector3(-14.5, 0.04, -15.0),
    new THREE.Vector3(-12, 0.04, -22.5),
    new THREE.Vector3(2, 0.04, -28.0),
    new THREE.Vector3(6, 0.04, -38.0),
    new THREE.Vector3(2, 0.04, -52.0),
    new THREE.Vector3(6, 0.04, -64.0),
    // Stredová cesta pomedzi Levely 11–19 (nikdy nekríži domy ani záhrady!)
    new THREE.Vector3(12, 0.04, -71.0),
    new THREE.Vector3(3, 0.04, -80.0),
    new THREE.Vector3(5, 0.04, -93.0),
    new THREE.Vector3(-1, 0.04, -102.0),
    new THREE.Vector3(4, 0.04, -114.0),
    new THREE.Vector3(3, 0.04, -122.0),
    new THREE.Vector3(-2, 0.04, -131.0),
    // Rovno ku vchodu Letiska 20 (z = -151, predná stena z = -146.6)
    new THREE.Vector3(0, 0.04, -142.0),
  ];
  const curve = new THREE.CatmullRomCurve3(roadPts);

  // Podkladová vrstva (mierne širší zasnežený obrubník)
  const curbGeo = new THREE.TubeGeometry(curve, 260, 1.85, 8, false);
  curbGeo.scale(1, 0.03, 1);
  const curb = new THREE.Mesh(curbGeo, std(0xcbd5e1, 0.9));
  curb.position.y = 0.025;
  curb.receiveShadow = true;
  scene.add(curb);

  // Samotný asfalt
  const roadGeo = new THREE.TubeGeometry(curve, 260, 1.4, 8, false);
  roadGeo.scale(1, 0.04, 1);
  const road = new THREE.Mesh(roadGeo, std(0x334155, 0.88));
  road.position.y = 0.042;
  road.receiveShadow = true;
  scene.add(road);

  // Biele čiary uprostred cesty
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const dashCount = 64;
  for (let i = 1; i < dashCount; i++) {
    const t = i / dashCount;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 1.35), dashMat);
    dash.position.set(p.x, 0.085, p.z);
    dash.rotation.y = Math.atan2(tangent.x, tangent.z);
    scene.add(dash);
  }

  // Svietiace pouličné lampy rovnomerne rozostavané pozdĺž CELEJ cesty!
  const lampCount = 26;
  for (let i = 1; i < lampCount; i++) {
    const t = i / lampCount;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    const side = (i % 2 === 0) ? 1 : -1;
    const nx = -tangent.z * side;
    const nz = tangent.x * side;
    const lamp = makeStreetLamp();
    lamp.position.set(p.x + nx * 2.25, 0.03, p.z + nz * 2.25);
    scene.add(lamp);
  }

  // Odbočka vľavo na „Side Quests“ (nad obchodným centrom, pri z = -54)
  const sqCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2, 0.04, -52.0),
    new THREE.Vector3(-6, 0.04, -55.0),
    new THREE.Vector3(-15, 0.04, -60.0),
    new THREE.Vector3(-24, 0.04, -64.0),
  ]);
  const sqCurbGeo = new THREE.TubeGeometry(sqCurve, 50, 1.65, 8, false);
  sqCurbGeo.scale(1, 0.03, 1);
  const sqCurb = new THREE.Mesh(sqCurbGeo, std(0xcbd5e1, 0.9));
  sqCurb.position.y = 0.025;
  scene.add(sqCurb);

  const sqRoadGeo = new THREE.TubeGeometry(sqCurve, 50, 1.25, 8, false);
  sqRoadGeo.scale(1, 0.04, 1);
  const sqRoad = new THREE.Mesh(sqRoadGeo, std(0x4c1d95, 0.86));
  sqRoad.position.y = 0.042;
  scene.add(sqRoad);

  // Lampy pozdĺž odbočky Side Quests
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const p = sqCurve.getPointAt(t);
    const tan = sqCurve.getTangentAt(t).normalize();
    const lamp = makeStreetLamp();
    lamp.position.set(p.x - tan.z * 2.0, 0.03, p.z + tan.x * 2.0);
    scene.add(lamp);
  }

  // 3D rázcestník ukazujúci na Side Quests
  const sqPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.8, 8), std(0x5c3a21, 0.85));
  sqPost.position.set(-1.5, 1.9, -53.8);
  const sqBoard = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.72, 0.2), std(0x6d28d9, 0.55));
  sqBoard.position.set(-3.1, 3.3, -53.8);
  sqBoard.rotation.y = 0.25;
  scene.add(sqPost, sqBoard);

  // MAKETA: Santov dom na konci cesty „Side Quests“ (-26, -65)
  const santaHouse = new THREE.Group();
  const redWood = std(0xb91c1c, 0.78);
  const whiteTrim = std(0xf8fafc, 0.85);
  const goldMat = std(0xfbbf24, 0.25, 0.85);
  const warmWin = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  // Záhrada so zasneženým plotom
  santaHouse.add(makeGardenYard(9.6, 7.6, 0xdc2626, 'wood'));

  // Červené zrubové steny + biele rohy
  const shWalls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.0, 4.4), redWood);
  shWalls.position.set(0, 1.58, -0.4);
  shWalls.castShadow = true;
  shWalls.receiveShadow = true;
  santaHouse.add(shWalls);

  for (let ly = 0.55; ly <= 2.65; ly += 0.52) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.14, 4.65), std(0x991b1b, 0.84));
    beam.position.set(0, ly, -0.4);
    santaHouse.add(beam);
  }

  // Hrubá zasnežená sedlová strecha
  const shRoof = makeGabledRoof(5.8, 4.6, 2.3, std(0x7f1d1d, 0.82), whiteTrim);
  shRoof.position.set(0, 3.08, -0.4);
  santaHouse.add(shRoof);

  // Veľký komín s dymom
  const shChimney = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.2, 0.9), std(0x64748b, 0.88));
  shChimney.position.set(1.6, 4.5, -0.9);
  santaHouse.add(shChimney, makeSmokeStack(1.6, 5.8, -0.9));

  // Candy-cane stĺpiky na verande
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 1.25), std(0x5c3a21, 0.85));
  deck.position.set(0, 0.2, 2.35);
  santaHouse.add(deck);
  [-1.4, 1.4].forEach((px) => {
    const cane = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.9, 10), whiteTrim);
    cane.position.set(px, 1.15, 2.75);
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.03, 6, 12), redWood);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.set(px, 1.45, 2.75);
    const stripe2 = stripe.clone();
    stripe2.position.y = 0.85;
    santaHouse.add(cane, stripe, stripe2);
  });
  const shPorchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.18, 1.4), whiteTrim);
  shPorchRoof.position.set(0, 2.1, 2.35);
  shPorchRoof.rotation.x = 0.16;
  santaHouse.add(shPorchRoof);

  // Dvere s vianočným vencom + zlaté okná
  const shDoor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.14), std(0x14532d, 0.72));
  shDoor.position.set(0, 1.0, 1.85);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 14), std(0x16a34a, 0.8));
  wreath.position.set(0, 1.32, 1.94);
  santaHouse.add(shDoor, wreath);

  [-1.85, 1.85].forEach((wx) => {
    const win = makeFramedWindow(1.05, 0.95, warmWin, whiteTrim);
    win.position.set(wx, 1.65, 1.85);
    santaHouse.add(win);
  });

  // Červené sane zaparkované vedľa Santovho domu
  const sleigh = new THREE.Group();
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.52, 0.95), redWood);
  sBody.position.y = 0.42;
  const sTrim = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.1, 1.0), goldMat);
  sTrim.position.y = 0.68;
  [-0.38, 0.38].forEach((rz) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.08), goldMat);
    runner.position.set(0, 0.14, rz);
    sleigh.add(runner);
  });
  sleigh.add(sBody, sTrim);
  sleigh.position.set(3.45, 0.08, 2.05);
  sleigh.rotation.y = -0.35;
  santaHouse.add(sleigh);

  // Veľký vianočný stromček a snehuliak v záhrade
  const shTree = makePineTree(0.95);
  shTree.position.set(-3.45, 0.08, -1.6);
  const shStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), goldMat);
  shStar.position.set(-3.45, 3.85, -1.6);
  const shSnowman = makeSnowman();
  shSnowman.position.set(-2.95, 0.08, 2.1);
  santaHouse.add(shTree, shStar, shSnowman);

  santaHouse.position.set(-26, 0, -65);
  santaHouse.rotation.y = 0.25;
  santaHouse.userData = { isSantaQuest: true, unlocked: true };
  scene.add(santaHouse);

  // Štítok „Side Quests“ (bez textu „Čoskoro“)
  const staticLabels = [];
  function createSignLabel(text, className, x, y, z, onClick = null) {
    const el = document.createElement(onClick ? 'button' : 'div');
    el.className = `map3d-label road-sign ${className}`;
    el.innerHTML = `<strong>${text}</strong>`;
    if (onClick) {
      el.style.pointerEvents = 'auto';
      el.style.cursor = 'pointer';
      el.addEventListener('click', onClick);
    }
    labelsLayer.appendChild(el);
    staticLabels.push({ el, pos: new THREE.Vector3(x, y, z) });
  }

  // Zasnežený les pozdĺž hornej cesty
  const upperTrees = [
    [-19, -26, 1.2], [-22, -32, 1.3], [-16, -38, 1.15], [-19, -45, 1.25], [-14, -54, 1.1],
    [13, -24, 1.15], [16, -31, 1.3], [14, -38, 1.2], [16, -46, 1.25], [15, -55, 1.15],
    [-6, -35, 0.95], [-8, -46, 1.0], [-14, -58, 1.35], [-10, -64, 1.2],
  ];
  upperTrees.forEach(([tx, tz, ts]) => {
    const t = makePineTree(ts);
    t.position.set(tx, 0, tz);
    scene.add(t);
  });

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

    createSignLabel('⬅ Side Quests', 'sign-side', -10, 3.6, -57);
    createSignLabel('🎅 Santov dom', 'sign-santa', -26, 6.4, -65, () => {
      if (onSelectSantaQuest) onSelectSantaQuest();
    });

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
    const hits = raycaster.intersectObjects([...clickable, santaHouse], true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && obj.userData.levelIndex === undefined && !obj.userData.isSantaQuest) obj = obj.parent;
    return obj ? obj.userData : null;
  }

  renderer.domElement.addEventListener('mousemove', (e) => {
    const hit = hitTest(e);
    hoveredIdx = hit && hit.levelIndex !== undefined && hit.unlocked ? hit.levelIndex : -1;
    renderer.domElement.style.cursor = (hoveredIdx >= 0 || (hit && hit.isSantaQuest)) ? 'pointer' : 'default';
  });

  renderer.domElement.addEventListener('click', (e) => {
    const hit = hitTest(e);
    if (hit && hit.isSantaQuest && onSelectSantaQuest) {
      onSelectSantaQuest();
    } else if (hit && hit.unlocked) {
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

    // Premieta 3D pozície štítkov nad každú budovu aj odbočku na obrazovku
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
