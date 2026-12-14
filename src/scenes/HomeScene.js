// Escenario 1 — El hogar: atmósfera cálida. Teo enfermo, objetos familiares, el diario y el primer indicio de las sombras.
import { hearth } from '../art/Firelight.js';
import WorldScene from './WorldScene.js';
import { GameState } from '../state/GameState.js';
import { DECISIONS } from '../data/decisions.js';
import { DecisionSystem as D } from '../systems/DecisionSystem.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { INTRO, HOME, teoLine } from '../data/dialogues.js';

export default class HomeScene extends WorldScene {
  constructor() { super('Home'); }
  cfg = { w: 480, h: 270, spawn: { x: 240, y: 226 }, palette: 'home' };

  build() {
    this.add.image(0, 0, 'bg_home').setOrigin(0).setDepth(0);
    hearth(this);
    this.teo = this.add.image(51, 116, 'teo_bed').setOrigin(0).setDepth(6);
    this.tweens.add({ targets: this.teo, y: 117, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    [[0, 0, 480, 106], [0, 0, 20, 270], [460, 0, 20, 270], [0, 264, 480, 6], [34, 100, 74, 92], [256, 166, 94, 36], [122, 134, 54, 38], [414, 200, 34, 34], [54, 218, 28, 24]].forEach(w => this.addWall(...w));
    this.addLight(229, 66, 0xff9a40, 4); this.addLight(335, 160, 0xffc070, 1.8);
    const win = this.addLight(362, 60, 0x8aa8ff, 3.2, 'glow_white', false); win.setAlpha(0.22);
    this.addLight(240, 262, 0xffd890, 2.4, 'glow_gold', false).setAlpha(0.25);

    this.addInteract({ id: 'teo', x: 100, y: 158, r: 40, label: 'Hablar con Teo', run: () => this.talkTeo() });
    this.addInteract({ id: 'photo', x: 288, y: 208, r: 20, label: 'Examinar fotografía', run: () => this.photo() });
    this.addInteract({ id: 'letter', x: 322, y: 208, r: 20, label: 'Leer la carta', run: () => this.letter() });
    this.addInteract({ id: 'journal', x: 148, y: 178, r: 26, label: 'Abrir el diario', run: () => this.journal() });
    this.addInteract({ id: 'window', x: 360, y: 112, r: 28, label: 'Mirar por la ventana', run: () => this.window() });
    this.addInteract({ id: 'hearth', x: 229, y: 112, r: 26, label: 'Examinar', run: () => this.say(HOME.hearth) });
    this.addInteract({ id: 'shelf', x: 70, y: 112, r: 26, label: 'Examinar', run: () => this.say(HOME.shelf) });
    this.addInteract({ id: 'door', x: 240, y: 256, r: 26, label: 'Salir de casa', run: () => this.door() });
  }

  async onEnter() {
    const firstVisit = await this.intro('homeIntro', 'EL HOGAR', INTRO, HOME.start);
    if (firstVisit) this.ui.toast('WASD o flechas: caminar   J: diario   Esc: pausa');
    this.updateGoal();
  }

  updateGoal() {
    let goal = 'Sal por la puerta de abajo cuando estés lista.';
    if (!D.has('home_letter')) goal = 'Lee la carta sobre la mesa, a la derecha. [E]';
    else if (!D.has('home_window')) goal = 'Mira por la ventana de arriba a la derecha. [E]';
    this.ui.hint('Explora la casa. E: interactuar - J: diario - Esc: pausa', goal);
  }

  applyBondChoice(id) {
    if (!D.apply(id) || !DECISIONS[id].effects.bond) return;
    this.ui.toast('El lazo con Teo se fortalece', 'gain');
    AudioSystem.sfx('pick');
  }

  async talkTeo() {
    if (!GameState.flag('talkedTeo')) { await this.say(HOME.teoFirst); GameState.setFlag('talkedTeo'); }
    const topics = [
      ['home_promise', HOME.promise, '(Dicho) La promesa de siempre'],
      ['home_song', HOME.song, '(Hecho) Cantarle la canción'],
      ['home_rest', HOME.rest, '(Dicho) Que descanse'],
    ];
    while (true) {
      const opts = topics.map(([id, , repeated]) => {
        if (id === 'home_song' && !MemorySystem.isKept('cancion')) {
          return { label: 'Cantarle... (olvidaste la canción)', disabled: true };
        }
        const disabled = D.has(id);
        return { label: disabled ? repeated : DECISIONS[id].label, disabled };
      });
      opts.push({ label: 'Terminar de hablar' });
      const i = await this.ui.choose('¿Qué le dices a Teo?', opts, { cancel: true, minWidth: 240 });
      if (!topics[i]) break;
      const [id, lines] = topics[i];
      if (id === 'home_song') AudioSystem.phrase([76, 72, 69]);
      await this.say(lines);
      this.applyBondChoice(id);
    }
    await this.say([{ w: 'narr', t: teoLine(GameState.data) }]);
  }

  async photo() {
    await this.say(HOME.photo);
    this.applyBondChoice('home_photo');
  }
  async letter() {
    await this.say(HOME.letter);
    if (D.apply('home_letter')) this.ui.toast('Ahora sabes a dónde ir: el Bosque de las Sombras');
    this.updateGoal();
  }

  async journal() {
    if (!GameState.flag('journalSeen')) { await this.say(HOME.journal); GameState.setFlag('journalSeen'); }
    await this.ui.openJournal();
  }

  async window() {
    if (D.has('home_window')) { await this.say([{ w: 'narr', t: 'Tu sombra sigue mirando hacia el bosque, inmóvil.' }]); return; }
    const p = this.player;
    await this.say(HOME.window.slice(0, 2));
    // la sombra de Nira se despega de ella y se estira hacia la ventana
    const sh = this.add.sprite(p.x + 4, p.y, this.pk, 0).setOrigin(0.5, 1).setTint(0x000000).setAlpha(0.7).setDepth(p.y + 1);
    AudioSystem.whisper(); this.puff(p.x, p.y - 10, 0x7c4dff, 10);
    this.tweens.add({ targets: sh, x: 362, y: 106, scaleY: 1.5, alpha: 0.2, duration: 2200, ease: 'Sine.easeInOut', onComplete: () => { this.puff(sh.x, sh.y - 10, 0x7c4dff, 14); sh.destroy(); } });
    await this.say(HOME.window.slice(2));
    D.apply('home_window'); GameState.setFlag('shadowHint'); this.updateGoal();
    this.ui.toast('Una voz te llama desde el bosque');
  }

  async door() {
    if (!D.has('home_letter')) return this.say(HOME.doorNoLetter);
    if (!D.has('home_window')) return this.say(HOME.doorNoWindow);
    const i = await this.ui.choose('¿Salir de casa hacia el bosque?', [{ label: 'Sí, salir ahora' }, { label: 'Quedarte un momento más' }], { cancel: true });
    if (i !== 0) return;
    await this.say([{ w: 'nira', t: 'Volveré antes del amanecer, Teo. Te lo prometo.' }, { w: 'teo', t: GameState.bond >= 3 ? 'Lo sé. Siempre vuelves.' : '...Ten cuidado, Nira.' }]);
    this.ui.hint(null); await this.goto('Forest');
  }
}
