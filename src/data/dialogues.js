// Guion del demo. w = hablante: nira | teo | sombra | narr
// Los diálogos con variantes reciben el GameState y devuelven líneas distintas según la ruta.

export const INTRO = [
  { w: 'narr', t: 'En el reino de Vael, la magia está prohibida.' },
  { w: 'narr', t: 'Quien la practica es quemado... o, peor, olvidado.' },
  { w: 'narr', t: 'Pero esta noche, en una casa junto al bosque, una niña escucha a su propia sombra.' },
];

export const HOME = {
  start: [
    { w: 'nira', t: 'Otra noche sin que la fiebre ceda...' },
    { w: 'nira', t: 'Tengo que hacer algo. Lo que sea.' },
  ],
  teoFirst: [
    { w: 'teo', t: 'Nira... ¿sigues aquí?' },
    { w: 'nira', t: 'Siempre. Duerme un poco más.' },
    { w: 'teo', t: 'Tengo frío, pero la frente me quema. Qué raro, ¿no?' },
    { w: 'teo', t: 'Soñé con las sombras de la pared. Se estiraban hacia ti, como si te conocieran.' },
  ],
  promise: [
    { w: 'nira', t: 'Te lo prometí cuando éramos pequeños. Que nunca te dejaría solo.' },
    { w: 'teo', t: 'Lo recuerdo. Fue junto al río, el día que se fue mamá.' },
    { w: 'nira', t: 'Y lo cumpliré. Pase lo que pase.' },
  ],
  song: [
    { w: 'narr', t: 'Nira tararea la nana de mamá, tres notas que suben y bajan como una marea.' },
    { w: 'teo', t: 'Esa canción... siempre la cantaba antes de dormir.' },
    { w: 'teo', t: 'Cántala otra vez cuando despierte. Para no olvidarla.' },
  ],
  rest: [
    { w: 'nira', t: 'Descansa, Teo. Yo me encargo.' },
    { w: 'teo', t: 'Siempre dices eso.' },
  ],
  teoDone: [{ w: 'teo', t: 'Gracias por quedarte, Nira.' }],
  teoSongLost: [{ w: 'nira', t: '...Quería cantarle algo. Hay una melodía, pero ya no sé cómo sigue.' }],
  photo: [
    { w: 'narr', t: 'Una fotografía: mamá, Teo y tú junto al río. Ella te sostiene la mano.' },
    { w: 'nira', t: 'Mamá...' },
    { w: 'narr', t: 'Cierras los ojos para memorizar su rostro. Algún día querrás poder recordarlo.' },
  ],
  letter: [
    { w: 'narr', t: 'Carta del curandero Ardan:' },
    { w: 'narr', t: '"Lo siento, hija. La fiebre no cede con hierbas ni plegarias. Solo la magia de las sombras podría arrancarla."' },
    { w: 'narr', t: '"Dicen que en el Bosque de las Sombras aún hay quien escucha. Pero la magia siempre cobra."' },
    { w: 'nira', t: 'La magia está prohibida... pero Teo no puede esperar.' },
  ],
  journal: [
    { w: 'nira', t: 'El diario de recuerdos. Mamá me enseñó a anotar lo que no quería olvidar.' },
    { w: 'narr', t: 'Pulsa J en cualquier momento para abrir tu diario de recuerdos.' },
  ],
  window: [
    { w: 'narr', t: 'La luna entra por la ventana y dibuja tu sombra en el suelo.' },
    { w: 'narr', t: 'Tu sombra no se mueve contigo. Se estira hacia el bosque.' },
    { w: '???', t: '...Nira...' },
    { w: 'nira', t: '¿Quién...? ¿Quién está ahí?' },
    { w: '???', t: 'Ven al claro. Tu hermano no tiene tiempo.' },
  ],
  hearth: [{ w: 'nira', t: 'El fuego mantiene tibio el cuarto. Teo decía que parecía un dragón dormido.' }],
  shelf: [{ w: 'nira', t: 'Los libros de mamá. Nunca terminé de leerlos todos.' }],
  doorNoLetter: [{ w: 'nira', t: 'No puedo irme sin saber a dónde. La carta del curandero sigue sobre la mesa.' }],
  doorNoWindow: [{ w: 'nira', t: 'Algo en la ventana me llama la atención. Debería mirar antes de salir.' }],
};

export const FOREST = {
  enter: [{ w: 'narr', t: 'El Bosque de las Sombras. Dicen que aquí la magia aún respira.' }],
  wispA: [{ w: 'narr', t: 'Un fragmento de luz cálida flota entre los helechos. Huele a pan recién hecho y a risa.' }],
  wispB: [{ w: 'narr', t: 'Otro fragmento. Dentro, una niña con trenzas persigue a un niño pequeño junto al agua.' }],
  hiddenCast: [
    { w: 'narr', t: 'La sombra se estira y descubre un destello oculto entre la niebla.' },
    { w: 'narr', t: 'Dentro: la Sombra, con el rostro de Nira, sonríe a un niño que duerme.' },
    { w: 'nira', t: 'Eso... eso no soy yo. ¿Qué es eso?' },
  ],
  ruin: [
    { w: 'narr', t: 'Una tablilla gastada por siglos. Las runas brillan al tocarlas.' },
    { w: 'narr', t: '"Lo que devora no crea: imita. Cada recuerdo entregado es un ladrillo de un rostro que no es suyo."' },
    { w: 'nira', t: 'Un rostro que no es suyo...' },
  ],
  barrierNoPact: [{ w: 'nira', t: 'Un muro de espinas. No puedo cortarlo con nada de lo que tengo.' }],
  barrierHint: [{ w: 'nira', t: 'Las espinas se agitan. Algo me dice que la sombra podría abrirse paso.' }],
  encounter: [
    { w: 'narr', t: 'En el centro del claro, la oscuridad se condensa. Dos ojos violetas se abren.' },
    { w: 'sombra', t: 'Al fin llegas, pequeña. Te escuché desde antes de que cruzaras el umbral.' },
    { w: 'nira', t: '¿Tú eres quien habla desde mi sombra?' },
    { w: 'sombra', t: 'Soy lo que queda cuando la luz olvida. Tu hermano se apaga, y tú puedes oírme. Eso significa algo.' },
    { w: 'sombra', t: 'Puedo darte el poder de las sombras. Con él, curarás a Teo.' },
    { w: 'nira', t: '¿Y qué quieres a cambio?' },
    { w: 'sombra', t: 'Poca cosa. Cada vez que uses mi poder, me entregarás un recuerdo. Uno solo. Pequeño.' },
  ],
  askPrice: [
    { w: 'nira', t: '¿Qué harás con ellos? ¿Con mis recuerdos?' },
    { w: 'sombra', t: 'Los... guardaré. Para que no se pierdan. Con mucho cuidado.' },
    { w: 'narr', t: 'Hay una pausa. Fue apenas un titubeo. Pero lo notaste.' },
  ],
  askRefuse: [
    { w: 'nira', t: '¿Y si me niego?' },
    { w: 'sombra', t: 'Entonces Teo se apagará antes del amanecer. Tú decides, pequeña.' },
    { w: 'narr', t: 'A lo lejos, una tos que reconoces. O quizá es el viento.' },
  ],
  accept: [
    { w: 'nira', t: 'Acepto. Pero salva a mi hermano.' },
    { w: 'sombra', t: 'Extiende el brazo.' },
    { w: 'narr', t: 'Una marca violeta florece en tu piel, tibia como una caricia.' },
    { w: 'sombra', t: 'Ahora pruébalo. Ese muro de espinas cierra el camino. Acércate y pulsa Q: tejerás sombra.' },
    { w: 'sombra', t: 'Yo te pediré un recuerdo a cambio. Solo uno.' },
  ],
  tutorialHint: 'Acércate al muro de espinas y pulsa Q.',
  // comentarios de la Sombra tras cada magia, según corrupción (1..5+)
  afterMagic: {
    1: [{ w: 'sombra', t: 'Gracias, pequeña. Qué recuerdo tan hermoso... lo cuidaré muy bien.' }],
    2: [{ w: 'sombra', t: 'Cada vez es más fácil, ¿verdad? Casi no duele.' }],
    3: [{ w: 'sombra', t: 'Te sienta bien la oscuridad. Empiezas a parecerte a mí.' }],
    4: [{ w: 'sombra', t: 'Uno más, Nira. Solo uno más, y seremos inseparables.' }],
  },
  warn4: [{ w: 'narr', t: 'La marca llegó a tu hombro. Un paso más y quizá ya no seas tú.' }],
  toSanctuary: [{ w: 'narr', t: 'Al final del sendero, un portal de piedra negra respira frío. El Santuario Olvidado.' }],
};

export const SANCT = {
  enter: [{ w: 'narr', t: 'El Santuario Olvidado. Cada paso resuena como un recuerdo ajeno.' }],
  sealNoMagic: [{ w: 'nira', t: 'Un sello de runas me corta el paso. Solo una sombra podría deshacerlo.' }],
  mirror1: (s) => s.corruption >= 3
    ? [{ w: 'narr', t: 'Tu reflejo sonríe medio segundo antes que tú. Sus ojos brillan violeta.' },
       { w: 'nira', t: 'Ya no me reconozco en el espejo.' }]
    : [{ w: 'narr', t: 'Tu reflejo parpadea cuando tú no lo haces. Luego imita tu gesto, tarde.' },
       { w: 'nira', t: 'Se está aprendiendo mis movimientos...' }],
  mirror2: [
    { w: 'narr', t: 'En el espejo no ves tu cara. Ves escenas: la nana de mamá, el río, la risa de Teo.' },
    { w: 'narr', t: 'Están ordenadas como en un álbum que alguien está armando con tus recuerdos.' },
    { w: 'nira', t: 'No son para salvarlo a él. Son para... ¿construir algo?' },
  ],
  mirror3Cast: [
    { w: 'narr', t: 'La tela cae. El espejo muestra a la Sombra frente a Teo, usando tu voz.' },
    { w: 'nira', t: 'Quiere volver a casa. En mi lugar.' },
  ],
  runes: [{ w: 'narr', t: 'Runas en el suelo. Hablan de "una que se vacía" y "una que se llena".' }],
  entityEnter: [{ w: 'sombra', t: 'Llegaste. Ya casi terminamos, pequeña.' }],
  revealTrue: [
    { w: 'nira', t: 'Lo sé todo. No necesitas mis recuerdos para salvar a Teo.' },
    { w: 'nira', t: 'Los necesitas para ser yo.' },
    { w: 'sombra', t: '...Inteligente. Sí. Una identidad se construye con memorias. Yo no tenía ninguna.' },
    { w: 'sombra', t: 'Pero puedo copiar. Puedo ocupar tu sitio. Él nunca lo notará.' },
    { w: 'nira', t: 'Copiar no es sentir. Y tú no puedes crear lo que hay entre nosotros.' },
  ],
  revealFalse: [
    { w: 'nira', t: '¿Qué estás haciendo con mis recuerdos? ¡Dime la verdad!' },
    { w: 'sombra', t: 'Protegerte, pequeña. Un último recuerdo y Teo estará a salvo para siempre.' },
    { w: 'narr', t: 'No sabes si creerle. Pero no tienes otra pista... y el tiempo se acaba.' },
  ],
  revealBad: [
    { w: 'sombra', t: 'Ya casi no queda nada de ti que me estorbe, Nira.' },
    { w: 'sombra', t: 'Gracias por tu generosidad.' },
    { w: 'narr', t: 'Tu cuerpo se aligera. Tu sombra se hace más densa que tú misma.' },
  ],
  ritualPrompt: 'La Sombra extiende la mano hacia ti. ¿Qué haces?',
  anchorPrompt: 'Antes de que el ritual termine, ¿a qué recuerdo te aferras?',
  noAnchor: 'No te queda ningún recuerdo al que aferrarte.',
};

// Comentarios de Teo según vínculo (usados al hablar de nuevo)
export const teoLine = (s) => s.bond >= 3
  ? 'Teo te mira con ojos brillantes: "Pase lo que pase, sé que volverás."'
  : 'Teo te mira, cansado: "No tardes mucho, Nira..."';
