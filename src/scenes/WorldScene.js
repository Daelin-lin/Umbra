// Base de los tres escenarios: jugadora, colisiones, interacción (E), magia (Q), sombras dinámicas, transiciones.
import { GameState } from '../state/GameState.js';
import { BAD_CORRUPTION } from '../systems/RouteSystem.js';
import { SaveSystem, WORLDS } from '../systems/SaveSystem.js';
import { MemorySystem } from '../systems/MemorySystem.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import AtmosphereSystem from '../systems/AtmosphereSystem.js';
import Entity from '../systems/EntitySystem.js';
import { ABORT, FONT } from './UIScene.js';
import { playerKey } from './BootScene.js';
import { FOREST } from '../data/dialogues.js';

// La prioridad de las teclas opuestas forma parte de los controles originales.
function direction(keys) {
  if (keys.A.isDown || keys.LEFT.isDown) return 'left';
  if (keys.D.isDown || keys.RIGHT.isDown) return 'right';
  if (keys.W.isDown || keys.UP.isDown) return 'up';
  if (keys.S.isDown || keys.DOWN.isDown) return 'down';
  return 'idle';
}
const VELOCITY = { left: [-62, 0], right: [62, 0], up: [0, -62], down: [0, 62], idle: [0, 0] };

export default class WorldScene extends Phaser.Scene {
  init(data = {}) { this.initData = data; }

  create() {
    this.entity = null;
    GameState.world = this; this.ui = this.scene.get('UI'); this.locked = false; this.acting = false;
    this.interacts = []; this.targets = []; this.lights = []; this.walls = this.physics.add.staticGroup();
    const { w, h } = this.cfg;
    this.physics.world.setBounds(0, 0, w, h); this.cameras.main.setBounds(0, 0, w, h);
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,Q,UP,DOWN,LEFT,RIGHT');
    this.press = { E: false, Q: false };
    this.input.keyboard.on('keydown-E', () => { this.press.E = true; });
    this.input.keyboard.on('keydown-Q', () => { this.press.Q = true; });
    this.build();
    const d = GameState.data, sp = this.initData.fromLoad && d.pos && d.scene === this.scene.key ? d.pos : this.cfg.spawn;
    this.pk = playerKey(this, GameState.markLevel());
    this.player = this.physics.add.sprite(sp.x, sp.y, this.pk, 0).setOrigin(0.5, 1).setCollideWorldBounds(true);
    const { width, height } = this.player;
    this.player.body.setSize(8, 5).setOffset((width - 8) / 2, height - 5);
    this.player.dir = 'down';
    this.shadowX = this.shadowY = null;
    this.shadow = this.add.image(sp.x, sp.y, 'shadow').setDepth(1);
    this.physics.add.collider(this.player, this.walls);
    if (w > 480) this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.prompt = this.add.text(0, 0, '', { fontFamily: FONT, fontSize: '8px', color: '#ffe08a', backgroundColor: '#0d0816', padding: { x: 3, y: 2 } }).setOrigin(0.5, 1).setDepth(9400).setVisible(false);
    this.afterBuild?.();
    AudioSystem.setScene(this.scene.key, GameState.atmoLevel());
    this.atmo = new AtmosphereSystem(this, { w, h, player: this.player, palette: this.cfg.palette, ...this.atmosphere });
    this.onChange = () => { this.pk = playerKey(this, GameState.markLevel()); this.entity?.setStage(GameState.entityStage(), true); };
    GameState.events.on('change', this.onChange);
    this.events.once('shutdown', () => { GameState.events.off('change', this.onChange); if (GameState.world === this) GameState.world = null; });
    this.ui.setHud(true); this.ui.hint(null);
    this.cameras.main.fadeIn(800, 7, 4, 12);
    d.scene = this.scene.key; d.chapter = WORLDS.indexOf(d.scene) + 1;
    this.run(() => this.onEnter());
  }

  async intro(flag, title, ...dialogues) {
    if (GameState.flag(flag) || (this.initData.fromLoad && GameState.data.pos)) return false;
    this.setCutscene(true);
    await this.ui.banner(title, `Capítulo ${GameState.data.chapter}`);
    for (const lines of dialogues) await this.say(lines);
    GameState.setFlag(flag);
    this.setCutscene(false);
    return true;
  }

  sleep(ms) { return new Promise(res => this.time.delayedCall(ms, res)); }
  run(fn) { return Promise.resolve().then(fn).catch(e => { if (e?.message !== ABORT) console.error(e); }); }
  say(l) { return this.ui.say(l); }

  addWall(x, y, w, h) {
    const wall = this.add.zone(x + w / 2, y + h / 2, w, h);
    this.walls.add(wall);
    return wall;
  }
  removeWall(wall) { this.walls.remove(wall, true, true); }
  addLight(x, y, tint = 0xffc070, scale = 3, key = 'glow_gold', flicker = true) {
    const g = this.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setTint(tint).setScale(scale).setAlpha(0.5).setDepth(8200);
    if (flicker) this.tweens.add({ targets: g, alpha: { from: 0.35, to: 0.65 }, scale: scale * 1.08, duration: 300 + Math.random() * 400, yoyo: true, repeat: -1 });
    this.lights.push({ x, y, r: Infinity }); return g;
  }
  addInteract(o) { o.r = o.r || 22; this.interacts.push(o); return o; }
  addTarget(o) { o.r = o.r || 40; this.targets.push(o); return o; }
  createEntity(x, y) { this.entity = new Entity(this, x, y); }
  puff(x, y, color = 0xb388ff, n = 14) {
    const p = this.add.particles(x, y, 'spark', { speed: { min: 20, max: 70 }, lifespan: 700, scale: { start: 1, end: 0 }, alpha: { start: 1, end: 0 }, tint: color, blendMode: 'ADD', emitting: false }).setDepth(9300);
    p.explode(n); this.time.delayedCall(900, () => p.destroy());
  }
  setCutscene(v) { this.locked = v; if (v) this.player.setVelocity(0); }

  // ——— bucle ———
  inputBlocked() { return this.locked || this.acting || this.ui.isBlocking(); }

  update() {
    const p = this.player, blocked = this.inputBlocked();
    const move = blocked ? 'idle' : direction(this.keys);
    if (move !== 'idle') p.dir = move;
    AudioSystem.footstep(p, move !== 'idle');
    p.setVelocity(...VELOCITY[move]);
    p.anims.play(`${this.pk}_${move === 'idle' ? 'idle' : 'walk'}_${p.dir}`, true);
    this.updateDepth();
    this.updateShadows(); this.updateInteract(blocked);
    if (!blocked) {
      if (this.press.E && this.near) this.useInteract(this.near);
      else if (this.press.Q) this.run(() => this.castMagic());
    }
    this.press.E = false; this.press.Q = false;
    this.sceneUpdate?.();
  }

  updateDepth() {
    const { player, entity } = this;
    if (player.depth !== player.y) player.setDepth(player.y);
    if (entity && entity.sprite.depth !== entity.y) entity.setDepth(entity.y);
  }

  updateShadows() {
    const { x, y, depth, active } = this.player;
    if (!active) return this.shadow.setVisible(false);
    // Las luces son fijas durante la escena.
    if (x === this.shadowX && y === this.shadowY) return;
    this.atmo.backlight.setPosition(x, y - this.player.height / 2);
    this.shadowX = x;
    this.shadowY = y;
    if (this.shadow.depth !== depth - 1) this.shadow.setDepth(depth - 1);
    const light = this.nearest(this.lights);
    if (!light) return this.shadow.setPosition(x + 2, y - 1).setScale(1.65, 1);
    const distance = Math.hypot(x - light.x, y - light.y);
    const angle = Math.atan2(y - light.y, x - light.x);
    const offset = Math.min(7, 900 / (distance + 60));
    this.shadow.setPosition(x + Math.cos(angle) * offset, y - 1 + Math.sin(angle) * offset * 0.35)
      .setScale(1.65 + Math.min(0.6, distance / 400), 1);
  }

  nearest(items) {
    const { x, y } = this.player;
    let best = null, closest = Infinity;
    for (const item of items) {
      if (item.enabled && !item.enabled()) continue;
      const distance = (x - item.x) ** 2 + (y - item.y) ** 2;
      if (distance >= closest || distance >= item.r ** 2) continue;
      best = item;
      closest = distance;
    }
    return best;
  }

  updateInteract(blocked) {
    this.near = blocked ? null : this.nearest(this.interacts);
    const magic = !blocked && GameState.flag('pact') && this.nearest(this.targets);
    if (this.near) {
      const extra = magic ? '  [Q] Magia' : '';
      return this.showPrompt(`[E] ${this.near.label}${extra}`, '#ffe08a');
    }
    if (magic) return this.showPrompt('[Q] Tejer sombra', '#c9a8ff');
    this.prompt.setVisible(false);
  }

  showPrompt(text, color) {
    // setColor vuelve a pintar el lienzo de texto incluso con el mismo color.
    if (this.prompt.style.color !== color) this.prompt.setColor(color);
    if (this.prompt.text !== text) this.prompt.setText(text);
    const left = this.cameras.main.scrollX;
    const margin = this.prompt.width / 2 + 4;
    const x = Math.max(left + margin, Math.min(this.player.x, left + 480 - margin));
    this.prompt.setPosition(x, this.player.y - this.player.height - 4).setVisible(true);
  }

  async useInteract(it) {
    this.acting = true; this.player.setVelocity(0); this.prompt.setVisible(false); AudioSystem.sfx('select');
    try { await it.run(); } catch (e) { if (e?.message !== ABORT) console.error(e); }
    this.acting = false; this.ui.lockUntil = this.time.now + 150;
  }

  // ——— magia de sombras: efecto visual, animación, +corrupción, recuerdo sacrificado, avance de la entidad ———
  async payForMagic(memory) {
    GameState.addCorruption(1);
    if (memory) MemorySystem.lose(memory.id);
    await this.sleep(500);
  }

  magicCost() {
    const next = GameState.corruption + 1;
    if (GameState.corruption >= BAD_CORRUPTION) return 'Corrupción +1. La marca ya está al límite.';
    if (next === BAD_CORRUPTION) return 'Corrupción +1. La marca llegará al límite.';
    return `Corrupción: ${GameState.corruption} a ${next} de ${BAD_CORRUPTION}.`;
  }

  chooseMemory(kept, cancel) {
    const suggested = MemorySystem.suggest();
    const question = kept.length === 1 ? 'Es tu último recuerdo.' : '¿Qué recuerdo entregas?';
    const back = cancel ? ' [Esc] Cancelar' : '';
    const options = kept.map(m => {
      const loss = Math.min(GameState.bond, m.bondPenalty);
      const penalty = loss ? ` (vínculo -${loss})` : '';
      const hint = m.id === suggested?.id ? 'La Sombra sugiere este: "el que menos duele".' : m.kept;
      return { label: m.title + penalty, hint };
    });
    return this.ui.choose(`${question} ${this.magicCost()}${back}`, options, { cancel, minWidth: 440 });
  }

  async selectPayment() {
    const kept = GameState.kept();
    if (kept.length) {
      const i = await this.chooseMemory(kept, true);
      return kept[i];
    }
    const choice = await this.ui.choose(`Sin recuerdos. ${this.magicCost()}`, [
      { label: 'Volver' }, { label: 'Tejer sombra de todos modos' },
    ], { cancel: true, minWidth: 400 });
    if (choice !== 1) return;
    await this.say({ w: 'narr', t: 'No te queda ningún recuerdo que entregar. La sombra toma lo que queda de ti.' });
    return null;
  }

  async castMagic() {
    if (!GameState.flag('pact')) { this.ui.toast('Aún no sabes tejer sombras.'); return; }
    const p = this.player;
    const tg = this.nearest(this.targets);
    const side = Math.sign(VELOCITY[p.dir][0]);
    if (!tg) { AudioSystem.sfx('error'); this.puff(p.x + 8 * side, p.y - 12, 0x4a2a86, 6); this.ui.toast('La sombra no responde aquí.'); return; }
    this.acting = true;
    try {
      const pay = await this.selectPayment();
      // undefined indica cancelación. null permite lanzar magia sin recuerdos.
      if (pay === undefined) return;
      p.setVelocity(0);
      await this.animateMagic(p, side);
      await this.payForMagic(pay);
      await tg.onCast();
      await this.commentOnMagic();
      SaveSystem.autosave();
    } finally {
      this.acting = false;
    }
  }

  async animateMagic(p, side) {
    AudioSystem.sfx('magic'); this.cameras.main.flash(260, 124, 77, 255);
    const hx = p.x + Math.round(p.width / 3) * side, hy = p.y - Math.round(p.height * 0.36);
    const ring = this.add.image(hx, hy, 'glow_violet').setBlendMode(Phaser.BlendModes.ADD).setDepth(9300).setScale(0.3);
    this.tweens.add({ targets: ring, scale: 4, alpha: 0, duration: 800, onComplete: () => ring.destroy() });
    this.puff(hx, hy, 0xb388ff, 32);
    this.tweens.add({ targets: p, y: p.y - 3, duration: 160, yoyo: true, repeat: 2 }); p.setTint(0xc9a8ff); this.time.delayedCall(700, () => p.clearTint());
    await this.sleep(750);
  }

  async commentOnMagic() {
    const c = GameState.corruption;
    if (c === 4 && !GameState.flag('warned4')) { GameState.setFlag('warned4'); await this.say(FOREST.warn4); }
    else if (this.cfg.entityComments && GameState.flag('pactMet') && c < 5 && FOREST.afterMagic[c]) {
      await this.say(FOREST.afterMagic[c]);
    }
  }

  // ——— cambio de escena ———
  async goto(key, delay = 800) {
    this.setCutscene(true); AudioSystem.sfx('door'); this.cameras.main.fadeOut(delay, 7, 4, 12); await this.sleep(delay + 60);
    GameState.data.pos = null; GameState.data.scene = key; GameState.data.chapter = WORLDS.indexOf(key) + 1;
    SaveSystem.autosave(); this.scene.start(key, { fromLoad: false });
  }
}
