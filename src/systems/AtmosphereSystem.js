// El tinte sigue la corrupción continua. Los efectos cambian al cruzar cada nivel.
import { GameState } from '../state/GameState.js';
import { AudioSystem } from './AudioSystem.js';
import { FONT } from '../scenes/UIScene.js';

const STOPS = {
  warm:  [0xfff2dc, 0xe6d6ec, 0xc4acd8, 0xb09ae4, 0x9580d0, 0x8064ba],
  home:  [0xffe6c0, 0xf0d4cc, 0xd8bcd0, 0xb698c8, 0x997cb5, 0x8064aa],
  cold:  [0xc8d0f0, 0xb8b8e8, 0xb0a2e2, 0x9988d8, 0x8876cb, 0x7961b2],
};
function colorAt(stops, c) { const i = Math.min(stops.length - 2, Math.floor(c)), t = Math.min(1, c - i); const a = stops[i], b = stops[i + 1];
  const ch = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t); return (ch(16) << 16) | (ch(8) << 8) | ch(0); }

const DELAYS = [22, 48];
const HISTORY_SIZE = Math.max(...DELAYS);
const TREE_COLORS = [0xffffff, 0xd8c0f0, 0xa080d0, 0x704aa0, 0x42286a, 0x1c1030];
const WHISPERS = ['...nira...', 'dame...', 'quédate', 'olvida', 'ven', 'es mía', 'shhh...'];

export default class AtmosphereSystem {
  // opts: { w, h, palette:'warm'|'home'|'cold', bgB, trees:[sprites], player, fog:boolean, warmFlies:boolean }
  constructor(scene, opts) {
    this.scene = scene; this.o = opts; this.stops = STOPS[opts.palette || 'warm']; this.cv = { c: GameState.corruption }; this.level = -1; this.t = 0;
    // Un contraluz tenue separa a Nira del suelo cuando la marca oscurece la escena.
    this.backlight = scene.add.image(opts.player.x, opts.player.y - opts.player.height / 2, 'glow_white')
      .setTint(0xc4a4ff).setScale(0.95, 0.85).setDepth(4).setAlpha(0);
    this.tint = scene.add.rectangle(0, 0, 480, 270, 0xffffff, 1).setOrigin(0).setScrollFactor(0).setDepth(9000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.vig = scene.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(9001).setAlpha(0.3);
    this.fog = scene.add.tileSprite(0, 0, 480, 270, 'fog').setOrigin(0).setScrollFactor(0).setDepth(8000).setAlpha(0).setTint(0x9a7ad0);
    const zone = new Phaser.Geom.Rectangle(0, 0, opts.w, opts.h);
    this.flies = scene.add.particles(0, 0, 'spark', { emitZone: { type: 'random', source: zone }, lifespan: 4200, speed: { min: 2, max: 8 }, angle: { min: 0, max: 360 }, alpha: { start: 0.9, end: 0 }, scale: { min: 0.35, max: 0.7 }, frequency: 150, emitting: false, tint: 0xffd890, blendMode: 'ADD' }).setDepth(8500);
    this.motes = scene.add.particles(0, 0, 'spark', { emitZone: { type: 'random', source: zone }, lifespan: 3600, speedY: { min: -14, max: -4 }, speedX: { min: -5, max: 5 }, alpha: { start: 0.8, end: 0 }, scale: { min: 0.3, max: 0.8 }, frequency: 200, emitting: false, tint: 0xb388ff, blendMode: 'ADD' }).setDepth(8500);
    this.shades = []; this.mimics = []; this.whisperAt = 0;
    this.onChange = () => this.refresh(false); GameState.events.on('change', this.onChange);
    scene.events.on('update', this.update, this);
    scene.events.once('shutdown', () => this.destroy());
    this.refresh(true);
  }

  destroy() { GameState.events.off('change', this.onChange); this.scene.events.off('update', this.update, this); }

  apply() {
    const c = this.cv.c;
    this.tint.setFillStyle(colorAt(this.stops, Math.min(5, c)));
    this.vig.setAlpha(0.25 + Math.min(1, c / 5) * 0.38);
    this.backlight.setAlpha(Math.max(0, Math.min(0.36, (c - 2) * 0.12)));
    this.o.bgB?.setAlpha(Math.min(1, c / 3));
    this.o.bgA?.setVisible(c < 3);
    if (this.o.trees) {
      const tint = colorAt(TREE_COLORS, Math.min(5, c));
      for (const tree of this.o.trees) tree.setTint(tint);
    }
  }

  refresh(instant) {
    const c = GameState.corruption, lv = GameState.atmoLevel();
    if (instant) { this.cv.c = c; this.apply(); } else { this.scene.tweens.killTweensOf(this.cv); this.scene.tweens.add({ targets: this.cv, c, duration: 2000, ease: 'Sine.easeInOut', onUpdate: () => this.apply() }); }
    if (lv !== this.level) { this.level = lv; this.setLevel(lv, instant); }
  }

  setLevel(lv, instant) {
    const sc = this.scene;
    AudioSystem.setLevel(lv);
    sc.tweens.add({ targets: this.fog, alpha: [0, 0.14, 0.26, 0.38][lv], duration: instant ? 1 : 2500 });
    if (this.o.warmFlies) { if (lv <= 1) { this.flies.setFrequency(lv === 0 ? 150 : 600); this.flies.start(); } else this.flies.stop(); }
    if (lv >= 1) { this.motes.setFrequency([0, 260, 130, 70][lv]); this.motes.start(); } else this.motes.stop();
    // árboles retorcidos (nivel 2+)
    (this.o.trees || []).forEach((t, i) => {
      sc.tweens.killTweensOf(t); t.baseSY ??= t.scaleY;
      if (lv >= 2) sc.tweens.add({ targets: t, angle: { from: -1.6 * (lv - 1), to: 1.8 * (lv - 1) }, scaleY: t.baseSY * (1 + 0.025 * (lv - 1)), duration: 2200 + i * 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      else sc.tweens.add({ targets: t, angle: 0, scaleY: t.baseSY, duration: 600 });
    });
    if (this.o.eyes) {
      sc.tweens.add({ targets: this.o.eyes, alpha: [0, 0, 0.7, 1][lv], duration: 1800 });
    }
    this.updateShades(lv);
  }

  updateShades(lv) {
    const sc = this.scene;
    if (!this.o.player) return;
    if (lv >= 2 && !this.shades.length) {
      for (let i = 0; i < (lv >= 3 ? 4 : 2); i++) {
        const s = sc.add.sprite(0, 0, 'entity_s1', 0).setOrigin(0.5, 1).setAlpha(0).setTint(0x000000).setDepth(7000).setScale(1.3); s.play('entity_s1_idle');
        this.shades.push(s); this.wander(s, i);
      }
    }
    if (lv < 2) { this.shades.forEach(s => s.destroy()); this.shades = []; }

    if (lv >= 3 && !this.mimics.length) {
      this.history = Array.from({ length: HISTORY_SIZE }, () => ({}));
      this.frames = 0;
      this.mimics = DELAYS.map(lag => ({
        lag,
        spr: sc.add.sprite(0, 0, this.o.player.texture.key, 0)
          .setOrigin(0.5, 1).setTint(0x000000).setAlpha(0.55).setDepth(6999),
      }));
    }
    if (lv < 3) {
      this.mimics.forEach(m => m.spr.destroy());
      this.mimics = [];
      this.history = null;
    }
  }

  updateMimics(player) {
    // Leer primero porque la muestra más antigua se sobrescribe en este cuadro.
    for (const { spr, lag } of this.mimics) {
      if (this.frames < lag) continue;
      const past = this.history[(this.frames - lag) % HISTORY_SIZE];
      if (spr.texture.key !== past.key || spr.frame.name !== past.frame) {
        spr.setTexture(past.key, past.frame);
      }
      spr.setPosition(past.x + 6, past.y).setFlipX(past.flip);
    }
    const sample = this.history[this.frames % HISTORY_SIZE];
    sample.x = player.x;
    sample.y = player.y;
    sample.frame = player.frame.name;
    sample.key = player.texture.key;
    sample.flip = player.flipX;
    this.frames++;
  }

  wander(s, i) {
    if (!s.scene) return; const sc = this.scene, cam = sc.cameras.main, x = cam.scrollX + 30 + Math.random() * 420, y = cam.scrollY + 130 + Math.random() * 120;
    s.setPosition(x, y); s.setFlipX(Math.random() < 0.5);
    sc.tweens.add({ targets: s, alpha: { from: 0, to: 0.55 }, duration: 1800, yoyo: true, hold: 1200 + Math.random() * 1500, onComplete: () => sc.time.delayedCall(800 + Math.random() * 2500, () => this.wander(s, i)) });
  }

  update(time, dt) {
    this.t += dt; this.fog.tilePositionX += dt * 0.012; this.fog.tilePositionY = Math.sin(this.t * 0.0004) * 8;
    const p = this.o.player;
    if (this.mimics.length && p) this.updateMimics(p);
    if (this.level >= 2 && this.t > this.whisperAt && p) {
      this.whisperAt = this.t + 6000 + Math.random() * 7000; AudioSystem.whisper();
      const w = this.scene.add.text(p.x + (Math.random() - 0.5) * 120, p.y - 40 - Math.random() * 30, WHISPERS[Math.floor(Math.random() * WHISPERS.length)], { fontFamily: FONT, fontSize: '8px', color: '#c9a8ff' }).setOrigin(0.5).setDepth(9500).setAlpha(0);
      this.scene.tweens.add({ targets: w, alpha: 0.8, y: w.y - 10, duration: 1200, yoyo: true, hold: 600, onComplete: () => w.destroy() });
    }
  }
}
