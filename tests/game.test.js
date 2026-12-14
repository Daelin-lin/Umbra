import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { readFileSync } from 'node:fs';
import { TEST_PRESETS, ENDINGS } from '../src/data/endings.js';
import { DECISIONS } from '../src/data/decisions.js';

globalThis.Phaser = { Scene: class {}, Events: { EventEmitter } };
const { GameState: state } = await import('../src/state/GameState.js');
const { RouteSystem: routes } = await import('../src/systems/RouteSystem.js');
const { MemorySystem: memory } = await import('../src/systems/MemorySystem.js');
const { DecisionSystem: decisions } = await import('../src/systems/DecisionSystem.js');
const { SaveSystem: saves } = await import('../src/systems/SaveSystem.js');
const storage = new Map();
beforeEach(() => {
  storage.clear();
  globalThis.localStorage = {
    getItem: (k) => storage.get(k),
    setItem: (k, v) => storage.set(k, v),
    removeItem: (k) => storage.delete(k),
  };
  state.world = null;
  state.activeSlot = null;
  state.reset();
});
test('cada decisión se aplica una vez y notifica un estado completo', () => {
  for (const [id, { effects }] of Object.entries(DECISIONS)) {
    state.reset();
    let changes = 0;
    const count = () => changes++;
    state.events.on('change', count);
    assert.ok(decisions.apply(id));
    assert.equal(decisions.apply(id), false);
    state.events.off('change', count);
    assert.equal(changes, 1, id);
    assert.equal(state.bond, Math.max(0, effects.bond || 0));
    assert.equal(state.corruption, effects.corruption || 0);
    assert.equal(state.data.truthPoints, effects.truth || 0);
    assert.deepEqual(state.flags, effects.flags || {});
  }
  assert.equal(decisions.apply('constructor'), false);
});
test('pérdida, penalización y restauración LIFO', () => {
  state.addBond(2);
  memory.lose('voz');
  memory.lose('nombre');
  assert.equal(memory.lose('voz'), null);
  assert.equal(state.bond, 1);
  assert.equal(memory.restore().id, 'nombre');
  assert.equal(memory.restore().id, 'voz');
  assert.equal(state.bond, 2);
  assert.equal(memory.restore('inexistente'), null);
});
test('BFS sobre los goto reales y el salto al desenlace', () => {
  const queue = ['Home'],
    seen = new Set(queue);
  for (const scene of queue) {
    const source = readFileSync(new URL('../src/scenes/' + scene + 'Scene.js', import.meta.url), 'utf8');
    for (const [, next] of source.matchAll(/this\.(?:goto|scene\.start)\(['"]([^'"]+)/g)) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  assert.deepEqual(queue, ['Home', 'Forest', 'Sanctuary', 'Ending', 'Menu', 'Slots']);
});
test('umbrales, prioridad y diferencia entre tendencia y final', () => {
  for (const [id, p] of Object.entries(TEST_PRESETS)) assert.equal(routes.resolve(p).id, id);
  for (const corruption of [4, 5])
    for (const bond of [3, 4])
      for (const truth of [false, true])
        for (const pactBroken of [false, true]) {
          const result = routes.resolve({ corruption, bond, truth, flags: { pactBroken } });
          assert.equal(
            result.id,
            corruption === 5 ? 'regreso' : bond === 4 && truth && pactBroken ? 'ultimo' : 'prestada',
          );
        }
  state.addBond(4);
  for (const n of [2, 3]) {
    state.data.truthPoints = n;
    assert.equal(routes.tendency(), n === 3 ? 'vinculo' : 'neutra');
    assert.equal(routes.resolve().id, 'prestada');
  }
});
for (const id of Object.keys(ENDINGS))
  test('recorrido de reglas con dos hechizos obligatorios · ' + id, () => {
    const choose = (key) => assert.ok(decisions.apply(key), key);
    if (id === 'ultimo') ['home_promise', 'home_song', 'home_photo'].forEach(choose);
    choose('home_letter');
    choose('home_window');
    if (id === 'ultimo') choose('forest_ask_price');
    choose('forest_pact');
    for (const cost of ['cancion', 'rostro']) {
      assert.ok(state.flag('pact'));
      state.addCorruption(1);
      assert.ok(memory.lose(cost));
    }
    if (id === 'ultimo') {
      choose('sanct_mirror1');
      choose('sanct_mirror2');
      assert.equal(state.data.truthPoints, 3);
      state.data.truth = true;
      choose('final_break');
      assert.ok(memory.isKept('voz'));
      choose('anchor_voz');
    } else if (id === 'regreso') {
      choose('final_give');
      state.kept().forEach((m) => memory.lose(m.id));
    } else {
      choose('final_interrupt');
      state.addCorruption(1);
      memory.lose('motivo');
      choose('anchor_other');
    }
    assert.equal(routes.resolve().id, id);
  });

test('guardar, recuperar, borrar y aislar ranuras', () => {
  state.world = { scene: { key: 'Home' }, player: { x: 10.5, y: 30 } };
  assert.ok(saves.save(1));
  state.addBond(2);
  saves.save(2);
  assert.ok(saves.load(1));
  assert.equal(state.bond, 0);
  assert.deepEqual(state.data.pos, { x: 11, y: 30 });
  assert.ok(saves.delete(1));
  assert.equal(saves.load(1), false);
  assert.equal(saves.latest().slot, 2);
  assert.equal(saves.save(4), false);
  assert.equal(saves.summary(saves.read(2)).kept, 6);
});
test('destino y recuperación del defecto anterior', () => {
  state.world = { scene: { key: 'Home' }, player: { x: 1, y: 2 } };
  Object.assign(state.data, { chapter: 2, scene: 'Forest' });
  saves.save(1);
  const d = saves.read(1);
  assert.equal(d.scene, 'Forest');
  assert.equal(d.pos, null);
  storage.set('umbra_slot_1', JSON.stringify({ ...d, scene: 'Home', pos: { x: 1, y: 2 } }));
  assert.deepEqual(saves.read(1), d);
});
test('datos dañados y cuota denegada', () => {
  saves.save(1);
  const d = saves.read(1);
  for (const invalid of [
    { lostOrder: ['voz'] },
    { chapter: 4 },
    { scene: 'Boot' },
    { flags: null },
    { pos: { x: 490, y: 1 } },
    { corruption: -1 },
    { savedAt: 12 },
    { memories: {} },
    { decisions: [] },
  ]) {
    storage.set('umbra_slot_1', JSON.stringify({ ...d, ...invalid }));
    assert.equal(saves.read(1), null);
    assert.ok(saves.exists(1));
  }
  storage.set('umbra_slot_1', '{');
  assert.equal(saves.latest(), null);
  storage.set('umbra_endings_seen', '{}');
  saves.markEnding('ultimo');
  saves.markEnding('ultimo');
  assert.deepEqual(saves.endingsSeen(), ['ultimo']);
  localStorage.setItem = () => {
    throw Error('cuota');
  };
  assert.equal(saves.save(2), false);
  assert.equal(state.activeSlot, 1);
  assert.equal(state.data.savedAt, d.savedAt);
});
test('el objetivo habilitado más cercano gana y el límite se excluye', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const w = new World();
  w.player = { x: 0, y: 0 };
  const edge = { x: 3, y: 4, r: 5 };
  assert.equal(w.nearest([edge]), null);
  const near = { ...edge, x: 1 };
  assert.equal(w.nearest([{ ...edge, r: 8 }, near, { ...near, y: 0, enabled: () => false }]), near);
});
import { createHash } from 'node:crypto';
import { ensureHumanAnims, NIRA, TEO } from '../src/art/SpriteFactory.js';

test('regresión visual de los hermanos y las cinco marcas', () => {
  const hash = createHash('sha256');
  const canvas = {
    fillRect(...rect) {
      hash.update(JSON.stringify([this.fillStyle, ...rect]));
    },
  };
  for (const character of [NIRA, TEO]) {
    for (const dir of ['down', 'up', 'left']) {
      for (let frame = 0; frame < (dir === 'left' ? 12 : 4); frame++) {
        for (let mark = 0; mark <= 4; mark++) drawSibling(canvas, dir, frame, mark, character === TEO);
      }
    }
  }
  assert.equal(hash.digest('hex'), 'b200f4c061ddc6a4a221c473288dba1ef9e88944add499beeadd3dcd26e94889');
});

test('movimiento cardinal, prioridad y bloqueo en los 256 estados del teclado', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const w = new World();
  const buttons = ['A', 'LEFT', 'D', 'RIGHT', 'W', 'UP', 'S', 'DOWN'];
  w.ui = { isBlocking: () => false };
  w.press = {};
  w.updateInteract = w.updateShadows = () => {};
  let velocity, animation;
  w.pk = 'nira';
  w.player = {
    setVelocity(x, y) {
      velocity = [x, y];
    },
    setDepth() {},
    anims: {
      play(key) {
        animation = key;
      },
    },
  };
  for (let mask = 0; mask < 256; mask++) {
    w.keys = Object.fromEntries(buttons.map((key, i) => [key, { isDown: Boolean(mask & (1 << i)) }]));
    for (const locked of [false, true]) {
      w.locked = locked;
      w.player.dir = 'down';
      w.update(0, 16);
      const pressed = buttons.filter((key) => w.keys[key].isDown);
      const first = locked ? undefined : pressed[0];
      const expected = {
        A: [-62, 0, 'nira_walk_left'],
        D: [62, 0, 'nira_walk_right'],
        W: [0, -62, 'nira_walk_up'],
        S: [0, 62, 'nira_walk_down'],
      };
      const aliases = { LEFT: 'A', RIGHT: 'D', UP: 'W', DOWN: 'S' };
      assert.deepEqual(
        [...velocity, animation],
        expected[aliases[first] || first] || [0, 0, 'nira_idle_down'],
      );
    }
  }
});

test('niveles visuales se estabilizan al llegar a cinco puntos', () => {
  const stages = [
    [0, 0],
    [1, 1],
    [2, 1],
    [2, 2],
    [3, 2],
    [4, 3],
    [4, 3],
    [4, 3],
  ];
  for (const expected of stages) {
    assert.deepEqual([state.entityStage(), state.atmoLevel()], expected);
    state.addCorruption(1);
  }
});

test('las texturas externas conservan su animación sin volver a dibujarlas', async () => {
  const { buildEntitySheets, buildHumanSheet } = await import('../src/art/SpriteFactory.js');
  const animations = [];
  const scene = { textures: { exists: () => true }, anims: { create: (config) => animations.push(config) } };
  buildHumanSheet(scene, 'protagonist', NIRA);
  buildEntitySheets(scene);
  assert.equal(animations.length, 5);
  for (const [stage, animation] of animations.entries()) {
    assert.equal(animation.key, 'entity_s' + stage + '_idle');
    assert.equal(animation.frameRate, 2);
  }
});
test('audio conserva parámetros y orden de los once efectos', async () => {
  const { AudioSystem } = await import('../src/systems/AudioSystem.js');
  const events = [];
  const fake = {
    tone: (...args) => events.push(['tone', ...args]),
    noise: (...args) => events.push(['noise', ...args]),
  };
  for (const id of [
    'select',
    'confirm',
    'back',
    'error',
    'pick',
    'lose',
    'restore',
    'magic',
    'morph',
    'break',
    'door',
    'unknown',
  ])
    AudioSystem.sfx.call(fake, id);
  assert.deepEqual(events, [
    ['tone', 520, 700, 0.07, 'square', 0.05],
    ['tone', 440, 880, 0.12, 'square', 0.07],
    ['tone', 500, 300, 0.09, 'square', 0.05],
    ['tone', 180, 120, 0.15, 'sawtooth', 0.07],
    ['tone', 660, 1320, 0.25, 'triangle', 0.1],
    ['tone', 700, 80, 0.7, 'sawtooth', 0.09],
    ['noise', 0.7, 900, 1, 0.12],
    ['tone', 300, 900, 0.5, 'sine', 0.1],
    ['tone', 120, 900, 0.5, 'sawtooth', 0.07],
    ['tone', 240, 1500, 0.6, 'sine', 0.07],
    ['noise', 0.6, 1800, 2, 0.12],
    ['tone', 80, 40, 1, 'sawtooth', 0.12],
    ['noise', 1, 400, 0.7, 0.14],
    ['noise', 0.5, 2500, 0.8, 0.2],
    ['tone', 300, 60, 0.4, 'square', 0.08],
    ['tone', 110, 70, 0.3, 'square', 0.08],
  ]);
});

test('la corrupción máxima impide el ritual aunque se conozca la verdad', async () => {
  const { default: Sanctuary } = await import('../src/scenes/SanctuaryScene.js');
  const w = new Sanctuary();
  w.ui = { hint() {} };
  w.setCutscene = () => {};
  w.cameras = { main: { pan() {} } };
  w.say = async () => {};
  w.finish = (id) => {
    w.result = id;
  };
  state.addCorruption(5);
  state.addBond(5);
  state.data.truthPoints = 4;
  await w.finale();
  assert.equal(w.result, 'regreso');
  assert.deepEqual(state.data.decisions, {});
});

test('cancelar magia conserva los recuerdos y libera el control', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const w = new World();
  w.player = { dir: 'down', x: 1, y: 2 };
  w.targets = [{ x: 1, y: 2, r: 4 }];
  w.ui = { choose: async () => -1 };
  state.setFlag('pact');
  await w.castMagic();
  assert.equal(w.acting, false);
  assert.equal(state.corruption, 0);
  assert.deepEqual(state.data.lostOrder, []);
});

test('cada evento de teclado se procesa una sola vez aunque cambie el panel', async () => {
  const { bindKeyDown } = await import('../src/scenes/UIScene.js');
  const keyboard = new EventEmitter();
  const codes = [];
  bindKeyDown({ input: { keyboard } }, (code) => codes.push(code));
  const enter = { code: 'Enter' };
  keyboard.emit('keydown', enter);
  keyboard.emit('keydown', enter);
  keyboard.emit('keydown', { code: 'ArrowDown' });
  keyboard.emit('keydown', enter);
  keyboard.emit('keydown', { code: 'Enter' });
  assert.deepEqual(codes, ['Enter', 'ArrowDown', 'Enter']);
});

test('el aviso sigue al personaje sin repintar texto ni color idénticos', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const world = new World();
  world.player = { x: 10, y: 40, height: 24 };
  const calls = [];
  world.prompt = {
    style: { color: 'gold' },
    setText(text) {
      this.text = text;
      calls.push(text);
      return this;
    },
    setColor(color) {
      this.style.color = color;
      calls.push(color);
      return this;
    },
    setPosition(x, y) {
      this.position = [x, y];
      return this;
    },
    setVisible(v) {
      this.visible = v;
      return this;
    },
  };
  world.cameras = { main: { scrollX: 0 } };
  world.prompt.width = 12;
  world.showPrompt('Leer', 'gold');
  world.player.x = 15;
  world.showPrompt('Leer', 'gold');
  assert.deepEqual(world.prompt.position, [15, 12]);
  world.player.height = 34;
  world.showPrompt('Tejer', 'violet');
  assert.deepEqual(world.prompt.position, [15, 2]);
  assert.deepEqual(calls, ['Leer', 'violet', 'Tejer']);
  world.updateInteract(true);
  assert.equal(world.prompt.visible, false);
});

test('las dos sombras conservan posición, orientación y animación al reciclar el historial', async () => {
  const { default: Sky } = await import('../src/systems/AtmosphereSystem.js');
  const sky = Object.create(Sky.prototype);
  sky.o = { player: { texture: { key: 'a' } } };
  sky.shades = [{}];
  sky.mimics = [];
  sky.scene = {
    add: {
      sprite: () => ({
        texture: { key: 'a' },
        frame: { name: 0 },
        setOrigin() {
          return this;
        },
        setTint() {
          return this;
        },
        setAlpha() {
          return this;
        },
        setDepth() {
          return this;
        },
        setTexture(key, name) {
          this.texture.key = key;
          this.frame.name = name;
          return this;
        },
        setPosition(x, y) {
          this.x = x;
          this.y = y;
          return this;
        },
        setFlipX(flip) {
          this.flip = flip;
          return this;
        },
        destroy() {},
      }),
    },
  };
  sky.updateShades(3);
  const slots = new Set(sky.history);
  assert.equal(slots.size, 48);
  for (let i = 0; i < 160; i++) {
    sky.updateMimics({
      x: i,
      y: 2 * i,
      texture: { key: i < 60 ? 'a' : 'b' },
      frame: { name: i % 4 },
      flipX: i % 2 === 0,
    });
    for (const [index, delay] of [22, 48].entries()) {
      const { spr } = sky.mimics[index];
      const t = i - delay;
      if (t < 0) assert.equal(spr.x, undefined);
      else
        assert.deepEqual(
          [spr.x, spr.y, spr.texture.key, spr.frame.name, spr.flip],
          [t + 6, 2 * t, t < 60 ? 'a' : 'b', t % 4, t % 2 === 0],
        );
    }
  }
  assert.ok(sky.history.every((sample) => slots.has(sample)));
  sky.updateShades(2);
  assert.equal(sky.history, null);
  sky.updateShades(3);
  assert.equal(sky.frames, 0);
});

test('la profundidad solo se recalcula cuando cambia la altura de cada personaje', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const world = new World();
  const updates = [];
  world.player = {
    y: 180,
    setDepth(d) {
      updates.push(['player', d]);
      this.depth = d;
    },
  };
  world.entity = {
    y: 179,
    sprite: {},
    setDepth(d) {
      updates.push(['entity', d]);
      this.sprite.depth = d;
    },
  };
  world.updateDepth();
  world.updateDepth();
  world.player.y = 182;
  world.updateDepth();
  world.entity.y = 181;
  world.updateDepth();
  assert.deepEqual(updates, [
    ['player', 180],
    ['entity', 179],
    ['player', 182],
    ['entity', 181],
  ]);
});

test('el fondo natural reaparece cuando la capa violeta deja de ser opaca', async () => {
  const { default: Sky } = await import('../src/systems/AtmosphereSystem.js');
  const sky = Object.create(Sky.prototype);
  sky.stops = [0xffffff, 0];
  sky.tint = { setFillStyle() {} };
  sky.vig = { setAlpha() {} };
  sky.backlight = { setAlpha() {} };
  sky.o = {
    bgA: {
      setVisible(v) {
        this.visible = v;
      },
    },
    bgB: {
      setAlpha(a) {
        this.alpha = a;
      },
    },
  };
  for (const c of [0, 2.9, 3, 5, 1.5]) {
    sky.cv = { c };
    sky.apply();
    assert.equal(sky.o.bgA.visible, c < 3);
    assert.equal(sky.o.bgB.alpha, Math.min(1, c / 3));
  }
});

test('la entidad se estabiliza al seguir a Nira y vuelve a moverse si cambia su altura', async () => {
  const { default: Entity } = await import('../src/systems/EntitySystem.js');
  const entity = Object.create(Entity.prototype);
  entity.sprite = { setFlipX() {} };
  const player = { x: 150, y: 232, dir: 'right' };
  entity.setPosition(100, 232);
  entity.follow(player);
  assert.equal(entity.y, 231.92);
  for (let i = 0; i < 160; i++) entity.follow(player);
  assert.equal(entity.y, 230);
  player.y = 242;
  entity.follow(player);
  assert.equal(entity.y, 230.4);
});

test('los 14 ojos del bosque conservan brillo y duración en cada nivel', async () => {
  const { default: Sky } = await import('../src/systems/AtmosphereSystem.js');
  const { AudioSystem } = await import('../src/systems/AudioSystem.js');
  const sky = Object.create(Sky.prototype);
  const eyes = Array.from({ length: 14 }, () => ({}));
  sky.o = { eyes };
  const transitions = [];
  sky.scene = {
    tweens: {
      add(tween) {
        if (tween.targets === eyes) transitions.push([tween.alpha, tween.duration]);
      },
    },
  };
  sky.motes = { setFrequency() {}, start() {}, stop() {} };
  const initial = AudioSystem.level;
  try {
    for (const level of [0, 1, 2, 3, 2, 0]) sky.setLevel(level, false);
    assert.deepEqual(
      transitions,
      [0, 0, 0.7, 1, 0.7, 0].map((alpha) => [alpha, 1800]),
    );
  } finally {
    AudioSystem.setLevel(initial);
  }
});

test('la casa reconoce cuando ya se visitó la ventana antes de leer la carta', async () => {
  const { default: Home } = await import('../src/scenes/HomeScene.js');
  const w = new Home();
  const hints = [];
  w.ui = { hint: (_, goal) => hints.push(goal) };
  w.updateGoal();
  decisions.apply('home_window');
  w.updateGoal();
  decisions.apply('home_letter');
  w.updateGoal();
  assert.match(hints[0], /carta/);
  assert.equal(hints[1], hints[0]);
  assert.match(hints[2], /puerta/);
});

test('la pista del bosque refleja el avance al cargar con o sin barrera', async () => {
  const { default: Forest } = await import('../src/scenes/ForestScene.js');
  const w = new Forest();
  const hints = [];
  w.ui = { hint: (_, goal) => hints.push(goal) };
  w.init({ fromLoad: true });
  state.data.pos = { x: 666, y: 226 };
  state.setFlag('pact');
  await w.onEnter();
  state.setFlag('barrierOpen');
  await w.onEnter();
  assert.match(hints[0], /espinas/);
  assert.match(hints[1], /santuario/);
});

test('el aviso del último recuerdo anticipa vínculo y corrupción sin cobrar al cancelar', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const w = new World();
  for (const m of state.kept()) if (m.id !== 'voz') memory.lose(m.id);
  state.addBond(2);
  state.addCorruption(4);
  w.ui = {
    choose: async (prompt, options, settings) => {
      assert.match(prompt, /último recuerdo/);
      assert.match(prompt, /límite/);
      assert.match(options[0].label, /vínculo -1/);
      assert.ok(settings.cancel);
      return -1;
    },
  };
  assert.equal(await w.selectPayment(), undefined);
  assert.equal(state.bond, 2);
  assert.equal(state.corruption, 4);
  assert.equal(state.kept().length, 1);
});

test('sin recuerdos se puede volver o aceptar el coste de magia una sola vez', async () => {
  const { default: World } = await import('../src/scenes/WorldScene.js');
  const w = new World();
  for (const m of state.kept()) memory.lose(m.id);
  state.setFlag('pact');
  let casts = 0;
  w.player = { dir: 'right', x: 1, y: 1, setVelocity() {} };
  w.targets = [
    {
      x: 1,
      y: 1,
      r: 8,
      onCast() {
        casts++;
      },
    },
  ];
  const choices = [-1, 0, 1];
  w.ui = { choose: async () => choices.shift() };
  w.animateMagic = w.say = w.sleep = async () => {};
  w.cfg = {};
  for (const expected of [0, 0, 1]) {
    await w.castMagic();
    assert.equal(state.corruption, expected);
    assert.equal(casts, expected);
    assert.equal(w.acting, false);
  }
});

test('una pulsación mantenida no confirma otra decisión ni alterna dos veces la lectura', async () => {
  const { bindKeyDown } = await import('../src/scenes/UIScene.js');
  const keyboard = new EventEmitter();
  const codes = [];
  bindKeyDown({ input: { keyboard } }, (key) => codes.push(key));
  for (const code of ['KeyT', 'Enter', 'KeyE', 'ArrowDown']) {
    keyboard.emit('keydown', { code });
    keyboard.emit('keydown', { code, repeat: true });
  }
  assert.deepEqual(codes, ['KeyT', 'Enter', 'KeyE', 'ArrowDown', 'ArrowDown']);
});

test('el ritual muestra las pistas pendientes y el coste real de entregar lo que queda', async () => {
  const { default: Sanctuary } = await import('../src/scenes/SanctuaryScene.js');
  const w = new Sanctuary();
  state.data.truthPoints = 2;
  state.data.corruption = 4;
  const [locked, spell, give] = w.ritualOptions(state.data, false);
  assert.ok(locked.disabled);
  assert.match(locked.label, /2\/3/);
  assert.match(spell.hint, /límite/);
  assert.match(give.hint, /6\. Corrupción \+3/);
  for (const m of state.kept()) memory.lose(m.id);
  const [, empty, all] = w.ritualOptions(state.data, false);
  assert.doesNotMatch(empty.hint, /Entregas un recuerdo/);
  assert.match(all.hint, /0\. Corrupción \+3/);
});

test('al interrumpir el ritual con el último recuerdo se cobra solo el precio anunciado', async () => {
  const { default: Sanctuary } = await import('../src/scenes/SanctuaryScene.js');
  const w = new Sanctuary();
  for (const m of state.kept()) if (m.id !== 'promesa') memory.lose(m.id);
  state.addBond(2);
  state.addCorruption(4);
  w.player = { x: 240, y: 180 };
  w.cameras = { main: { flash() {} } };
  w.say = w.sleep = async () => {};
  w.puff = () => {};
  const responses = [1, 0];
  w.ui = { choose: async () => responses.shift() };
  await w.ritual(state.data);
  assert.equal(state.bond, 1);
  assert.equal(state.corruption, 5);
  assert.equal(state.kept().length, 0);
  assert.equal(routes.resolve().id, 'regreso');
});

test('un fondo externo de la casa conserva su propio fuego', async () => {
  const { hearth } = await import('../src/art/Firelight.js');
  const original = globalThis.HTMLCanvasElement;
  globalThis.HTMLCanvasElement = class {};
  try {
    const scene = { textures: { get: () => ({ getSourceImage: () => ({}) }) } };
    assert.deepEqual(hearth(scene), []);
  } finally {
    if (original) globalThis.HTMLCanvasElement = original;
    else delete globalThis.HTMLCanvasElement;
  }
});

test('el contraluz se atenúa al recuperar claridad y tiene un máximo fijo', async () => {
  const { default: Sky } = await import('../src/systems/AtmosphereSystem.js');
  const sky = Object.create(Sky.prototype);
  const levels = [];
  sky.o = {};
  sky.stops = [0xffffff, 0];
  sky.tint = { setFillStyle() {} };
  sky.vig = { setAlpha() {} };
  sky.backlight = {
    setAlpha(value) {
      levels.push(value);
    },
  };
  for (const c of [0, 2, 3, 5, 8, 1]) {
    sky.cv = { c };
    sky.apply();
  }
  assert.deepEqual(levels, [0, 0, 0.12, 0.36, 0.36, 0]);
});

import { THEMES, CODAS, frequency, measure } from '../src/systems/Score.js';

test('Siete temas distintos y tres cierres propios mantienen acotada la polifonía', () => {
  assert.equal(frequency(69), 440);
  const melodies = Object.values(THEMES).map((t) => t.melody.join());
  assert.equal(new Set(melodies).size, 7);
  assert.equal(new Set(Object.values(CODAS).map((c) => c.join())).size, 3);
  for (const [theme, score] of Object.entries(THEMES)) {
    assert.equal(score.melody.length, 32);
    for (let i = 0; i < 64; i++) {
      const { notes, beat } = measure(theme, i, 3);
      assert.ok(beat > 0 && notes.length <= 6);
      for (const [pitch, , gain, duration, pan] of notes) {
        assert.ok(Number.isFinite(frequency(pitch)) && gain > 0 && duration > 0 && Math.abs(pan) <= 1);
      }
    }
  }
});

test('La corrupción añade tensión progresiva y la segunda vuelta responde a la nana', () => {
  const count = (i, level) => measure('Home', i, level).notes.length;
  assert.ok(count(6, 1) > count(6, 0));
  assert.ok(count(6, 2) > count(6, 1));
  assert.ok(count(0, 3) > count(0, 2));
  assert.ok(count(33, 0) > count(1, 0));
});

test('Los pasos dependen del desplazamiento y se reinician al detenerse', async () => {
  const { AudioSystem } = await import('../src/systems/AudioSystem.js');
  const events = [];
  const audio = Object.assign(Object.create(AudioSystem), {
    ready: true,
    enabled: true,
    theme: 'Home',
    lastStep: null,
    tone: () => events.push('tono'),
    noise: () => events.push('superficie'),
  });
  for (const x of [0, 15, 16, 16]) audio.footstep({ x, y: 0 }, true);
  audio.footstep({ x: 16, y: 0 }, false);
  audio.footstep({ x: 100, y: 0 }, true);
  assert.deepEqual(events, ['tono', 'superficie']);
});

import { drawSibling } from '../src/art/Nira.js';

test('Las hojas generadas alternan ocho fases y las externas conservan cuatro', () => {
  for (const extended of [false, true]) {
    const clips = new Map();
    const scene = {
      textures: { get: () => ({ has: (i) => extended && i === 31 }) },
      anims: {
        exists: () => false,
        create: (cfg) =>
          clips.set(
            cfg.key,
            cfg.frames.map((f) => f.frame),
          ),
      },
    };
    ensureHumanAnims(scene, 'brother_gen');
    for (const [dir, start] of [
      ['left', 16],
      ['right', 24],
    ]) {
      const frames = clips.get('brother_gen_walk_' + dir);
      const old = start === 16 ? [5, 4, 6, 4] : [9, 8, 10, 8];
      assert.deepEqual(frames, extended ? Array.from({ length: 8 }, (_, i) => start + i) : old);
    }
  }
});

test('Nira mantiene los pies en el suelo y la marca visible en sus 160 cuadros', () => {
  for (const dir of ['down', 'left', 'right', 'up']) {
    for (let frame = 0; frame < (['left', 'right'].includes(dir) ? 12 : 4); frame++) {
      for (let level = 0; level <= 4; level++) {
        const pixels = new Map();
        const g = {
          fillRect(x, y, w, h) {
            assert.ok(x >= 0 && y >= 0 && x + w <= 24 && y + h <= 34);
            for (let i = 0; i < w; i++)
              for (let j = 0; j < h; j++) pixels.set((y + j) * 24 + x + i, this.fillStyle);
          },
        };
        drawSibling(g, dir, frame, level);
        assert.equal(Math.floor(Math.max(...pixels.keys()) / 24), 33);
        assert.equal(
          [...pixels.values()].filter((c) => c === '#be93ff' || c === '#8745ff').length,
          level * 2,
        );
      }
    }
  }
});
