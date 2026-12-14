// Escenario 2 — El bosque de las sombras: primer encuentro, el pacto, tutorial de magia, recuerdos y decisiones.
import { SaveSystem } from '../systems/SaveSystem.js';
import WorldScene from './WorldScene.js';
import { GameState } from '../state/GameState.js';
import { DecisionSystem as D } from '../systems/DecisionSystem.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { FOREST } from '../data/dialogues.js';

import { FOREST_TREES } from '../art/Scenery.js';

export default class ForestScene extends WorldScene {
  constructor() { super('Forest'); }
  cfg = { w: 960, h: 270, spawn: { x: 56, y: 232 }, palette: 'warm', entityComments: true };

  build() {
    this.enc = false;
    this.leaving = false;
    const natural = this.add.image(0, 0, 'bg_forest_a').setOrigin(0).setDepth(0);
    this.bgB = this.add.image(0, 0, 'bg_forest_b').setOrigin(0).setDepth(1).setAlpha(0);
    // El fondo generado es opaco. Un reemplazo externo puede tener transparencias.
    if (this.bgB.texture.getSourceImage() instanceof HTMLCanvasElement) this.bgA = natural;
    this.eyes = [];
    this.trees = FOREST_TREES.map(([x, y, k], i) => {
      const t = this.add.image(x, y, k).setOrigin(0.5, 1).setDepth(y).setScale(1 + (i % 3) * 0.05); this.addWall(x - 8, y - 6, 16, 8);
      // Las copas no se solapan. Una capa aditiva evita cambiar de mezcla por árbol.
      const eyeY = y - 118 - (i % 3) * 10;
      for (const dx of [-5, 5]) {
        const eye = this.add.image(x + dx, eyeY, 'dot').setTint(0xd8b8ff)
          .setBlendMode(Phaser.BlendModes.ADD).setScale(2, 1.4).setDepth(199).setAlpha(0);
        this.eyes.push(eye);
      }
      return t;
    });
    this.addWall(0, 0, 960, 178);
    // ruinas con la tablilla
    this.add.image(360, 208, 'ruin').setOrigin(0.5, 1).setDepth(208); this.addWall(300, 198, 24, 10); this.addWall(398, 198, 24, 10);
    this.addInteract({ id: 'tablet', x: 360, y: 216, r: 26, label: 'Leer la tablilla', run: () => this.tablet() });
    // fragmentos de recuerdo
    this.wisps = {};
    [['A', 190, 232], ['B', 862, 232]].forEach(([id, x, y]) => {
      if (GameState.flag('wisp' + id)) return;
      const w = this.makeWisp(x, y, 0xffd878); this.wisps[id] = w;
      this.addInteract({ id: 'wisp' + id, x, y, r: 24, label: 'Tomar el fragmento', enabled: () => !GameState.flag('wisp' + id), run: () => this.wisp(id) });
    });
    // elementos mágicos escondidos
    if (!GameState.flag('hiddenWisp')) {
      this.hidden = this.add.image(800, 226, 'glow_violet').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.18).setDepth(300).setScale(1.2);
      this.tweens.add({ targets: this.hidden, alpha: 0.4, duration: 1500, yoyo: true, repeat: -1 });
      this.addTarget({ id: 'hidden', x: 800, y: 226, r: 48, enabled: () => !GameState.flag('hiddenWisp'), onCast: () => this.revealHidden() });
    }
    // muro de espinas (obstáculo que obliga a usar magia)
    if (!GameState.flag('barrierOpen')) {
      this.thorns = this.add.image(700, 266, 'thorns').setOrigin(0.5, 1).setDepth(266).setScale(1.2, 1.1);
      this.thornWall = this.addWall(684, 170, 32, 98);
      this.tweens.add({ targets: this.thorns, scaleX: 1.26, duration: 900, yoyo: true, repeat: -1 });
      this.addTarget({ id: 'barrier', x: 700, y: 226, r: 58, enabled: () => !GameState.flag('barrierOpen'), onCast: () => this.openBarrier() });
      this.addInteract({ id: 'barrierLook', x: 700, y: 226, r: 44, label: 'Examinar el muro', enabled: () => !GameState.flag('barrierOpen'), run: () => this.say(GameState.flag('pact') ? FOREST.barrierHint : FOREST.barrierNoPact) });
    }
    // detalles: cristales y luces tenues
    [[120, 250], [420, 252], [610, 248], [930, 246]].forEach(([x, y]) => this.addLight(x, y, 0xb388ff, 1.2, 'glow_violet'));
  }

  makeWisp(x, y, tint) {
    const g = this.add.image(x, y - 12, 'glow_gold').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6).setDepth(y + 5), c = this.add.image(x, y - 12, 'wisp').setDepth(y + 6);
    this.tweens.add({ targets: [g, c], y: y - 18, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: g, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    this.lights.push({ x, y }); return { g, c };
  }
  afterBuild() {
    this.atmosphere = { bgA: this.bgA, bgB: this.bgB, trees: this.trees, eyes: this.eyes, warmFlies: true };
    if (GameState.flag('pactMet')) { this.createEntity(this.player.x - 28, this.player.y); this.entity.following = true; }
  }

  async onEnter() {
    await this.intro('forestIntro', 'EL BOSQUE DE LAS SOMBRAS', FOREST.enter);
    this.updateGoal();
  }

  updateGoal() {
    if (GameState.flag('barrierOpen')) return this.ui.hint(null, 'Sigue a la derecha hasta el santuario.');
    if (GameState.flag('pact')) return this.ui.hint(FOREST.tutorialHint, 'Acércate a las espinas de la derecha y pulsa Q.');
    this.ui.hint('Sigue el sendero hacia el este. J: diario', 'Sigue el sendero a la derecha. [E] Examinar');
  }

  sceneUpdate() {
    if (this.entity?.following) this.entity.follow(this.player);
    if (this.inputBlocked()) return;
    const x = this.player.x;
    if (x > 480 && !this.enc && !GameState.flag('pactMet')) {
      this.enc = true;
      this.run(() => this.encounter());
    }
    if (x > 934 && !this.leaving && GameState.flag('barrierOpen')) {
      this.leaving = true;
      this.run(() => this.leave());
    }
  }

  // ——— el encuentro y el pacto ———
  async encounter() {
    this.setCutscene(true); this.ui.hint(null); const cam = this.cameras.main;
    this.createEntity(572, 236); this.entity.fadeIn(1800);
    cam.stopFollow(); cam.pan(560, 135, 1200, 'Sine.easeInOut'); await this.sleep(1300);
    await this.say(FOREST.encounter.slice(0, 3)); GameState.setFlag('pactMet'); this.entity.face(this.player.x);
    await this.say(FOREST.encounter.slice(3));
    let asked = false, refused = false;
    while (true) {
      const opts = [{ label: 'Aceptar el pacto', hint: 'Cada vez que uses la magia, entregarás un recuerdo.' }, { label: '¿Qué harás con mis recuerdos?', disabled: asked }, { label: '¿Y si me niego?', disabled: refused }];
      const i = await this.ui.choose('La Sombra espera tu respuesta.', opts, { minWidth: 280 });
      if (i === 1) { asked = true; await this.say(FOREST.askPrice); D.apply('forest_ask_price'); this.ui.toast('Algo en su voz titubeó...'); }
      else if (i === 2) { refused = true; await this.say(FOREST.askRefuse); D.apply('forest_ask_refuse'); }
      else break;
    }
    await this.say(FOREST.accept.slice(0, 3)); D.apply('forest_pact');
    this.cameras.main.flash(400, 124, 77, 255); AudioSystem.sfx('magic'); this.puff(this.player.x, this.player.y - 12, 0xb388ff, 30);
    this.ui.toast('Pacto sellado. La marca crece con cada magia', 'lost');
    await this.say(FOREST.accept.slice(3));
    this.entity.following = true; cam.pan(this.player.x, 135, 900, 'Sine.easeInOut'); await this.sleep(950); cam.startFollow(this.player, true, 0.12, 0.12);
    this.setCutscene(false); this.updateGoal(); SaveSystem.autosave();
  }

  // ——— objetos ———
  async tablet() {
    if (D.has('forest_ruin')) return this.say(FOREST.ruin.slice(1, 2));
    await this.say(FOREST.ruin); D.apply('forest_ruin'); this.ui.toast('Una pista sobre la verdad del pacto', 'gain'); AudioSystem.sfx('pick');
  }

  async wisp(id) {
    GameState.setFlag('wisp' + id); const w = this.wisps[id];
    await this.say(id === 'A' ? FOREST.wispA : FOREST.wispB);
    const canGive = GameState.flag('pactMet');
    const i = await this.ui.choose('El fragmento late en tus manos.', [
      { label: 'Guardarlo contra el pecho', hint: GameState.data.lostOrder.length ? 'Fortalece el vínculo y recupera el último recuerdo perdido.' : 'Fortalece tu vínculo con Teo.' },
      { label: canGive ? 'Ofrecérselo a la Sombra' : 'Ofrecerlo (aún no conoces a la Sombra)', disabled: !canGive, hint: 'La Sombra se alimenta. Corrupción +1.' },
    ], { minWidth: 280 });
    this.tweens.add({ targets: [w.g, w.c], alpha: 0, scale: 0.2, duration: 600, onComplete: () => { w.g.destroy(); w.c.destroy(); } });
    AudioSystem.sfx('pick'); this.puff(w.c.x, w.c.y, i === 0 ? 0xffd878 : 0xb388ff, 18);
    if (i === 0) {
      D.apply(`forest_wisp${id}_keep`); this.ui.toast('El lazo con Teo se fortalece', 'gain');
      const m = MemorySystem.restore(); if (m) await this.sleep(300);
    } else {
      D.apply(`forest_wisp${id}_give`); await this.say([{ w: 'sombra', t: 'Qué generosa eres, pequeña. Cada gesto tuyo me hace más real.' }]);
    }
    SaveSystem.autosave();
  }

  async revealHidden() {
    GameState.setFlag('hiddenWisp'); AudioSystem.sfx('pick');
    this.tweens.add({ targets: this.hidden, alpha: 1, scale: 4, duration: 700, yoyo: true, onComplete: () => this.hidden.destroy() });
    await this.say(FOREST.hiddenCast); D.apply('forest_hidden'); this.ui.toast('Una pista sobre la verdad del pacto', 'gain');
  }

  async openBarrier() {
    GameState.setFlag('barrierOpen'); AudioSystem.sfx('break'); this.cameras.main.shake(400, 0.006);
    this.puff(700, 220, 0x7a2a6a, 40); this.puff(700, 190, 0xb388ff, 24);
    this.tweens.add({ targets: this.thorns, alpha: 0, scaleX: 1.8, scaleY: 0.2, duration: 800, onComplete: () => this.thorns.destroy() });
    this.removeWall(this.thornWall); this.updateGoal();
    await this.sleep(900);
  }

  async leave() {
    this.setCutscene(true); await this.say(FOREST.toSanctuary); await this.goto('Sanctuary', 1200);
  }
}
