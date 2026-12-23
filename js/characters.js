import * as THREE from 'three';

// Detailné 3D postavy obyvateľov domu: muž (man), žena (woman) a babka (grandma).
// Každá postava vracia { group, parts } aby sme vedeli hýbať rukami a nohami pri chôdzi!

function std(color, roughness = 0.72, metalness = 0.0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addFacialFeatures(headGroup, skinMat, eyeY, options = {}) {
  const { eyebrowsColor = 0x3b2618, rosy = false, mustache = false, glasses = false, earrings = false } = options;

  // Uši
  const earGeo = new THREE.SphereGeometry(0.06, 8, 8);
  const earL = new THREE.Mesh(earGeo, skinMat);
  const earR = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.27, eyeY - 0.02, 0.0);
  earR.position.set(0.27, eyeY - 0.02, 0.0);
  headGroup.add(earL, earR);

  // Nos
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), skinMat);
  nose.position.set(0, eyeY - 0.055, 0.27);
  headGroup.add(nose);

  // Oči (bielko + zrenička)
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [-0.095, 0.095].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), scleraMat);
    sclera.position.set(ex, eyeY, 0.235);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), pupilMat);
    pupil.position.set(ex, eyeY, 0.272);
    headGroup.add(sclera, pupil);

    // Obočie
    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.022, 0.03),
      std(eyebrowsColor, 0.9)
    );
    brow.position.set(ex, eyeY + 0.072, 0.245);
    headGroup.add(brow);
  });

  // Líčka (ružovkasté)
  if (rosy) {
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xfda4af, transparent: true, opacity: 0.6 });
    [-0.14, 0.14].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cheekMat);
      cheek.position.set(cx, eyeY - 0.07, 0.22);
      cheek.scale.set(1.2, 0.7, 0.5);
      headGroup.add(cheek);
    });
  }

  // Úsmev / ústa
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI),
    std(0x9f1239, 0.6)
  );
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, eyeY - 0.11, 0.245);
  headGroup.add(mouth);

  // Fúzy a brada pre muža
  if (mustache) {
    const beardMat = std(0x3b2618, 0.92);
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.06), beardMat);
    stache.position.set(0, eyeY - 0.095, 0.26);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), beardMat);
    chin.position.set(0, eyeY - 0.18, 0.17);
    chin.scale.set(1.2, 0.7, 0.9);
    headGroup.add(stache, chin);
  }

  // Zlaté okuliare pre babku
  if (glasses) {
    const frameMat = std(0xfbbf24, 0.25, 0.8);
    const lensMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.35 });
    [-0.095, 0.095].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 16), frameMat);
      rim.position.set(gx, eyeY, 0.265);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), lensMat);
      lens.position.set(gx, eyeY, 0.262);
      headGroup.add(rim, lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), frameMat);
    bridge.position.set(0, eyeY + 0.01, 0.268);
    headGroup.add(bridge);
  }

  // Náušnice pre ženu
  if (earrings) {
    const goldMat = std(0xfbbf24, 0.2, 0.85);
    [-0.285, 0.285].forEach((ex) => {
      const ring = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), goldMat);
      ring.position.set(ex, eyeY - 0.08, 0);
      headGroup.add(ring);
    });
  }
}

function makeLimb(x, y, z, width, length, mat, endMat, endShape = 'hand') {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, z);

  const segment = new THREE.Mesh(new THREE.CylinderGeometry(width, width * 0.88, length, 10), mat);
  segment.position.y = -length / 2;
  segment.castShadow = true;
  pivot.add(segment);

  if (endShape === 'shoe') {
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(width * 2.1, 0.13, 0.34), endMat);
    shoe.position.set(0, -length - 0.03, 0.07);
    shoe.castShadow = true;
    pivot.add(shoe);
  } else {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(width * 0.92, 8, 8), endMat);
    hand.position.y = -length - 0.02;
    pivot.add(hand);
  }

  return pivot;
}

export function createCharacter(type = 'man') {
  const group = new THREE.Group();
  const skinMat = std(type === 'grandma' ? 0xf5d0b5 : 0xfcd5b5, 0.62);
  const shoeMat = std(type === 'woman' ? 0x581c87 : 0x1e293b, 0.5);

  let leftLeg, rightLeg, leftArm, rightArm;

  if (type === 'man') {
    const sweaterMat = std(0x1d4ed8, 0.72);
    const pantsMat = std(0x334155, 0.82);
    const beltMat = std(0x451a03, 0.65);

    // Nohy a topánky
    leftLeg = makeLimb(-0.15, 0.68, 0, 0.11, 0.6, pantsMat, shoeMat, 'shoe');
    rightLeg = makeLimb(0.15, 0.68, 0, 0.11, 0.6, pantsMat, shoeMat, 'shoe');
    group.add(leftLeg, rightLeg);

    // Trup (modrý sveter)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.76, 0.38), sweaterMat);
    torso.position.y = 1.06;
    torso.castShadow = true;
    group.add(torso);

    // Opasok + zlatá pracka
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.4), beltMat);
    belt.position.y = 0.71;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.05), std(0xfbbf24, 0.25, 0.85));
    buckle.position.set(0, 0.71, 0.21);
    group.add(belt, buckle);

    // Golier košele
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.09, 12), std(0xf8fafc, 0.8));
    collar.position.y = 1.47;
    group.add(collar);

    // Ruky + hodinky
    leftArm = makeLimb(-0.42, 1.38, 0, 0.09, 0.56, sweaterMat, skinMat);
    rightArm = makeLimb(0.42, 1.38, 0, 0.09, 0.56, sweaterMat, skinMat);
    const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 10), std(0x0f172a, 0.3, 0.7));
    watch.position.y = -0.5;
    leftArm.add(watch);
    group.add(leftArm, rightArm);

    // Hlava + vlasy + fúzy
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
    head.position.y = 1.74;
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.295, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
      std(0x4a3121, 0.88)
    );
    hair.position.y = 1.76;
    group.add(hair);

    // Ofina
    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.14), std(0x4a3121, 0.88));
    bangs.position.set(0, 1.92, 0.21);
    group.add(bangs);

    addFacialFeatures(group, skinMat, 1.77, { eyebrowsColor: 0x3b2618, mustache: true });
  } else if (type === 'woman') {
    const dressMat = std(0x9333ea, 0.65);
    const scarfMat = std(0xf43f5e, 0.82);
    const hairMat = std(0x92400e, 0.78);

    // Nohy a čižmičky
    leftLeg = makeLimb(-0.13, 0.62, 0, 0.085, 0.54, skinMat, shoeMat, 'shoe');
    rightLeg = makeLimb(0.13, 0.62, 0, 0.085, 0.54, skinMat, shoeMat, 'shoe');
    group.add(leftLeg, rightLeg);

    // Sukňa
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.44, 0.52, 14), dressMat);
    skirt.position.y = 0.78;
    skirt.castShadow = true;
    group.add(skirt);

    // Horná časť svetra / šiat
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.3), dressMat);
    torso.position.y = 1.2;
    torso.castShadow = true;
    group.add(torso);

    // Opasok v páse
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 14), std(0xfbbf24, 0.3, 0.75));
    belt.position.y = 1.02;
    group.add(belt);

    // Teplý šál
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 16), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.46;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.04), scarfMat);
    scarfTail.position.set(0.1, 1.32, 0.18);
    group.add(scarf, scarfTail);

    // Ruky + kabelka
    leftArm = makeLimb(-0.33, 1.38, 0, 0.072, 0.5, dressMat, skinMat);
    rightArm = makeLimb(0.33, 1.38, 0, 0.072, 0.5, dressMat, skinMat);
    const purse = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.1), std(0xec4899, 0.55));
    purse.position.set(0, -0.58, 0.08);
    rightArm.add(purse);
    group.add(leftArm, rightArm);

    // Hlava + dlhé vlnité vlasy + náušnice
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.265, 16, 16), skinMat);
    head.position.y = 1.7;
    head.castShadow = true;
    group.add(head);

    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
      hairMat
    );
    hairTop.position.y = 1.72;
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.66, 0.16), hairMat);
    hairBack.position.set(0, 1.46, -0.18);
    const hairL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.18), hairMat);
    hairL.position.set(-0.24, 1.54, 0.02);
    const hairR = hairL.clone();
    hairR.position.x = 0.24;
    group.add(hairTop, hairBack, hairL, hairR);

    addFacialFeatures(group, skinMat, 1.73, { eyebrowsColor: 0x78350f, rosy: true, earrings: true });
  } else if (type === 'grandma') {
    // BABKA (grandma): sveter, biela zástera s vreckom, sivý drdol, okuliare, perly a palička!
    const cardiMat = std(0x0f766e, 0.85);
    const apronMat = std(0xf8fafc, 0.9);
    const skirtMat = std(0x374151, 0.88);
    const grayHairMat = std(0xd1d5db, 0.9);

    // Nohy a pohodlné papuče
    leftLeg = makeLimb(-0.13, 0.56, 0, 0.085, 0.48, std(0x1f2937, 0.9), std(0x7f1d1d, 0.8), 'shoe');
    rightLeg = makeLimb(0.13, 0.56, 0, 0.085, 0.48, std(0x1f2937, 0.9), std(0x7f1d1d, 0.8), 'shoe');
    group.add(leftLeg, rightLeg);

    // Dlhšia sukňa
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 0.56, 14), skirtMat);
    skirt.position.y = 0.66;
    skirt.castShadow = true;
    group.add(skirt);

    // Zelenkavý pletený sveter
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.36), cardiMat);
    torso.position.y = 1.08;
    torso.castShadow = true;
    group.add(torso);

    // Biela zástera spredu + vrecko
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.06), apronMat);
    apron.position.set(0, 0.82, 0.21);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.07), std(0xe2e8f0, 0.9));
    pocket.position.set(0, 0.72, 0.22);
    group.add(apron, pocket);

    // Perlový náhrdelník
    for (let i = -3; i <= 3; i++) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), apronMat);
      const ang = i * 0.22;
      pearl.position.set(Math.sin(ang) * 0.18, 1.34 - Math.abs(i) * 0.015, Math.cos(ang) * 0.18);
      group.add(pearl);
    }

    // Ruky + drevená palička v pravej ruke
    leftArm = makeLimb(-0.36, 1.28, 0, 0.078, 0.48, cardiMat, skinMat);
    rightArm = makeLimb(0.36, 1.28, 0, 0.078, 0.48, cardiMat, skinMat);
    const caneShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), std(0x78350f, 0.75));
    caneShaft.position.set(0, -0.78, 0.1);
    const caneHandle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.18), std(0x451a03, 0.7));
    caneHandle.position.set(0, -0.35, 0.08);
    rightArm.add(caneShaft, caneHandle);
    group.add(leftArm, rightArm);

    // Hlava + sivé vlasy + drdol + okuliare
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.265, 16, 16), skinMat);
    head.position.y = 1.56;
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      grayHairMat
    );
    hair.position.y = 1.58;
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 12), grayHairMat);
    bun.position.set(0, 1.8, -0.2);
    // Zlatá sponka do drdolu
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), std(0xfbbf24, 0.25, 0.85));
    pin.rotation.z = 0.75;
    pin.position.set(0, 1.82, -0.22);
    group.add(hair, bun, pin);

    addFacialFeatures(group, skinMat, 1.59, { eyebrowsColor: 0x9ca3af, rosy: true, glasses: true });
  } else if (type === 'security') {
    // SECURITY STRÁŽCA (obchodné centrum): tmavomodrá uniforma, odznak, opasok, šiltovka a baterka!
    const uniMat = std(0x0f172a, 0.7);
    const shirtMat = std(0x1e3a8a, 0.72);
    const goldMat = std(0xfbbf24, 0.25, 0.85);

    leftLeg = makeLimb(-0.15, 0.68, 0, 0.115, 0.6, uniMat, std(0x020617, 0.45), 'shoe');
    rightLeg = makeLimb(0.15, 0.68, 0, 0.115, 0.6, uniMat, std(0x020617, 0.45), 'shoe');
    group.add(leftLeg, rightLeg);

    // Uniforma
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.4), shirtMat);
    torso.position.y = 1.07;
    torso.castShadow = true;
    group.add(torso);

    // Zlatý odznak SECURITY na hrudi
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.065), goldMat);
    badge.position.set(0.18, 1.24, 0.22);
    group.add(badge);

    // Taktický opasok + vysielačka
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.09, 0.42), std(0x020617, 0.6));
    belt.position.y = 0.71;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.06), goldMat);
    buckle.position.set(0, 0.71, 0.22);
    group.add(belt, buckle);

    // Ruky + baterka v pravej ruke
    leftArm = makeLimb(-0.44, 1.38, 0, 0.095, 0.56, shirtMat, skinMat);
    rightArm = makeLimb(0.44, 1.38, 0, 0.095, 0.56, shirtMat, skinMat);
    const flashlight = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.34, 8), std(0x334155, 0.35, 0.7));
    flashlight.rotation.x = Math.PI / 2;
    flashlight.position.set(0, -0.56, 0.14);
    const lens = new THREE.Mesh(
      new THREE.CircleGeometry(0.048, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lens.position.set(0, -0.56, 0.315);
    rightArm.add(flashlight, lens);
    group.add(leftArm, rightArm);

    // Hlava + strážna šiltovka
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), skinMat);
    head.position.y = 1.74;
    head.castShadow = true;
    group.add(head);

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.27, 0.16, 14), uniMat);
    capTop.position.y = 1.98;
    const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.22), std(0x020617, 0.5));
    capBrim.position.set(0, 1.91, 0.24);
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.04), goldMat);
    emblem.position.set(0, 1.99, 0.27);
    group.add(capTop, capBrim, emblem);

    addFacialFeatures(group, skinMat, 1.77, { eyebrowsColor: 0x1e293b });
  }

  return {
    group,
    parts: { leftLeg, rightLeg, leftArm, rightArm },
  };
}
