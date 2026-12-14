// Fondos, props y texturas de efectos generados por código (reemplazables vía manifest.json).
import { makeCanvas, r, px, rng, mix, vgrad, fillPoly, fillCircle } from './Pixel.js';

import { buildFlame } from './Firelight.js';
import { cottage, horizon, forestLight, tracery, templeLight } from './Scenery.js';

const add = (scene, key, c) => { if (!scene.textures.exists(key)) scene.textures.addCanvas(key, c); };

// ——— Efectos ———
function glow(size, rgb) {
  const [c, g] = makeCanvas(size, size), h = size / 2, gr = g.createRadialGradient(h, h, 0, h, h, h);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},0.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
function fogTex() {
  const [c, g] = makeCanvas(256, 128), R = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = R() * 256, y = 20 + R() * 90, rad = 24 + R() * 30;
    for (const dx of [-256, 0, 256]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2); }
  }
  return c;
}
function vignetteTex() {
  const [c, g] = makeCanvas(480, 270), gr = g.createRadialGradient(240, 135, 70, 240, 135, 300);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.95)'); g.fillStyle = gr; g.fillRect(0, 0, 480, 270); return c;
}
function shadowTex() { const [c, g] = makeCanvas(24, 8); g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.ellipse(12, 4, 11, 3.5, 0, 0, 7); g.fill(); return c; }
function sparkTex() { const [c, g] = makeCanvas(4, 4); r(g, 1, 0, 2, 4, '#fff'); r(g, 0, 1, 4, 2, '#fff'); return c; }
function dotTex() { const [c, g] = makeCanvas(2, 2); r(g, 0, 0, 2, 2, '#fff'); return c; }

// ——— Casa ———
function drawWoodFloor(g, R) {
  // suelo
  for (let y = 96, i = 0; y < 270; y += 14, i++) {
    r(g, 0, y, 480, 14, i % 2 ? '#62432b' : '#6a4a31'); r(g, 0, y, 480, 1, '#4a3220');
    for (let x = (i * 53) % 90; x < 480; x += 70 + Math.floor(R() * 60)) r(g, x, y, 1, 14, '#4a3220');
    for (let k = 0; k < 18; k++) px(g, R() * 480, y + R() * 14, R() < 0.5 ? '#755538' : '#563a25');
  }
  vgrad(g, 0, 96, 480, 14, '#1a0f08', '#3d2a1e', 8); // sombra de la pared
}

function drawHome() {
  const [c, g] = makeCanvas(480, 270), R = rng(3);
  // pared
  r(g, 0, 0, 480, 96, '#3d2a1e');
  for (let x = 0; x < 480; x += 12) { r(g, x, 0, 1, 96, '#2e1f15'); if (R() < 0.5) r(g, x + 1, 0, 11, 96, '#41301f'); }
  r(g, 0, 0, 480, 9, '#2a1b12'); r(g, 0, 84, 480, 12, '#523824'); r(g, 0, 84, 480, 2, '#6a4a30'); r(g, 0, 94, 480, 2, '#2a1b12');
  drawWoodFloor(g, R);
  // alfombra
  r(g, 170, 158, 160, 80, '#a0782c'); r(g, 173, 161, 154, 74, '#6e2433');
  for (let x = 176; x < 326; x += 10) r(g, x, 164, 2, 68, '#8a3345');
  r(g, 190, 178, 120, 38, '#7a2a3a'); r(g, 192, 180, 116, 34, '#6e2433'); r(g, 236, 190, 28, 14, '#a0782c'); r(g, 240, 193, 20, 8, '#6e2433');
  // Marco de la ventana
  r(g, 326, 12, 70, 62, '#2a1a10');
  r(g, 322, 72, 78, 6, '#6a4a30');
  // chimenea
  r(g, 194, 20, 72, 70, '#5b5560'); for (let y = 24; y < 86; y += 10) for (let x = 196 + ((y / 10) % 2) * 6; x < 264; x += 12) { r(g, x, y, 11, 9, '#6c6672'); r(g, x, y + 8, 11, 1, '#46414c'); }
  r(g, 190, 14, 80, 8, '#7a5a3a'); r(g, 206, 40, 48, 50, '#1a0f0a'); r(g, 214, 70, 32, 16, '#3a2410');
  // librero
  r(g, 26, 10, 88, 78, '#4a2f1b'); r(g, 30, 14, 80, 70, '#2a190d');
  [14, 36, 58, 80].forEach(y => r(g, 28, y, 84, 3, '#6a4a30'));
  [[17, 36], [39, 58], [61, 80]].forEach(([y0, y1]) => { let x = 32; while (x < 106) { const w = 3 + Math.floor(R() * 4), h = (y1 - y0) - 6 - Math.floor(R() * 6); r(g, x, y1 - h - 1, w, h, ['#7a2236', '#3a5a6a', '#8a6a2a', '#4a3a6a', '#5a6a3a'][Math.floor(R() * 5)]); x += w + 1; } });
  // cama
  r(g, 34, 100, 74, 90, '#3f2615'); r(g, 36, 102, 70, 12, '#2c1a0d'); r(g, 38, 114, 66, 74, '#c9b99a'); r(g, 48, 116, 46, 18, '#efe6d0'); r(g, 50, 118, 42, 14, '#f8f0de');
  r(g, 38, 138, 66, 50, '#5c8196'); for (let y = 142; y < 186; y += 8) r(g, 38, y, 66, 2, '#6d93a8'); r(g, 38, 138, 66, 3, '#7aa0b4'); r(g, 36, 188, 70, 4, '#2c1a0d');
  // mesa
  r(g, 258, 162, 90, 40, '#5a3a22'); r(g, 256, 160, 94, 28, '#7a5532'); r(g, 256, 160, 94, 3, '#9a7042'); r(g, 258, 188, 90, 14, '#3f2615');
  r(g, 266, 202, 6, 8, '#2c1a0d'); r(g, 334, 202, 6, 8, '#2c1a0d');
  r(g, 270, 164, 18, 14, '#2a1a10'); r(g, 272, 166, 14, 10, '#e8dcc0'); r(g, 274, 168, 4, 5, '#7a5a40'); r(g, 279, 168, 4, 5, '#a07a58'); r(g, 276, 172, 6, 3, '#4a6a5a'); // foto
  r(g, 304, 166, 18, 14, '#e8dcc0'); r(g, 306, 169, 14, 1, '#7a6a50'); r(g, 306, 172, 11, 1, '#7a6a50'); r(g, 306, 175, 13, 1, '#7a6a50'); r(g, 316, 176, 4, 4, '#7a2236'); // carta
  r(g, 332, 164, 6, 12, '#e8dcc0'); r(g, 333, 160, 4, 4, '#ffb040'); px(g, 334, 158, '#ffe080'); // vela
  // escritorio con diario
  r(g, 124, 134, 48, 38, '#4a3020'); r(g, 122, 132, 52, 22, '#6a4a2e'); r(g, 122, 132, 52, 2, '#8a6640');
  r(g, 132, 136, 30, 16, '#5a1a2a'); r(g, 134, 138, 12, 12, '#e8c874'); r(g, 148, 138, 12, 12, '#d8b864'); r(g, 146, 136, 2, 16, '#3a0e18');
  // puerta
  r(g, 218, 240, 44, 30, '#1c110a'); r(g, 222, 244, 36, 26, '#4a2f1b'); for (let x = 226; x < 258; x += 8) r(g, x, 244, 1, 26, '#34200f'); r(g, 252, 256, 3, 3, '#e8c874');
  r(g, 214, 236, 52, 6, '#2a1b12');
  g.save(); g.globalAlpha = 0.18; fillPoly(g, [[222, 244], [258, 244], [290, 270], [190, 270]], '#ffd890'); g.restore();
  // barril y planta
  r(g, 416, 200, 30, 34, '#5a3a22'); r(g, 416, 206, 30, 3, '#2a1a10'); r(g, 416, 224, 30, 3, '#2a1a10'); r(g, 420, 200, 22, 4, '#3a2412'); r(g, 422, 196, 18, 6, '#2a1a10');
  r(g, 58, 220, 22, 20, '#7a4a2a'); r(g, 56, 218, 26, 4, '#8a5a34'); [[60, 204], [66, 198], [72, 206], [64, 210], [70, 212]].forEach(([x, y]) => r(g, x, y, 4, 14, '#3f7a3c')); [[62, 202], [68, 196]].forEach(([x, y]) => r(g, x, y, 2, 4, '#5aa84c'));
  cottage(g);
  return c;
}

function bedTeo() {
  const [c, g] = makeCanvas(40, 44);
  r(g, 6, 0, 28, 14, '#efe6d0'); r(g, 12, 3, 16, 12, '#f0c4a0'); r(g, 11, 1, 18, 7, '#5a3b26'); r(g, 9, 6, 4, 5, '#5a3b26'); r(g, 27, 6, 4, 5, '#5a3b26');
  r(g, 15, 9, 3, 2, '#2a180e'); r(g, 22, 9, 3, 2, '#2a180e'); r(g, 18, 13, 4, 1, '#d19b78'); r(g, 13, 12, 3, 1, '#e08a8a'); r(g, 24, 12, 3, 1, '#e08a8a');
  r(g, 2, 16, 36, 28, '#5c8196'); r(g, 2, 16, 36, 4, '#7aa0b4'); for (let y = 24; y < 44; y += 8) r(g, 2, y, 36, 2, '#6d93a8');
  r(g, 6, 18, 8, 6, '#9aa1ae'); // brazo
  return c;
}

// ——— Bosque ———
function drawDistantTrees(g, P, W, R) {
  // troncos lejanos (estilo de la referencia: columnas enormes)
  for (let x = -10; x < W; x += 80 + R() * 70) {
    const tw = 26 + R() * 34, col = mix(P.trunkFar, P.skyBot, 0.25 + R() * 0.25);
    r(g, x, 0, tw, 196, col); r(g, x - 6, 186, tw + 12, 10, col);
    for (let k = 0; k < 9; k++) r(g, x + R() * tw, 0, 1 + (R() < 0.3 ? 1 : 0), 196, mix(col, '#000000', 0.15 + R() * 0.15));
    for (let k = 0; k < 4; k++) r(g, x + R() * tw, 0, 1, 196, mix(col, '#ffffff', 0.12));
  }
  if (P.canopy) { // follaje natural en lo alto
    for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * 46, rad = 10 + R() * 22; fillCircle(g, x, y, rad, mix(P.canopy, '#1c3a1c', R() * 0.6)); if (R() < 0.5) fillCircle(g, x - 3, y - 3, rad * 0.6, mix(P.canopy, '#c8e870', 0.25)); }
  }
}

function drawForest(P, seed) {
  const W = 960, H = 270, [c, g] = makeCanvas(W, H), R = rng(seed);
  vgrad(g, 0, 0, W, 190, P.skyTop, P.skyBot, 28);
  // montañas
  [[P.mtn2, 150, 38, 0.011], [P.mtn1, 168, 30, 0.017]].forEach(([col, base, amp, f], k) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 190);
    for (let x = 0; x <= W; x += 4) g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x * f + k * 2)) - amp * 0.5 * Math.sin(x * f * 2.7 + k) - 8);
    g.lineTo(W, 190); g.closePath(); g.fill();
  });
  horizon(g, P.flowers);
  drawDistantTrees(g, P, W, R);
  // niebla baja del horizonte
  for (let i = 0; i < 40; i++) { g.globalAlpha = (i / 40) * 0.75; r(g, 0, 150 + i, W, 1, P.fogLow); } g.globalAlpha = 1;
  // suelo
  vgrad(g, 0, 186, W, 84, P.ground1, P.ground2, 14);
  r(g, 0, 184, W, 3, mix(P.ground1, '#000', 0.25));
  for (let x = 0; x < W; x += 3 + R() * 6) { const y = 188 + R() * 80; r(g, x, y, 1, 2 + R() * 3, mix(P.grass, '#000', R() * 0.4)); }
  for (let i = 0; i < 160; i++) px(g, R() * W, 190 + R() * 78, mix(P.grass, '#ffffff', R() * 0.25));
  // sendero
  for (let x = 0; x < W; x++) { const y = 214 + Math.sin(x * 0.012) * 8; r(g, x, y - 12, 1, 26, mix(P.path, P.ground1, 0.15)); if (R() < 0.35) px(g, x, y - 12 + R() * 26, mix(P.path, '#000', 0.2)); }
  // montículos
  [[40, 188, 50, 12], [210, 186, 70, 10], [460, 188, 60, 11], [640, 187, 80, 12], [880, 188, 60, 10]].forEach(([x, y, w, h]) => { g.fillStyle = mix(P.ground1, '#000', 0.35); g.beginPath(); g.ellipse(x, y + h * 0.4, w, h, 0, Math.PI, 0); g.fill(); });
  if (P.flowers) for (let i = 0; i < 46; i++) { const x = R() * W, y = 196 + R() * 66, col = ['#ffe08a', '#fff', '#ff9ec0', '#b8a0ff'][Math.floor(R() * 4)]; r(g, x, y, 2, 2, col); px(g, x + 1, y + 2, '#3f7a3c'); }
  forestLight(g, P.flowers);
  // claro de la entidad (círculo de piedra)
  g.save(); g.strokeStyle = P.circle; g.lineWidth = 2; g.beginPath(); g.ellipse(560, 232, 60, 16, 0, 0, 7); g.stroke();
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; r(g, 560 + Math.cos(a) * 60 - 2, 232 + Math.sin(a) * 16 - 2, 4, 4, P.circle); }
  g.restore();
  return c;
}

function treeTex(seed) {
  const [c, g] = makeCanvas(72, 220), R = rng(seed);
  // tronco retorcido: ancho que oscila
  for (let y = 0; y < 214; y++) {
    const t = y / 214, w = 12 + t * t * 14 + Math.sin(y * 0.06 + seed) * 3, cx = 36 + Math.sin(y * 0.045 + seed) * 7 * (1 - t * 0.5);
    r(g, cx - w, y, w * 2, 1, '#6a5a50'); r(g, cx - w, y, 3, 1, '#4a3c36'); r(g, cx + w - 4, y, 4, 1, '#8a766a');
    for (const offset of [-0.6, -0.2, 0.32, 0.66]) {
      const line = cx + offset * w + Math.sin(y * 0.12 + offset * 8) * 2;
      r(g, line, y, 2, 1, '#483535');
      px(g, line + 2, y, '#947058');
    }
    if (R() < 0.5) px(g, cx - w + 3 + R() * (w * 2 - 6), y, '#3a2e2a');
  }
  // raíces
  [[-1, 0], [1, 0]].forEach(([s]) => { for (let i = 0; i < 18; i++) r(g, 36 + s * (20 + i), 205 + i * 0.4, 2, 10 - i * 0.4, '#5a4a40'); });
  r(g, 14, 206, 44, 8, '#5a4a40');
  // ramas torcidas
  [[26, 60, -1], [48, 100, 1], [28, 140, -1]].forEach(([x, y, s]) => { for (let i = 0; i < 20; i++) r(g, x + s * i, y - Math.floor(i * 0.7), 3, 3, '#6a5a50'); });
  // nudos
  [[30, 80], [42, 150], [34, 40]].forEach(([x, y]) => { r(g, x, y, 6, 8, '#3a2e2a'); r(g, x + 1, y + 1, 4, 6, '#241c1a'); });
  return c;
}
function thornTex() {
  const [c, g] = makeCanvas(40, 110), R = rng(4);
  for (let i = 0; i < 26; i++) {
    let x = 4 + R() * 30, y = R() * 108; const dir = R() < 0.5 ? -1 : 1, len = 18 + R() * 40;
    for (let k = 0; k < len; k++) { x += dir * (R() * 1.2); y += (R() - 0.5) * 2.2; r(g, x, y, 3, 3, R() < 0.2 ? '#4a1a50' : '#1a0a22'); if (k % 7 === 0) { r(g, x + 3, y - 2, 2, 2, '#7a2a6a'); r(g, x - 2, y + 2, 2, 2, '#7a2a6a'); } }
  }
  for (let i = 0; i < 12; i++) r(g, 6 + R() * 28, R() * 106, 2, 2, '#b388ff');
  return c;
}
function ruinTex() {
  const [c, g] = makeCanvas(130, 96), R = rng(8);
  const pil = (x, h) => { r(g, x, 96 - h, 20, h, '#6e6a78'); r(g, x, 96 - h, 3, h, '#8a8696'); r(g, x + 17, 96 - h, 3, h, '#4a4654'); for (let k = 0; k < 14; k++) r(g, x + R() * 18, 96 - h + R() * h, 2, 2, '#3f6a46'); r(g, x - 3, 96 - h, 26, 5, '#7e7a8a'); r(g, x - 3, 90, 26, 6, '#5a5666'); };
  pil(8, 74); pil(100, 58); r(g, 20, 20, 98, 10, '#6e6a78'); r(g, 20, 20, 98, 2, '#8a8696'); r(g, 20, 28, 98, 3, '#4a4654');
  r(g, 44, 54, 42, 40, '#58546a'); r(g, 44, 54, 42, 3, '#7a768c'); // lápida
  for (let k = 0; k < 4; k++) r(g, 50 + k * 9, 62 + (k % 2) * 6, 3, 12, '#b388ff');
  r(g, 52, 84, 26, 3, '#3f6a46');
  return c;
}
function wispTex() { const [c, g] = makeCanvas(14, 14); fillCircle(g, 7, 7, 5, '#ffd878'); fillCircle(g, 7, 7, 3, '#fff6d0'); px(g, 6, 6, '#fff'); return c; }

// ——— Santuario ———
function drawStoneFloor(g, R) {
  // suelo
  for (let y = 122; y < 270; y += 20) for (let x = 0; x < 480; x += 20) r(g, x, y, 20, 20, ((x + y - 122) / 20) % 2 ? '#30334a' : '#282a3d');
  for (let i = 0; i < 160; i++) px(g, R() * 480, 122 + R() * 148, '#3d4160');
  r(g, 0, 118, 480, 6, '#14152a');
}

function drawSanct() {
  const [c, g] = makeCanvas(480, 270), R = rng(21);
  r(g, 0, 0, 480, 122, '#23253a');
  for (let y = 0; y < 122; y += 12) for (let x = ((y / 12) % 2) * 12; x < 480; x += 24) { r(g, x, y, 23, 11, R() < 0.5 ? '#2b2d44' : '#2f3250'); r(g, x, y + 10, 23, 1, '#171829'); }
  // arcos góticos con vitral
  [60, 200, 340].forEach((x) => {
    const w = 80, top = 14;
    // El recorte cierra el arco implícitamente. El borde inferior queda sin trazo.
    g.save();
    g.beginPath();
    g.moveTo(x, 118);
    g.lineTo(x, 60);
    g.quadraticCurveTo(x, top + 8, x + w / 2, top - 4);
    g.quadraticCurveTo(x + w, top + 8, x + w, 60);
    g.lineTo(x + w, 118);
    g.strokeStyle = '#686494';
    g.lineWidth = 5;
    g.stroke();
    g.clip();
    vgrad(g, x, 0, w, 120, '#5a2ca0', '#1c1236', 14);
    for (let k = 0; k < 7; k++) r(g, x + k * 12, 0, 1, 120, '#120a22'); for (let k = 0; k < 5; k++) r(g, x, 20 + k * 20, w, 1, '#120a22');
    for (let k = 0; k < 14; k++) r(g, x + R() * w, R() * 110, 8, 8, ['#7c4dff', '#4a6ad8', '#a53a8a'][Math.floor(R() * 3)] + '88');
    tracery(g, x + 40);
    g.restore();

  });
  drawStoneFloor(g, R);
  // alfombra
  r(g, 196, 124, 88, 146, '#a0782c'); r(g, 199, 124, 82, 146, '#6a1f33'); for (let y = 130; y < 270; y += 12) r(g, 205, y, 70, 2, '#8a2f45');
  // balaustradas que cierran el altar
  [[22, 188], [284, 458]].forEach(([a, b]) => { r(g, a, 120, b - a, 12, '#4a4e6a'); r(g, a, 120, b - a, 3, '#6a6e8c'); for (let x = a + 6; x < b - 4; x += 14) { r(g, x, 132, 6, 12, '#3a3e58'); r(g, x, 132, 2, 12, '#565a78'); } r(g, a, 144, b - a, 4, '#2a2d44'); });
  // círculo de runas
  g.strokeStyle = '#5a2ca0'; g.lineWidth = 2; g.beginPath(); g.ellipse(240, 204, 62, 22, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(240, 204, 44, 15, 0, 0, 7); g.stroke();
  for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, x = 240 + Math.cos(a) * 53, y = 204 + Math.sin(a) * 18.5; r(g, x - 2, y - 2, 4, 4, '#7c4dff'); r(g, x - 1, y - 4, 2, 2, '#b388ff'); }
  // columnas
  [[40, 186], [150, 186], [320, 186], [430, 186]].forEach(([x, y]) => { r(g, x - 9, y - 126, 18, 126, '#3f4363'); r(g, x - 9, y - 126, 4, 126, '#5a5f84'); r(g, x + 5, y - 126, 4, 126, '#2a2d44'); r(g, x - 13, y - 130, 26, 8, '#565a78'); r(g, x - 13, y - 6, 26, 8, '#565a78'); r(g, x - 11, y + 2, 22, 4, '#2a2d44'); });
  templeLight(g);
  // pared superior sombra
  for (let i = 0; i < 22; i++) { g.globalAlpha = (i / 22) * 0.6; r(g, 0, 100 + i, 480, 1, '#0e0f1e'); } g.globalAlpha = 1;
  return c;
}
function altarTex() {
  const [c, g] = makeCanvas(76, 44);
  r(g, 8, 14, 60, 30, '#4a4e6a'); r(g, 8, 14, 60, 4, '#7a7ea0'); r(g, 12, 18, 52, 22, '#2e3150'); for (let k = 0; k < 6; k++) r(g, 18 + k * 8, 22, 3, 12, '#7c4dff');
  [[10, 2], [62, 2]].forEach(([x, y]) => { r(g, x, y + 6, 4, 8, '#e8dcc0'); r(g, x, y, 4, 2, '#ffb040'); px(g, x + 1, y - 2, '#ffe080'); });
  r(g, 30, 4, 16, 10, '#1a0a30'); r(g, 34, 6, 8, 6, '#b388ff'); // cuenco de oscuridad
  return c;
}
function mirrorTex(kind) {
  const [c, g] = makeCanvas(34, 54);
  r(g, 0, 0, 34, 54, '#3a2a14'); r(g, 2, 2, 30, 50, '#c8a850'); r(g, 4, 4, 26, 46, kind === 'veil' ? '#0e0a14' : '#6e7ca8');
  if (kind === 'veil') { r(g, 2, 2, 30, 50, '#1a1426'); for (let y = 6; y < 52; y += 6) r(g, 4, y, 26, 1, '#2a2040'); r(g, 12, 20, 10, 10, '#3a2a60'); r(g, 14, 22, 6, 6, '#5a2ca0'); }
  else { vgrad(g, 4, 4, 26, 46, '#9aa8d4', '#4a5688', 8); r(g, 8, 8, 2, 22, '#d8e0ff'); r(g, 12, 8, 1, 10, '#d8e0ff'); r(g, 12, 30, 12, 16, '#2a3050'); r(g, 14, 22, 8, 10, '#2a3050'); r(g, 15, 24, 2, 1, '#b388ff'); r(g, 19, 24, 2, 1, '#b388ff'); }
  r(g, 10, 52, 14, 2, '#2a1a0a');
  return c;
}
function sealTex() {
  const [c, g] = makeCanvas(100, 28), R = rng(5);
  r(g, 0, 10, 100, 8, '#3a1a70'); r(g, 0, 12, 100, 4, '#7c4dff'); r(g, 0, 13, 100, 2, '#d8c0ff');
  for (let x = 6; x < 100; x += 14) { r(g, x, 4, 4, 4, '#b388ff'); r(g, x + 2, 18 + (R() * 4 | 0), 3, 5, '#9a6cff'); r(g, x - 2, 2, 2, 2, '#e8d8ff'); }
  return c;
}
function pillarTex() { const [c, g] = makeCanvas(14, 30); r(g, 0, 0, 14, 30, '#3f4363'); r(g, 0, 0, 3, 30, '#5a5f84'); r(g, 3, 0, 8, 4, '#565a78'); return c; }
function torchTex() { const [c, g] = makeCanvas(10, 24); r(g, 3, 10, 4, 14, '#3a2a1a'); r(g, 1, 8, 8, 3, '#5a4a30'); r(g, 3, 2, 4, 7, '#7c4dff'); r(g, 4, 0, 2, 6, '#d8c0ff'); return c; }
function lampTex() { const [c, g] = makeCanvas(6, 10); r(g, 2, 3, 2, 7, '#3a2a1a'); r(g, 1, 0, 4, 4, '#ffb040'); r(g, 2, 0, 2, 2, '#ffe080'); return c; }

export const FOREST_NATURAL = { skyTop: '#6e7fb8', skyBot: '#f2b46a', mtn1: '#7d6c93', mtn2: '#9a86a8', trunkFar: '#5b4a3a', canopy: '#3f7a3c', fogLow: '#f6d49a',
  ground1: '#4a7a3a', ground2: '#2f5a2c', grass: '#6aa84c', path: '#a8825a', flowers: true, circle: '#9a9080' };
export const FOREST_VIOLET = { skyTop: '#2a1650', skyBot: '#8a46c8', mtn1: '#5a2f90', mtn2: '#7a44b4', trunkFar: '#5b2f86', canopy: null, fogLow: '#7a3fb0',
  ground1: '#4a1f45', ground2: '#220e28', grass: '#7a3a70', path: '#5a2a58', flowers: false, circle: '#b388ff' };

export function buildMenuArt(scene) {
  add(scene, 'glow_violet', glow(64, '150,90,255'));
  add(scene, 'vignette', vignetteTex());
  add(scene, 'spark', sparkTex());
  add(scene, 'dot', dotTex());
  if (!scene.textures.exists('bg_forest_b')) add(scene, 'bg_forest_b', drawForest(FOREST_VIOLET, 32));
}

export function buildWorldArt(scene) {
  buildFlame(scene);
  add(scene, 'glow_gold', glow(64, '255,200,110'));
  add(scene, 'glow_white', glow(64, '255,255,255'));
  add(scene, 'fog', fogTex());
  add(scene, 'shadow', shadowTex());
  if (!scene.textures.exists('bg_home')) add(scene, 'bg_home', drawHome());
  if (!scene.textures.exists('bg_forest_a')) add(scene, 'bg_forest_a', drawForest(FOREST_NATURAL, 31));
  if (!scene.textures.exists('bg_sanct')) add(scene, 'bg_sanct', drawSanct());
  add(scene, 'teo_bed', bedTeo()); add(scene, 'tree_a', treeTex(1)); add(scene, 'tree_b', treeTex(5)); add(scene, 'tree_c', treeTex(9));
  add(scene, 'thorns', thornTex()); add(scene, 'ruin', ruinTex()); add(scene, 'wisp', wispTex());
  add(scene, 'altar', altarTex()); add(scene, 'mirror', mirrorTex('glass')); add(scene, 'mirror_veil', mirrorTex('veil')); add(scene, 'seal', sealTex());
  add(scene, 'pillar', pillarTex()); add(scene, 'torch', torchTex()); add(scene, 'lamp', lampTex());
}
