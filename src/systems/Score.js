// Partituras en notas MIDI. Cada posición dura una corchea. El cero es silencio.
// La nana de Teo (mi, do, la) cambia de registro y de resolución con la historia.
export const THEMES = {
  Menu: {
    bpm: 66, bass: [45, 41, 38, 40], voice: 'sine',
    melody: [76,0,72,0,69,0,0,0, 65,69,72,0,71,0,0,0,
             69,0,65,0,64,0,62,0, 64,0,68,71,0,0,0,0],
  },
  Home: {
    bpm: 72, bass: [45, 41, 48, 43], voice: 'triangle',
    melody: [76,0,72,0,69,0,0,72, 77,0,76,0,72,0,0,0,
             76,0,79,0,76,0,72,0, 71,0,67,0,69,0,0,0],
  },
  Forest: {
    bpm: 84, bass: [45, 43, 41, 40], voice: 'sine',
    melody: [0,76,0,72,0,69,0,0, 74,0,0,71,0,67,0,0,
             69,0,72,0,77,0,76,0, 0,71,0,68,64,0,0,0],
  },
  Sanctuary: {
    bpm: 58, bass: [38, 45, 41, 40], voice: 'sine',
    melody: [81,0,0,0,77,0,76,0, 72,0,0,69,0,0,0,0,
             65,0,69,0,72,0,0,0, 71,0,0,0,68,0,0,0],
  },
  // Una vida prestada: la última frase queda suspendida sobre la dominante.
  prestada: {
    bpm: 62, bass: [45, 48, 41, 40], voice: 'triangle',
    melody: [76,0,72,0,69,0,71,0, 72,0,76,0,79,0,0,0,
             77,0,72,0,69,0,0,0, 71,0,0,0,0,0,0,0],
  },
  // La que regresó: la segunda menor invade el registro grave.
  regreso: {
    bpm: 78, bass: [33, 34, 33, 40], voice: 'triangle',
    melody: [64,0,60,0,58,57,0,0, 53,0,0,58,0,57,0,0,
             64,0,60,0,57,0,58,0, 56,0,0,0,52,0,0,0],
  },
  // El último recuerdo: la nana se resuelve en la mayor.
  ultimo: {
    bpm: 68, bass: [45, 38, 40, 45], voice: 'sine',
    melody: [76,0,73,0,69,0,0,0, 74,0,78,0,81,0,0,0,
             80,0,76,0,71,0,73,0, 69,0,0,0,0,0,0,0],
  },
};

export const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

// Segunda vuelta: una respuesta más grave en los huecos de la melodía.
function answer(notes, score, index, step, beat) {
  const second = Math.floor(index / score.melody.length) % 2;
  const previous = score.melody[step - 1];
  if (second && !score.melody[step] && previous) {
    notes.push([previous - 12, 'triangle', 0.045, beat * 3, -0.38]);
  }
}

function tension(notes, level, step, root, pitch, beat) {
  if (level >= 1 && step % 8 === 6) notes.push([root + 13, 'sine', 0.034, beat * 2, 0.44]);
  if (level >= 2 && step % 4 === 2) notes.push([root - 12, 'triangle', 0.09, beat * 2, 0]);
  if (level === 3 && pitch) notes.push([pitch - 11, 'sine', 0.043, beat * 3, -0.5]);
}

export const CODAS = {
  prestada: [69,72,76,71],
  regreso: [64,60,58,53,52],
  ultimo: [76,73,69,76,81],
};

export function measure(theme, index, level) {
  const score = THEMES[theme];
  const step = index % score.melody.length;
  const root = score.bass[Math.floor(step / 8)];
  const beat = 30 / score.bpm;
  const pitch = score.melody[step];
  const notes = [];
  if (step % 8 === 0) {
    notes.push([root, 'sine', 0.135, beat * 9, 0]);
    notes.push([root + 7, 'triangle', 0.055, beat * 7, -0.24]);
  }
  if (pitch) {
    notes.push([pitch, score.voice, 0.122, beat * 4, 0.18]);
    notes.push([pitch + 12, 'sine', 0.025, beat * 1.5, -0.32]);
  }
  answer(notes, score, index, step, beat);
  tension(notes, level, step, root, pitch, beat);
  return { notes, beat };
}
