// Utilidades para dibujar pixel art por código sobre canvas.
export function makeCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  return [c, g];
}
export const r = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const px = (g, x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); };

// PRNG determinista (mulberry32)
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgb2hex([a, b, c]) { return '#' + [a, b, c].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
export function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); }

// dibuja un mapa ASCII (cada carácter -> color por tabla)
export function drawMap(g, map, pal, ox = 0, oy = 0, s = 1) {
  map.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r(g, ox + x * s, oy + y * s, s, s, pal[ch]); }));
}

// gradiente vertical por filas (sin suavizado)
export function vgrad(g, x, y, w, h, c1, c2, steps = 24) {
  for (let i = 0; i < steps; i++) r(g, x, y + (h * i) / steps, w, Math.ceil(h / steps) + 1, mix(c1, c2, i / (steps - 1)));
}

export function fillPoly(g, pts, col) { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
export function fillCircle(g, cx, cy, rad, col) { g.fillStyle = col; for (let y = -rad; y <= rad; y++) { const w = Math.floor(Math.sqrt(rad * rad - y * y)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
