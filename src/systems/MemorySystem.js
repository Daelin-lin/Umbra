// Sistema de recuerdos: perder, recuperar, elegir cuál sacrificar y distorsionar textos.
import { GameState } from '../state/GameState.js';
import { MEMORIES, MEMORY_BY_ID, LOSS_ORDER } from '../data/memories.js';

const GLITCH = '#%&?*+=/<>';

function changeMemory(id, restored) {
  const memory = MEMORY_BY_ID[id];
  GameState.data.memories[id] = restored ? 'kept' : 'lost';
  if (memory.bondPenalty) GameState.addBond(restored ? memory.bondPenalty : -memory.bondPenalty);
  GameState.events.emit(restored ? 'memoryRestored' : 'memoryLost', memory);
  GameState.events.emit('change');
  return memory;
}

export const MemorySystem = {
  all: MEMORIES,
  get(id) { return MEMORY_BY_ID[id]; },
  isKept(id) { return GameState.data.memories[id] === 'kept'; },

  suggest() { const id = LOSS_ORDER.find(i => this.isKept(i)); return id ? MEMORY_BY_ID[id] : null; },

  lose(id) {
    if (!this.get(id) || !this.isKept(id)) return null;
    GameState.data.lostOrder.push(id);
    return changeMemory(id, false);
  },

  restore(id) {
    const target = id || GameState.data.lostOrder.at(-1);
    if (!Object.hasOwn(MEMORY_BY_ID, target) || this.isKept(target)) return null;
    GameState.data.lostOrder = GameState.data.lostOrder.filter(i => i !== target);
    return changeMemory(target, true);
  },

  // Texto distorsionado para recuerdos perdidos. `seed` cambia el patrón (animación del diario).
  distort(text, seed = 0) {
    return text.replace(/[^ ]/g, (ch, i) => {
      const r = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
      const f = r - Math.floor(r);
      return f < 0.38 ? GLITCH[Math.floor(f * 100) % GLITCH.length] : ch;
    });
  },
};
