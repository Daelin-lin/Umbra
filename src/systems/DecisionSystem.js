// Aplica decisiones: cada una modifica variables del GameState o activa banderas.
import { GameState } from '../state/GameState.js';
import { DECISIONS } from '../data/decisions.js';

export const DecisionSystem = {
  has(id) { return Object.hasOwn(GameState.data.decisions, id); },

  apply(id, { once = true } = {}) {
    const d = DECISIONS[id];
    if (!Object.hasOwn(DECISIONS, id)) {
      console.warn('[UMBRA] decisión desconocida', id);
      return false;
    }
    if (once && this.has(id)) return false;
    GameState.data.decisions[id] = true;
    GameState.applyEffects(d.effects);
    GameState.events.emit('decision', id, d);
    return true;
  },
};
