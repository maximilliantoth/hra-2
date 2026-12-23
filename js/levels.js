// Definícia 10 domov (levelov) pre hru Grinch Stealth 3D.
// Legend pre mapu (grid):
// '#' = stena (wall)
// '.' = podlaha (floor)
// 'D' = vchodové dvere / únik (exit door)
// 'G' = darček (gift)
// 'T' = vianočný stromček (prekážka a úkryt)
// 'B' = nábytok / krabica (úkryt, dá sa okolo neho obísť)

export const MAP_POSITIONS = [
  { x: 11, y: 80 }, // Dom 1
  { x: 31, y: 57 }, // Dom 2
  { x: 49, y: 78 }, // Dom 3
  { x: 70, y: 52 }, // Dom 4
  { x: 90, y: 67 }, // Dom 5
  { x: 82, y: 26 }, // Dom 6
  { x: 60, y: 33 }, // Dom 7
  { x: 46, y: 22 }, // Dom 8
  { x: 28, y: 28 }, // Dom 9
  { x: 12, y: 26 }, // Dom 10
];

export const LEVELS = [
  {
    id: 1,
    name: 'Dom 1 — Malá chatka',
    desc: 'Ľahký úvod: drevená chata s výhľadom na les. Stráži to 1 pomalý muž.',
    style: 'wood',
    view: 'forest',
    wallColor: 0xe2e8f0,
    floorColor: 0x7c5c43,
    targetTime: 40,
    grid: [
      '#######',
      '#G.T.G#',
      '#..B..#',
      '#.....#',
      '#G...##',
      '###D###',
    ],
    guards: [
      { type: 'man', path: [[1, 3], [5, 3], [4, 3], [2, 3]], speed: 1.8, viewDist: 5.5, viewAngle: 0.72 },
    ],
  },
  {
    id: 2,
    name: 'Dom 2 — Susedova chalupa',
    desc: 'Drevená chalupa s výhľadom na hory. Doma je žena — použi stenu ako úkryt.',
    style: 'wood',
    view: 'mountains',
    wallColor: 0xfde68a,
    floorColor: 0x6b4f3a,
    targetTime: 50,
    grid: [
      '#########',
      '#G..#..G#',
      '#...#...#',
      '#.T...B.#',
      '#..#.#..#',
      '#G.#.#.G#',
      '####D####',
    ],
    guards: [
      { type: 'woman', path: [[3, 3], [5, 3]], speed: 2.1, viewDist: 6.0, viewAngle: 0.75 },
    ],
  },
  {
    id: 3,
    name: 'Dom 3 — Rodinný dom',
    desc: 'Tehlový dom v meste. Hliadkuje tu babka aj muž! Drž Shift.',
    style: 'brick',
    view: 'city',
    wallColor: 0xcbd5e1,
    floorColor: 0x785946,
    targetTime: 60,
    grid: [
      '#########',
      '#G.B.T.G#',
      '#..#.#..#',
      '#.......#',
      '#..#.#..#',
      '#G.B...G#',
      '####D####',
    ],
    guards: [
      { type: 'grandma', path: [[1, 1], [1, 5], [3, 3]], speed: 2.2, viewDist: 6.0, viewAngle: 0.76 },
      { type: 'man', path: [[7, 5], [7, 1], [5, 3]], speed: 2.2, viewDist: 6.0, viewAngle: 0.76 },
    ],
  },
  {
    id: 4,
    name: 'Dom 4 — Pekárova vila',
    desc: 'Luxusná biela vila so zlatými oknami pri jazere!',
    style: 'villa',
    view: 'lake',
    wallColor: 0xfecaca,
    floorColor: 0x6d4c41,
    targetTime: 65,
    grid: [
      '###########',
      '#G..#T#..G#',
      '#...#.#...#',
      '#.B..G..B.#',
      '#.#.###.#.#',
      '#G#.....#G#',
      '#####D#####',
    ],
    guards: [
      { type: 'woman', path: [[1, 1], [3, 1], [3, 2], [1, 2]], speed: 2.4, viewDist: 6.4, viewAngle: 0.78 },
      { type: 'grandma', path: [[9, 1], [7, 1], [7, 2], [9, 2]], speed: 2.3, viewDist: 6.2, viewAngle: 0.78 },
    ],
  },
  {
    id: 5,
    name: 'Dom 5 — Starostov dom',
    desc: 'Tehlový dom s výhľadom na zasnežené hory.',
    style: 'brick',
    view: 'mountains',
    wallColor: 0xbfdbfe,
    floorColor: 0x5c4033,
    targetTime: 75,
    grid: [
      '###########',
      '#G.T...B.G#',
      '#.##.#.##.#',
      '#..G.#.G..#',
      '#.##.#.##.#',
      '#G..B...BG#',
      '#####D#####',
    ],
    guards: [
      { type: 'man', path: [[1, 3], [4, 3]], speed: 2.6, viewDist: 6.5, viewAngle: 0.8 },
      { type: 'woman', path: [[6, 3], [9, 3]], speed: 2.6, viewDist: 6.5, viewAngle: 0.8 },
    ],
  },
  {
    id: 6,
    name: 'Dom 6 — Chata pod lesom',
    desc: 'Veľká drevená chata uprostred lesa. Traja obyvatelia!',
    style: 'wood',
    view: 'forest',
    wallColor: 0xd9f99d,
    floorColor: 0x6f4e37,
    targetTime: 85,
    grid: [
      '###########',
      '#G.#.T.#.G#',
      '#..#...#..#',
      '#.G..B..G.#',
      '#..#...#..#',
      '#G.B.T.B.G#',
      '#####D#####',
    ],
    guards: [
      { type: 'grandma', path: [[1, 1], [1, 5]], speed: 2.6, viewDist: 6.6, viewAngle: 0.8 },
      { type: 'man', path: [[9, 5], [9, 1]], speed: 2.6, viewDist: 6.6, viewAngle: 0.8 },
      { type: 'woman', path: [[4, 2], [6, 2], [6, 4], [4, 4]], speed: 2.5, viewDist: 6.2, viewAngle: 0.8 },
    ],
  },
  {
    id: 7,
    name: 'Dom 7 — Dvojkrídlový dom',
    desc: 'Priestranný tehlový dom s výhľadom na nočné mesto.',
    style: 'brick',
    view: 'city',
    wallColor: 0xfde68a,
    floorColor: 0x5d4037,
    targetTime: 95,
    grid: [
      '#############',
      '#G..#T.G#..G#',
      '#.#.#...#.#.#',
      '#G..B...B..G#',
      '#.#.##.##.#.#',
      '#...#...#...#',
      '#G..B...B..G#',
      '######D######',
    ],
    guards: [
      { type: 'man', path: [[1, 1], [3, 1], [3, 3], [1, 3]], speed: 2.7, viewDist: 6.8, viewAngle: 0.82 },
      { type: 'woman', path: [[11, 1], [9, 1], [9, 3], [11, 3]], speed: 2.7, viewDist: 6.8, viewAngle: 0.82 },
      { type: 'grandma', path: [[5, 5], [7, 5], [7, 6], [5, 6]], speed: 2.8, viewDist: 6.6, viewAngle: 0.82 },
    ],
  },
  {
    id: 8,
    name: 'Dom 8 — Zimný penzión',
    desc: 'Drevený penzión pri zamrznutom jazere. 4 strážcovia!',
    style: 'wood',
    view: 'lake',
    wallColor: 0xe9d5ff,
    floorColor: 0x4e342e,
    targetTime: 105,
    grid: [
      '#############',
      '#G.B.#G#.B.G#',
      '#..#.....#..#',
      '#G...T.T...G#',
      '#..#.###.#..#',
      '#G.#..G..#.G#',
      '#..B.....B..#',
      '######D######',
    ],
    guards: [
      { type: 'woman', path: [[1, 1], [1, 5], [2, 5], [2, 1]], speed: 2.8, viewDist: 7.0, viewAngle: 0.84 },
      { type: 'man', path: [[11, 1], [11, 5], [10, 5], [10, 1]], speed: 2.8, viewDist: 7.0, viewAngle: 0.84 },
      { type: 'grandma', path: [[4, 2], [8, 2]], speed: 2.9, viewDist: 6.8, viewAngle: 0.84 },
      { type: 'woman', path: [[4, 5], [8, 5]], speed: 2.9, viewDist: 6.6, viewAngle: 0.84 },
    ],
  },
  {
    id: 9,
    name: 'Dom 9 — Bohatá rezidencia',
    desc: 'Luxusná biela rezidencia so zlatými oknami nad mestom.',
    style: 'villa',
    view: 'city',
    wallColor: 0xfecdd3,
    floorColor: 0x54382c,
    targetTime: 120,
    grid: [
      '###############',
      '#G..#..T..#..G#',
      '#.#.#.G.G.#.#.#',
      '#G..B..#..B..G#',
      '#.##.###.###.##',
      '#G...#...#...G#',
      '#.#B...G...B#.#',
      '#..#...G...#..#',
      '#######D#######',
    ],
    guards: [
      { type: 'grandma', path: [[1, 1], [3, 1], [3, 3], [1, 3]], speed: 3.0, viewDist: 7.2, viewAngle: 0.85 },
      { type: 'man', path: [[13, 1], [11, 1], [11, 3], [13, 3]], speed: 3.0, viewDist: 7.2, viewAngle: 0.85 },
      { type: 'woman', path: [[5, 2], [9, 2]], speed: 3.0, viewDist: 7.2, viewAngle: 0.85 },
      { type: 'man', path: [[4, 6], [10, 6]], speed: 3.1, viewDist: 7.0, viewAngle: 0.85 },
    ],
  },
  {
    id: 10,
    name: 'Dom 10 — Veľký vianočný kaštieľ',
    desc: 'Finále! Luxusný biely kaštieľ so zlatými oknami a výhľadom na hory.',
    style: 'villa',
    view: 'mountains',
    wallColor: 0xfef08a,
    floorColor: 0x3e2723,
    targetTime: 140,
    grid: [
      '###############',
      '#G.T.#.G.#.T.G#',
      '#..#.#...#.#..#',
      '#G...B.G.B...G#',
      '##.#.#####.#.##',
      '#G.#...G...#.G#',
      '#..B.#.T.#.B..#',
      '#G...#...#...G#',
      '#######D#######',
    ],
    guards: [
      { type: 'man', path: [[1, 1], [1, 3], [2, 3], [2, 1]], speed: 3.2, viewDist: 7.4, viewAngle: 0.88 },
      { type: 'woman', path: [[13, 1], [13, 3], [12, 3], [12, 1]], speed: 3.2, viewDist: 7.4, viewAngle: 0.88 },
      { type: 'grandma', path: [[6, 1], [8, 1], [8, 2], [6, 2]], speed: 3.2, viewDist: 7.4, viewAngle: 0.88 },
      { type: 'woman', path: [[1, 5], [1, 7], [2, 7], [2, 5]], speed: 3.2, viewDist: 7.2, viewAngle: 0.88 },
      { type: 'man', path: [[13, 5], [13, 7], [12, 7], [12, 5]], speed: 3.2, viewDist: 7.2, viewAngle: 0.88 },
    ],
  },
];
