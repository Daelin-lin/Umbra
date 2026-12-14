// La corrupción tiene prioridad aun si se cumplen los requisitos del pacto roto.
import { GameState } from '../state/GameState.js';

export const TRUTH_THRESHOLD = 3;   // pistas necesarias para "descubrir la verdad"
export const BAD_CORRUPTION = 5;
export const TRUE_BOND = 4;

export const RouteSystem = {
  // Resuelve el final a partir de un estado (por defecto, el actual).
  resolve(s = GameState.data) {
    if (s.corruption >= BAD_CORRUPTION) return { id: 'regreso', why: `corrupción >= ${BAD_CORRUPTION}` };
    if (s.bond >= TRUE_BOND && s.truth && s.flags.pactBroken) return { id: 'ultimo', why: `vínculo >= ${TRUE_BOND}, verdad y pacto roto` };
    return { id: 'prestada', why: 'cualquier otra combinación' };
  },

  // Ruta "probable" en este instante (para el menú de estado y para reaccionar al ambiente).
  tendency(s = GameState.data) {
    const truthReady = s.truth || s.truthPoints >= TRUTH_THRESHOLD;
    if (s.bond >= TRUE_BOND && truthReady && s.corruption < 4) return 'vinculo';
    if (s.corruption >= 3) return 'sombra';
    return 'neutra';
  },

  label(t) { return { sombra: 'Sombras', vinculo: 'Vínculo', neutra: 'Indecisa' }[t]; },

  // Se llama tras cada cambio de estado; avisa solo cuando la ruta cambia.
  _last: null,
  watch() {
    GameState.events.on('change', () => {
      const t = this.tendency();
      if (t !== this._last) { const old = this._last; this._last = t; GameState.events.emit('routeChanged', t, old); }
    });
  },
};
