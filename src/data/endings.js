// Los tres finales. `beats` los reproduce EndingScene en orden.
// Cada paso contiene un diálogo, un efecto o una tarjeta.
export const ENDINGS = {
  prestada: {
    n: 1, title: 'UNA VIDA PRESTADA', subtitle: 'Final intermedio',
    music: 1, tint: 0xd8c8f0,
    beats: [
      { card: 'El ritual se rompe a medias. La luz del santuario se apaga.' },
      { fx: 'home' },
      { say: [
        { w: 'narr', t: 'Amanece en casa. La fiebre de Teo cedió durante la noche.' },
        { w: 'teo', t: 'Nira... ¿eres tú? Tienes ojeras de fantasma.' },
        { w: 'nira', t: 'Sí. Soy yo. Te reconozco, Teo. Eso... eso aún lo conservo.' },
        { w: 'teo', t: '¿Te acuerdas de lo que me prometiste junto al río?' },
        { w: 'nira', t: 'No recuerdo exactamente qué prometimos... pero podemos hacer una nueva promesa.' },
      ] },
      { fx: 'watcher' },
      { say: [{ w: 'sombra', t: 'Me arrebataste mi oportunidad... pero sigues llevando mi marca.' }] },
    ],
  },
  regreso: {
    n: 2, title: 'LA QUE REGRESÓ', subtitle: 'Final malo',
    music: 3, tint: 0x8a70a8,
    beats: [
      { card: 'Ya no queda nada de ti que me estorbe, pequeña.' },
      { fx: 'home' },
      { say: [
        { w: 'narr', t: 'La puerta se abre. Teo, ya sano, levanta la vista.' },
        { w: 'teo', t: '¡Nira! ¡Sabía que volverías!' },
        { w: 'nira?', t: 'También te extrañé.' },
        { w: 'narr', t: 'Pero ya no es su hermana.' },
      ] },
      { fx: 'mirror' },
      { say: [{ w: 'sombra', t: 'Al fin... estoy en casa.' }] },
    ],
  },
  ultimo: {
    n: 3, title: 'EL ÚLTIMO RECUERDO', subtitle: 'Final verdadero',
    music: 0, tint: 0xfff0dc,
    beats: [
      { card: 'Puede imitar tus recuerdos. Pero no puede crear lo que sientes.' },
      { fx: 'trap' },
      { say: [
        { w: 'sombra', t: 'No... ¡No puedes! Yo tenía su voz, su canción, su rostro...' },
        { w: 'nira', t: 'Tenías mis recuerdos. Pero nunca tuviste lo que había entre nosotros.' },
        { w: 'narr', t: 'El pacto se rompe. La entidad se deshace entre las sombras del santuario.' },
      ] },
      { fx: 'home' },
      { say: [
        { w: 'narr', t: 'Teo despierta con la mañana. Nira está sentada junto a su cama.' },
        { w: 'teo', t: 'Nira... ¿por qué me miras así? ¿Estás bien?' },
        { w: 'teo', t: '¿Y entonces cómo sabes que soy tu hermano?' },
        { w: 'nira', t: 'No sé explicarlo... pero sé que eres alguien a quien quiero proteger.' },
      ] },
      { fx: 'smallShadow' },
    ],
  },
};

export const FINAL_QUESTION = '¿Cuánto de ti estás dispuesta a perder para salvar a alguien que amas?';

// Estados predefinidos para "Probar finales" (no requiere editar código).
export const TEST_PRESETS = {
  prestada: { corruption: 2, bond: 3, truth: false, truthPoints: 1, lost: ['cancion', 'promesa'], flags: { pact: true } },
  regreso:  { corruption: 5, bond: 1, truth: false, truthPoints: 0, lost: ['cancion', 'rostro', 'promesa', 'motivo', 'voz'], flags: { pact: true } },
  ultimo:   { corruption: 2, bond: 5, truth: true,  truthPoints: 3, lost: ['cancion', 'rostro'], flags: { pact: true, pactBroken: true } },
};
