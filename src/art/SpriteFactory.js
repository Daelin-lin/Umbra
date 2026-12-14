import { drawSibling } from './Nira.js';
import { makeCanvas, r, px, rng, drawMap } from './Pixel.js';
import { ICONS } from '../data/memories.js';

export const NIRA = { width: 36, height: 51 };
export const TEO = { width: 30, height: 42 };
const DIRS = ['down', 'left', 'right', 'up'];
// Los primeros 16 cuadros son compatibles con las hojas externas de cuatro filas.
const profiles = { left: 16, right: 24 };

function paintFrame(g, actor, dir, frame, index, mark) {
  const { width, height } = actor;
  const [source, ctx] = makeCanvas(24, 34);
  const [legs, feet] = makeCanvas(24, 34);
  const bob = drawSibling(ctx, dir, frame, mark, actor === TEO, feet);
  g.save();
  g.translate((index % 4) * width, Math.floor(index / 4) * height);
  if (dir === 'right') {
    g.translate(width, 0);
    g.scale(-1, 1);
  }
  // Mover el torso después de escalar evita que los ojos cambien de tamaño entre pasos.
  g.drawImage(legs, 0, 0, width, height);
  g.drawImage(source, 0, bob, width, height);
  g.restore();
}

export function buildHumanSheet(scene, key, actor, mark = 0) {
  if (scene.textures.exists(key)) return;
  const { width, height } = actor;
  const [sheet, g] = makeCanvas(width * 4, height * 8);
  DIRS.forEach((dir, row) => {
    for (let f = 0; f < 4; f++) paintFrame(g, actor, dir, f, row * 4 + f, mark);
  });
  for (const [dir, start] of Object.entries(profiles)) {
    for (let f = 0; f < 8; f++) paintFrame(g, actor, dir, f + 4, start + f, mark);
  }
  addSheet(scene, key, sheet, width, height, 32);
}

export function addSheet(scene, key, canvas, fw, fh, count) {
  const tex = scene.textures.addCanvas(key, canvas);
  const cols = Math.floor(canvas.width / fw);
  for (let i = 0; i < count; i++) tex.add(i, 0, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh);
  return tex;
}

export function ensureHumanAnims(scene, key) {
  const create = (name, frames, frameRate) => {
    const id = key + '_' + name;
    if (scene.anims.exists(id)) return;
    scene.anims.create({ key: id, frames: frames.map(frame => ({ key, frame })), frameRate, repeat: -1 });
  };
  const extended = scene.textures.get(key).has(31);
  DIRS.forEach((dir, row) => {
    const b = row * 4;
    const start = profiles[dir];
    if (extended && start) {
      const rate = key === 'brother_gen' ? 20 : 16;
      create('walk_' + dir, Array.from({ length: 8 }, (_, i) => start + i), rate);
    } else create('walk_' + dir, [b + 1, b, b + 2, b], 8);
    create('idle_' + dir, [b, b + 3], 2);
  });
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
  const [source, ctx] = makeCanvas(24, 34);
  const [legs, feet] = makeCanvas(24, 34);
  const bob = drawSibling(ctx, 'down', frame ? 3 : 0, partial ? 4 : 2, false, feet);
  g.drawImage(legs, 0, 0, NIRA.width, NIRA.height);
  g.drawImage(source, 0, bob, NIRA.width, NIRA.height);
  g.globalCompositeOperation = 'source-atop';
  r(g, 0, 0, NIRA.width, NIRA.height, partial ? 'rgba(22,8,46,0.56)' : 'rgba(66,24,92,0.18)');
  g.globalCompositeOperation = 'source-over';
  for (const x of [12, 21]) {
    r(g, x - 1, 14 + bob, 5, 5, 'rgba(124,77,255,0.45)');
    r(g, x, 15 + bob, 3, 3, partial ? '#fff' : '#e8d4ff');
  }
  const rnd = rng(77 + frame);
  for (let i = 0; i < (partial ? 34 : 14); i++) {
    px(g, rnd() * 35, rnd() * 50, rnd() < 0.5 ? '#4a2a86' : '#1c1030');
  }
  r(g, 6, 50, 24, 1, 'rgba(10,6,16,0.8)');
}

export function buildEntitySheets(scene) {
  for (let s = 0; s < 5; s++) {
    const key = `entity_s${s}`;
    const custom = scene.textures.exists(key);
    if (!custom) {
      const { width, height } = s >= 3 ? NIRA : { width: 32, height: 32 };
      const [c, g] = makeCanvas(width * 2, height);
      for (let f = 0; f < 2; f++) { const [fc, fg] = makeCanvas(width, height); drawEntity(fg, s, f); g.drawImage(fc, f * width, 0); }
      addSheet(scene, key, c, width, height, 2);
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
