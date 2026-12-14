// Escena de interfaz persistente: diálogos, opciones, diario, pausa, avisos e indicador de corrupción.
// Las escenas de mundo la usan con async/await:  await ui.say([...])  ·  const i = await ui.choose('¿?', [...])
import { GameState } from '../state/GameState.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { SaveSystem, SLOTS, fmtTime } from '../systems/SaveSystem.js';
import { RouteSystem, TRUTH_THRESHOLD } from '../systems/RouteSystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { ENDINGS } from '../data/endings.js';
import { MEMORIES } from '../data/memories.js';

const MENU_STEP = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 };
export const CONFIRM = ['Enter', 'Space', 'KeyE'];
function nextEnabled(options, index, step) {
  for (let count = 0; count < options.length; count++) {
    index = Phaser.Math.Wrap(index + step, 0, options.length);
    if (!options[index].disabled) break;
  }
  return index;
}

export const FONT = '"Press Start 2P"';
export const ABORT = 'umbra-abort';
const COL = { cream: '#f2e4c4', gold: '#ffe08a', violet: '#c9a8ff', steel: '#9aa8c4', dim: '#6a627c', red: '#ff7a9a' };
const SPEAKER = {
  nira: { name: 'Nira', portrait: 'portrait_nira', col: COL.cream, pitch: 1.2 },
  teo: { name: 'Teo', portrait: 'portrait_teo', col: COL.gold, pitch: 1.6 },
  sombra: { get name() { return GameState.entityName(); }, get portrait() { return GameState.flag('pactMet') ? `portrait_ent${GameState.entityStage()}` : 'portrait_ent0'; }, col: COL.violet, pitch: 0.6 },
  '???': { name: '???', portrait: 'portrait_ent0', col: COL.violet, pitch: 0.5 },
  'nira?': { name: 'Nira', portrait: 'portrait_ent4', col: '#e0c8ff', pitch: 0.9 },
  narr: { name: null, portrait: null, col: COL.steel, pitch: 0.8 },
};

// Phaser puede reenviar el mismo evento antes de terminar el cuadro.
export function bindKeyDown(scene, handle) {
  const seen = new WeakSet();
  scene.input.keyboard.on('keydown', event => {
    if (event.repeat && (CONFIRM.includes(event.code) || event.code === 'KeyT')) return;
    if (seen.has(event)) return;
    seen.add(event);
    handle(event.code);
  });
}

export default class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  guided = true;
  instant = false;

  create() {
    this.physics.world.pause(); // La interfaz no tiene cuerpos de Arcade.
    this.mode = null; this.lockUntil = 0; this.hud = false; this.chain = Promise.resolve(); this.rej = null; this.paused = false;
    this.toastQ = []; this.toastBusy = false; this.hintText = null;
    this.scene.bringToTop();
    this.input.keyboard.addCapture('UP,DOWN,LEFT,RIGHT,SPACE,TAB');
    bindKeyDown(this, code => this.onKey(code));
    this.input.on('pointerdown', () => this.onAdvance());
    this.buildDialogue(); this.buildHud();
    GameState.events.on('change', () => this.refreshHud());
    GameState.events.on('memoryLost', (m) => { this.toast(`Recuerdo perdido: ${m.title}`, 'lost'); AudioSystem.sfx('lose'); });
    GameState.events.on('memoryRestored', (m) => { this.toast(`Recuerdo recuperado: ${m.title}`, 'gain'); AudioSystem.sfx('restore'); });
    GameState.events.on('routeChanged', (t) => { if (this.hud && t === 'sombra') this.toast('La sombra se acerca...', 'lost'); });
  }

  // ——— utilidades ———
  txt(x, y, s, col = COL.cream, size = 8, extra = {}) { return this.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color: col, ...extra }); }
  panel(g, x, y, w, h, alpha = 0.95) {
    g.fillStyle(0x0d0816, alpha).fillRect(x, y, w, h);
    g.lineStyle(1, 0x7c4dff, 1).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    g.lineStyle(1, 0x2a1a3e, 1).strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
    g.fillStyle(0xffe08a, 1); [[x, y], [x + w - 2, y], [x, y + h - 2], [x + w - 2, y + h - 2]].forEach(([a, b]) => g.fillRect(a, b, 2, 2));
  }
  bindMenuKeys(source) {
    bindKeyDown(source, code => {
      if (this.isBlocking() || !source.scene.isActive()) return;
      if (!MENU_STEP[code]) return source.onKey(code);
      source.sel = nextEnabled(source.list, source.sel, MENU_STEP[code]);
      AudioSystem.sfx('select');
      source.draw();
    });
  }

  resumeSlot(source) {
    source.cameras.main.fadeOut(500, 7, 4, 12);
    source.time.delayedCall(520, () => source.scene.start(GameState.data.scene, { fromLoad: true }));
  }

  isBlocking() { return !!this.mode || this.time.now < this.lockUntil; }
  setHud(v) { this.hud = v; this.hudG.setVisible(v); if (!v) { this.hint(null); } this.refreshHud(); }
  abort() { this.rej?.(new Error(ABORT)); this.closeAll(); }
  leaveWorld() {
    this.setHud(false);
    this.closeAll();
    GameState.world = null;
  }

  closeAll() {
    this.dlg.setVisible(false);
    this.release(this.lockUntil);
    this.paused = false;
    this.typeEv?.remove();
  }
  wait(fn) { return new Promise((res, rej) => { this.rej = rej; fn(res); }); }
  release(until = this.time.now + 220) {
    this.box?.destroy();
    this.box = this.panelKey = this.infoDone = null;
    this.rej = this.mode = null;
    this.lockUntil = until;
  }

  // ——— HUD ———
  buildHud() {
    this.hudG = this.add.graphics().setDepth(5).setVisible(false);
    this.hintBg = this.add.graphics().setDepth(6); this.hintT = this.txt(8, 256, '', COL.steel, 8).setDepth(7);
  }
  refreshHud() {
    const g = this.hudG; if (!g) return; g.clear(); if (!this.hud || !GameState.flag('pact')) return;
    const c = GameState.corruption;
    for (let i = 0; i < 5; i++) {
      const x = 462 - i * 11, y = 11, on = i < c;
      g.fillStyle(on ? (c >= 4 ? 0xff5a8a : 0x9a6cff) : 0x2a1a3e, on ? 1 : 0.7);
      g.fillTriangle(x, y - 4, x + 4, y, x, y + 4); g.fillTriangle(x, y - 4, x - 4, y, x, y + 4);
    }
  }
  hint(brief, goal = brief) {
    this.brief = brief;
    this.goal = goal;
    const s = this.guided ? goal : brief;
    this.hintBg.clear().setVisible(Boolean(s));
    this.hintT.setText(s || '').setVisible(Boolean(s));
    if (s) { const w = this.hintT.width + 10; this.hintBg.fillStyle(0x0d0816, 0.8).fillRect(4, 252, w, 14); this.hintT.setPosition(9, 255); }
  }
  update(t, dt) { if (this.hud && !this.paused && GameState.world) GameState.data.playtime += dt / 1000; }

  // ——— avisos ———
  toast(text, kind = 'info') {
    this.toastQ.push({ text, kind }); if (!this.toastBusy) this.nextToast();
  }
  nextToast() {
    const n = this.toastQ.shift(); if (!n) { this.toastBusy = false; return; }
    this.toastBusy = true;
    const col = { lost: COL.red, gain: COL.gold, info: COL.cream }[n.kind], bd = { lost: 0xff5a8a, gain: 0xffe08a, info: 0x7c4dff }[n.kind];
    const t = this.txt(0, 0, n.text, col, 8), w = t.width + 16, h = 18;
    const c = this.add.container(240 - w / 2, -24).setDepth(50);
    const g = this.add.graphics(); g.fillStyle(0x0d0816, 0.95).fillRect(0, 0, w, h); g.lineStyle(1, bd, 1).strokeRect(0.5, 0.5, w - 1, h - 1);
    t.setPosition(8, 5); c.add([g, t]);
    this.tweens.add({ targets: c, y: 22, duration: 220, ease: 'Back.Out', hold: 0, onComplete: () => this.time.delayedCall(2200, () => this.tweens.add({ targets: c, y: -26, alpha: 0, duration: 260, onComplete: () => { c.destroy(); this.nextToast(); } })) });
  }
  banner(title, sub) {
    const events = GameState.world.events;
    const banner = this.add.container(0, 0).setName('chapter-title').setDepth(40).setAlpha(0);
    banner.add([
      this.txt(240, 120, title, COL.gold, 16).setOrigin(0.5),
      this.txt(240, 146, sub, COL.steel, 8).setOrigin(0.5),
    ]);
    // La interfaz sobrevive al mapa. Al reiniciarlo también se cancela la introducción.
    return new Promise((resolve, reject) => {
      const cancel = () => {
        this.tweens.killTweensOf(banner);
        banner.destroy();
        reject(new Error(ABORT));
      };
      events.once('shutdown', cancel);
      this.tweens.add({
        targets: banner, alpha: 1, duration: 450, yoyo: true, hold: 1200,
        onComplete: () => {
          events.off('shutdown', cancel);
          banner.destroy();
          resolve();
        },
      });
    });
  }

  // ——— diálogo ———
  buildDialogue() {
    const c = this.dlg = this.add.container(0, 0).setDepth(20).setVisible(false);
    this.dBg = this.add.graphics(); this.panel(this.dBg, 6, 194, 468, 70, 0.95);
    this.dFrame = this.add.graphics(); this.panel(this.dFrame, 12, 200, 52, 52, 1);
    this.dPortrait = this.add.image(38, 226, 'portrait_nira').setScale(2);
    this.dNameBg = this.add.graphics(); this.dName = this.txt(0, 0, '', COL.gold, 8);
    this.dText = this.txt(72, 204, '', COL.cream, 8, { wordWrap: { width: 392 }, lineSpacing: 5 });
    this.dArrow = this.add.graphics(); this.dArrow.fillStyle(0xffe08a, 1).fillTriangle(0, 0, 8, 0, 4, 5);
    this.dArrow.setPosition(456, 250); this.tweens.add({ targets: this.dArrow, y: 253, yoyo: true, repeat: -1, duration: 400 });
    this.reading = this.txt(468, 184, '', COL.steel, 8, { backgroundColor: '#0d0816' }).setOrigin(1, 0);
    c.add([this.reading, this.dBg, this.dFrame, this.dPortrait, this.dNameBg, this.dName, this.dText, this.dArrow]);
  }

  enqueue(run) {
    this.chain = this.chain.then(run, run);
    return this.chain;
  }
  say(lines) {
    if (!Array.isArray(lines)) lines = [lines];
    return this.enqueue(async () => {
      this.mode = 'dialogue'; this.dlg.setVisible(true);
      AudioSystem.mix(true);
      try {
        for (const ln of lines) await this.line(ln);
      } finally {
        AudioSystem.mix(false);
        this.dlg.setVisible(false);
        this.release();
      }
    });
  }
  line(ln) {
    const sp = SPEAKER[ln.w] || SPEAKER.narr, name = sp.name, por = sp.portrait;
    this.dFrame.setVisible(!!por); this.dPortrait.setVisible(!!por); if (por) this.dPortrait.setTexture(por);
    const x0 = por ? 72 : 18; this.dText.setPosition(x0, 204).setWordWrapWidth(por ? 392 : 446).setColor(sp.col).setText('');
    this.dNameBg.clear(); this.dName.setText(name || '').setVisible(!!name);
    if (name) { const w = this.dName.width + 12; this.dNameBg.fillStyle(0x0d0816, 1).fillRect(66, 184, w, 14); this.dNameBg.lineStyle(1, 0x7c4dff, 1).strokeRect(66.5, 184.5, w - 1, 13); this.dName.setPosition(72, 188).setColor(sp.col); }
    this.reading.setText(this.readingLabel());
    this.dArrow.setVisible(false);
    return this.wait((done) => {
      const full = ln.t; let i = 0; this.typing = true; this.fullText = full; this.doneLine = done;
      if (this.instant) return this.revealLine();
      this.typeEv?.remove();
      this.typeEv = this.time.addEvent({ delay: 26, loop: true, callback: () => {
        i++; this.dText.setText(full.slice(0, i)); if (i % 2 === 0 && full[i - 1] !== ' ') AudioSystem.blip(sp.pitch * (0.9 + Math.random() * 0.2));
        if (i >= full.length) { this.typeEv.remove(); this.typing = false; this.dArrow.setVisible(true); }
      } });
    });
  }
  readingLabel() { return this.instant ? '[T] Letra a letra' : '[T] Texto inmediato'; }

  revealLine() {
    this.typeEv?.remove();
    this.typing = false;
    this.dText.setText(this.fullText);
    this.dArrow.setVisible(true);
  }

  toggleReading() {
    this.instant = !this.instant;
    if (this.mode !== 'dialogue') return;
    this.reading.setText(this.readingLabel());
    if (this.typing) this.revealLine();
  }

  onAdvance() {
    if (this.mode === 'info' && this.infoDone) { const d = this.infoDone; this.release(); d(); return; }
    if (this.mode !== 'dialogue') return;
    if (this.typing) return this.revealLine();
    const d = this.doneLine; this.doneLine = null; if (d) { AudioSystem.sfx('select'); d(); }
  }

  // ——— opciones ———
  choiceLayout(options, opts) {
    const longest = Math.max(...options.map(o => o.label.length));
    const hints = options.map(o => o.hint).filter(Boolean);
    const w = Math.min(448, Math.max(opts.minWidth || 200, longest * 8 + 44, hints.length ? 392 : 0));
    const text = this.txt(12, 0, '', COL.steel, 8, { wordWrap: { width: w - 24 }, lineSpacing: 2 });
    const lines = Math.max(0, ...hints.map(h => text.getWrappedText(h).length));
    return { w, hintT: text, hint: lines * 10 };
  }

  choose(prompt, options, opts = {}) {
    return this.enqueue(() => this.wait((done) => {
      this.mode = 'choice'; let sel = options.findIndex(o => !o.disabled); if (sel < 0) sel = 0;
      const { w, hintT, hint } = this.choiceLayout(options, opts);
      const pr = this.txt(0, 0, prompt || '', COL.steel, 8, { wordWrap: { width: w - 24 }, lineSpacing: 4 });
      const ph = prompt ? pr.height + 10 : 6, rows = options.length * 15, h = ph + rows + hint + 12;
      const x = 240 - w / 2, y = opts.center ? 135 - h / 2 : (opts.bottom || 188) - h;
      const box = this.box = this.add.container(x, y).setDepth(30), g = this.add.graphics(); this.panel(g, 0, 0, w, h);
      box.add(g); pr.setPosition(12, 8); box.add(pr);
      const cur = this.add.graphics();
      hintT.setY(ph + rows + 6);
      const items = options.map((o, i) => { const t = this.txt(26, ph + 6 + i * 15, o.label, o.disabled ? COL.dim : COL.cream, 8); t.setInteractive({ useHandCursor: !o.disabled }); box.add(t);
        t.on('pointerover', () => { if (!o.disabled) { sel = i; draw(); } }); t.on('pointerdown', () => { if (!o.disabled) pick(i); }); return t; });
      box.add([cur, hintT]);
      const draw = () => { cur.clear(); items.forEach((t, i) => t.setColor(options[i].disabled ? COL.dim : i === sel ? COL.gold : COL.cream));
        cur.fillStyle(0xffe08a, 1).fillTriangle(12, ph + 7 + sel * 15, 12, ph + 15 + sel * 15, 18, ph + 11 + sel * 15); hintT.setText(options[sel].hint || ''); };
      const pick = (i) => { AudioSystem.sfx(i < 0 ? 'back' : 'confirm'); this.release(); done(i); };
      this.panelKey = (code) => {
        if (MENU_STEP[code]) {
          const next = nextEnabled(options, sel, MENU_STEP[code]);
          if (next !== sel) { sel = next; AudioSystem.sfx('select'); draw(); }
        }
        else if (CONFIRM.includes(code)) { if (!options[sel].disabled) pick(sel); else AudioSystem.sfx('error'); }
        else if (code === 'Escape' && opts.cancel) pick(-1);
      };
      draw();
    }));
  }

  // ——— panel informativo ———
  info(title, lines) {
    return this.wait((done) => {
      this.mode = 'info'; const h = 40 + lines.length * 14, w = 380;
      const box = this.box = this.add.container(240 - w / 2, 135 - h / 2).setDepth(35), g = this.add.graphics(); this.panel(g, 0, 0, w, h);
      box.add([g, this.txt(w / 2, 10, title, COL.gold, 8).setOrigin(0.5, 0)]);
      lines.forEach((l, i) => box.add(this.txt(16, 28 + i * 14, l, COL.cream, 8, { wordWrap: { width: w - 32 } })));
      box.add(this.txt(w / 2, h - 12, '[E] continuar', COL.dim, 8).setOrigin(0.5, 0.5));
      this.infoDone = done;
    });
  }

  // ——— teclado ———
  onKey(code) {
    if (this.panelKey) return this.panelKey(code);
    if (code === 'KeyT' && this.mode === 'dialogue') return this.toggleReading();
    if (CONFIRM.includes(code)) return this.onAdvance();
    this.hudKey(code);
  }

  hudKey(code) {
    if (!this.hud || !GameState.world || GameState.world.inputBlocked()) return;
    if (['KeyJ', 'Tab'].includes(code)) this.openJournal();
    else if (code === 'Escape') this.openPause();
    else if (code === 'KeyM') {
      AudioSystem.setEnabled(!AudioSystem.enabled);
      this.toast(AudioSystem.enabled ? 'Sonido activado' : 'Sonido silenciado');
    }
  }

  // ——— diario de recuerdos ———
  openJournal() {
    return this.wait((done) => {
      this.mode = 'journal'; const box = this.box = this.add.container(0, 0).setDepth(32), g = this.add.graphics();
      g.fillStyle(0x000000, 0.8).fillRect(0, 0, 480, 270); this.panel(g, 16, 12, 448, 246);
      box.add(g); box.add(this.txt(240, 22, 'DIARIO DE RECUERDOS', COL.gold, 8).setOrigin(0.5, 0));
      let sel = 0, seed = 0; const rows = [];
      MEMORIES.forEach((m, i) => {
        const y = 42 + i * 22, bg = this.add.graphics(), ic = this.add.image(34, y + 2, 'icon_note_gold').setOrigin(0).setScale(1.5), t = this.txt(54, y + 4, m.title, COL.cream, 8);
        t.setInteractive({ useHandCursor: true }); t.on('pointerover', () => { sel = i; draw(); }); box.add([bg, ic, t]); rows.push({ m, bg, ic, t, y });
      });
      const side = this.txt(266, 44, '', COL.steel, 8, { wordWrap: { width: 190 }, lineSpacing: 6 }), desc = this.txt(30, 182, '', COL.cream, 8, { wordWrap: { width: 420 }, lineSpacing: 5 });
      box.add([side, desc, this.txt(240, 246, '[J] o [Esc] cerrar - W/S elegir', COL.dim, 8).setOrigin(0.5, 0)]);
      const draw = () => {
        const kept = MEMORIES.filter(m => MemorySystem.isKept(m.id)).length;
        rows.forEach((r, i) => {
          const ok = MemorySystem.isKept(r.m.id); r.bg.clear(); if (i === sel) r.bg.fillStyle(0x2a1a3e, 1).fillRect(28, r.y - 2, 222, 20);
          r.ic.setTexture(`icon_${r.m.icon}_${ok ? 'gold' : 'dim'}`); r.t.setText(ok ? r.m.title : MemorySystem.distort(r.m.title, seed + i)).setColor(ok ? (i === sel ? COL.gold : COL.cream) : COL.dim);
        });
        const m = rows[sel].m, ok = MemorySystem.isKept(m.id);
        desc.setText(ok ? m.kept : MemorySystem.distort(m.lost, seed)).setColor(ok ? COL.cream : COL.violet);
        side.setText(`Conservados: ${kept}/6\n\nPerdidos: ${6 - kept}\n\nMarca: ${GameState.markLevel()}/4\n\nLo que se pierde alimenta a la entidad.`);
      };
      const glitch = this.time.addEvent({ delay: 140, loop: true, callback: () => { seed++; draw(); } });
      const close = () => { glitch.remove(); AudioSystem.sfx('back'); this.release(); done(); };
      this.panelKey = (code) => {
        if (['KeyJ', 'Escape', 'Tab'].includes(code)) close();
        else if (MENU_STEP[code]) { sel = Phaser.Math.Wrap(sel + MENU_STEP[code], 0, rows.length); AudioSystem.sfx('select'); draw(); }
      };
      draw();
    }).catch(e => { if (e.message !== ABORT) console.error(e); });
  }

  // ——— pausa ———
  async openPause() {
    const w = GameState.world; if (this.mode || !w) return;
    this.paused = true; w.scene.pause(); this.mode = 'pausing';
    try {
      while (true) {
        const options = this.pauseOptions();
        const i = await this.choose('PAUSA', options, { center: true, cancel: true, minWidth: 220 });
        if (i <= 0) break;
        await options[i].run();
        if (!this.paused) return;
      }
    } catch (e) { if (e.message !== ABORT) console.error(e); }
    this.mode = null; this.paused = false; this.lockUntil = this.time.now + 200; if (w.scene.isPaused()) w.scene.resume();
  }
  pauseOptions() {
    return [
      { label: 'Continuar' },
      { label: 'Guardar partida', disabled: GameState.testMode, run: () => this.saveFlow() },
      { label: 'Diario de recuerdos', run: () => this.openJournal() },
      { label: 'Estado de la ruta', run: () => this.info('ESTADO DE LA RUTA', this.statusLines()) },
      { label: `Sonido: ${AudioSystem.enabled ? 'activado' : 'silenciado'}`, run: () => AudioSystem.setEnabled(!AudioSystem.enabled) },
      { label: this.guided ? 'Pistas: guiadas' : 'Pistas: mínimas', run: () => {
        this.guided = !this.guided;
        this.hint(this.brief, this.goal);
      } },
      { label: this.instant ? 'Texto: inmediato' : 'Texto: letra a letra', run: () => this.toggleReading() },
      { label: `Música: ${['normal', 'suave', 'apagada'][AudioSystem.musicMode]}`, run: () => AudioSystem.cycleMusic() },
      { label: 'Controles', run: () => this.info('CONTROLES', ['WASD / flechas: caminar', 'E: interactuar / avanzar diálogo', 'Q: tejer sombra (magia)', 'T: cambiar ritmo durante el diálogo', 'J: diario de recuerdos', 'Esc: pausa - M: silenciar']) },
      { label: 'Volver al menú', run: () => this.confirmExit() },
    ];
  }

  async confirm(prompt, yes, no) {
    const choice = await this.choose(prompt, [{ label: yes }, { label: no }], { center: true });
    return choice === 0;
  }

  async confirmExit() {
    const prompt = '¿Volver al menú? Se pierde el progreso no guardado.';
    if (!await this.confirm(prompt, 'Sí, volver al menú', 'No, seguir jugando')) return;
    GameState.world.scene.stop();
    this.leaveWorld();
    this.scene.start('Menu');
  }

  statusLines() {
    const s = GameState.data, t = RouteSystem.tendency();
    const title = ENDINGS[RouteSystem.resolve().id].title;
    return [`Corrupción: ${s.corruption}/5   Vínculo: ${s.bond}   Pistas de verdad: ${Math.min(s.truthPoints, TRUTH_THRESHOLD)}/${TRUTH_THRESHOLD}`,
      `Recuerdos conservados: ${GameState.kept().length}/6`, `Ruta probable: ${RouteSystem.label(t)}`,
      `Final actual si terminara ahora: ${title[0] + title.slice(1).toLowerCase()}`, `Tiempo de juego: ${fmtTime(s.playtime)}`];
  }
  async saveFlow() {
    const opts = SLOTS.map(n => { const d = SaveSystem.read(n), sm = SaveSystem.summary(d); return { label: `Ranura ${n}: ${sm ? `${sm.chapter.slice(0, 22)} ${sm.time}` : SaveSystem.exists(n) ? 'datos no válidos' : 'vacía'}` }; });
    opts.push({ label: 'Volver' });
    const i = await this.choose('¿En qué ranura guardas?', opts, { center: true, cancel: true, minWidth: 300 });
    const n = SLOTS[i];
    if (!n) return;
    if (SaveSystem.exists(n) && !await this.confirm(`La ranura ${n} ya tiene una partida. ¿Sobrescribir?`, 'Sí, sobrescribir', 'No')) return;
    if (SaveSystem.save(n)) this.toast(`Partida guardada en la ranura ${n}`, 'gain'); else this.toast('No se pudo guardar', 'lost');
  }
}
