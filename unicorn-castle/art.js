// The drawings. Every friend is a stack of "parts" (hair, dress, mane...), listed back to front.
// Each part can be coloured separately. The drawing space is 800 wide x 1000 tall.
// part = [name, shape, {g: parts that fill together, l: extra thin lines, face: fn}]

const n1 = v => Math.round(v * 10) / 10;
// Oval
function oval(cx, cy, rx, ry) {
  const a = rx * 0.552, b = ry * 0.552;
  return `M${n1(cx - rx)} ${cy} C${n1(cx - rx)} ${n1(cy - b)} ${n1(cx - a)} ${n1(cy - ry)} ${cx} ${n1(cy - ry)} C${n1(cx + a)} ${n1(cy - ry)} ${n1(cx + rx)} ${n1(cy - b)} ${n1(cx + rx)} ${cy} C${n1(cx + rx)} ${n1(cy + b)} ${n1(cx + a)} ${n1(cy + ry)} ${cx} ${n1(cy + ry)} C${n1(cx - a)} ${n1(cy + ry)} ${n1(cx - rx)} ${n1(cy + b)} ${n1(cx - rx)} ${cy} Z`;
}
// Star
function star(cx, cy, r, inner = 0.5) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * inner : r;
    d += `${i ? 'L' : 'M'}${n1(cx + q * Math.cos(a))} ${n1(cy + q * Math.sin(a))} `;
  }
  return d + 'Z';
}
// Heart
function heart(cx, cy, s) {
  const p = (x, y) => `${n1(cx + x * s)} ${n1(cy + y * s)}`;
  return `M${p(0, 1)} C${p(-0.5, 0.6)} ${p(-1.1, 0.2)} ${p(-1, -0.35)} C${p(-0.9, -0.95)} ${p(-0.2, -0.95)} ${p(0, -0.4)} C${p(0.2, -0.95)} ${p(0.9, -0.95)} ${p(1, -0.35)} C${p(1.1, 0.2)} ${p(0.5, 0.6)} ${p(0, 1)} Z`;
}
// Bumpy round shape: clouds, curls and flowers
function bumpy(cx, cy, rx, ry, n, puff = 1.25, turn = 0) {
  const at = (i, k) => { const a = turn + i * 2 * Math.PI / n; return `${n1(cx + rx * k * Math.cos(a))} ${n1(cy + ry * k * Math.sin(a))}`; };
  let d = `M${at(0, 1)} `;
  for (let i = 0; i < n; i++) d += `Q${at(i + 0.5, puff)} ${at(i + 1, 1)} `;
  return d + 'Z';
}
const flower = (x, y, r) => bumpy(x, y, r * 0.72, r * 0.72, 5, 1.95, -0.3);
// Mirror image, and a shape plus its mirror image
const mirror = d => { let x = true; return d.replace(/-?\d+(\.\d+)?/g, v => { const r = x ? n1(800 - v) : v; x = !x; return r; }); };
const both = d => d + ' ' + mirror(d);
// A frilly skirt layer
function frill(y0, w0, y1, w1, n) {
  let d = `M${400 - w0} ${y0} C${400 - w0 - 25} ${n1(y0 + (y1 - y0) * 0.4)} ${400 - w1 + 20} ${n1(y0 + (y1 - y0) * 0.6)} ${400 - w1} ${y1} `;
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, sag = t => y1 + Math.sin(t * Math.PI) * 28;
    d += `Q${n1(400 - w1 + 2 * w1 * (a + b) / 2)} ${n1(sag((a + b) / 2) + 48)} ${n1(400 - w1 + 2 * w1 * b)} ${n1(sag(b))} `;
  }
  return d + `C${400 + w1 - 20} ${n1(y0 + (y1 - y0) * 0.6)} ${400 + w0 + 25} ${n1(y0 + (y1 - y0) * 0.4)} ${400 + w0} ${y0} Q400 ${y0 + 22} ${400 - w0} ${y0} Z`;
}
// A flower petal hanging from the waist at a given angle
function petal(deg, len, w) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const p = (x, y) => `${n1(400 + x * c - y * s)} ${n1(615 + x * s + y * c)}`;
  return `M${p(-28, 0)} C${p(-w, len * 0.35)} ${p(-w * 0.9, len * 0.8)} ${p(0, len)} C${p(w * 0.9, len * 0.8)} ${p(w, len * 0.35)} ${p(28, 0)} Z`;
}

// ---------- faces ----------
const INK = '#43204a';
function eye(c, x, y, r, awake) {
  c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round';
  if (!awake) {
    c.beginPath(); c.arc(x, y - r * 0.3, r, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.lineWidth = 6;
    for (const t of [0.22, 0.5, 0.78]) {
      const a = t * Math.PI;
      c.beginPath(); c.moveTo(x + r * Math.cos(a), y - r * 0.3 + r * Math.sin(a));
      c.lineTo(x + r * 1.45 * Math.cos(a), y - r * 0.3 + r * 1.42 * Math.sin(a)); c.stroke();
    }
    return;
  }
  c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, r * 0.82, r * 1.12, 0, 0, 7); c.fill();
  c.fillStyle = '#8d4fa0'; c.beginPath(); c.ellipse(x, y + r * 0.45, r * 0.55, r * 0.5, 0, 0, 7); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(x - r * 0.25, y - r * 0.42, r * 0.34, 0, 7); c.fill();
  c.beginPath(); c.arc(x + r * 0.3, y + r * 0.3, r * 0.17, 0, 7); c.fill();
  c.lineWidth = 7; c.beginPath(); c.arc(x, y, r * 1.12, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
}
// Open eyes for the friends drawn on paper: the coloured part is a real shape, this adds the edge, pupil and lashes
const openEyes = (spots, rx, ry, lash) => ['eyes', spots.map(([x, y]) => oval(x, y, rx, ry)).join(' '), { bare: true, near: 7, face: c => {
  for (const [x, y] of spots) {
    c.strokeStyle = INK; c.lineWidth = rx * 0.4; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(x, y + ry * 0.1, rx * 0.4, ry * 0.42, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - rx * 0.12, y - ry * 0.1, rx * 0.15, 0, 7); c.fill();
    lash(c, x, y);
  }
} }];
function cheek(c, x, y, r) { c.fillStyle = 'rgba(255,92,138,.3)'; c.beginPath(); c.ellipse(x, y, r, r * 0.68, 0, 0, 7); c.fill(); }
function line(c, d, w = 7) { c.strokeStyle = INK; c.lineWidth = w; c.lineCap = 'round'; c.stroke(new Path2D(d)); }
function girlFace(c, awake) {
  cheek(c, 290, 392, 32); cheek(c, 510, 392, 32);
  eye(c, 325, 338, 31, awake); eye(c, 475, 338, 31, awake);
  line(c, 'M392 378 Q400 386 408 378', 6);
  if (awake) {
    const m = new Path2D('M360 410 Q400 424 440 410 Q432 450 400 450 Q368 450 360 410 Z');
    c.fillStyle = '#d83a6b'; c.fill(m); c.lineWidth = 6; c.stroke(m);
  } else line(c, 'M378 420 Q400 434 422 420', 7);
}
function sideFace(c, awake) {
  cheek(c, 290, 448, 32); eye(c, 272, 372, 32, awake);
  line(c, 'M143 428 Q150 418 158 428', 8);
  line(c, awake ? 'M140 478 Q185 515 238 480' : 'M150 482 Q180 496 212 482', 7);
}
function frontFace(c, awake) {
  cheek(c, 275, 415, 30); cheek(c, 525, 415, 30);
  eye(c, 305, 348, 33, awake); eye(c, 495, 348, 33, awake);
}
function frontMuzzle(c, awake) {
  line(c, 'M352 458 Q358 446 366 458', 9); line(c, 'M434 458 Q442 446 448 458', 9);
  line(c, awake ? 'M350 496 Q400 540 450 496' : 'M372 504 Q400 520 428 504', 7);
}

function catFace(c, awake) {
  cheek(c, 268, 392, 30); cheek(c, 532, 392, 30);
  eye(c, 312, 338, 34, awake); eye(c, 488, 338, 34, awake);
  line(c, 'M250 412 L150 396 M252 436 L156 448 M550 412 L650 396 M548 436 L644 448', 6);
}
function catMouth(c, awake) {
  const n = new Path2D('M382 394 Q400 386 418 394 Q414 412 400 416 Q386 412 382 394 Z');
  c.fillStyle = '#ff7f9f'; c.fill(n); line(c, 'M382 394 Q400 386 418 394 Q414 412 400 416 Q386 412 382 394 Z', 5);
  line(c, awake ? 'M352 424 Q376 456 400 424 Q424 456 448 424 M400 416 L400 424' : 'M366 430 Q384 444 400 430 Q416 444 434 430 M400 416 L400 430', 7);
}

// ---------- shared pieces ----------
const FACE = 'M235 310 C235 200 310 150 400 150 C490 150 565 200 565 310 C565 415 490 470 400 470 C310 470 235 415 235 310 Z';
const ARMS = 'M368 450 L432 450 L438 525 L362 525 Z ' + both('M285 560 C250 600 215 640 190 690 C178 722 205 742 228 722 C262 690 300 640 325 600 Z');
const SLEEVES = both(oval(292, 552, 54, 47));
const BODICE = 'M315 512 C350 534 450 534 485 512 C500 560 495 600 488 640 C430 660 370 660 312 640 C305 600 300 560 315 512 Z';
const CAP = 'M400 108 C255 103 198 200 203 330 C206 420 250 470 300 480 L500 480 C550 470 594 420 597 330 C602 200 545 103 400 108 Z';
const girl = (arms = {}) => [['skin', ARMS, { g: 'skin', ...arms }]];
const SHOES = both(oval(335, 955, 52, 28));

const U_HEAD = 'M330 232 C420 240 462 330 432 420 C415 490 350 522 270 528 C185 535 112 505 112 442 C112 392 160 368 190 340 C205 270 260 226 330 232 Z';
const U_BODY = 'M325 440 C290 560 275 640 305 715 C330 775 420 792 500 788 C610 785 690 745 690 655 C690 560 610 522 530 530 C470 530 440 480 430 420 Z';
const U_HORN = 'M232 262 L168 62 L300 236 C280 232 250 244 232 262 Z';
const U_EAR = 'M335 250 C330 190 350 145 392 118 C420 165 420 215 398 262 Z';
const U_MANE = 'M345 222 C450 185 530 265 505 365 C570 415 570 505 528 560 C545 615 500 660 440 648 C468 600 418 565 428 505 C398 455 430 385 402 330 C392 285 365 262 322 268 Z';
const U_MANE2 = 'M400 258 C470 280 470 350 455 410 C500 455 490 530 472 590 C445 550 455 500 440 455 C425 400 445 320 400 258 Z';
const U_LOCK = 'M345 222 C275 205 222 245 222 312 C262 292 318 300 352 262 Z';
const U_TAIL = 'M668 585 C730 530 795 600 768 690 C798 765 745 850 672 862 C705 805 650 775 678 712 C692 675 682 655 652 645 Z';
const U_TAIL2 = 'M695 610 C745 620 738 680 722 715 C745 760 730 800 708 820 C722 770 690 760 704 708 C714 670 712 635 695 610 Z';
const U_LEGS = y => {
  const leg = (x, w, top) => `M${x} ${top} Q${x + w / 2} ${top - 46} ${x + w} ${top} C${x + w - 4} ${y - 90} ${x + w} ${y - 50} ${x + w + 6} ${y} L${x - 6} ${y} C${x} ${y - 50} ${x + 4} ${y - 90} ${x} ${top} Z`;
  const hoof = (x, w) => `M${x - 4} ${y - 42} Q${x + w / 2} ${y - 30} ${x + w + 4} ${y - 42} L${x + w + 15} ${y + 10} Q${x + w / 2} ${y + 24} ${x - 15} ${y + 10} Z`;
  return { far: leg(392, 62, 740) + ' ' + leg(522, 62, 740), near: leg(318, 70, 715) + ' ' + leg(600, 70, 700), hoofFar: hoof(392, 62) + ' ' + hoof(522, 62), hoof: hoof(318, 70) + ' ' + hoof(600, 70) };
};
const L = U_LEGS(915);
const uniHead = [
  ['ear', U_EAR, { g: 'coat', l: 'M362 235 C360 195 370 170 388 152' }],
  ['head', U_HEAD, { g: 'coat', face: sideFace }],
  ['horn', U_HORN, { l: 'M182 106 L210 116 M194 146 L238 154 M207 184 L264 192 M220 222 L286 222' }],
  ['mane', U_MANE, { g: 'mane' }],
  ['mane2', U_MANE2, { g: 'mane2' }],
  ['mane', U_LOCK, { g: 'mane', l: 'M240 290 C258 258 290 245 322 244' }],
];

// ---------- the friends ----------
const FRIENDS = [
  { id: 'rose', name: 'Princess Rose', parts: [
    ['hair', 'M400 92 C245 88 178 190 185 330 C188 420 128 470 148 565 C165 650 240 655 285 622 L515 622 C560 655 635 650 652 565 C672 470 612 420 615 330 C622 190 555 88 400 92 Z', { g: 'hair', l: both('M205 430 C180 490 180 540 205 590') }],
    ['shoes', SHOES, {}],
    ['skirt', 'M318 635 C270 700 150 800 110 925 C200 978 600 978 690 925 C650 800 530 700 482 635 C430 655 370 655 318 635 Z', { l: both('M255 740 C225 790 205 820 192 862') }],
    ['panel', 'M372 648 C340 740 300 830 285 920 C360 935 440 935 515 920 C500 830 460 740 428 648 Z', {}],
    ['hem', 'M134 862 C250 925 550 925 666 862 C678 885 686 905 690 925 C600 978 200 978 110 925 C114 905 122 885 134 862 Z', { l: 'M200 912 L200 912 M280 930 L280 930 M360 939 L360 939 M440 939 L440 939 M520 930 L520 930 M600 912 L600 912' }],
    ...girl(),
    ['wand', 'M582 744 L604 754 L696 560 L674 550 Z', { g: 'star' }],
    ['star', star(700, 500, 78, 0.52), { g: 'star' }],
    ['sleeves', SLEEVES, { g: 'top' }], ['top', BODICE, { g: 'top' }],
    ['brooch', heart(400, 575, 30), {}],
    ['face', FACE, { g: 'skin', face: girlFace }],
    ['hair', 'M400 130 C295 118 212 190 220 335 C224 356 242 356 248 338 C262 275 335 250 400 196 C465 250 538 275 552 338 C558 356 576 356 580 335 C588 190 505 118 400 130 Z', { g: 'hair', l: both('M262 262 C285 215 335 185 385 165') }],
    ['crown', 'M300 152 L284 48 L344 96 L400 22 L456 96 L516 48 L500 152 C440 130 360 130 300 152 Z', {}],
    ['gems', oval(400, 102, 21, 24) + ' ' + both(oval(335, 120, 13, 14)), {}],
  ] },
  { id: 'star', name: 'Stardust the Unicorn', parts: [
    ['tail', U_TAIL, { g: 'mane' }], ['tail2', U_TAIL2, { g: 'mane2' }],
    ['legs', L.far, { g: 'coat' }], ['hooves', L.hoofFar, { g: 'hoof' }],
    ['body', U_BODY, { g: 'coat' }],
    ['legs', L.near, { g: 'coat' }], ['hooves', L.hoof, { g: 'hoof' }],
    ['stars', star(615, 650, 48) + ' ' + star(540, 712, 27) + ' ' + star(530, 608, 24), {}],
    ...uniHead,
  ] },
  { id: 'coco', name: 'Princess Coco', parts: [
    ['hair', bumpy(400, 300, 232, 218, 13, 1.27, 0.2), { g: 'hair', l: both('M192 392 C208 404 224 396 226 380 M176 290 C194 298 206 284 200 268') }],
    ['shoes', SHOES, {}],
    ['frill3', frill(740, 190, 880, 290, 7), {}],
    ['frill2', frill(680, 130, 785, 225, 6), {}],
    ['frill1', frill(632, 86, 690, 155, 5), {}],
    ...girl(),
    ['sleeves', SLEEVES, { g: 'top' }], ['top', BODICE, { g: 'top' }],
    ['bow', 'M400 640 C350 590 300 600 300 645 C300 692 350 700 400 650 C450 700 500 692 500 645 C500 600 450 590 400 640 Z ' + oval(400, 645, 23, 25), {}],
    ['face', FACE, { g: 'skin', face: girlFace }],
    ['hair', 'M232 300 Q205 235 258 212 Q262 152 325 166 Q350 118 400 146 Q450 118 475 166 Q538 152 542 212 Q595 235 568 300 Q538 306 520 264 Q490 272 470 238 Q435 254 400 228 Q365 254 330 238 Q310 272 280 264 Q262 306 232 300 Z', { g: 'hair' }],
    ['crown', 'M292 165 C296 132 300 112 296 84 C324 88 342 98 356 118 L444 118 C458 98 476 88 504 84 C500 112 504 132 508 165 C440 140 360 140 292 165 Z', { g: 'crown' }],
    ['hearts', heart(400, 78, 46), {}],
  ] },
  { id: 'sky', name: 'Skye the Flying Unicorn', parts: [
    ['wing', 'M505 590 C500 455 570 350 742 300 C760 345 748 380 722 404 C748 428 730 470 696 484 C712 520 680 560 640 566 C630 610 560 640 505 590 Z', { g: 'wing' }],
    ['tail', U_TAIL, { g: 'mane' }], ['tail2', U_TAIL2, { g: 'mane2' }],
    ['legs', L.far, { g: 'coat' }], ['hooves', L.hoofFar, { g: 'hoof' }],
    ['body', U_BODY, { g: 'coat' }],
    ['legs', L.near, { g: 'coat' }], ['hooves', L.hoof, { g: 'hoof' }],
    ...uniHead,
    ['wing', 'M452 655 C430 520 500 395 668 352 C690 400 676 436 648 458 C676 486 656 530 620 542 C636 580 604 622 560 626 C548 678 482 700 452 655 Z', { g: 'wing', l: 'M648 458 C610 470 570 490 545 520 M620 542 C590 546 560 556 535 576 M560 626 C540 622 520 622 505 628' }],
    ['necklace', 'M310 530 C340 560 390 566 436 540 L440 562 C395 592 335 586 304 556 Z', {}],
    ['gem', heart(356, 606, 30), {}],
  ] },
  { id: 'moon', name: 'Princess Luna', parts: [
    ['cape', 'M310 520 C195 590 108 790 100 940 C160 905 230 965 300 930 L500 930 C570 965 640 905 700 940 C692 790 605 590 490 520 Z', {}],
    ['hair', CAP, { g: 'hair' }],
    ['shoes', SHOES, {}],
    ['dress', 'M318 635 C300 720 225 850 205 932 C300 975 500 975 595 932 C575 850 500 720 482 635 C430 655 370 655 318 635 Z', {}],
    ['stars', star(400, 760, 50) + ' ' + both(star(305, 865, 38)), { g: 'stars' }],
    ...girl(),
    ['sleeves', SLEEVES, { g: 'top' }], ['top', BODICE, { g: 'top' }],
    ['moon', 'M412 545 C372 540 352 585 378 612 C398 632 432 622 440 600 C415 608 392 580 412 545 Z', { g: 'stars' }],
    ['plaits', [0, 1, 2, 3].map(i => both(oval(228 - i * 7, 455 + i * 52, 40 - i * 2, 36))).join(' '), { g: 'hair' }],
    ['ribbons', both('M204 660 C170 630 145 640 148 668 C150 700 180 700 204 676 C228 700 258 700 260 668 C262 640 238 630 204 660 Z'), {}],
    ['face', FACE, { g: 'skin', face: girlFace }],
    ['hair', 'M224 330 C208 190 300 128 400 128 C500 128 592 190 576 330 C562 338 550 318 545 286 C500 262 300 262 255 286 C250 318 238 338 224 330 Z', { g: 'hair', l: 'M330 268 L338 225 M400 264 L400 215 M470 268 L462 225' }],
    ['crown', 'M300 150 L318 62 L358 102 L400 30 L442 102 L482 62 L500 150 C440 128 360 128 300 150 Z', {}],
    ['gems', star(400, 100, 27) + ' ' + both(oval(342, 122, 12, 13)), {}],
  ] },
  { id: 'daisy', name: 'Daisy the Baby Unicorn', parts: [
    ['tail', 'M520 800 C600 700 740 700 730 800 C770 870 700 940 600 925 C560 920 540 900 530 870 Z', { g: 'mane', l: 'M570 850 C620 790 670 780 690 810 M590 892 C640 890 680 870 690 845' }],
    ['ears', both('M262 245 C205 205 190 130 206 82 C262 104 312 146 330 200 Z'), { g: 'coat', l: both('M268 212 C240 180 230 150 230 124') }],
    ['feet', both(oval(248, 890, 76, 50)), { g: 'coat' }],
    ['body', 'M295 540 C225 650 220 810 285 915 L515 915 C580 810 575 650 505 540 Z', { g: 'coat' }],
    ['tummy', oval(400, 690, 78, 92), {}],
    ['legs', both('M312 735 C300 800 300 860 302 925 L390 925 C394 860 394 800 388 735 Q350 700 312 735 Z'), { g: 'coat' }],
    ['hooves', both('M300 888 Q346 902 392 888 L398 944 Q346 962 292 944 Z'), {}],
    ['head', 'M400 168 C525 168 588 250 575 350 C568 430 535 470 512 502 C480 562 320 562 288 502 C265 470 232 430 225 350 C212 250 275 168 400 168 Z', { g: 'coat', face: frontFace }],
    ['muzzle', oval(400, 482, 122, 78), { face: frontMuzzle }],
    ['mane', both('M312 180 C190 185 140 320 172 430 C130 505 145 610 215 648 C282 645 298 585 275 535 C250 475 212 400 240 322 C258 268 300 240 345 222 Z'), { g: 'mane', l: both('M205 330 C195 420 205 440 218 470 C180 530 205 590 225 612') }],
    ['horn', 'M352 205 L400 16 L448 205 C420 218 380 218 352 205 Z', { l: 'M386 74 L417 84 M374 118 L430 130 M362 164 L441 176' }],
    ['flowers', both(flower(318, 208, 46)) + ' ' + both(flower(238, 262, 40)), {}],
    ['flower', flower(400, 205, 52), {}],
    ['middles', [[400, 205, 17], [318, 208, 15], [482, 208, 15], [238, 262, 13], [562, 262, 13]].map(a => oval(a[0], a[1], a[2], a[2])).join(' '), {}],
  ] },
  { id: 'fern', name: 'Fairy Princess Fern', parts: [
    ['wings', both('M380 590 C280 400 90 350 50 455 C25 560 170 660 380 620 Z'), { l: both('M330 575 C250 500 160 460 110 470 M330 595 C240 570 170 550 125 530') }],
    ['wings2', both('M380 615 C250 620 110 690 135 785 C175 870 330 780 385 660 Z'), { l: both('M335 650 C270 680 215 720 185 765') }],
    ['bun', oval(400, 88, 92, 74), { g: 'hair', l: 'M345 90 C355 50 430 45 450 80 C460 115 400 125 395 95' }],
    ['hair', CAP, { g: 'hair' }],
    ['legs', both('M335 760 L385 760 L380 910 L338 910 Z'), { g: 'skin' }],
    ['boots', both('M332 868 Q358 880 386 868 L388 950 C370 968 300 972 290 950 C288 928 325 925 332 905 Z'), {}],
    ['petals', [-62, 62, 0].map(a => petal(a, a ? 225 : 250, 88)).join(' '), {}],
    ['petals2', [-31, 31].map(a => petal(a, 245, 86)).join(' '), {}],
    ...girl(),
    ['sleeves', both('M335 515 C280 490 225 530 215 590 C260 610 310 600 340 565 Z'), { g: 'top' }], ['top', BODICE, { g: 'top' }],
    ['belt', 'M308 606 C370 630 430 630 492 606 L488 646 C430 666 370 666 312 646 Z', {}],
    ['face', FACE, { g: 'skin', face: girlFace }],
    ['hair', 'M222 335 C205 190 300 126 400 126 C500 126 595 190 578 335 C562 348 548 330 543 300 C480 296 400 275 340 215 C320 260 280 290 257 300 C252 330 238 348 222 335 Z', { g: 'hair', l: 'M345 212 C400 250 460 262 520 262' }],
    ['leaves', both('M350 165 C320 130 290 130 268 150 C285 178 320 186 350 165 Z'), {}],
    ['flowers', both(flower(312, 178, 42)) + ' ' + both(flower(238, 238, 34)), {}],
    ['flower', flower(400, 152, 52), {}],
    ['middles', [[400, 152, 17], [312, 178, 14], [488, 178, 14], [238, 238, 11], [562, 238, 11]].map(a => oval(a[0], a[1], a[2], a[2])).join(' '), {}],
  ] },
  { id: 'dream', name: 'Dreamy the Cloud Unicorn', parts: [
    ['moon', 'M640 90 C520 90 480 250 575 325 C650 380 745 330 755 255 C690 300 590 220 640 90 Z', {}],
    ['stars', star(70, 300, 40) + ' ' + star(715, 455, 38) + ' ' + star(92, 620, 34), {}],
    ['tail', U_TAIL, { g: 'mane' }], ['tail2', U_TAIL2, { g: 'mane2' }],
    ['body', U_BODY, { g: 'coat' }],
    ['blanket', 'M500 528 C560 518 630 540 662 580 C672 640 660 710 640 760 C590 785 530 790 490 780 C505 700 510 610 500 528 Z', { l: 'M526 535 C534 620 528 700 516 778 M628 560 C640 630 630 700 612 768' }],
    ...uniHead,
    ['cloud', bumpy(415, 835, 310, 92, 11, 1.34, 0.1), { l: 'M220 830 C225 800 270 795 290 820 M420 850 C430 815 480 815 500 842 M590 812 C605 790 640 790 655 815' }],
  ] },
  { id: 'poppy', name: 'Whiskers Lovemeow', say: 'Whiskers Love Meow', meows: true,   // say = how the voice should read it
     parts: [
    ['tail', 'M520 850 C640 900 700 800 655 700 C625 630 665 575 715 600 C745 618 738 660 712 660 C760 690 790 800 730 885 C680 950 580 950 510 920 Z', {}],
    ['tail tip', 'M652 690 C622 625 665 568 718 594 C756 615 750 668 716 668 Q684 660 652 690 Z', { g: 'patches' }],
    ['ears', both('M240 250 C205 190 205 110 222 72 C280 92 345 135 372 185 Z'), { g: 'fur' }],
    ['inner ears', both('M256 215 C238 180 236 140 244 114 C280 130 312 152 332 182 Z'), {}],
    ['feet', both(oval(262, 895, 78, 46)), { g: 'fur', l: both('M222 905 L222 922 M248 910 L248 928') }],
    ['body', 'M298 500 C225 620 220 810 285 920 L515 920 C580 810 575 620 502 500 Z', { g: 'fur' }],
    ['tummy', 'M400 560 C455 560 480 640 470 730 C460 800 340 800 330 730 C320 640 345 560 400 560 Z', { g: 'white' }],
    ['legs', both('M318 735 C306 800 304 850 306 900 L390 900 C394 850 394 800 386 735 Q352 700 318 735 Z'), { g: 'fur' }],
    ['socks', both('M306 868 Q348 884 391 868 C404 905 402 940 384 944 L312 944 C292 938 292 900 306 868 Z'), { g: 'white', l: both('M334 922 L334 940 M362 922 L362 940') }],
    ['head', 'M400 165 C540 165 612 250 600 360 C590 460 500 505 400 505 C300 505 210 460 200 360 C188 250 260 165 400 165 Z', { g: 'fur', face: catFace }],
    ['stripes', 'M382 166 L418 166 L408 250 Q400 262 392 250 Z ' + both('M318 176 L350 169 L356 225 Q348 236 339 226 Z') + ' ' + both('M201 318 L252 322 Q264 330 252 338 L199 345 Z'), { g: 'patches' }],
    ['muzzle', 'M400 384 C440 372 482 398 474 436 C466 474 424 478 400 466 C376 478 334 474 326 436 C318 398 360 372 400 384 Z', { g: 'white', face: catMouth }],
    ['collar', 'M288 496 C340 528 460 528 512 496 L520 528 C460 566 340 566 280 528 Z', {}],
    ['bell', oval(400, 568, 30, 31), { l: 'M372 566 L428 566 M400 578 L400 590' }],
    ['bow', 'M520 158 C480 90 425 100 428 148 C430 198 485 205 522 170 C560 215 615 205 616 155 C616 105 560 95 520 158 Z', {}],
    ['knot', oval(521, 162, 22, 24), {}],
  ] },
];
