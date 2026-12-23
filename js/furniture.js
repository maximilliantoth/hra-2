import * as THREE from 'three';

// Detailný 3D nábytok pre izby: gauč, kuchyňa, stôl so stoličkami, kúpeľňa a spálňa.

const woodDark = () => new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.78 });
const woodLight = () => new THREE.MeshStandardMaterial({ color: 0x9c6b43, roughness: 0.72 });
const whiteCeramic = () => new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.08 });
const chrome = () => new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });

export function createSofaSet(style = 'brick') {
  const group = new THREE.Group();
  const fabricColor = style === 'villa' ? 0xe2e8f0 : style === 'wood' ? 0x15803d : 0x2563eb;
  const pillowColor = style === 'villa' ? 0xfbbf24 : 0xef4444;
  const fabric = new THREE.MeshStandardMaterial({ color: fabricColor, roughness: 0.88 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: pillowColor, roughness: 0.8 });
  const legMat = woodDark();

  // Koberec pod gaučom (nad podlahou y=0.05)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.04, 2.8),
    new THREE.MeshStandardMaterial({ color: style === 'villa' ? 0xfef3c7 : 0x7f1d1d, roughness: 0.96 })
  );
  rug.position.y = 0.07;
  group.add(rug);

  // Nôžky
  [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.18, 8), legMat);
    leg.position.set(lx, 0.09, lz);
    group.add(leg);
  });

  // Sedacia časť (2 vankúše)
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 1.15), fabric);
  base.position.set(0, 0.34, 0);
  base.castShadow = true;
  group.add(base);

  // Operadlo
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.72, 0.28), fabric);
  back.position.set(0, 0.74, -0.44);
  back.castShadow = true;
  group.add(back);

  // Opierky na ruky
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 1.15), fabric);
  armL.position.set(-1.26, 0.52, 0);
  const armR = armL.clone();
  armR.position.x = 1.26;
  group.add(armL, armR);

  // Dekoračné vankúšiky
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.18), pillowMat);
  p1.position.set(-0.78, 0.68, -0.2);
  p1.rotation.z = 0.18;
  const p2 = p1.clone();
  p2.position.x = 0.78;
  p2.rotation.z = -0.18;
  group.add(p1, p2);

  // Malý konferenčný stolík pred gaučom
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.75), woodLight());
  tableTop.position.set(0, 0.42, 1.05);
  tableTop.castShadow = true;
  group.add(tableTop);
  [[-0.55, 0.78], [0.55, 0.78], [-0.55, 1.32], [0.55, 1.32]].forEach(([tx, tz]) => {
    const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.08), legMat);
    tLeg.position.set(tx, 0.2, tz);
    group.add(tLeg);
  });

  // Hrnček na stolíku
  const mug = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.06, 0.14, 10),
    whiteCeramic()
  );
  mug.position.set(0.25, 0.53, 1.02);
  group.add(mug);

  // Stojacia lampa vedľa gauča
  const lampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, 1.75, 8),
    chrome()
  );
  lampPole.position.set(-1.75, 0.88, -0.35);
  group.add(lampPole);
  const lampHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.34, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.7 })
  );
  lampHead.position.set(-1.75, 1.82, -0.35);
  group.add(lampHead);

  // Kvetináč s rastlinou na druhej strane gauča
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
  );
  pot.position.set(1.78, 0.21, -0.35);
  group.add(pot);
  const plant = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 })
  );
  plant.position.set(1.78, 0.62, -0.35);
  group.add(plant);

  // Obraz nad gaučom (na stene za ním)
  const artFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.85, 0.06),
    woodDark()
  );
  artFrame.position.set(0, 2.2, -0.68);
  group.add(artFrame);
  const artCanvas = new THREE.Mesh(
    new THREE.BoxGeometry(1.24, 0.7, 0.07),
    new THREE.MeshStandardMaterial({ color: style === 'villa' ? 0xfbbf24 : 0x38bdf8, roughness: 0.5 })
  );
  artCanvas.position.set(0, 2.2, -0.67);
  group.add(artCanvas);

  return group;
}

export function createKitchenSet(style = 'brick') {
  const group = new THREE.Group();
  const cabinetColor = style === 'villa' ? 0xf8fafc : style === 'wood' ? 0x92400e : 0x334155;
  const counterColor = style === 'villa' ? 0xfde68a : 0xd6d3d1;
  const cabMat = new THREE.MeshStandardMaterial({ color: cabinetColor, roughness: 0.6 });
  const topMat = new THREE.MeshStandardMaterial({ color: counterColor, roughness: 0.35 });
  const handleMat = chrome();

  // Spodná linka
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.92, 1.1), cabMat);
  counterBase.position.set(0, 0.46, 0);
  counterBase.castShadow = true;
  group.add(counterBase);

  // Pracovná doska
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 1.18), topMat);
  counterTop.position.set(0, 0.97, 0);
  group.add(counterTop);

  // Dvierka a úchytky
  for (let i = -1; i <= 1; i++) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.06), handleMat);
    handle.position.set(i * 0.85, 0.72, 0.58);
    group.add(handle);
  }

  // Sporák (čierna platňa + 4 horáky)
  const stove = new THREE.Mesh(
    new THREE.BoxGeometry(0.86, 0.03, 0.76),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
  );
  stove.position.set(-0.78, 1.03, 0);
  group.add(stove);

  [[-0.98, -0.18], [-0.58, -0.18], [-0.98, 0.18], [-0.58, 0.18]].forEach(([bx, bz]) => {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.02, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.5 })
    );
    burner.rotation.x = Math.PI / 2;
    burner.position.set(bx, 1.05, bz);
    group.add(burner);
  });

  // Hrniec na sporáku
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.16, 0.24, 12),
    handleMat
  );
  pot.position.set(-0.98, 1.17, -0.18);
  group.add(pot);

  // Drez a batéria
  const sink = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.05, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.25 })
  );
  sink.position.set(0.72, 1.03, 0);
  group.add(sink);

  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8), handleMat);
  faucet.position.set(0.72, 1.2, -0.32);
  group.add(faucet);
  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.24), handleMat);
  spout.position.set(0.72, 1.36, -0.2);
  group.add(spout);

  // Rúra (dvierka spredu)
  const ovenDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.56, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
  );
  ovenDoor.position.set(-0.78, 0.42, 0.56);
  group.add(ovenDoor);

  // Obklad za linkou (backsplash)
  const backsplash = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.95, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  backsplash.position.set(0, 1.48, -0.54);
  group.add(backsplash);

  // Horné kuchynské skrinky
  const upperCab = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.85, 0.55),
    cabMat
  );
  upperCab.position.set(0, 2.35, -0.32);
  group.add(upperCab);

  // Chladnička vedľa linky
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 2.15, 0.95),
    new THREE.MeshStandardMaterial({ color: style === 'villa' ? 0xe2e8f0 : 0xcbd5e1, metalness: 0.4, roughness: 0.35 })
  );
  fridge.position.set(2.0, 1.08, -0.08);
  fridge.castShadow = true;
  group.add(fridge);
  const fridgeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.06), handleMat);
  fridgeHandle.position.set(1.66, 1.35, 0.43);
  group.add(fridgeHandle);

  return group;
}

export function createDiningSet() {
  const group = new THREE.Group();
  const topMat = woodLight();
  const legMat = woodDark();

  // Veľký jedálenský stôl
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.35), topMat);
  top.position.set(0, 0.84, 0);
  top.castShadow = true;
  group.add(top);

  [[-0.86, -0.52], [0.86, -0.52], [-0.86, 0.52], [0.86, 0.52]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.11), legMat);
    leg.position.set(lx, 0.41, lz);
    group.add(leg);
  });

  // Sviečka / dekorácia uprostred stola
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.18, 0.05, 12),
    whiteCeramic()
  );
  plate.position.set(0, 0.93, 0);
  group.add(plate);
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 })
  );
  candle.position.set(0, 1.07, 0);
  group.add(candle);
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  flame.position.set(0, 1.23, 0);
  group.add(flame);

  // 4 stoličky okolo stola
  function addChair(cx, cz, rotY) {
    const c = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), topMat);
    seat.position.y = 0.48;
    c.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.08), legMat);
    back.position.set(0, 0.78, -0.24);
    c.add(back);

    [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.48, 0.07), legMat);
      leg.position.set(x, 0.24, z);
      c.add(leg);
    });

    c.position.set(cx, 0, cz);
    c.rotation.y = rotY;
    group.add(c);
  }

  addChair(-0.55, -0.95, 0);
  addChair(0.55, -0.95, 0);
  addChair(-0.55, 0.95, Math.PI);
  addChair(0.55, 0.95, Math.PI);

  return group;
}

export function createBathroomSet() {
  const group = new THREE.Group();
  const tubMat = whiteCeramic();
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.12,
    transparent: true,
    opacity: 0.78,
  });
  const metal = chrome();

  // Dlaždičková podložka pod kúpeľňou (nad podlahou y=0.05)
  const tile = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.04, 2.7),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.45 })
  );
  tile.position.y = 0.07;
  group.add(tile);

  // Vaňa
  const tubOuter = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.95), tubMat);
  tubOuter.position.set(-0.35, 0.33, -0.55);
  tubOuter.castShadow = true;
  group.add(tubOuter);

  const tubWater = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 0.68), waterMat);
  tubWater.position.set(-0.35, 0.63, -0.55);
  group.add(tubWater);

  const faucet = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.12), metal);
  faucet.position.set(-1.18, 0.74, -0.55);
  group.add(faucet);

  // Umývadlo na skrinke
  const vanity = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.78, 0.62), woodLight());
  vanity.position.set(0.9, 0.4, -0.55);
  group.add(vanity);
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.16, 14), tubMat);
  basin.position.set(0.9, 0.85, -0.55);
  group.add(basin);

  // Zrkadlo nad umývadlom
  const mirror = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.68, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.85, roughness: 0.1 })
  );
  mirror.position.set(0.9, 1.48, -0.82);
  group.add(mirror);

  // WC
  const toiletBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.44, 12), tubMat);
  toiletBase.position.set(-0.9, 0.24, 0.75);
  group.add(toiletBase);
  const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.22), tubMat);
  toiletTank.position.set(-0.9, 0.58, 0.5);
  group.add(toiletTank);

  return group;
}

export function createBedroomSet(style = 'brick') {
  const group = new THREE.Group();
  const frameMat = woodDark();
  const blanketColor = style === 'villa' ? 0xf59e0b : style === 'wood' ? 0xb91c1c : 0x4f46e5;
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: blanketColor, roughness: 0.88 });

  // Rám postele
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.34, 2.35), frameMat);
  bedFrame.position.set(0, 0.19, 0);
  bedFrame.castShadow = true;
  group.add(bedFrame);

  // Čelo postele
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 0.16), frameMat);
  headboard.position.set(0, 0.68, -1.12);
  group.add(headboard);

  // Matrac
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 2.16), mattressMat);
  mattress.position.set(0, 0.46, 0.04);
  group.add(mattress);

  // Perina
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.2, 1.48), blanketMat);
  blanket.position.set(0, 0.56, 0.38);
  group.add(blanket);

  // 2 vankúše
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.42), mattressMat);
  p1.position.set(-0.46, 0.64, -0.78);
  const p2 = p1.clone();
  p2.position.x = 0.46;
  group.add(p1, p2);

  // Nočný stolík a lampa
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.54), woodLight());
  stand.position.set(1.42, 0.28, -0.82);
  group.add(stand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 10), chrome());
  lampBase.position.set(1.42, 0.68, -0.82);
  group.add(lampBase);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.26, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.75,
    })
  );
  lampShade.position.set(1.42, 0.9, -0.82);
  group.add(lampShade);

  // Koberec pri posteli
  const bedRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.04, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.95 })
  );
  bedRug.position.set(0, 0.07, 1.25);
  group.add(bedRug);

  // Skriňa vedľa postele (šatník)
  const wardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 2.25, 0.65),
    woodLight()
  );
  wardrobe.position.set(-1.75, 1.13, -0.85);
  wardrobe.castShadow = true;
  group.add(wardrobe);
  const wHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.05), chrome());
  wHandle.position.set(-1.75, 1.2, -0.5);
  group.add(wHandle);

  return group;
}

const FURNITURE_TYPES = ['sofa', 'kitchen', 'dining', 'bathroom', 'bedroom'];

export function createFurnitureByKind(kind, style) {
  if (kind === 'sofa') return { kind, mesh: createSofaSet(style) };
  if (kind === 'kitchen') return { kind, mesh: createKitchenSet(style) };
  if (kind === 'dining') return { kind, mesh: createDiningSet() };
  if (kind === 'bathroom') return { kind, mesh: createBathroomSet() };
  return { kind, mesh: createBedroomSet(style) };
}

export function createFurnitureByIndex(index, style) {
  const kind = FURNITURE_TYPES[index % FURNITURE_TYPES.length];
  return createFurnitureByKind(kind, style);
}

// ============ OBCHODNÉ CENTRUM (Level 10): REGÁLY, POKLADNICE, PULTY ============

export function createMallShelf() {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const shelfMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 });
  const priceStripMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const shelfHeight = 4.65; // po zväčšení 1.25x má ~5.8 m (skoro ako stena!)
  const shelfWidth = 4.25;  // po zväčšení 1.25x má ~5.3 m (dlhé ako stena!)

  // Bočné stojky regálu
  [-shelfWidth / 2, shelfWidth / 2].forEach((sx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, shelfHeight, 1.12), metalMat);
    post.position.set(sx, shelfHeight / 2, 0);
    post.castShadow = true;
    group.add(post);
  });

  // Zadná stena regálu (celoplošná ako priečka)
  const back = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth + 0.04, shelfHeight, 0.16), metalMat);
  back.position.set(0, shelfHeight / 2, -0.46);
  back.castShadow = true;
  group.add(back);

  // 6 políc plných farebných škatúľ (tovar) až skoro po strop!
  const productColors = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0x06b6d4, 0xf97316];
  const shelfHeights = [0.35, 1.05, 1.75, 2.45, 3.15, 3.85];
  shelfHeights.forEach((sy, levelIdx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth, 0.09, 1.02), shelfMat);
    board.position.set(0, sy, 0);
    board.receiveShadow = true;
    group.add(board);

    const strip = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth - 0.05, 0.055, 0.04), priceStripMat);
    strip.position.set(0, sy - 0.01, 0.52);
    group.add(strip);

    // 7 škatúľ s tovarom na každej polici
    for (let i = -3; i <= 3; i++) {
      const col = productColors[(levelIdx * 3 + i + 10) % productColors.length];
      const h = 0.34 + ((levelIdx + i + 5) % 3) * 0.1;
      const item = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, h, 0.62),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 })
      );
      item.position.set(i * 0.56, sy + 0.045 + h / 2, 0.04);
      item.castShadow = true;
      group.add(item);
    }
  });

  // Vrchná polica ako kryt regálu
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(shelfWidth + 0.12, 0.14, 1.14), metalMat);
  topCap.position.set(0, shelfHeight, 0);
  group.add(topCap);

  return group;
}

export function createCheckoutCounter() {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Hlavné telo pokladnice
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.92, 1.05), bodyMat);
  base.position.set(0, 0.46, 0);
  base.castShadow = true;
  group.add(base);

  // Horná doska + čierny pás (conveyor belt)
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 1.12), topMat);
  top.position.set(0, 0.96, 0);
  group.add(top);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.03, 0.68), beltMat);
  belt.position.set(-0.48, 1.02, 0);
  group.add(belt);

  // Monitor pokladnice na stojane
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), chrome());
  stand.position.set(0.75, 1.24, -0.22);
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.08), bodyMat);
  monitor.position.set(0.75, 1.56, -0.22);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.09), screenMat);
  screen.position.set(0.75, 1.56, -0.21);
  group.add(stand, monitor, screen);

  // Zásuvka na peniaze
  const drawer = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.52), chrome());
  drawer.position.set(0.75, 1.08, 0.18);
  group.add(drawer);

  // Zelený stĺpik s číslom pokladnice
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8), chrome());
  pole.position.set(1.25, 1.98, -0.35);
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.34, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x22c55e })
  );
  sign.position.set(1.25, 3.0, -0.35);
  group.add(pole, sign);

  return group;
}

export function createMallDisplay() {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const neonMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 1.8), baseMat);
  podium.position.y = 0.36;
  podium.castShadow = true;
  group.add(podium);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.08, 1.88), neonMat);
  trim.position.y = 0.7;
  group.add(trim);

  // Vystavený tovar na ostrovčeku
  const colors = [0xef4444, 0xfbbf24, 0x22c55e, 0xa855f7];
  [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].forEach(([dx, dz], idx) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.62 + (idx % 2) * 0.22, 0.6),
      new THREE.MeshStandardMaterial({ color: colors[idx], roughness: 0.42 })
    );
    box.position.set(dx, 1.05 + (idx % 2) * 0.11, dz);
    box.castShadow = true;
    group.add(box);
  });

  return group;
}
