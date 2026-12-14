// Pantalla de cada final: escenas cortas + tarjeta final con la pregunta del juego.
import { hearth } from '../art/Firelight.js';
import { GameState } from '../state/GameState.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { ENDINGS, FINAL_QUESTION } from '../data/endings.js';
import { playerKey, brotherKey } from './BootScene.js';
import { FONT, ABORT } from './UIScene.js';

export default class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }
  init(d) { this.endId = d.id; this.test = !!d.test; this.why = d.why; }

  async create() {
    this.ui = this.scene.get('UI'); this.ui.leaveWorld();
    this.E = ENDINGS[this.endId]; this.tab = [];
    AudioSystem.setScene(this.endId, this.E.music); this.cameras.main.setBackgroundColor('#000000'); this.cameras.main.fadeIn(800, 0, 0, 0);
    try {
      for (const b of this.E.beats) {
        if (b.card) await this.card(b.card);
        else if (b.fx) await this.fx(b.fx);
        else if (b.say) await this.ui.say(b.say);
      }
      await this.finalCard();
    } catch (e) { if (e.message !== ABORT) console.error(e); }
  }

  sleep(ms) { return new Promise(r => this.time.delayedCall(ms, r)); }
  clear() { this.tab.forEach(o => o.destroy()); this.tab = []; }
  T(o) { this.tab.push(o); return o; }

  async card(text) {
    this.clear();
    const t = this.T(this.add.text(240, 135, text, { fontFamily: FONT, fontSize: '8px', color: '#e8d8ff', align: 'center', wordWrap: { width: 380 }, lineSpacing: 8 }).setOrigin(0.5).setAlpha(0));
    this.tweens.add({ targets: t, alpha: 1, duration: 1200 }); await this.sleep(3600);
    this.tweens.add({ targets: t, alpha: 0, duration: 800 }); await this.sleep(900);
  }

  actor(key, x, y, animation = 'idle') {
    return this.T(this.add.sprite(x, y, key, 0).setOrigin(0.5, 1).setDepth(y).play(`${key}_${animation}`));
  }

  async fx(name) {
    this.cameras.main.fadeOut(500, 0, 0, 0); await this.sleep(550); this.clear();
    const tint = this.E.tint, id = this.endId;
    const bed = () => this.T(this.add.image(51, 116, 'teo_bed').setOrigin(0).setDepth(6));
    const home = () => {
      this.tab.push(...hearth(this));
      this.T(this.add.image(0, 0, 'bg_home').setOrigin(0)); this.T(this.add.image(362, 60, 'glow_white').setBlendMode(Phaser.BlendModes.ADD).setScale(3.4).setAlpha(0.28));
      this.T(this.add.image(229, 66, 'glow_gold').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff9a40).setScale(4).setAlpha(0.45));
      this.T(this.add.rectangle(0, 0, 480, 270, tint).setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(900));
      this.T(this.add.image(0, 0, 'vignette').setOrigin(0).setAlpha(id === 'regreso' ? 0.8 : 0.4).setDepth(901));
    };
    const standing = (key, x, y, dir) => {
      const sprite = this.actor(key, x, y, dir ? 'idle_' + dir : 'idle');
      sprite.groundShadow = this.T(this.add.image(x, y, 'shadow').setDepth(1));
      return sprite;
    };
    const nk = playerKey(this, GameState.markLevel()), bk = brotherKey(this);
    let walkingTeo;
    if (name === 'home') {
      home();
      if (id === 'ultimo') { bed(); standing(nk, 118, 176, 'left'); }
      else if (id === 'prestada') { standing(bk, 196, 214, 'down'); standing(nk, 254, 214, 'left'); }
      else {
        walkingTeo = standing(bk, 120, 214, 'right');
        standing('entity_s4', 262, 214);
      }
    } else if (name === 'watcher') {
      const e = this.actor('entity_s2', 420, 200).setAlpha(0).setDepth(300);
      this.T(this.add.rectangle(0, 0, 480, 270, 0x000000, 0.35).setOrigin(0).setDepth(250));
      this.tweens.add({ targets: e, alpha: 0.9, duration: 2000 }); AudioSystem.whisper();
    } else if (name === 'mirror') {
      home(); this.T(this.add.image(350, 206, 'mirror').setOrigin(0.5, 1).setScale(2.6).setDepth(206));
      this.actor(bk, 160, 218, 'idle_right');
      this.actor('entity_s4', 250, 222).setScale(1.2);
      this.actor('entity_s0', 350, 190).setDepth(207).setAlpha(0.9);
      [-4, 4].forEach(dx => this.T(this.add.image(250 + dx * 1.2, 196, 'dot').setTint(0xe8d4ff).setScale(2.4, 1.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(300)));
    } else if (name === 'trap') {
      this.T(this.add.image(0, 0, 'bg_sanct').setOrigin(0)); this.T(this.add.rectangle(0, 0, 480, 270, 0x6a5aa0).setOrigin(0).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(900));
      const e = this.actor('entity_s3', 240, 150).setScale(1.5).setDepth(200);
      const ring = this.T(this.add.image(240, 204, 'glow_violet').setBlendMode(Phaser.BlendModes.ADD).setScale(5, 1.6).setAlpha(0.7).setDepth(2));
      this.time.delayedCall(1600, () => { if (!e.scene) return; this.tweens.add({ targets: e, scale: 0.4, alpha: 0.6, y: 210, duration: 2400, onComplete: () => e.setTexture('entity_s0') }); this.tweens.add({ targets: ring, alpha: 0.15, duration: 2600 }); });
    } else if (name === 'smallShadow') {
      home(); standing(nk, 118, 176, 'left'); bed();
      const s = this.actor('entity_s0', 262, 258).setScale(0.45).setAlpha(0).setDepth(260);
      this.tweens.add({ targets: s, alpha: 0.95, duration: 2400, delay: 1200 });
    }
    this.cameras.main.fadeIn(700, 0, 0, 0);
    const durations = { home: 1000, mirror: 1000, trap: 3200, smallShadow: 3500, watcher: 1200 };
    if (durations[name]) await this.sleep(durations[name]);
    if (walkingTeo) {
      walkingTeo.play(`${bk}_walk_right`);
      await new Promise(resolve => this.tweens.add({ targets: [walkingTeo, walkingTeo.groundShadow], x: 238, duration: 1800, onComplete: resolve }));
      walkingTeo.play(`${bk}_idle_right`);
    }
  }

  memoryLights() {
    const glow = this.T(this.add.image(240, 76, 'glow_white').setTint(this.E.tint)
      .setScale(5.5, 2.6).setAlpha(0.08));
    this.tweens.add({ targets: glow, alpha: 0.18, duration: 2300, yoyo: true, repeat: -1 });
    MemorySystem.all.forEach((memory, i) => {
      const shade = MemorySystem.isKept(memory.id) ? 'gold' : 'dim';
      const icon = this.T(this.add.image(180 + i * 24, 29, `icon_${memory.icon}_${shade}`)
        .setScale(1.5).setAlpha(0));
      this.tweens.add({ targets: icon, alpha: 1, y: 26, delay: i * 120, duration: 500 });
    });
  }

  async finalCard() {
    this.cameras.main.fadeOut(900, 0, 0, 0); await this.sleep(1000); this.clear();
    this.memoryLights();
    AudioSystem.coda();
    const S = GameState.data, kept = GameState.kept().length;
    const T = (y, s, size, col, extra = {}) => this.T(this.add.text(240, y, s, { fontFamily: FONT, fontSize: `${size}px`, color: col, align: 'center', ...extra }).setOrigin(0.5).setAlpha(0));
    const parts = [
      T(54, `FINAL ${this.E.n} - ${this.E.subtitle.toUpperCase()}`, 8, '#9aa8c4'), T(84, this.E.title, 16, '#ffe08a'),
      T(124, `Corrupción ${S.corruption}/5   Vínculo ${S.bond}   Recuerdos conservados ${kept}/6`, 8, '#c9a8ff'),
      T(150, FINAL_QUESTION, 8, '#f2e4c4', { wordWrap: { width: 380 }, lineSpacing: 6 }),
      T(186, `Finales descubiertos: ${SaveSystem.endingsSeen().length}/3${this.test ? '  (modo prueba)' : ''}`, 8, '#6a627c'),
    ];
    if (this.test && this.why) parts.push(T(104, `Ruta: ${this.why}`, 8, '#aaa1bd', { wordWrap: { width: 448 } }));
    this.cameras.main.fadeIn(600, 0, 0, 0);
    parts.forEach((p, i) => this.tweens.add({ targets: p, alpha: 1, duration: 900, delay: i * 700 }));
    await this.sleep(parts.length * 700 + 1200);
    const opts = [{ label: 'Volver al menú' }];
    const slot = GameState.activeSlot;
    const canResume = !this.test && SaveSystem.exists(slot);
    if (canResume) opts.unshift({ label: 'Volver al santuario (último guardado)', hint: 'Prueba otras decisiones desde tu partida guardada.' });
    const i = await this.ui.choose('', opts, { center: false, minWidth: 280, bottom: 264 });
    if (canResume && i === 0 && SaveSystem.load(slot)) this.scene.start(GameState.data.scene, { fromLoad: true });
    else this.scene.start('Menu');
  }
}
