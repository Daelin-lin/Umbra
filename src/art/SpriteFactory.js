// Sprites pixel art generados por código (placeholders coherentes y REEMPLAZABLES).
// Hojas de personaje: Nira 36x51, Teo 16x24 por cuadro, 4 columnas x 4 filas.
//   columnas: 0 reposo · 1 paso A · 2 paso B · 3 reposo (respiración)
//   filas:    0 abajo  · 1 izquierda · 2 derecha · 3 arriba
// Entidad: 32x32 por cuadro, 2 cuadros (animación de reposo) por etapa.
import { drawNira } from './Nira.js';
import { makeCanvas, r, px, rng, drawMap } from './Pixel.js';
import { ICONS } from '../data/memories.js';

// ——— aspectos de los personajes (de las hojas de diseño de UMBRA) ———
export const NIRA = { top: 3, body: 6, legs: 4, skin: '#e8b894', skinSh: '#c98f6b', hair: '#2a1f3d', hairHi: '#4d3a78', eye: '#9b6bff', eyeDark: '#3a2060',
  jacket: '#4b5a3a', jacketSh: '#36422a', jacketHi: '#62744a', shirt: '#6b5a48', pants: '#2f3748', pantsSh: '#222a39', shoe: '#8c7a66', sole: '#e8dcc8',
  pack: '#6b4f33', packSh: '#4d3822', ponytail: true, scarf: null, rip: true, spikes: false };
export const TEO = { top: 7, body: 4, legs: 2, skin: '#f0c4a0', skinSh: '#d19b78', hair: '#5a3b26', hairHi: '#7a5538', eye: '#4a2f1d', eyeDark: '#2a180e',
  jacket: '#9aa1ae', jacketSh: '#737a88', jacketHi: '#b7bdc9', shirt: '#d9c7a0', pants: '#555b6c', pantsSh: '#3f4453', shoe: '#6b5d4e', sole: '#d8ccb8',
  pack: null, ponytail: false, scarf: '#b08a5e', scarfSh: '#8a6a44', rip: false, spikes: true };

const MARK = ['#7c4dff', '#b388ff'];

function leg(g, L, x, ly, lh, raise) {
  r(g, x, ly, 3, lh - raise, L.pants);
  r(g, x === 5 ? 7 : 8, ly, 1, lh - raise, L.pantsSh);
  const sx = x === 5 ? 4 : 8;
  r(g, sx, ly + lh - raise, 4, 1, L.shoe);
  r(g, sx, ly + lh + 1 - raise, 4, 1, L.sole);
}

function drawMark(g, armX, top, alen, level) {
  if (!level) return;
  const hy = top + alen, P = (x, y, i = 0) => px(g, x, y, MARK[i]);
  P(armX, hy, 1); P(armX + 1, hy, 0);
  if (level >= 2) { P(armX + 1, hy - 1, 1); P(armX + 1, hy - 2, 0); P(armX, hy - 2, 0); }
  if (level >= 3) { P(armX, hy - 3, 1); P(armX + 1, hy - 3, 0); P(armX + 1, hy - 4, 1); }
  if (level >= 4) { P(armX, top, 1); P(armX + 1, top, 0); P(armX + 1, top - 1, 1); P(armX + (armX < 6 ? 2 : -1), top - 1, 0); }
}

function head(g, L, hy, view) {
  if (L.spikes) { r(g, 5, hy - 1, 2, 1, L.hair); r(g, 8, hy - 1, 3, 1, L.hair); px(g, 4, hy, L.hair); }
  r(g, 5, hy, 6, 1, L.hair);
  r(g, 4, hy + 1, 8, view === 'back' ? 8 : 1, L.hair);
  if (view === 'front') {
    r(g, 3, hy + 2, 10, 2, L.hair);
    r(g, 4, hy + 4, 8, 5, L.skin); r(g, 3, hy + 4, 1, 4, L.hair); r(g, 12, hy + 4, 1, 4, L.hair);
    r(g, 4, hy + 4, 3, 1, L.hair); r(g, 9, hy + 4, 3, 1, L.hair); r(g, 6, hy + 1, 3, 1, L.hairHi);
    [5, 9].forEach(x => { r(g, x, hy + 5, 2, 1, L.eyeDark); r(g, x, hy + 6, 2, 1, L.eye); px(g, x, hy + 6, '#e6d6ff'); });
    px(g, 7, hy + 8, L.skinSh); px(g, 8, hy + 8, L.skinSh); px(g, 4, hy + 7, '#d98a8a'); px(g, 11, hy + 7, '#d98a8a');
    r(g, 5, hy + 9, 6, 1, L.skinSh);
  } else if (view === 'back') {
    r(g, 3, hy + 3, 10, 5, L.hair); r(g, 6, hy + 2, 3, 1, L.hairHi); r(g, 5, hy + 8, 6, 1, L.hairHi);
  } else { // left
    r(g, 4, hy + 2, 9, 2, L.hair);
    r(g, 4, hy + 4, 6, 5, L.skin); r(g, 10, hy + 4, 3, 4, L.hair); r(g, 4, hy + 4, 4, 1, L.hair); r(g, 6, hy + 1, 3, 1, L.hairHi);
    r(g, 5, hy + 5, 1, 1, L.eyeDark); r(g, 5, hy + 6, 1, 1, L.eye); px(g, 5, hy + 6, '#e6d6ff'); px(g, 3, hy + 7, L.skinSh); px(g, 5, hy + 8, L.skinSh); px(g, 4, hy + 7, '#d98a8a');
    r(g, 5, hy + 9, 5, 1, L.skinSh);
  }
}

function drawJacket(g, L, front, by, ly, alen) {
  if (front) {
    if (L.rip) { px(g, 6, ly + 2, L.skin); px(g, 6, ly + 3, L.skinSh); }
    r(g, 4, by, 8, ly - by, L.jacket); r(g, 4, by, 8, 1, L.jacketHi);
    if (L.scarf) { r(g, 4, by, 8, 2, L.scarf); r(g, 9, by + 2, 2, 3, L.scarf); r(g, 9, by + 4, 2, 1, L.scarfSh); } else r(g, 7, by, 2, 2, L.shirt);
    r(g, 8, by + 2, 1, ly - by - 2, L.jacketSh); r(g, 4, ly - 1, 8, 1, L.jacketSh);
    if (L.pack) { r(g, 4, by + 1, 1, alen, L.packSh); r(g, 11, by + 1, 1, alen, L.packSh); }
  } else {
    r(g, 4, by, 8, ly - by, L.jacket); r(g, 4, ly - 1, 8, 1, L.jacketSh);
    if (L.pack) { r(g, 5, by + 1, 6, ly - by - 3, L.pack); r(g, 5, ly - 3, 6, 1, L.packSh); r(g, 7, by + 1, 2, 1, L.packSh); }
    else if (L.scarf) r(g, 4, by, 8, 2, L.scarf);
  }
}

function drawHumanHead(g, L, hy, front) {
  head(g, L, hy, front ? 'front' : 'back');
  if (!front && L.ponytail) { r(g, 7, hy + 5, 2, 8, L.hair); r(g, 8, hy + 6, 1, 5, L.hairHi); }
}

export function drawHuman(g, L, dir, frame, mark = 0) {
  const sw = [0, 1, -1, 0][frame]; // reposo, paso izquierdo, paso derecho, respiración
  const leftLift = Math.max(sw, 0), rightLift = Math.max(-sw, 0);
  const hy = L.top + Number(frame === 3), by = hy + 9, ly = L.top + 9 + L.body, lh = L.legs;
  const alen = ly - by - 2;
  if (['left', 'right'].includes(dir)) return drawProfile(g, L, hy, by, ly, sw, alen, mark);
  const front = dir === 'down';
  if (front && L.ponytail) { r(g, 1, hy + 3, 2, 7, L.hair); r(g, 1, hy + 4, 1, 4, L.hairHi); }
  leg(g, L, 5, ly, lh, leftLift);
  leg(g, L, 8, ly, lh, rightLift);
  drawJacket(g, L, front, by, ly, alen);
  const aL = by + 1 + leftLift, aR = by + 1 + rightLift;
  r(g, 2, aL, 2, alen, L.jacket); r(g, 2, aL + alen, 2, 1, L.skin);
  r(g, 12, aR, 2, alen, L.jacket); r(g, 12, aR + alen, 2, 1, L.skin);
  if (front) { px(g, 2, aL, L.jacketHi); px(g, 12, aR, L.jacketHi); }
  drawHumanHead(g, L, hy, front);
  if (front) drawMark(g, 12, aR, alen, mark);
  else drawMark(g, 2, aL, alen, mark);
}

function drawProfile(g, L, hy, by, ly, sw, alen, mark) {
  const lh = L.legs;
  if (L.pack) { r(g, 10, by + 1, 3, ly - by - 3, L.pack); r(g, 12, by + 1, 1, ly - by - 3, L.packSh); }
  if (L.ponytail) { const tx = 12 + Math.max(0, sw); r(g, tx, hy + 3, 2, 8, L.hair); r(g, tx + 1, hy + 4, 1, 5, L.hairHi); }
  // piernas
  if (sw === 0) { r(g, 6, ly, 3, lh, L.pants); r(g, 5, ly + lh, 5, 1, L.shoe); r(g, 5, ly + lh + 1, 5, 1, L.sole); if (L.rip) px(g, 7, ly + 2, L.skin); }
  else {
    const f = sw > 0 ? 3 : 6, b = sw > 0 ? 8 : 4;
    r(g, b, ly, 3, lh - 1, L.pantsSh); r(g, b - 1, ly + lh - 1, 4, 1, L.shoe); r(g, b - 1, ly + lh, 4, 1, L.sole);
    r(g, f + 1, ly, 3, lh, L.pants); r(g, f, ly + lh, 5, 1, L.shoe); r(g, f, ly + lh + 1, 5, 1, L.sole);
  }
  r(g, 5, by, 6, ly - by, L.jacket); r(g, 5, by, 6, 1, L.jacketHi); r(g, 5, ly - 1, 6, 1, L.jacketSh);
  if (L.scarf) r(g, 5, by, 6, 2, L.scarf);
  const ax = 6 + sw, ay = by + 1;
  r(g, ax, ay, 3, alen, L.jacketHi); r(g, ax, ay + alen, 3, 1, L.skin);
  head(g, L, hy, 'left');
  drawMark(g, ax + 1, ay, alen, mark);
}

const DIRS = ['down', 'left', 'right', 'up'];
// Los cuadros externos mantienen el tamaño declarado en el manifiesto.
export function buildHumanSheet(scene, key, L, mark = 0) {
  if (scene.textures.exists(key)) return;
  const [w, h] = L === NIRA ? [24, 34] : [16, 24];
  // Escalar una vez al preparar las texturas mantiene la física en píxeles del mundo.
  const scale = L === NIRA ? 1.5 : 1;
  const [c, g] = makeCanvas(w * 4 * scale, h * 4 * scale);
  g.scale(scale, scale);
  DIRS.forEach((dir, row) => {
    for (let f = 0; f < 4; f++) {
      const [fc, fg] = makeCanvas(w, h);
      if (L === NIRA) drawNira(fg, dir, f, mark);
      else drawHuman(fg, L, dir, f, mark);
      if (dir === 'right') { g.save(); g.translate((f + 1) * w, row * h); g.scale(-1, 1); g.drawImage(fc, 0, 0); g.restore(); }
      else g.drawImage(fc, f * w, row * h);
    }
  });
  addSheet(scene, key, c, w * scale, h * scale, 16);
}

export function addSheet(scene, key, canvas, fw, fh, count) {
  const tex = scene.textures.addCanvas(key, canvas);
  const cols = Math.floor(canvas.width / fw);
  for (let i = 0; i < count; i++) tex.add(i, 0, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh);
  return tex;
}

export function ensureHumanAnims(scene, key) {
  const a = scene.anims, mk = (name, frames, fr) => { const k = `${key}_${name}`; if (!a.exists(k)) a.create({ key: k, frames: frames.map(f => ({ key, frame: f })), frameRate: fr, repeat: -1 }); };
  DIRS.forEach((d, row) => { const b = row * 4; mk(`walk_${d}`, [b + 1, b, b + 2, b], 8); mk(`idle_${d}`, [b, b + 3], 2); });
}

// ——— La entidad: 5 etapas, 2 cuadros de 32x32 ———
function smoke(g, shape, frame, seed, eyes) {
  const rnd = rng(seed + frame * 7);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const d = shape(x, y, frame) + (rnd() - 0.5) * 0.35;
    if (d > 0.62) px(g, x, y, '#0a0610');
    else if (d > 0.42) px(g, x, y, '#1c1030');
    else if (d > 0.3) px(g, x, y, rnd() < 0.5 ? '#4a2a86' : '#2c1a52');
  }
  eyes.forEach(([x, y, w, h]) => { r(g, x - 1, y - 1, w + 2, h + 2, '#5a2ca0'); r(g, x, y, w, h, '#f0ddff'); });
}
const ell = (cx, cy, rx, ry) => (x, y) => 1 - (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);

function shadowTorso(head, torso, sway) {
  const left = ell(8 + sway, 20, 2.2, 7), right = ell(24 - sway, 20, 2.2, 7);
  return (x, y) => Math.max(head(x, y), torso(x, y), left(x, y) * 0.9, right(x, y) * 0.9);
}

export function drawEntity(g, stage, frame) {
  const w = frame ? 1 : -1; // balanceo
  if (stage === 0) { // sombra amorfa
    const body = ell(16, 21, 12, 8), t1 = ell(5 + w, 27, 3, 5), t2 = ell(27 - w, 26, 3, 5), t3 = ell(16, 14 + w, 6, 5);
    smoke(g, (x, y) => Math.max(body(x, y), t1(x, y) * 0.9, t2(x, y) * 0.9, t3(x, y) * 0.8), frame, 11, [[11, 19 - frame, 3, 4], [18, 19 - frame, 3, 4]]);
  } else if (stage === 1) { // humo humanoide
    const body = shadowTorso(ell(16, 7, 5, 5), ell(16, 19, 6.5, 10), w);
    const tail = ell(16 + w, 29, 4, 4);
    smoke(g, (x, y) => Math.max(body(x, y), tail(x, y) * 0.8), frame, 23, [[12, 7, 2, 3], [18, 7, 2, 3]]);
  } else if (stage === 2) { // imitación parcial
    const body = shadowTorso(ell(16, 8, 5.5, 5.5), ell(16, 19, 6, 9), 0);
    const leg1 = ell(13, 28, 2.5, 4), leg2 = ell(19, 28, 2.5, 4), pony = ell(24 + w, 10, 2, 6);
    smoke(g, (x, y) => Math.max(body(x, y), leg1(x, y), leg2(x, y), pony(x, y)),
      frame, 37, [[12, 8, 2, 2], [18, 8, 2, 2]]);
    r(g, 12, 17, 8, 5, '#2a3320'); r(g, 11, 17, 1, 8, '#3a4a2a'); r(g, 20, 17, 1, 8, '#3a4a2a'); r(g, 14, 3, 5, 2, '#3a2a60'); // chaqueta y cabello insinuados
  } else drawDouble(g, stage === 3, frame);
}

function drawDouble(g, partial, frame) {
  const L = Object.assign({}, NIRA);
  if (partial) Object.assign(L, { skin: '#a897b8', skinSh: '#7e6c92', hair: '#0e0818', hairHi: '#2a1a50', jacket: '#242c20', jacketSh: '#161c14', jacketHi: '#33402c', pack: '#2a1f18', packSh: '#1a130e', eye: '#f4e6ff', eyeDark: '#7c4dff' });
  else Object.assign(L, { eye: '#d8b8ff', eyeDark: '#7c4dff' });
  const [fc, fg] = makeCanvas(16, 24); drawHuman(fg, L, 'down', frame ? 3 : 0, partial ? 4 : 2);
  g.drawImage(fc, 8, 8);
  const rnd = rng(77 + frame);
  // humo en los bordes
  for (let i = 0; i < (partial ? 34 : 14); i++) { const x = 4 + rnd() * 24, y = 8 + rnd() * 24; if (rnd() < 0.5) px(g, x, y, rnd() < 0.5 ? '#4a2a86' : '#1c1030'); }
  // ojos brillantes
  const hy = 8 + NIRA.top + frame;
  [[13, hy + 5], [17, hy + 5]].forEach(([x, y]) => { r(g, x, y, 2, 2, partial ? '#f4e6ff' : '#e0c8ff'); r(g, x - 1, y - 1, 4, 4, partial ? 'rgba(124,77,255,0.45)' : 'rgba(124,77,255,0.18)'); r(g, x, y, 2, 2, partial ? '#fff' : '#e8d4ff'); });
  if (partial) { r(g, 14, 8 + 24 - 2, 4, 2, '#1c1030'); }
  // sombra bajo los pies que se arrastra
  r(g, 8, 31, 16, 1, 'rgba(10,6,16,0.8)');
}

export function buildEntitySheets(scene) {
  for (let s = 0; s < 5; s++) {
    const key = `entity_s${s}`;
    const custom = scene.textures.exists(key);
    if (!custom) {
      const [c, g] = makeCanvas(64, 32);
      for (let f = 0; f < 2; f++) { const [fc, fg] = makeCanvas(32, 32); drawEntity(fg, s, f); g.drawImage(fc, f * 32, 0); }
      addSheet(scene, key, c, 32, 32, 2);
    }
    scene.anims.create({ key: `${key}_idle`, frames: [{ key, frame: 0 }, { key, frame: 1 }], frameRate: !custom && s === 0 ? 3 : 2, repeat: -1 });
  }
}

// ——— Retratos 24x24 ———
function drawPortraitSmoke(g, st) {
  const rnd = rng(5 + st);
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const d = 1 - (((x - 12) / (st ? 8 : 11)) ** 2 + ((y - 12) / (st ? 10 : 8)) ** 2) + (rnd() - 0.5) * 0.4;
    if (d > 0.55) px(g, x, y, '#0a0610'); else if (d > 0.3) px(g, x, y, '#1c1030'); else if (d > 0.18) px(g, x, y, '#4a2a86');
  }
}

export function drawPortrait(g, who) {
  const S = (x, y, w, h, c) => r(g, x, y, w, h, c);
  if (who === 'nira') {
    S(3, 2, 18, 18, '#2a1f3d'); S(1, 6, 3, 14, '#2a1f3d'); S(2, 8, 1, 8, '#4d3a78'); S(7, 3, 8, 2, '#4d3a78');
    S(5, 7, 14, 13, '#e8b894'); S(5, 7, 14, 3, '#2a1f3d'); S(5, 10, 4, 1, '#2a1f3d'); S(15, 10, 4, 1, '#2a1f3d');
    [[7, 12], [14, 12]].forEach(([x, y]) => { S(x, y, 3, 1, '#3a2060'); S(x, y + 1, 3, 3, '#9b6bff'); S(x, y + 3, 3, 1, '#7c4dff'); px(g, x, y + 1, '#fff'); px(g, x + 1, y + 1, '#e6d6ff'); });
    S(11, 17, 2, 1, '#c98f6b'); S(6, 16, 2, 1, '#d98a8a'); S(16, 16, 2, 1, '#d98a8a'); S(7, 20, 10, 4, '#4b5a3a'); S(10, 20, 4, 2, '#e8b894');
  } else if (who === 'teo') {
    S(5, 3, 14, 7, '#5a3b26'); S(7, 1, 3, 2, '#5a3b26'); S(12, 1, 4, 2, '#5a3b26'); S(5, 6, 3, 6, '#5a3b26'); S(16, 6, 3, 6, '#5a3b26'); S(9, 3, 4, 1, '#7a5538');
    S(6, 8, 12, 12, '#f0c4a0'); S(6, 8, 12, 2, '#5a3b26'); S(8, 10, 3, 1, '#5a3b26'); S(13, 10, 3, 1, '#5a3b26');
    [[8, 12], [14, 12]].forEach(([x, y]) => { S(x, y, 2, 4, '#4a2f1d'); px(g, x, y, '#fff'); });
    S(11, 17, 2, 1, '#d19b78'); S(7, 15, 2, 1, '#e9a2a2'); S(15, 15, 2, 1, '#e9a2a2'); S(5, 20, 14, 4, '#b08a5e'); S(7, 20, 10, 1, '#d1ab7c');
  } else { // entidades
    const st = +who.replace('ent', '');
    if (st >= 3) { drawPortrait(g, 'nira'); S(0, 0, 24, 24, 'rgba(10,6,16,0.35)'); [[7, 12], [14, 12]].forEach(([x, y]) => { S(x - 1, y - 1, 5, 6, 'rgba(124,77,255,0.5)'); S(x, y + 1, 3, 2, st === 3 ? '#fff' : '#e8d4ff'); }); if (st === 3) S(3, 21, 18, 3, '#1c1030'); return; }
    drawPortraitSmoke(g, st);
    if (st === 2) { S(7, 3, 10, 3, '#3a2a60'); S(16, 6, 2, 8, '#3a2a60'); }
    [[7, 11], [14, 11]].forEach(([x, y]) => { S(x - 1, y - 1, 5, 5, '#5a2ca0'); S(x, y, 3, 3, '#f0ddff'); });
  }
}
export function buildPortraits(scene) {
  ['nira', 'teo', 'ent0', 'ent1', 'ent2', 'ent3', 'ent4', 'unk'].forEach(k => {
    const key = `portrait_${k}`; if (scene.textures.exists(key)) return;
    const [c, g] = makeCanvas(24, 24);
    drawPortrait(g, k === 'unk' ? 'ent0' : k);
    scene.textures.addCanvas(key, c);
  });
}

// ——— Iconos de recuerdos (8x8 -> 12x12) ———
export function buildIcons(scene) {
  Object.entries(ICONS).forEach(([k, map]) => {
    [['gold', '#ffe08a'], ['dim', '#4a4358']].forEach(([n, col]) => {
      const key = `icon_${k}_${n}`; if (scene.textures.exists(key)) return;
      const [c, g] = makeCanvas(8, 8); drawMap(g, map, { X: col }); scene.textures.addCanvas(key, c);
    });
  });
}
