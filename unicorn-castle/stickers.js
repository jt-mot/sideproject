// The sticker drawings, also used as the pictures in the spelling game.
// Each is drawn around the middle point (0,0) in a space about 100 wide: a list of [shape, colour].
const two = d => { let x = true; return d + ' ' + d.replace(/-?\d+(\.\d+)?/g, v => { const r = x ? -v : v; x = !x; return r; }); };
const SMILE = ['M-7 9 Q0 17 7 9', null], EYES = [oval(-14, 2, 3, 4) + oval(14, 2, 3, 4), INK];
const arcBand = (a, b) => `M${-a} 24 C${-a} ${24 - a * 1.33} ${a} ${24 - a * 1.33} ${a} 24 L${b} 24 C${b} ${24 - b * 1.33} ${-b} ${24 - b * 1.33} ${-b} 24 Z`;

const PICS = {
  heart: [[heart(0, 0, 42), '#ff5c8f'], [oval(-20, -18, 7, 5), '#fff', 1]],
  star: [[star(0, 2, 48, .54), '#ffd03a'], EYES, SMILE],
  flower: [[flower(0, 0, 46), '#ff9ecb'], [oval(0, 0, 15, 15), '#ffd03a']],
  crown: [['M-42 30 L-46 -22 L-22 0 L0 -38 L22 0 L46 -22 L42 30 Q0 40 -42 30 Z', '#ffc93c'], [oval(0, 16, 8, 9), '#ff5c8f'], [oval(-25, 15, 5, 6) + oval(25, 15, 5, 6), '#45b7f0']],
  bow: [[two('M0 2 C-14 -30 -48 -36 -46 0 C-48 34 -14 30 0 2 Z'), '#a875f0'], [oval(0, 1, 11, 13), '#d3b5ff']],
  butterfly: [[two('M0 -2 C-14 -46 -52 -40 -44 -8 C-40 6 -18 8 0 2 Z'), '#45b7f0'], [two('M0 2 C-22 4 -38 14 -32 32 C-24 48 -4 32 0 8 Z'), '#ff9ecb'], [oval(0, 2, 6, 25), '#6d2f9e'], ['M-3 -22 Q-8 -36 -15 -38 M3 -22 Q8 -36 15 -38', null]],
  rainbow: [[arcBand(46, 36), '#ff4f6d'], [arcBand(36, 27), '#ffd03a'], [arcBand(27, 18), '#45b7f0'], [bumpy(-33, 27, 15, 9, 6, 1.4) + bumpy(33, 27, 15, 9, 6, 1.4), '#fff']],
  moon: [['M14 -44 C-26 -46 -48 -12 -34 18 C-20 46 20 50 38 24 C8 30 -16 -6 14 -44 Z', '#ffe38a'], [star(24, -12, 13, .5), '#fff']],
  cupcake: [['M-30 6 L-21 44 Q0 50 21 44 L30 6 Z', '#45b7f0'], ['M-11 14 L-8 42 M11 14 L8 42', null], ['M-38 8 C-48 -10 -30 -20 -24 -18 C-24 -38 20 -40 24 -18 C38 -20 48 -4 38 8 Q0 20 -38 8 Z', '#ffb3d3'], [oval(0, -36, 10, 10), '#ff3b5c']],
  strawberry: [['M0 46 C-30 30 -46 -4 -34 -20 C-24 -32 -8 -28 0 -22 C8 -28 24 -32 34 -20 C46 -4 30 30 0 46 Z', '#ff3b5c'], ['M-17 -4 l0 4 M0 4 l0 4 M17 -4 l0 4 M-9 19 l0 4 M9 19 l0 4', null], ['M0 -18 L-24 -14 L-15 -28 L-26 -38 L-7 -36 L0 -48 L7 -36 L26 -38 L15 -28 L24 -14 Z', '#5bd06a']],
  paw: [['M0 -2 C18 -2 34 22 26 34 C18 46 8 36 0 36 C-8 36 -18 46 -26 34 C-34 22 -18 -2 0 -2 Z', '#ff9a5c'], [oval(-34, -6, 10, 13) + oval(34, -6, 10, 13) + oval(-14, -28, 11, 14) + oval(14, -28, 11, 14), '#ff9a5c']],
  gem: [['M-26 -32 L26 -32 L46 -8 L0 42 L-46 -8 Z', '#5fe0d8'], ['M-46 -8 L46 -8 M-26 -32 L-16 -8 L0 42 L16 -8 L26 -32 M-16 -8 L0 -32 L16 -8', null]],
  cloud: [['M-30 26 C-54 26 -52 -6 -30 -6 C-26 -36 12 -38 20 -14 C48 -18 54 24 30 26 Z', '#dff3ff'], EYES, SMILE],
  bean: [['M-34 -6 C-34 -34 -2 -36 8 -20 C16 -10 24 -14 34 -4 C48 14 30 38 4 32 C-20 28 -34 14 -34 -6 Z', '#f08a3c'], ['M-22 -10 C-20 -20 -10 -22 -4 -18', null], [oval(-8, 2, 3, 4) + oval(12, 6, 3, 4), INK], ['M-5 13 Q2 20 9 15', null]],
  tin: [['M-36 -28 L36 -28 L36 36 C20 46 -20 46 -36 36 Z', '#5cc4d6'], ['M-36 -12 C-16 -4 16 -4 36 -12 L36 24 C16 32 -16 32 -36 24 Z', '#fff3c4'], ['M-20 6 C-20 -4 -8 -4 -4 2 C0 6 6 4 12 8 C18 16 8 24 -2 21 C-12 18 -20 14 -20 6 Z', '#f08a3c'], [oval(0, -28, 36, 10), '#d8502a'], [oval(-16, -30, 10, 7) + oval(4, -33, 10, 7) + oval(20, -28, 9, 6), '#f08a3c']],
  pong: [['M-30 26 C-54 26 -52 -6 -30 -6 C-26 -36 12 -38 20 -14 C48 -18 54 24 30 26 Z', '#b4dc4a'], EYES, ['M-9 10 Q0 21 9 10 Z', '#fff'], ['M-22 -8 L-10 -4 M22 -8 L10 -4', null]],   // a stinky cloud
  // prizes from the spelling game
  wand: [['M-5 2 L5 2 L5 50 L-5 50 Z', '#a875f0'], [star(0, -16, 36, .54), '#ffd03a'], [heart(0, -15, 10), '#ff5c8f']],
  treasure: [['M-42 -2 L42 -2 L38 40 L-38 40 Z', '#b9693a'], [bumpy(0, -6, 31, 12, 7, 1.4), '#ffd03a'], ['M-44 -8 C-44 -48 44 -48 44 -8 L36 -18 L-36 -18 Z', '#d98a4b'], ['M-44 2 L44 2 L43 12 L-43 12 Z', '#ffd03a'], ['M-9 2 L9 2 L9 22 Q0 28 -9 22 Z', '#fff3c4'], [oval(0, 13, 3, 4), INK]],
  unicorn: { zoom: 0.155, x: 325, y: 355, layers: [[U_MANE, '#ff7fb5'], [U_EAR, '#fff'], [U_HEAD, '#fff'], [U_HORN, '#ffd03a'], [U_MANE2, '#7fe0e0'], [U_LOCK, '#ff7fb5'], [oval(272, 372, 20, 27), INK], [oval(292, 445, 32, 20), '#ffb9cc', 1], ['M140 478 Q185 515 238 480', null]] },
  // only used as spelling pictures
  sun: [[bumpy(0, 0, 36, 36, 12, 1.7), '#ff9a3c'], [oval(0, 0, 30, 30), '#ffd93c'], EYES, SMILE],
  key: [['M-6 -4 L6 -4 L6 46 L-6 46 Z M6 24 L22 24 L22 32 L6 32 Z M6 38 L18 38 L18 46 L6 46 Z', '#ffc93c'], [heart(0, -22, 25), '#ffc93c'], [oval(0, -24, 7, 7), '#fff']],
  egg: [['M0 -44 C26 -44 38 0 36 14 C32 54 -32 54 -36 14 C-38 0 -26 -44 0 -44 Z', '#ffe9c9'], ['M-36 8 L-24 -4 L-12 8 L0 -4 L12 8 L24 -4 L36 8 L36 20 L24 8 L12 20 L0 8 L-12 20 L-24 8 L-36 20 Z', '#ff7fb5']],
  hat: [['M-24 20 L-22 -34 Q0 -44 22 -34 L24 20 Z', '#a875f0'], ['M-24 4 Q0 12 24 4 L24 20 Q0 28 -24 20 Z', '#ffd03a'], ['M-46 24 C-40 10 -24 18 0 22 C24 18 40 10 46 24 C38 40 -38 40 -46 24 Z', '#a875f0']],
  bed: [['M-48 -30 L-38 -30 L-38 38 L-48 38 Z M38 -10 L48 -10 L48 38 L38 38 Z', '#a9693f'], ['M-38 6 L38 6 L38 26 L-38 26 Z', '#fff'], [oval(-23, -2, 15, 10), '#dff3ff'], ['M-10 2 C4 -8 26 -6 38 2 L38 26 L-10 26 Z', '#ff7fb5'], [heart(14, 13, 8), '#fff']],
  cup: [['M24 -18 C52 -24 52 22 20 20 L21 10 C38 10 36 -10 24 -8 Z', '#45b7f0'], ['M-32 -28 L26 -28 C26 10 20 36 8 38 L-14 38 C-26 36 -32 10 -32 -28 Z', '#45b7f0'], [oval(-3, -28, 29, 8), '#a9693f'], [star(-3, 7, 13, .5), '#ffd03a']],
  bus: [['M-46 -28 Q-46 -36 -38 -36 L38 -36 Q46 -36 46 -28 L46 28 L-46 28 Z', '#ff3b5c'], ['M-38 -26 L-16 -26 L-16 -6 L-38 -6 Z M-10 -26 L12 -26 L12 -6 L-10 -6 Z', '#dff3ff'], ['M20 -26 L38 -26 L38 20 L20 20 Z', '#dff3ff'], ['M-46 6 L16 6', null], [oval(-24, 29, 12, 12) + oval(24, 29, 12, 12), INK], [oval(-24, 29, 5, 5) + oval(24, 29, 5, 5), '#fff']],
  pig: [[two('M-38 -14 L-38 -44 L-12 -32 Z'), '#ff8fb8'], [oval(0, 2, 44, 38), '#ffb3d3'], [oval(-20, -8, 3, 4) + oval(20, -8, 3, 4), INK], [oval(0, 10, 18, 13), '#ff8fb8'], [oval(-6, 10, 2, 4) + oval(6, 10, 2, 4), INK], ['M-9 29 Q0 35 9 29', null]],
  box: [['M-36 -8 L36 -8 L32 40 L-32 40 Z', '#d9a066'], ['M-36 -8 L0 -8 L-14 -28 L-48 -26 Z', '#eec08c'], ['M36 -8 L0 -8 L14 -28 L48 -26 Z', '#eec08c'], ['M-7 -8 L7 -8 L7 14 L-7 14 Z', '#fff3c4']],
  bee: [['M-4 -12 C-30 -50 4 -56 4 -14 Z M4 -14 C10 -54 44 -42 16 -10 Z', '#dff3ff'], ['M36 6 L50 10 L36 18 Z', INK], [oval(2, 10, 40, 26), '#ffd03a'], ['M-4 -15 L8 -16 L8 36 L-4 35 Z M19 -13 L29 -8 L29 28 L19 33 Z', INK], [oval(-22, 5, 3, 4), INK], ['M-30 16 Q-24 22 -17 17 M-26 -9 Q-30 -22 -38 -22 M-18 -12 Q-20 -26 -27 -30', null]],
  fish: [['M20 2 L48 -24 Q40 2 48 28 Z', '#ff8a2b'], ['M-10 -22 Q4 -44 22 -30 L16 -14 Z', '#ff8a2b'], ['M-46 2 C-34 -34 14 -34 28 2 C14 38 -34 38 -46 2 Z', '#ffb03a'], [oval(-25, -5, 4, 5), INK], ['M-10 -18 Q0 2 -10 22 M4 -4 Q10 2 4 8 M-38 10 Q-32 14 -27 10', null]],
  tree: [['M-8 8 L8 8 L12 46 L-12 46 Z', '#a9693f'], [bumpy(0, -13, 33, 27, 8, 1.3), '#3fbf7a'], [oval(-15, -16, 5, 5) + oval(13, -24, 5, 5) + oval(8, 0, 5, 5), '#ff3b5c']],
  ball: [[oval(0, 0, 44, 44), '#fff'], ['M0 0 L0 -44 C18 -44 34 -32 40 -18 Z', '#ff3b5c'], ['M0 0 L42 13 C37 29 22 42 4 44 Z', '#ffd03a'], ['M0 0 L-24 37 C-40 26 -46 8 -43 -10 Z', '#45b7f0'], [oval(0, 0, 8, 8), '#fff']],
  boat: [['M-3 -46 L3 -46 L3 14 L-3 14 Z', '#a9693f'], ['M6 -42 Q38 -18 40 6 L6 6 Z', '#fff'], ['M-6 -32 Q-30 -10 -32 6 L-6 6 Z', '#ff9ecb'], ['M-46 12 L46 12 Q38 40 22 40 L-22 40 Q-38 40 -46 12 Z', '#ff3b5c']],
  bell: [[oval(0, 34, 9, 9), '#d9930f'], ['M-40 30 C-26 18 -30 -32 0 -34 C30 -32 26 18 40 30 Z', '#ffc93c'], [oval(0, -38, 7, 7), '#ffc93c'], ['M-27 16 Q0 22 27 16', null]],
  ring: [[oval(0, 16, 32, 31), '#ffc93c'], [oval(0, 18, 21, 20), '#fff'], ['M-15 -44 L15 -44 L25 -31 L0 -6 L-25 -31 Z', '#5fe0d8'], ['M-25 -31 L25 -31 M-8 -31 L0 -6 L8 -31', null]],
};
// Rusty and Isabella become stickers too, using their own drawings and colours
for (const id of ['rusty', 'isabella', 'mummy']) {
  const f = FRIENDS.find(f => f.id === id);
  PICS[id] = { zoom: 0.1, x: 400, y: 500, pen: 1, layers: f.parts.map(([name, d, o]) => [d, f.paint[o.g || name]]), faces: f.parts.map(p => p[2].face).filter(Boolean) };
}
// The sticker tray. The last six are prizes: three for spelling, then one each from Rusty, Isabella and Mummy.
const STICKERS = ['heart', 'star', 'flower', 'crown', 'bow', 'butterfly', 'rainbow', 'moon', 'cupcake', 'strawberry', 'paw', 'gem', 'cloud', 'wand', 'treasure', 'unicorn', 'rusty', 'isabella', 'mummy'];

function drawPic(c, name, x, y, size, grey) {
  const pic = PICS[name], list = pic.layers || pic, z = pic.zoom || 1;
  c.save(); c.translate(x, y); c.scale(size / 100 * z, size / 100 * z);
  if (pic.zoom) c.translate(-pic.x, -pic.y);
  c.lineJoin = c.lineCap = 'round';
  const shapes = list.map(l => [new Path2D(l[0]), l[1], l[2]]);
  c.strokeStyle = '#fff'; c.lineWidth = 15 / z;
  for (const [p, fill] of shapes) if (fill) c.stroke(p);           // white sticker edge
  c.strokeStyle = grey ? '#d9c6cf' : INK; c.lineWidth = (pic.pen || 4) / z;
  for (const [p, fill, bare] of shapes) {
    if (fill) { c.fillStyle = grey ? '#d9c6cf' : fill; c.fill(p); }
    if (!bare) c.stroke(p);
  }
  if (!grey) for (const face of pic.faces || []) face(c, true);
  c.restore();
}
function picCanvas(name, px, grey) { const c = document.createElement('canvas'); c.width = c.height = px; drawPic(c.getContext('2d'), name, px / 2, px / 2, px * 0.84, grey); return c; }
