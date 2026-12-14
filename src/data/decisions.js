// Decisiones importantes. Cada una modifica variables del GameState o activa banderas.
// effects: { bond, corruption, truth, flags:{...} } — se aplican con DecisionSystem.apply(id)
export const DECISIONS = {
  // ——— Capítulo 1: el hogar ———
  home_promise: { label: 'Repetir la promesa de siempre', effects: { bond: 1, flags: { promisedTeo: true } } },
  home_song:    { label: 'Cantarle la canción de mamá',   effects: { bond: 1, flags: { sangSong: true } } },
  home_rest:    { label: 'Decirle que descanse',           effects: {} },
  home_photo:   { label: 'Examinar la fotografía',         effects: { bond: 1 } },
  home_letter:  { label: 'Leer la carta del curandero',    effects: { flags: { readLetter: true } } },
  home_window:  { label: 'Mirar por la ventana',           effects: { flags: { seenWindow: true } } },

  // ——— Capítulo 2: el bosque ———
  forest_ask_price: { label: 'Preguntar qué hará con los recuerdos', effects: { truth: 1 } },
  forest_ask_refuse: { label: 'Preguntar qué pasa si se niega',       effects: { flags: { askedRefuse: true } } },
  forest_pact:      { label: 'Aceptar el pacto',  effects: { flags: { pact: true } } },
  forest_ruin:      { label: 'Descifrar la tablilla', effects: { truth: 1 } },
  forest_wispA_keep:  { label: 'Guardar el fragmento', effects: { bond: 1 } },
  forest_wispA_give:  { label: 'Ofrecer el fragmento a la Sombra', effects: { corruption: 1, flags: { gaveWisp: true } } },
  forest_wispB_keep:  { label: 'Guardar el fragmento', effects: { bond: 1 } },
  forest_wispB_give:  { label: 'Ofrecer el fragmento a la Sombra', effects: { corruption: 1, flags: { gaveWisp: true } } },
  forest_hidden:    { label: 'Revelar la visión oculta', effects: { truth: 1 } },

  // ——— Capítulo 3: el santuario ———
  sanct_mirror1: { label: 'Mirar el espejo de la izquierda', effects: { truth: 1 } },
  sanct_mirror2: { label: 'Mirar el espejo de la derecha',   effects: { truth: 1 } },
  sanct_mirror3: { label: 'Revelar el espejo velado',        effects: { truth: 1 } },
  // Secuencia final
  final_break:     { label: 'Romper el pacto con lo que más amas', effects: { flags: { pactBroken: true } } },
  final_interrupt: { label: 'Interrumpir el ritual con magia',      effects: { flags: { interrupted: true } } },
  final_give:      { label: 'Entregar el último recuerdo',          effects: { corruption: 3, flags: { gaveAll: true } } },
  anchor_voz:      { label: 'Aferrarte a la voz de Teo',        effects: { bond: 1, flags: { anchor: 'voz' } } },
  anchor_promesa:  { label: 'Aferrarte a la promesa',           effects: { bond: 1, flags: { anchor: 'promesa' } } },
  anchor_other:    { label: 'Aferrarte a un recuerdo',          effects: { flags: { anchor: 'other' } } },
  anchor_none:     { label: 'No tienes nada a lo que aferrarte', effects: { bond: -1, flags: { anchor: 'none' } } },
};
