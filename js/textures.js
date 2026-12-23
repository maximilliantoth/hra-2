import * as THREE from 'three';

// Procedurálne textúry kreslené cez HTML Canvas (bez externých obrázkov).

function makeCanvas(w = 256, h = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallTexture(style) {
  const { canvas, ctx } = makeCanvas(256, 256);

  if (style === 'wood') {
    // Drevené dosky pre chatu
    ctx.fillStyle = '#7c4d2b';
    ctx.fillRect(0, 0, 256, 256);

    const plankH = 32;
    for (let y = 0; y < 256; y += plankH) {
      const shade = ((y / plankH) % 2 === 0) ? '#8b5732' : '#734626';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, 256, plankH - 2);

      // Jemná kresba dreva
      ctx.strokeStyle = 'rgba(54, 30, 14, 0.28)';
      ctx.lineWidth = 2;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        const gy = y + 7 + g * 8;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(85, gy + 3, 170, gy - 3, 256, gy);
        ctx.stroke();
      }

      // Špára medzi doskami
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(0, y + plankH - 2, 256, 2);
    }
    return toTexture(canvas, 1, 1);
  }

  if (style === 'brick') {
    // Tehlová stena pre rodinný dom
    ctx.fillStyle = '#d6d3d1'; // malta
    ctx.fillRect(0, 0, 256, 256);

    const brickW = 64;
    const brickH = 32;
    const mortar = 4;
    const tones = ['#a84232', '#9c3b2c', '#b44c3a', '#8e3527'];

    for (let row = 0; row < 256 / brickH; row++) {
      const offset = (row % 2 === 0) ? 0 : brickW / 2;
      for (let col = -1; col < 256 / brickW + 1; col++) {
        ctx.fillStyle = tones[(row * 5 + col + 8) % tones.length];
        ctx.fillRect(
          col * brickW + offset + mortar / 2,
          row * brickH + mortar / 2,
          brickW - mortar,
          brickH - mortar
        );
      }
    }
    return toTexture(canvas, 1, 1);
  }

  if (style === 'mall') {
    // Obchodné centrum — moderné svetlé obklady s pásom skla a neónovým lemom
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 256, 256);

    // Dlaždicový raster
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    // Moderný tmavomodrý/zlatý pruh obchodného centra
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 18, 256, 26);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 44, 256, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 224, 256, 10);

    return toTexture(canvas, 1, 1);
  }

  if (style === 'airport') {
    // Letiskový terminál — moderné bielo-oceľové panely a modrý pruh „DEPARTURES“
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }

    // Tmavomodrý letiskový pruh s tyrkysovým svetlom
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 22, 256, 30);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 52, 256, 7);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 222, 256, 12);

    return toTexture(canvas, 1, 1);
  }

  // 'villa' — luxusná biela stena so zlatým jemným lemom
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);

  // Jemný mramorový nádych
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 48 + 10);
    ctx.bezierCurveTo(90, i * 48 + 30, 170, i * 48 - 10, 256, i * 48 + 18);
    ctx.stroke();
  }

  // Dekoratívny zlatý pásik
  ctx.fillStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.fillRect(0, 218, 256, 6);
  ctx.fillRect(0, 24, 256, 4);

  return toTexture(canvas, 1, 1);
}

export function createWindowViewTexture(view) {
  const { canvas, ctx } = makeCanvas(256, 256);

  // Nočná obloha + hviezdy (spoločný základ)
  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  if (view === 'city') {
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#312e81');
  } else if (view === 'mountains') {
    sky.addColorStop(0, '#0c1e3a');
    sky.addColorStop(1, '#1d4ed8');
  } else if (view === 'lake') {
    sky.addColorStop(0, '#082f49');
    sky.addColorStop(1, '#0e7490');
  } else {
    // forest
    sky.addColorStop(0, '#062019');
    sky.addColorStop(1, '#14532d');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 256);

  // Hviezdy
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  for (let i = 0; i < 28; i++) {
    const sx = (i * 53 + 17) % 246 + 5;
    const sy = (i * 37 + 11) % 105 + 6;
    const sr = (i % 3 === 0) ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mesiac
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(198, 48, 22, 0, Math.PI * 2);
  ctx.fill();

  if (view === 'city') {
    // Silueta mesta so svietiacimi oknami
    const buildings = [
      [0, 130, 42, 126],
      [38, 92, 48, 164],
      [82, 118, 40, 138],
      [118, 70, 52, 186],
      [166, 108, 44, 148],
      [206, 86, 52, 170],
    ];
    for (const [bx, by, bw, bh] of buildings) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(bx, by, bw, bh);
      // Svietiace okienka
      for (let wy = by + 12; wy < 240; wy += 18) {
        for (let wx = bx + 7; wx < bx + bw - 10; wx += 13) {
          if ((wx + wy) % 3 !== 0) {
            ctx.fillStyle = (wx + wy) % 2 === 0 ? '#fde047' : '#fed7aa';
            ctx.fillRect(wx, wy, 7, 9);
          }
        }
      }
    }
  } else if (view === 'mountains') {
    // Zasnežené hory
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(0, 210);
    ctx.lineTo(58, 98);
    ctx.lineTo(126, 210);
    ctx.lineTo(178, 86);
    ctx.lineTo(256, 210);
    ctx.lineTo(256, 256);
    ctx.lineTo(0, 256);
    ctx.closePath();
    ctx.fill();

    // Biele zasnežené vrcholky
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(58, 98);
    ctx.lineTo(36, 138);
    ctx.lineTo(58, 130);
    ctx.lineTo(82, 140);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(178, 86);
    ctx.lineTo(154, 132);
    ctx.lineTo(178, 124);
    ctx.lineTo(204, 134);
    ctx.closePath();
    ctx.fill();

    // Zasnežená lúka dole
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 206, 256, 50);
  } else if (view === 'lake') {
    // Diaľkový les
    ctx.fillStyle = '#064e3b';
    for (let x = 0; x < 256; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 165);
      ctx.lineTo(x + 14, 118);
      ctx.lineTo(x + 28, 165);
      ctx.closePath();
      ctx.fill();
    }
    // Jazero
    const water = ctx.createLinearGradient(0, 162, 0, 256);
    water.addColorStop(0, '#0284c7');
    water.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = water;
    ctx.fillRect(0, 162, 256, 94);

    // Odlesk mesiaca na jazere
    ctx.fillStyle = 'rgba(254, 249, 195, 0.72)';
    for (let r = 0; r < 6; r++) {
      ctx.fillRect(184 + r * 2, 174 + r * 12, 30 - r * 3, 5);
    }
    // Zasnežený breh
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 232, 256, 24);
  } else {
    // forest — zasnežený les
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 196, 256, 60);

    const trees = [22, 68, 116, 168, 220];
    trees.forEach((tx, idx) => {
      const h = idx % 2 === 0 ? 115 : 92;
      ctx.fillStyle = idx % 2 === 0 ? '#14532d' : '#166534';
      ctx.beginPath();
      ctx.moveTo(tx, 206 - h);
      ctx.lineTo(tx - 34, 206);
      ctx.lineTo(tx + 34, 206);
      ctx.closePath();
      ctx.fill();

      // Sneh na stromčeku
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.beginPath();
      ctx.moveTo(tx, 206 - h);
      ctx.lineTo(tx - 15, 206 - h + 32);
      ctx.lineTo(tx + 15, 206 - h + 32);
      ctx.closePath();
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
