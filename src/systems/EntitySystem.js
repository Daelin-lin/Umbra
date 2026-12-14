// EntitySystem — la entidad cambia de APARIENCIA según la corrupción (no solo una variable):
//   etapa 0 sombra amorfa · 1 humo humanoide · 2 imitación parcial · 3 doble casi idéntico · 4 sustituta completa
import { GameState } from '../state/GameState.js';
import { AudioSystem } from './AudioSystem.js';

export default class Entity {
  constructor(scene, x, y, stage = GameState.entityStage()) {
    this.scene = scene; this.stage = -1; this.phase = Math.random() * 6;
    this.shadow = scene.add.image(x, y, 'shadow').setAlpha(0.6).setScale(1.2);
    this.glow = scene.add.image(x, y - 14, 'glow_violet').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setScale(1.5);
    this.sprite = scene.add.sprite(x, y, 'entity_s0').setOrigin(0.5, 1);
    this.trail = scene.add.particles(0, 0, 'spark', { follow: this.sprite, followOffset: { x: 0, y: -4 }, lifespan: 1200, speed: { min: 2, max: 10 }, angle: { min: 200, max: 340 }, alpha: { start: 0.7, end: 0 }, scale: { start: 0.7, end: 0.1 }, frequency: 160, tint: 0x7c4dff, blendMode: 'ADD' });
    this.x = x; this.y = y; this.setStage(stage, false);
    scene.events.on('update', this.update, this);
    scene.events.once('shutdown', () => this.destroy());
  }

  setDepth(d) { this.shadow.setDepth(d - 1); this.glow.setDepth(d + 1); this.sprite.setDepth(d); this.trail.setDepth(d + 1); return this; }

  setStage(n, animate = true) {
    if (n === this.stage) return;
    const first = this.stage < 0; this.stage = n;
    const apply = () => { this.sprite.setTexture(`entity_s${n}`); this.sprite.play(`entity_s${n}_idle`); this.glow.setAlpha([0.55, 0.6, 0.55, 0.45, 0.3][n]); this.trail.setFrequency([160, 110, 150, 240, 520][n]); };
    if (first || !animate) { apply(); return; }
    // transformación perceptible: destello, contorsión y ráfaga de humo
    const sc = this.scene; AudioSystem.sfx('morph');
    const flash = sc.add.image(this.sprite.x, this.sprite.y - 14, 'glow_white').setBlendMode(Phaser.BlendModes.ADD).setTint(0xb388ff).setDepth(this.sprite.depth + 2).setScale(0.5).setAlpha(0.9);
    sc.tweens.add({ targets: flash, scale: 4, alpha: 0, duration: 900, onComplete: () => flash.destroy() });
    const burst = sc.add.particles(this.sprite.x, this.sprite.y - 14, 'spark', { speed: { min: 30, max: 90 }, lifespan: 900, scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xb388ff, 0x3a1a70, 0x0a0610], blendMode: 'ADD', emitting: false }).setDepth(this.sprite.depth + 2);
    burst.explode(26); sc.time.delayedCall(1100, () => burst.destroy());
    sc.tweens.add({ targets: this.sprite, scaleX: 1.5, scaleY: 0.5, duration: 160, yoyo: true, onYoyo: apply, onComplete: () => this.sprite.setScale(1) });
    sc.cameras.main.shake(260, 0.004);
  }

  setPosition(x, y) { this.x = x; this.y = y; return this; }
  face(x) { this.sprite.setFlipX(x < this.x); }

  follow(player) {
    const x = player.x + (player.dir === 'left' ? 26 : -26);
    // Evita reordenar la escena indefinidamente por residuos inferiores a 1/64 de pixel.
    const targetY = player.y - 2;
    const dy = targetY - this.y;
    const y = Math.abs(dy) < 1 / 64 ? targetY : this.y + dy * 0.04;
    this.setPosition(this.x + (x - this.x) * 0.04, y);
    this.face(player.x);
  }

  update() {
    this.phase += 0.04; const bob = Math.sin(this.phase) * (this.stage >= 3 ? 0.6 : 2);
    this.sprite.setPosition(this.x, this.y + bob); this.shadow.setPosition(this.x, this.y + 1).setScale(1.2 - bob * 0.03);
    this.glow.setPosition(this.x, this.y - this.sprite.height / 2 + bob).setScale(1.4 + Math.sin(this.phase * 1.7) * 0.2);
  }

  destroy() { if (!this.sprite.scene) return; this.scene.events.off('update', this.update, this); [this.sprite, this.glow, this.shadow, this.trail].forEach(o => o.destroy()); }
  fadeIn(dur = 1200) { [this.sprite, this.shadow].forEach(o => { const a = o.alpha; o.setAlpha(0); this.scene.tweens.add({ targets: o, alpha: a, duration: dur }); }); this.glow.setAlpha(0); this.scene.tweens.add({ targets: this.glow, alpha: 0.55, duration: dur }); }
  get visible() { return this.sprite.visible; }
  setVisible(v) { [this.sprite, this.glow, this.shadow].forEach(o => o.setVisible(v)); this.trail.setVisible(v); }
}
