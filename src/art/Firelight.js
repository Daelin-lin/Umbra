import { makeCanvas, r } from './Pixel.js';
import { addSheet } from './SpriteFactory.js';

const FRAMES = 8;
const WIDTH = 40;
const HEIGHT = 32;

export function buildFlame(scene) {
  const [canvas, g] = makeCanvas(WIDTH * FRAMES, HEIGHT);
  for (let frame = 0; frame < FRAMES; frame++) {
    const phase = (frame * 2 * Math.PI) / FRAMES;
    for (const [x, height] of [
      [10, 17],
      [20, 25],
      [29, 14],
    ]) {
      flame(g, frame * WIDTH + x, height, phase + x);
    }
  }
  addSheet(scene, 'hearth', canvas, WIDTH, HEIGHT, FRAMES);
  scene.anims.create({
    key: 'flicker',
    frames: scene.anims.generateFrameNumbers('hearth', { start: 0, end: FRAMES - 1 }),
    frameRate: 9,
    repeat: -1,
  });
}

function flame(g, x, height, phase) {
  const top = Math.round(height + Math.sin(phase) * 4);
  for (let y = 0; y < top; y++) {
    const t = y / top;
    const center = x + Math.sin(phase - t * 5) * t * 4;
    const radius = Math.ceil(6 * (1 - t));
    const row = HEIGHT - y - 1;
    r(g, center - radius, row, radius * 2, 1, '#fa5324');
    if (radius > 1) r(g, center - radius + 1, row, radius * 2 - 2, 1, '#ffad36');
    if (radius > 3) r(g, center - 2, row, 4, 1, '#fff2ac');
  }
}

// El mismo fuego acompaña los regresos a casa. Un fondo externo conserva su propio diseño.
export function hearth(scene) {
  if (!(scene.textures.get('bg_home').getSourceImage() instanceof HTMLCanvasElement)) return [];
  const fire = scene.add.sprite(230, 84, 'hearth', 0).setOrigin(0.5, 1).setDepth(1).play('flicker');
  const embers = scene.add
    .particles(230, 78, 'spark', {
      x: { min: -12, max: 12 },
      lifespan: 1350,
      frequency: 210,
      maxParticles: 8,
      speedY: { min: -31, max: -17 },
      speedX: { min: -5, max: 5 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xff9644, 0xffefbc],
      blendMode: 'ADD',
    })
    .setDepth(2);
  return [fire, embers];
}
