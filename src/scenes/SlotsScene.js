// Tres ranuras independientes: nueva partida / cargar. Sobrescribir y eliminar piden confirmación.
import { GameState } from '../state/GameState.js';
import { SaveSystem, SLOTS } from '../systems/SaveSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { FONT, CONFIRM } from './UIScene.js';

export default class SlotsScene extends Phaser.Scene {
  constructor() { super('Slots'); }
  init(data) { this.mode = data.mode || 'load'; }

  create() {
    this.ui = this.scene.get('UI'); this.cameras.main.fadeIn(400, 7, 4, 12); this.sel = 0;
    this.add.rectangle(0, 0, 480, 270, 0x0b0713).setOrigin(0);
    this.add.image(0, 0, 'vignette').setOrigin(0).setAlpha(0.8);
    this.add.text(240, 22, this.mode === 'new' ? 'NUEVA PARTIDA' : 'CARGAR PARTIDA', { fontFamily: FONT, fontSize: '16px', color: '#e8d8ff' }).setOrigin(0.5);
    this.add.text(240, 44, this.mode === 'new' ? 'Elige una ranura para tu historia' : 'Elige la historia que quieres continuar', { fontFamily: FONT, fontSize: '8px', color: '#9aa8c4' }).setOrigin(0.5);
    this.list = []; this.back = this.add.text(40, 252, '< Volver', { fontFamily: FONT, fontSize: '8px', color: '#f2e4c4' }).setInteractive({ useHandCursor: true });
    this.back.on('pointerdown', () => this.goBack()); this.back.on('pointerover', () => this.back.setColor('#ffe08a')); this.back.on('pointerout', () => this.back.setColor('#f2e4c4'));
    this.add.text(440, 252, 'X: borrar', { fontFamily: FONT, fontSize: '8px', color: '#6a627c' }).setOrigin(1, 0);
    this.input.keyboard.addCapture('UP,DOWN,SPACE');
    this.ui.bindMenuKeys(this);
    this.render();
  }

  render() {
    this.list.forEach(c => c.destroy()); this.list = [];
    SLOTS.forEach((n, i) => {
      const d = SaveSystem.read(n), sm = SaveSystem.summary(d), y = 64 + i * 58, c = this.add.container(40, y);
      const used = Boolean(sm) || SaveSystem.exists(n);
      const text = (x, y, label, color) => this.add.text(x, y, label, { fontFamily: FONT, fontSize: '8px', color });
      const g = this.add.graphics(); c.add(g);
      const draw = (hot) => { g.clear(); g.fillStyle(hot ? 0x1c1030 : 0x0d0816, 0.96).fillRect(0, 0, 400, 50); g.lineStyle(1, hot ? 0xffe08a : 0x7c4dff, 1).strokeRect(0.5, 0.5, 399, 49); };
      c.draw = draw; c.add(text(10, 8, `RANURA ${n}`, '#ffe08a'));
      if (sm) {
        c.add(text(90, 8, sm.chapter, '#f2e4c4'));
        c.add(text(10, 24, `Tiempo ${sm.time}  Corrupción ${sm.corruption}/5  Vínculo ${sm.bond}  Mem ${sm.kept}/6`, '#c9a8ff'));
        c.add(text(10, 37, sm.date, '#6a627c'));
      } else {
        const label = used ? 'Datos no válidos' : '- Vacía -';
        c.add(text(90, 8, label, '#a69cbd'));
      }
      if (used) {
        const del = text(392, 8, 'Borrar', '#ff7a9a').setOrigin(1, 0).setInteractive({ useHandCursor: true });
        del.on('pointerdown', (p, lx, ly, ev) => { ev && ev.stopPropagation && ev.stopPropagation(); this.sel = i; this.del(n); }); c.add(del);
      }
      const hit = this.add.rectangle(0, 0, 330, 50, 0xffffff, 0).setOrigin(0).setInteractive({ useHandCursor: true }); c.add(hit);
      hit.on('pointerover', () => { if (!this.ui.isBlocking()) { this.sel = i; this.draw(); } }); hit.on('pointerdown', () => { if (!this.ui.isBlocking()) { this.sel = i; this.act(n); } });
      this.list.push(c);
    });
    this.draw();
  }
  draw() { this.list.forEach((c, i) => c.draw(i === this.sel)); }

  onKey(c) {
    if (CONFIRM.includes(c)) this.act(SLOTS[this.sel]);
    else if (c === 'KeyX' || c === 'Delete') this.del(SLOTS[this.sel]);
    else if (c === 'Escape') this.goBack();
  }

  goBack() { AudioSystem.sfx('back'); this.scene.start('Menu'); }

  async act(n) {
    const used = SaveSystem.exists(n);
    if (this.mode === 'load') {
      if (!used) { AudioSystem.sfx('error'); this.ui.toast('Esa ranura está vacía'); return; }
      if (!SaveSystem.load(n)) { this.ui.toast('No se pudo cargar', 'lost'); return; }
      AudioSystem.sfx('confirm'); this.ui.resumeSlot(this); return;
    }
    if (used && !await this.ui.confirm(`La ranura ${n} ya tiene una partida. ¿Sobrescribirla con una nueva?`, 'Sí, sobrescribir', 'No, cancelar')) return;
    GameState.reset(); GameState.activeSlot = null;
    if (!SaveSystem.save(n)) this.ui.toast('No se pudo guardar. Juegas sin autoguardado.', 'lost');
    AudioSystem.sfx('confirm');
    this.cameras.main.fadeOut(600, 7, 4, 12); this.time.delayedCall(650, () => this.scene.start('Home', { fromLoad: false }));
  }

  async del(n) {
    if (!SaveSystem.exists(n)) return;
    if (!await this.ui.confirm(`¿Eliminar la partida de la ranura ${n}? No se puede deshacer.`, 'Sí, eliminar', 'No, conservar')) return;
    this.ui.toast(SaveSystem.delete(n) ? `Ranura ${n} eliminada` : 'No se pudo eliminar');
    this.render();
  }
}
