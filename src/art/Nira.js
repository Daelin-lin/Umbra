import { drawMap, px, r } from './Pixel.js';

// Cada capa se dibuja a resolución nativa. El último píxel de la suela queda en y=33.
const colors = {
  X:'#160f27', h:'#2b203f', m:'#483462', l:'#76539a', v:'#ac83d6',
  s:'#ffceaa', t:'#db906e', b:'#ec8f8d', w:'#fff7de', e:'#9863ff',
  j:'#607349', d:'#384934', g:'#a0ad67', a:'#302835', k:'#956040',
  u:'#d89853', f:'#f8d988', p:'#414760', n:'#252437', z:'#80728a',
};

const crown = [
  '.....XXXXXXX....',
  '...XXmmmmmhhXX..',
  '..XmllmmmhhhhhX.',
  '.XmmlvmhhhhhhmhX',
  '.XmlmmhhmhmmhmhX',
];
const faces = {
  down: [
    'XmmhhhmmhhmmhhhX',
    'XhhhmmhhthhmhhhX',
    'XhhhttsssttthhhX',
    'XmhXXXXssXXXXhmX',
    'XhhswXssssXwshhX',
    'XhtseesssseeshhX',
    'XhtbbssssssbbthX',
    '.XhtsssttsssthX.',
    '..XXXtsssstXXX..',
    '.....XttttX.....',
  ],
  up: [
    'XlmmhhmmhhmmhhhX',
    'XmmhhmmmhhhmmhhX',
    'XhmhhhmhhhhhmhhX',
    'XhhhhhhhhhhhhhhX',
    'XhmhhXXXXXXhhmhX',
    'XhhhXuffffuXhhhX',
    'XhmXhmmmmhhhXmhX',
    '.XhXmmllmhhhXhX.',
    '..XXXmmhhhhXXX..',
    '....XXXXXXXX....',
  ],
  side: [
    'XmmhhmmhhmmhhhhX',
    'XhhmmhthhhmhhhhX',
    '.XhtsssthhhmhhhX',
    '.XXXXssshhtthhhX',
    '.XwesssshhtshhhX',
    '.XevsssshhfthhX.',
    'XtbbssssshhhhmX.',
    '.XtsssssthhhXX..',
    '..XssssttXXX....',
    '...XXXtttX......',
  ],
};
const tail = ['.XmmhX','XmlmhX','XlmhhX','XmmhhX','XhmhhX','XhhhX.','XhhX..','XhX...','XX....'];
const jacket = {
  down: ['.XXttttXX.','XgjXwwXjgX','XkjjffjjkX','XujdwwdjuX','XkjdaadjkX',
    'XjjjaajjjX','XgjjffjjgX','XjjdaadjjX','XjdaaaadjX','XXnnnnnnXX'],
  up: ['.XggggggX.','XjkXXXXkjX','XkkuuuukkX','XkukkkkukX','XkaaffaakX',
    'XkkkffkkkX','XukkkkkkuX','XkakkkkakX','XdaaaaaadX','XXnnnnnnXX'],
  side: ['.XttgggX..','XwjjjjjkX.','XfjjdjkkuX','XjjjdjkkuX','XjjjdjaafX',
    'XjjjdjkkkX','XgjjdjkkuX','XjjjdjkkkX','XdddddaaaX','XXnnnnXX..'],
};
const boot = ['XppnX','XppnX','XppnX','XzpnX','XppnX','XnnnX','XkkkX','XuuuX','XwwuX','XXXXX'];
const farBoot = ['XnnnX','XnnnX','XnnnX','XppnX','XnnnX','XnnnX','XaaaX','XkkkX','XuukX','XXXXX'];
const sleeve = ['.XX.','XggX','XjjX','XjdX','XjdX','XddX','XukX','XssX','XttX','.XX.'];

function arm(g, x, y, level, palette) {
  drawMap(g, sleeve, palette, x, y);
  for (let i = 0; i < level * 2; i++) {
    px(g, x + 1 + i % 2, y + 8 - i, i % 2 ? '#be93ff' : '#8745ff');
  }
}


// Perfil hacia la izquierda. El pie apoyado recorre el suelo de delante hacia atrás.
// Cada fila indica desplazamiento del tobillo, elevación y avance de la rodilla.
const cycle = [
  [-5, 0, -3], [-3, 0, -2], [0, 0, -1], [3, 0, 0],
  [5, 0, 1], [4, 2, -1], [0, 3, -3], [-4, 2, -4],
];
const nearShoe = ['.XkkkX','XuuukX','XwwwuX','XXXXXX'];
const farShoe = ['.XaaaX','XkkkaX','XuuukX','XXXXXX'];

function profileLeg(g, [ankle, lift, knee], near) {
  const hip = near ? 9 : 10;
  const length = 6 - lift;
  for (let i = 0; i <= length; i++) {
    const t = i / length;
    const dx = t < 0.5 ? knee * 2 * t : knee + (ankle - knee) * (2 * t - 1);
    const x = hip + Math.round(dx);
    r(g, x, 24 + i, 5, 1, colors.X);
    r(g, x + 1, 24 + i, 3, 1, near ? colors.p : colors.n);
  }
  drawMap(g, near ? nearShoe : farShoe, colors, hip + ankle - 1, 30 - lift);
}

function legs(g, side, stride, phase) {
  if (!side) {
    drawMap(g, farBoot, colors, 12, 24 - Math.max(0, stride));
    drawMap(g, boot, colors, 7, 24 + Math.min(0, stride));
    return;
  }
  profileLeg(g, phase < 0 ? [1, 0, 0] : cycle[(phase + 4) % 8], false);
  profileLeg(g, phase < 0 ? [-1, 0, 0] : cycle[phase], true);
}

const teo = {
  ...colors, h:'#593326', m:'#82462b', l:'#af6940', v:'#da9754', e:'#60331d',
  j:'#98a7be', d:'#596683', g:'#d1d6de', k:'#ba7741', u:'#ecb564', f:'#fff1ac',
};
const shortHair = [
  '....XX...XX.....',
  '..XXmmXXXmmXXX..',
  '.XmmllmmmhmmmhX.',
  '.XmlvmhmhmhhmmhX',
  'XmmhmhhmmhmhhhhX',
];
const coat = [
  '.XuuuuuuX.','XukkkkkkuX','XjjjjjjukX','XgjjjjjukX','XjjjjjjffX',
  'XjjjjjjjdX','XgjjjjjgdX','XjjjjjjjdX','XddddddddX','XXnnnnnnXX',
];

export function drawTeoHead(g, view, y) {
  drawMap(g, shortHair, teo, 4, y);
  drawMap(g, faces[view], teo, 4, y + 5);
  if (view === 'up') {
    r(g, 7, y + 9, 10, 4, teo.h);
    r(g, 9, y + 13, 6, 1, teo.m);
  }
}

function pose(frame, side) {
  if (!side || frame < 4) return {
    phase: -1, swing: [0, 1, -1, 0][frame], bob: Number(frame !== 0),
  };
  const phase = frame - 4;
  return { phase, swing: [2, 1, 0, -1, -2, -1, 0, 1][phase], bob: Number(phase % 4 < 2) };
}

function upperBody(g, view, y, swing, mark, child) {
  const palette = child ? teo : colors;
  const side = view === 'side';
  if (side) arm(g, 6 - swing, y + 14, 0, palette);
  drawMap(g, child ? coat : jacket[view], palette, 7, y + 14);
  if (side) arm(g, 10 + swing, y + 14, mark, palette);
  else {
    arm(g, 4, y + 14 + swing, view === 'up' ? mark : 0, palette);
    arm(g, 16, y + 14 - swing, view === 'down' ? mark : 0, palette);
  }
}

export function drawSibling(g, dir, frame, mark, child = false, feet = g) {
  const side = dir === 'left' || dir === 'right';
  const view = side ? 'side' : dir;
  const { phase, swing, bob } = pose(frame, side);
  legs(feet, side, swing, phase);
  torso(g, view, swing, mark, child);
  return bob;
}

function torso(g, view, swing, mark, child) {
  const y = 1;
  const side = view === 'side';
  const sway = Math.sign(swing);
  if (!child && side) drawMap(g, tail, colors, 17 + sway, y + 6);
  if (!child && view === 'down') drawMap(g, tail, colors, 2 + sway, y + 6);
  upperBody(g, view, y, swing, mark, child);
  if (child) return drawTeoHead(g, view, y);
  drawMap(g, crown, colors, 4, y);
  drawMap(g, faces[view], colors, 4, y + 5);
  if (view === 'up') drawMap(g, tail, colors, 9 + sway, y + 11);
}
