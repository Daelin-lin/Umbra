// Detalles dibujados una vez por fondo. Cada zona usa su propia semilla.
import { fillCircle, fillPoly, px, r, rng, vgrad } from './Pixel.js';

export const FOREST_TREES = [
  [70, 196, 'tree_a'],
  [190, 190, 'tree_b'],
  [330, 198, 'tree_c'],
  [455, 192, 'tree_a'],
  [640, 196, 'tree_b'],
  [770, 190, 'tree_c'],
  [895, 197, 'tree_a'],
];

function halo(g, x, y, size, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, size);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  g.fillStyle = light;
  g.fillRect(x - size, y - size, size * 2, size * 2);
}

function diamond(g, x, y, w, h, color) {
  fillPoly(
    g,
    [
      [x, y - h],
      [x + w, y],
      [x, y + h],
      [x - w, y],
    ],
    color,
  );
}

function moonWindow(g) {
  const random = rng(79);
  // Noche tras los cristales. Los travesaños quedan delante de la luna.
  vgrad(g, 330, 16, 62, 54, '#182254', '#8b9fee', 14);
  for (let i = 0; i < 32; i++) px(g, 331 + random() * 59, 17 + random() * 40, '#d7edff');
  halo(g, 377, 30, 14, '#badaff88');
  fillCircle(g, 377, 30, 7, '#ffecc1');
  fillCircle(g, 380, 28, 6, '#46588e');
  for (let x = 330; x < 392; x += 5) {
    const top = 47 + Math.floor(random() * 13);
    fillPoly(
      g,
      [
        [x, 70],
        [x + 2, top],
        [x + 5, 70],
      ],
      '#272344',
    );
  }
  r(g, 359, 16, 4, 54, '#251a1a');
  r(g, 330, 41, 62, 4, '#251a1a');
  r(g, 324, 72, 74, 1, '#ccb098');
  for (const x of [334, 364]) {
    fillPoly(
      g,
      [
        [x, 78],
        [x + 24, 78],
        [x + 57, 192],
        [x + 23, 192],
      ],
      '#adcbff20',
    );
  }
}

export function cottage(g) {
  moonWindow(g);
  const random = rng(172);
  // Leña y brasas, incluso en las escenas sin animación.
  for (const y of [44, 54, 64, 74]) {
    for (let x = 207; x < 250; x += 11) r(g, x, y, 10, 9, '#301820');
  }
  for (let i = 0; i < 45; i++) r(g, 211 + random() * 34, 80 + random() * 7, 3, 1, '#da5129');
  halo(g, 230, 78, 36, '#ff681b72');
  for (const [x, y, w] of [
    [36, 192, 74],
    [124, 172, 52],
    [257, 203, 94],
    [416, 234, 30],
    [58, 240, 22],
  ]) {
    fillPoly(
      g,
      [
        [x, y],
        [x + w, y],
        [x + w + 8, y + 6],
        [x - 6, y + 6],
      ],
      '#190e1d55',
    );
  }
  for (let x = 180; x <= 321; x += 10) {
    diamond(g, x, 230, 4, 3, '#d79857');
    r(g, x, 238, 2, 3, '#c69055');
  }
  for (let y = 140; y <= 147; y += 3) {
    r(g, 136, y, 8, 1, '#965635');
    r(g, 150, y, 6, 1, '#965635');
  }
  for (const x of [425, 437]) r(g, x, 205, 1, 28, '#31172788');
  for (const x of [0, 119, 286, 468]) {
    r(g, x, 0, 6, 96, '#231322');
    r(g, x + 6, 8, 2, 78, '#97634360');
  }
}

export function horizon(g, warm) {
  const random = rng(370);
  const x = warm ? 236 : 235;
  const y = warm ? 90 : 62;
  halo(g, x, y, 96, warm ? '#ffdf8cb0' : '#b485ff77');
  fillCircle(g, x, y, 16, warm ? '#fff0b5' : '#dabfff');
  if (!warm) fillCircle(g, x + 6, y - 4, 14, '#513684');
  for (let i = 0; i < 160; i++) {
    const left = random() * 960;
    const top = random() * 105;
    px(g, left, top, warm ? '#fff7d588' : '#efe2ff');
  }
  conifers(g, warm, random);
}

function conifers(g, warm, random) {
  // Dos planos de coníferas graduados por distancia.
  const palette = warm ? ['#996c7855', '#59476077'] : ['#41246e80', '#261944a0'];
  for (const layer of [0, 1]) {
    const color = palette[layer];
    for (let x = 0; x < 960; x += 9 + random() * 16) {
      const top = Math.round(95 + layer * 24 + random() * 40);
      for (let j = 0; j < 4; j++) {
        const w = 5 + j * 3,
          y = top + j * 12;
        fillPoly(
          g,
          [
            [x, y],
            [x - w, y + 30],
            [x + w, y + 30],
          ],
          color,
        );
      }
    }
  }
}

export function forestLight(g, warm) {
  const random = rng(503);
  const color = warm ? '#fff0ad' : '#c0a1ff';
  for (const x of [85, 251, 432, 614, 787, 954]) {
    const beam = g.createLinearGradient(0, 0, 0, 218);
    beam.addColorStop(0, color + '08');
    beam.addColorStop(0.58, color + '36');
    beam.addColorStop(1, color + '00');
    fillPoly(
      g,
      [
        [x, 0],
        [x + 26, 0],
        [x - 45, 218],
        [x - 118, 218],
      ],
      beam,
    );
    fillPoly(
      g,
      [
        [x + 32, 0],
        [x + 36, 0],
        [x - 26, 207],
        [x - 38, 207],
      ],
      beam,
    );
  }
  for (const [x] of FOREST_TREES) {
    fillPoly(
      g,
      [
        [x - 20, 191],
        [x + 19, 191],
        [x - 33, 235],
        [x - 60, 235],
      ],
      '#18103629',
    );
  }
  for (let i = 0; i < 380; i++) {
    const x = random() * 960,
      y = 203 + Math.sin(x * 0.012) * 8 + random() * 24;
    r(g, x, y, 2 + random() * 5, 1, i % 2 ? color + '40' : '#190e3440');
  }
  for (let x = 0; x < 960; x += 2 + random() * 5) {
    const y = 259 + Math.sin(x / 21) * 5 + random() * 10;
    const ink = warm ? '#172e27' : '#180e35';
    fillPoly(
      g,
      [
        [x - 4, y - 6],
        [x + 1, y],
        [x + 5, y - 10],
        [x + 4, 270],
        [x - 3, 270],
      ],
      ink,
    );
    px(g, x + 4, y - 9, color + '90');
  }
}

export function tracery(g, x) {
  const y = 49;
  halo(g, x, y, 38, '#b59bffac');
  fillCircle(g, x, y, 26, '#151331');
  fillCircle(g, x, y, 24, '#5742aa');
  for (let i = 0; i < 12; i++) {
    g.save();
    g.translate(x, y);
    g.rotate((i * Math.PI) / 6);
    diamond(g, 0, 14, 4, 11, '#201640');
    diamond(g, 0, 14, 3, 9, ['#efb9fa', '#91deff', '#c0a0ff'][i % 3]);
    g.restore();
  }
  diamond(g, x, y, 7, 10, '#28133c');
  diamond(g, x, y, 5, 8, '#ffe8ba');
  for (const dx of [-24, -12, 0, 12, 24]) {
    const top = y + 30 - Math.abs(dx) / 4;
    r(g, x + dx - 3, top, 7, 116 - top, '#715ddd');
    diamond(g, x + dx, top + 10, 3, 9, '#b1caff');
  }
}

export function templeLight(g) {
  for (const x of [100, 240, 380]) {
    const shift = (240 - x) * 0.36;
    const gradient = g.createLinearGradient(0, 55, 0, 226);
    gradient.addColorStop(0, '#c3dfff52');
    gradient.addColorStop(1, '#a399ff00');
    for (const dx of [-18, 0, 18]) {
      const base = x + dx + shift;
      fillPoly(
        g,
        [
          [x + dx - 5, 58],
          [x + dx + 5, 58],
          [base + 17, 225],
          [base - 17, 225],
        ],
        gradient,
      );
      diamond(g, base, 197 + dx / 2, 16, 5, '#aaafff30');
    }
  }
  for (const x of [40, 150, 320, 430]) {
    for (const y of [65, 69, 168, 172]) r(g, x - 10, y, 20, 2, '#8988b8');
    diamond(g, x, 91, 6, 14, '#222348');
    diamond(g, x, 91, 3, 9, '#ad97ff');
  }
  for (let y = 130; y < 270; y += 12) {
    for (const x of [202, 278]) diamond(g, x, y, 3, 4, '#d9af75');
  }
}
