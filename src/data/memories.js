// Recuerdos de Nira. El orden de `loss` es el orden en que la entidad los reclama
// cuando la jugadora no elige cuál entregar.
// bondPenalty: cuánto vínculo se pierde al perder ese recuerdo.
export const MEMORIES = [
  { id: 'cancion', title: 'La canción de mamá', icon: 'note', bondPenalty: 0,
    kept: 'Una nana en tres notas. Mamá la tarareaba mientras trenzaba tu cabello antes de dormir.',
    lost: 'Hay una melodía... pero ya no sabes cómo continúa.' },
  { id: 'rostro', title: 'El rostro de mamá', icon: 'face', bondPenalty: 0,
    kept: 'Sus ojos oscuros, la cicatriz diminuta en la ceja, la forma en que sonreía sin enseñar los dientes.',
    lost: 'Su figura es una mancha cálida. No logras dibujar su cara.' },
  { id: 'promesa', title: 'La primera promesa', icon: 'ring', bondPenalty: 1,
    kept: 'Junto al río, el día que mamá se fue: "Nunca te dejaré solo, Teo."',
    lost: 'Prometiste algo, a alguien, junto al agua. ¿Qué era?' },
  { id: 'motivo', title: 'Por qué empezó el viaje', icon: 'star', bondPenalty: 0,
    kept: 'La fiebre de Teo no cede. Solo la magia de las sombras puede arrancarla. Por eso caminas.',
    lost: 'Caminas hacia algún lugar. Alguien te espera. No sabes por qué.' },
  { id: 'voz', title: 'La voz de Teo', icon: 'wave', bondPenalty: 1,
    kept: 'Su risa ronca cuando se burla de ti. Su "Nira" arrastrado cuando quiere algo.',
    lost: 'Un niño te llama. Su voz suena a lo lejos, bajo el agua.' },
  { id: 'nombre', title: 'Tu propio nombre', icon: 'tag', bondPenalty: 0,
    kept: 'Nira. Así te llamaba mamá, así te llama Teo. Es lo primero que eres.',
    lost: 'Alguien dice un nombre. ¿Es el tuyo? Suena como el de otra persona.' },
];

export const MEMORY_BY_ID = Object.fromEntries(MEMORIES.map(m => [m.id, m]));
export const LOSS_ORDER = ['cancion', 'rostro', 'promesa', 'motivo', 'voz', 'nombre'];

// Iconos 8x8 (X = color, . = vacío)
export const ICONS = {
  note: ['...XX...', '...X.X..', '...X..X.', '...X....', '.XXX....', 'XXXX....', 'XXXX....', '.XX.....'],
  face: ['..XXXX..', '.XXXXXX.', 'XX.XX.XX', 'XXXXXXXX', 'XX....XX', '.XX..XX.', '.XXXXXX.', '..XXXX..'],
  ring: ['..XXXX..', '.X....X.', 'X..XX..X', 'X.X..X.X', 'X.X..X.X', 'X..XX..X', '.X....X.', '..XXXX..'],
  star: ['...XX...', '...XX...', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '.XXXXXX.', '.XX..XX.', 'XX....XX'],
  wave: ['........', '.X...X..', '.X.X.X.X', 'XX.X.X.X', 'XXXXXXXX', 'XX.X.X.X', '.X.X.X.X', '.X...X..'],
  tag: ['.XXXXXX.', 'XX....XX', 'X..XX..X', 'X.X..X.X', 'X.XXXX.X', 'X.X..X.X', 'XX....XX', '.XXXXXX.'],
};
