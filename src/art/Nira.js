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

function arm(g, x, y, level) {
  drawMap(g, sleeve, colors, x, y);
  for (let i = 0; i < level * 2; i++) {
    px(g, x + 1 + i % 2, y + 8 - i, i % 2 ? '#be93ff' : '#8745ff');
  }
}

function legs(g, side, stride) {
  const near = side ? 9 - stride * 3 : 7;
  const far = side ? 10 + stride * 4 : 12;
  drawMap(g, farBoot, colors, far, 24 - Math.max(0, stride));
  drawMap(g, boot, colors, near, 24 + Math.min(0, stride));
  if (side) r(g, near - 1, 32 + Math.min(0, stride), 2, 1, colors.w);
}

export function drawNira(g, dir, frame, mark) {
  const stride = [0, 1, -1, 0][frame];
  const side = dir === 'left' || dir === 'right';
  const view = side ? 'side' : dir;
  const bob = Number(frame === 3 || stride !== 0);
  const y = 1 + bob;
  legs(g, side, stride);
  if (side) {
    drawMap(g, tail, colors, 17 + stride, y + 6);
    arm(g, 6 - stride * 2, y + 14, 0);
  }
  if (dir === 'down') drawMap(g, tail, colors, 2 + stride, y + 6);
  drawMap(g, jacket[view], colors, 7, y + 14);
  if (side) arm(g, 10 + stride * 2, y + 14, mark);
  else {
    arm(g, 4, y + 14 + stride, dir === 'up' ? mark : 0);
    arm(g, 16, y + 14 - stride, dir === 'down' ? mark : 0);
  }
  drawMap(g, crown, colors, 4, y);
  drawMap(g, faces[view], colors, 4, y + 5);
  if (dir === 'up') drawMap(g, tail, colors, 9 + stride, y + 11);
}
