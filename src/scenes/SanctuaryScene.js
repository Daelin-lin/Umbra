// Escenario 3 — El santuario: espejos, runas, el altar y la entidad en etapa avanzada. Verdad, confrontación y final.
import WorldScene from './WorldScene.js';
import { GameState } from '../state/GameState.js';
import { DecisionSystem as D } from '../systems/DecisionSystem.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { RouteSystem, TRUTH_THRESHOLD, BAD_CORRUPTION } from '../systems/RouteSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { DECISIONS } from '../data/decisions.js';
import { SANCT } from '../data/dialogues.js';

export default class SanctuaryScene extends WorldScene {
  constructor() { super('Sanctuary'); }
  cfg = { w: 480, h: 270, spawn: { x: 240, y: 246 }, palette: 'cold', entityComments: true };

  build() {
    this.add.image(0, 0, 'bg_sanct').setOrigin(0).setDepth(0);
    this.add.image(240, 104, 'altar').setOrigin(0.5, 1).setDepth(104);
    this.runeGlow = this.add.image(240, 204, 'glow_violet').setBlendMode(Phaser.BlendModes.ADD).setScale(4.4, 1.5).setAlpha(0.3).setDepth(2);
    this.tweens.add({ targets: this.runeGlow, alpha: 0.6, duration: 1400, yoyo: true, repeat: -1 });
    [[0, 0, 480, 100], [0, 100, 196, 52], [284, 100, 196, 52], [204, 96, 72, 16], [214, 112, 52, 14], [0, 262, 480, 8], [31, 178, 18, 10], [141, 178, 18, 10], [311, 178, 18, 10], [421, 178, 18, 10]].forEach(w => this.addWall(...w));
    // antorchas con llama violeta
    for (const x of [96, 384]) {
      this.add.image(x, 176, 'torch').setOrigin(0.5, 1).setDepth(176);
      this.addLight(x, 158, 0x9a6cff, 2.2, 'glow_violet');
    }
    this.add.particles(240, 203, 'spark', {
      x: { min: -54, max: 54 }, speedY: { min: -24, max: -12 }, speedX: { min: -4, max: 4 },
      alpha: { start: 0.85, end: 0 }, scale: { start: 0.65, end: 0 },
      frequency: 235, lifespan: 2300, maxParticles: 10, tint: [0xa7efff, 0xe1afff], blendMode: 'ADD',
    }).setDepth(3);
    // espejos
    this.addMirror(90, 198, 'mirror1', 'Mirar el espejo', () => this.mirror(1));
    this.addMirror(390, 198, 'mirror2', 'Mirar el espejo', () => this.mirror(2));
    if (!GameState.flag('mirror3')) {
      this.veil = this.add.image(440, 242, 'mirror_veil').setOrigin(0.5, 1).setDepth(242); this.addWall(426, 234, 28, 8);
      this.addInteract({ id: 'veil', x: 440, y: 250, r: 28, label: 'Examinar', enabled: () => !GameState.flag('mirror3'), run: () => this.say([{ w: 'narr', t: 'Un espejo cubierto con tela negra. Algo respira detrás.' }, { w: 'nira', t: 'Si lo descubro, la sombra me cobrará un recuerdo...' }]) });
      this.addTarget({ id: 'veil', x: 440, y: 250, r: 48, enabled: () => !GameState.flag('mirror3'), onCast: () => this.revealVeil() });
    }
    this.addInteract({ id: 'runes', x: 240, y: 226, r: 30, label: 'Examinar las runas', run: () => this.say(SANCT.runes) });
    // sello de runas (obstáculo)
    if (!GameState.flag('sealOpen')) {
      this.seal = this.add.image(240, 152, 'seal').setOrigin(0.5, 1).setDepth(152).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: this.seal, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 });
      this.sealWall = this.addWall(196, 138, 88, 14); this.sealLight = this.addLight(240, 140, 0x9a6cff, 2.6, 'glow_violet');
      this.addInteract({ id: 'sealLook', x: 240, y: 168, r: 36, label: 'Examinar el sello', enabled: () => !GameState.flag('sealOpen'), run: () => this.say(SANCT.sealNoMagic) });
      this.addTarget({ id: 'seal', x: 240, y: 168, r: 52, enabled: () => !GameState.flag('sealOpen'), onCast: () => this.openSeal() });
    }
    this.addInteract({ id: 'altar', x: 240, y: 140, r: 36, label: 'Enfrentar a la entidad', enabled: () => GameState.flag('sealOpen'), run: () => this.finale() });
    this.createEntity(240, 118);
  }

  addMirror(x, y, id, label, run) {
    const m = this.add.image(x, y, 'mirror').setOrigin(0.5, 1).setDepth(y); this.addWall(x - 14, y - 8, 28, 8);
    this.addInteract({ id, x, y: y + 8, r: 28, label, run }); return m;
  }

  async onEnter() {
    await this.intro('sanctIntro', 'EL SANTUARIO OLVIDADO', SANCT.enter);
    this.updateGoal();
  }

  updateGoal() {
    if (GameState.flag('sealOpen')) return this.ui.hint('El altar te espera.', 'Acércate al altar y pulsa E cuando estés lista.');
    this.ui.hint('Un sello bloquea el altar. Explora los espejos...', 'Explora los espejos. [Q] Abre el sello del centro.');
  }

  async mirror(n) {
    const id = `sanct_mirror${n}`;
    const lines = n === 1 ? SANCT.mirror1(GameState.data) : SANCT.mirror2;
    await this.say(lines);
    if (D.apply(id)) { this.ui.toast('Una pista sobre la verdad del pacto', 'gain'); AudioSystem.sfx('pick'); }
  }

  async openSeal() {
    GameState.setFlag('sealOpen'); AudioSystem.sfx('break'); this.cameras.main.shake(500, 0.008);
    this.puff(240, 140, 0xb388ff, 44); this.tweens.add({ targets: this.seal, alpha: 0, scaleX: 1.4, duration: 800, onComplete: () => this.seal.destroy() });
    this.removeWall(this.sealWall); this.sealLight.destroy(); this.updateGoal(); await this.sleep(900);
  }

  async revealVeil() {
    GameState.setFlag('mirror3'); AudioSystem.sfx('break'); this.puff(440, 214, 0x7c4dff, 30);
    this.veil.setTexture('mirror'); await this.sleep(500);
    await this.say(SANCT.mirror3Cast); D.apply('sanct_mirror3'); this.ui.toast('Una pista sobre la verdad del pacto', 'gain');
  }

  // ——— confrontación final ———
  async finale() {
    this.setCutscene(true); this.ui.hint(null); this.cameras.main.pan(240, 135, 600); AudioSystem.sfx('select');
    await this.say(SANCT.entityEnter);
    const s = GameState.data;
    if (s.corruption < BAD_CORRUPTION) await this.ritual(s);
    if (s.corruption >= BAD_CORRUPTION) await this.say(SANCT.revealBad);
    else if (!GameState.flag('gaveAll')) await this.chooseAnchor();
    await this.finish(RouteSystem.resolve().id);
  }

  ritualOptions(s, enough) {
    const kept = GameState.kept().length;
    const breakLabel = enough ? DECISIONS.final_break.label : `Romper el pacto (pistas: ${s.truthPoints}/${TRUTH_THRESHOLD})`;
    const cost = DECISIONS.final_give.effects.corruption;
    return [
      { label: breakLabel, disabled: !enough, hint: 'Todo lo que sientes por Teo. Pide un vínculo fuerte.' },
      { label: DECISIONS.final_interrupt.label, hint: kept ? `Entregas un recuerdo. ${this.magicCost()}` : this.magicCost() },
      { label: kept ? 'Entregar todos los recuerdos que quedan' : 'Entregarte a la Sombra',
        hint: `Recuerdos que perderás: ${kept}. Corrupción +${cost}.` },
    ];
  }

  async ritual(s) {
    const enough = s.truthPoints >= TRUTH_THRESHOLD;
    if (enough) { s.truth = true; await this.say(SANCT.revealTrue); this.cameras.main.flash(500, 255, 255, 255); }
    else await this.say(SANCT.revealFalse);

    // Decisión 1 — qué hacer con el ritual
    const i = await this.ui.choose(SANCT.ritualPrompt, this.ritualOptions(s, enough), { minWidth: 300 });
    if (i === 0) {
      D.apply('final_break');
      await this.say([{ w: 'narr', t: 'Cierras los ojos y piensas en la risa de Teo, en el río, en cada promesa.' }, { w: 'sombra', t: '¡No! ¡Eso es mío! ¡Dámelo!' }]);
    } else if (i === 1) {
      const kept = GameState.kept(); let pay = null;
      if (kept.length) {
        const k = await this.chooseMemory(kept, false);
        pay = kept[Math.max(0, k)];
      }
      AudioSystem.sfx('magic'); this.cameras.main.flash(300, 124, 77, 255); this.puff(this.player.x, this.player.y - 12, 0xb388ff, 36); await this.sleep(600);
      D.apply('final_interrupt'); await this.payForMagic(pay);
      await this.say([{ w: 'narr', t: 'La sombra estalla contra el altar. El ritual tiembla, pero no se rompe.' }]);
    } else {
      D.apply('final_give'); GameState.kept().forEach(m => MemorySystem.lose(m.id));
      this.cameras.main.flash(500, 124, 77, 255); AudioSystem.sfx('lose');
      await this.say([{ w: 'sombra', t: 'Gracias. Gracias por todo, pequeña.' }]);
    }
  }

  async chooseAnchor() {
    const kept = GameState.kept();
    if (!kept.length) {
      D.apply('anchor_none');
      return this.say({ w: 'narr', t: SANCT.noAnchor });
    }
    const isBond = m => ['voz', 'promesa'].includes(m.id);
    const options = kept.map(m => ({
      label: m.title, hint: isBond(m) ? 'Un lazo vivo con Teo. Vínculo +1.' : m.kept.slice(0, 60)
    }));
    const k = await this.ui.choose(SANCT.anchorPrompt, options, { minWidth: 280 });
    const m = kept[Math.max(0, k)];
    D.apply(isBond(m) ? `anchor_${m.id}` : 'anchor_other');
    this.ui.toast(`Te aferras a: ${m.title}`, 'gain');
  }

  async finish(endingId) {
    SaveSystem.markEnding(endingId); this.cameras.main.fadeOut(1400, 0, 0, 0); await this.sleep(1500);
    this.ui.setHud(false); this.scene.start('Ending', { id: endingId });
  }
}
