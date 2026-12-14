// Menú principal: Nueva partida, Continuar, Cargar, Probar finales y Controles.
import { GameState } from '../state/GameState.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { RouteSystem } from '../systems/RouteSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { ENDINGS, TEST_PRESETS } from '../data/endings.js';
import { FONT, CONFIRM } from './UIScene.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create({ prepare } = {}) {
    // Permite mostrar el primer cuadro antes de preparar el resto del arte.
    if (prepare) {
      this.time.delayedCall(50, prepare);
      this.events.once('shutdown', prepare);
    }
    this.ui = this.scene.get('UI'); this.ui.leaveWorld(); GameState.testMode = false;
    this.cameras.main.setBounds(0, 0, 960, 270).fadeIn(900, 7, 4, 12);
    this.add.image(0, 0, 'bg_forest_b').setOrigin(0).setDepth(0);
    this.tweens.add({ targets: this.cameras.main, scrollX: 480, duration: 70000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.particles(0, 0, 'spark', { emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 60, 960, 210) }, lifespan: 4200, speedY: { min: -12, max: -3 }, alpha: { start: 0.9, end: 0 }, scale: { min: 0.4, max: 0.9 }, frequency: 90, tint: [0xffc070, 0xb388ff], blendMode: 'ADD' }).setDepth(5);
    this.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(6).setAlpha(0.8);
    // ojos de la entidad que parpadean en la oscuridad
    const eyes = [-5, 5].map(dx => this.add.image(404 + dx, 225, 'dot').setTint(0xe0c8ff).setScale(2, 1.5).setScrollFactor(0).setBlendMode(Phaser.BlendModes.ADD).setDepth(7));
    const eg = this.add.image(404, 225, 'glow_violet').setScrollFactor(0).setBlendMode(Phaser.BlendModes.ADD).setDepth(7).setScale(0.8).setAlpha(0.5);
    const blink = () => { this.tweens.add({ targets: [...eyes, eg], alpha: 0, duration: 120, yoyo: true, onComplete: () => this.time.delayedCall(2000 + Math.random() * 4000, blink) }); }; blink();

    const title = this.add.text(240, 52, 'UMBRA', { fontFamily: FONT, fontSize: '32px', color: '#e8d8ff' }).setOrigin(0.5).setScrollFactor(0).setDepth(10).setShadow(0, 3, '#7c4dff', 0, false, true);
    this.tweens.add({ targets: title, alpha: 0.82, duration: 2200, yoyo: true, repeat: -1 });
    this.add.text(240, 84, 'El pacto de las sombras', { fontFamily: FONT, fontSize: '8px', color: '#ffe08a' }).setOrigin(0.5).setScrollFactor(0).setDepth(10);
    this.seen = this.add.text(240, 258, '', { fontFamily: FONT, fontSize: '8px', color: '#9aa8c4' }).setOrigin(0.5).setScrollFactor(0).setDepth(10);
    this.cursor = this.add.graphics().setScrollFactor(0).setDepth(10);
    this.input.keyboard.addCapture('UP,DOWN,SPACE');
    this.keys = this.input.keyboard.addKeys('W,S,E,UP,DOWN,ENTER,SPACE,ESC');
    this.ui.bindMenuKeys(this);
    AudioSystem.setScene('Menu', 1);
    this.mode = 'main'; this.build();
  }

  items() {
    if (this.mode === 'tests') return [
      ...Object.keys(ENDINGS).map(id => ({ label: `Final ${ENDINGS[id].n}: ${ENDINGS[id].title}`, run: () => this.startTest(id) })),
      { label: 'Volver', run: () => { this.mode = 'main'; this.build(); } },
    ];
    const latest = SaveSystem.latest();
    return [
      { label: 'Nueva partida', run: () => this.scene.start('Slots', { mode: 'new' }) },
      { label: 'Continuar', disabled: !latest, run: () => this.loadSlot(latest.slot) },
      { label: 'Cargar partida', run: () => this.scene.start('Slots', { mode: 'load' }) },
      { label: 'Probar finales', run: () => { this.mode = 'tests'; this.build(); } },
      { label: 'Controles', run: () => this.ui.info('CONTROLES', ['WASD / flechas: caminar', 'E: interactuar y avanzar diálogos', 'T: cambiar ritmo durante el diálogo', 'Q: tejer sombra a cambio de un recuerdo', 'J: diario de recuerdos', 'Esc: pausa, guardar - M: silenciar', 'Opciones: W/S y E, o con el ratón']).catch(() => {}) },
    ];
  }

  build() {
    (this.rows || []).forEach(r => r.destroy()); this.list = this.items(); this.sel = Math.max(0, this.list.findIndex(i => !i.disabled));
    const y0 = this.mode === 'tests' ? 124 : 118;
    if (this.mode === 'tests') { this.rows = [this.add.text(240, 104, 'PROBAR FINALES (sin jugar toda la historia)', { fontFamily: FONT, fontSize: '8px', color: '#c9a8ff' }).setOrigin(0.5).setScrollFactor(0).setDepth(10)]; } else this.rows = [];
    this.list.forEach((it, i) => {
      const t = this.add.text(240, y0 + i * 22, it.label, { fontFamily: FONT, fontSize: '8px', color: '#f2e4c4' }).setOrigin(0.5).setScrollFactor(0).setDepth(10);
      t.setInteractive({ useHandCursor: !it.disabled }); t.on('pointerover', () => { if (!it.disabled && !this.ui.isBlocking()) { this.sel = i; this.draw(); } }); t.on('pointerdown', () => { if (!this.ui.isBlocking()) this.choose(i); });
      this.rows.push(t); it.t = t;
    });
    this.rowsStart = y0; this.seen.setText(`Finales vistos: ${SaveSystem.endingsSeen().length}/3`);
    this.draw();
  }

  draw() {
    const g = this.cursor; g.clear();
    this.list.forEach((it, i) => it.t.setColor(it.disabled ? '#5a5270' : i === this.sel ? '#ffe08a' : '#f2e4c4'));
    const it = this.list[this.sel], w = it.t.width / 2 + 14, y = this.rowsStart + this.sel * 22;
    g.fillStyle(0xffe08a, 1).fillTriangle(240 - w, y - 4, 240 - w, y + 4, 240 - w + 6, y).fillTriangle(240 + w, y - 4, 240 + w, y + 4, 240 + w - 6, y);
  }

  onKey(c) {
    if (CONFIRM.includes(c)) this.choose(this.sel);
    else if (c === 'Escape' && this.mode === 'tests') { this.mode = 'main'; this.build(); }
  }

  choose(i) { const it = this.list[i]; if (!it || it.disabled) { AudioSystem.sfx('error'); return; } AudioSystem.sfx('confirm'); it.run(); }

  loadSlot(n) {
    if (!SaveSystem.load(n)) { this.ui.toast('No se pudo cargar la partida', 'lost'); return; }
    this.ui.resumeSlot(this);
  }

  // Probar finales: carga un estado predefinido y deja que RouteSystem resuelva el desenlace.
  startTest(id) {
    const p = TEST_PRESETS[id]; GameState.reset(); GameState.testMode = true; GameState.activeSlot = null;
    const d = GameState.data; d.corruption = p.corruption; d.bond = p.bond; d.truth = p.truth; d.truthPoints = p.truthPoints; d.flags = { ...p.flags, pactMet: true };
    p.lost.forEach(m => { d.memories[m] = 'lost'; d.lostOrder.push(m); }); d.playtime = 600;
    const res = RouteSystem.resolve(); SaveSystem.markEnding(res.id);
    this.cameras.main.fadeOut(600, 0, 0, 0); this.time.delayedCall(650, () => this.scene.start('Ending', { id: res.id, test: true, why: res.why }));
  }
}
