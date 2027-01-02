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
  // prizes from the spelling game
  wand: [['M-5 2 L5 2 L5 50 L-5 50 Z', '#a875f0'], [star(0, -16, 36, .54), '#ffd03a'], [heart(0, -15, 10), '#ff5c8f']],
  treasure: [['M-42 -2 L42 -2 L38 40 L-38 40 Z', '#b9693a'], [bumpy(0, -6, 31, 12, 7, 1.4), '#ffd03a'], ['M-44 -8 C-44 -48 44 -48 44 -8 L36 -18 L-36 -18 Z', '#d98a4b'], ['M-44 2 L44 2 L43 12 L-43 12 Z', '#ffd03a'], ['M-9 2 L9 2 L9 22 Q0 28 -9 22 Z', '#fff3c4'], [oval(0, 13, 3, 4), INK]],
  unicorn: { zoom: 0.155, x: 325, y: 355, layers: [[U_MANE, '#ff7fb5'], [U_EAR, '#fff'], [U_HEAD, '#fff'], [U_HORN, '#ffd03a'], [U_MANE2, '#7fe0e0'], [U_LOCK, '#ff7fb5'], [oval(272, 372, 20, 27), INK], [oval(292, 445, 32, 20), '#ffb9cc', 1], ['M140 478 Q185 515 238 480', null]] },
  // only used as spelling pictures
  sun: [[star(0, 0, 50, .7) + ' ' + bumpy(0, 0, 34, 34, 10, 1.5), '#ff9a3c'], [oval(0, 0, 30, 30), '#ffd93c'], EYES, SMILE],
  key: [['M-6 -4 L6 -4 L6 46 L-6 46 Z M6 24 L22 24 L22 32 L6 32 Z M6 38 L18 38 L18 46 L6 46 Z', '#ffc93c'], [heart(0, -22, 25), '#ffc93c'], [oval(0, -24, 7, 7), '#fff']],
  egg: [['M0 -44 C26 -44 38 0 36 14 C32 54 -32 54 -36 14 C-38 0 -26 -44 0 -44 Z', '#ffe9c9'], ['M-36 8 L-24 -4 L-12 8 L0 -4 L12 8 L24 -4 L36 8 L36 20 L24 8 L12 20 L0 8 L-12 20 L-24 8 L-36 20 Z', '#ff7fb5']],
  castle: [['M-46 44 L-46 -8 L-24 -8 L-24 44 Z M24 44 L24 -8 L46 -8 L46 44 Z', '#ffd0c2'], ['M-25 44 L-25 -10 L25 -10 L25 44 Z', '#fff0e2'], ['M-50 -7 L-35 -36 L-20 -7 Z M20 -7 L35 -36 L50 -7 Z', '#35b8b0'], ['M-30 -9 L0 -50 L30 -9 Z', '#ff5c9a'], ['M-10 44 L-10 26 C-10 12 10 12 10 26 L10 44 Z', '#a9693f'], [oval(0, 2, 5, 6), '#ffd03a']],
};
// The sticker tray. The last three are won in the spelling game.
const STICKERS = ['heart', 'star', 'flower', 'crown', 'bow', 'butterfly', 'rainbow', 'moon', 'cupcake', 'strawberry', 'paw', 'gem', 'cloud', 'wand', 'treasure', 'unicorn'];

function drawPic(c, name, x, y, size, grey) {
  const pic = PICS[name], list = pic.layers || pic, z = pic.zoom || 1;
  c.save(); c.translate(x, y); c.scale(size / 100 * z, size / 100 * z);
  if (pic.zoom) c.translate(-pic.x, -pic.y);
  c.lineJoin = c.lineCap = 'round';
  const shapes = list.map(l => [new Path2D(l[0]), l[1], l[2]]);
  c.strokeStyle = '#fff'; c.lineWidth = 15 / z;
  for (const [p, fill] of shapes) if (fill) c.stroke(p);           // white sticker edge
  c.strokeStyle = grey ? '#d9c6cf' : INK; c.lineWidth = 4 / z;
  for (const [p, fill, bare] of shapes) {
    if (fill) { c.fillStyle = grey ? '#d9c6cf' : fill; c.fill(p); }
    if (!bare) c.stroke(p);
  }
  c.restore();
}
function picCanvas(name, px, grey) { const c = document.createElement('canvas'); c.width = c.height = px; drawPic(c.getContext('2d'), name, px / 2, px / 2, px * 0.84, grey); return c; }
