// GameState central: única fuente de verdad de la historia.
// Variables: corrupción, vínculo, verdad, recuerdos, decisiones, progreso de la entidad.
import { MEMORIES } from '../data/memories.js';

// Índice por nivel de corrupción. A partir de cinco se conserva la última etapa.
const ENTITY_STAGE = [0, 1, 2, 2, 3, 4];
const ATMOSPHERE = [0, 1, 1, 2, 2, 3];
const emitter = new Phaser.Events.EventEmitter();

function freshData() {
  return {
    chapter: 1, scene: 'Home', pos: null,
    corruption: 0,             // 0..N (>=5 => final malo)
    bond: 0,                   // vínculo con Teo
    truthPoints: 0,            // pistas de la verdad encontradas
    truth: false,              // verdad descubierta (se decide en el santuario)
    memories: Object.fromEntries(MEMORIES.map(m => [m.id, 'kept'])),
    lostOrder: [],             // orden cronológico de pérdida
    decisions: {},             // id -> true | valor
    flags: {},                 // banderas de progreso
    playtime: 0, savedAt: null,
  };
}

export const GameState = {
  data: freshData(),
  activeSlot: null,
  world: null,                 // escena de mundo actual
  events: emitter,
  testMode: false,

  reset() { this.data = freshData(); this.testMode = false; emitter.emit('change'); },
  load(d) { this.data = structuredClone(d); this.testMode = false; emitter.emit('change'); },

  get corruption() { return this.data.corruption; },
  get bond() { return this.data.bond; },
  get truth() { return this.data.truth; },
  get flags() { return this.data.flags; },
  flag(k) { return !!this.data.flags[k]; },
  setFlag(k, v = true) { this.data.flags[k] = v; emitter.emit('change'); },

  applyEffects({ corruption = 0, bond = 0, truth = 0, flags } = {}) {
    const state = this.data;
    const before = state.corruption;
    state.corruption = Math.max(0, before + corruption);
    state.bond = Math.max(0, state.bond + bond);
    state.truthPoints += truth;
    Object.assign(state.flags, flags);
    emitter.emit('change');
    if (state.corruption !== before) emitter.emit('corruption', state.corruption, before);
  },
  addCorruption(corruption) { this.applyEffects({ corruption }); },
  addBond(bond) { this.applyEffects({ bond }); },

  kept() { return MEMORIES.filter(m => this.data.memories[m.id] === 'kept'); },
  lost() { return MEMORIES.filter(m => this.data.memories[m.id] === 'lost'); },

  // Derivados visuales: ver RouteSystem para el algoritmo de rutas
  entityStage() { return ENTITY_STAGE[Math.min(5, this.corruption)]; },
  atmoLevel() { return ATMOSPHERE[Math.min(5, this.corruption)]; },
  markLevel() { if (!this.flag('pact')) return 0; return Math.min(4, Math.max(1, this.data.corruption)); },
  entityName() { return !this.flag('pactMet') ? '???' : this.entityStage() >= 4 ? 'Nira' : 'Sombra'; },
};
