{
const $ = id => document.getElementById(id);
const W = 800, H = 1000, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- paints. Change or add colours here ----------
const PAINTS = [
  '#ff3b5c', '#ff7fb5', '#ffc2dc', '#ff8a2b', '#ffd630', '#8fdc5a', '#1faf7a', '#7fe0e0',
  '#3f9dff', '#2f56c8', '#a875f0', '#6d2f9e', '#ffdcc0', '#e5ab7c', '#a9693f', '#5e3422',
  '#ffffff', '#b9bccb', '#38303f',
  'glit:#ff5fa8', 'glit:#f7b52c', 'glit:#4fb4f5', 'glit:#a06bf0', 'rainbow',
];
const NAMES = ['Red', 'Pink', 'Pale pink', 'Orange', 'Yellow', 'Light green', 'Green', 'Aqua', 'Sky blue', 'Dark blue', 'Lilac', 'Purple', 'Peach', 'Tan', 'Brown', 'Dark brown', 'White', 'Grey', 'Black', 'Pink glitter', 'Gold glitter', 'Blue glitter', 'Purple glitter', 'Rainbow'];
// The sparkly tray. 'glit:' is one glittery colour; 'mix:' is several that blend into each other, with glitter on top
const SPARKLES = [
  ['glit:#e0204a', 'Ruby'], ['glit:#ff7a5c', 'Coral'], ['glit:#ff9526', 'Orange'], ['glit:#ffe14a', 'Lemon'], ['glit:#a4e03c', 'Lime'], ['glit:#12a05e', 'Emerald'], ['glit:#7fe6c0', 'Mint'], ['glit:#1fc4cf', 'Turquoise'],
  ['glit:#2450d0', 'Sapphire'], ['glit:#cdb0ff', 'Lavender'], ['glit:#8a2a9e', 'Plum'], ['glit:#e8359c', 'Magenta'], ['glit:#eaa08c', 'Rose gold'], ['glit:#c3c8d8', 'Silver'], ['glit:#fff8fb', 'Pearl'], ['glit:#8a5230', 'Chocolate'],
  ['glit:#2b2150', 'Midnight'], ['mix:#f2b01e,#fff0a0,#d98a1a', 'Treasure gold'], ['mix:#ff5fa8,#ffe3f1', 'Candy'], ['mix:#ff5c8a,#ff9a3c,#ffd93c', 'Sunset'], ['mix:#1fc4b8,#4f8df5,#a06bf0', 'Mermaid'], ['mix:#2b2150,#7a35b8,#e8359c,#2450d0', 'Galaxy'], ['mix:#ffb3de,#d9b8ff,#a8e4ff,#fff0b0', 'Unicorn'], ['mix:#ff4f6d,#ff9a3c,#ffe03c,#58cf7c,#3fb2f5,#a06bf0', 'Rainbow'],
];
const SIZES = [22, 46, 84];   // brush widths
const NEEDED = 0.7;           // how much must be coloured before a friend can wake (0.7 = 70%)

// ---------- saved game (kept on this device) ----------
// state.f[friend] = {ops: every brush stroke, awake: true/false}
const KEY = 'unicorn-castle-1';
let state = { f: {}, mute: false, partied: 0, prizes: {}, era: 0 };
// Each picture remembers when it was last changed ("at"). Wherever two copies meet (this browser, another tab,
// a reload, the backup) the newest copy of EACH picture wins, so an old copy can never wipe out newer colouring.
// "era" goes up only when someone chooses to start the whole game again.
const seen = {};              // what each picture looked like when it was last saved
const sig = m => `${m.ops.length}|${!!m.awake}`;
function tidy(d) {
  if (!d || typeof d.f !== 'object' || !d.f) return null;
  const s = { mute: false, ...d, prizes: { ...d.prizes }, f: {}, era: +d.era || 0, partied: d.partied === true ? 8 : +d.partied || 0 };
  for (const k in d.f) { const m = d.f[k]; if (m && Array.isArray(m.ops)) { m.at = +m.at || (m.ops.length || m.awake ? 1 : 0); s.f[k] = m; } }
  return s;
}
function merge(a, b) {        // a = what is on screen now
  if (!b) return a; if (!a) return b;
  if (a.era !== b.era) return { ...(a.era > b.era ? a : b), mute: a.mute };
  const s = { ...b, ...a, f: { ...a.f }, prizes: { ...b.prizes, ...a.prizes }, partied: Math.max(a.partied, b.partied) };
  for (const k of ['robot', 'jewels', 'pongs']) if (a[k] || b[k]) s[k] = true;
  for (const k in b.f) { const m = a.f[k], n = b.f[k]; if (!m || n.at > m.at || (n.at === m.at && n.ops.length > m.ops.length)) s.f[k] = n; }
  return s;
}
function stored() { try { return tidy(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } }
function adopt(s) { state = s; for (const k in s.f) seen[k] = sig(s.f[k]); }
function load(d) { adopt(merge(merge(stored(), tidy(d)), null) || state); }
function save() {
  for (const k in state.f) { const m = state.f[k]; if (seen[k] !== sig(m)) { if (seen[k] !== undefined || m.ops.length) m.at = Math.max(Date.now(), (m.at || 0) + 1); seen[k] = sig(m); } }
  const other = stored(); if (other) adopt(merge(state, other));      // another tab may have coloured something too
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  backup.soon();
}
const mine = f => state.f[f.id] ??= { ops: [], awake: false, at: 0 };
const CASTLE = FRIENDS.filter(f => !f.extra);   // the ones with a castle window (Rusty lives on the lawn)
const awakeCount = () => CASTLE.filter(f => state.f[f.id]?.awake).length;

// ---------- private backup, kept with the game's link (only when opened from claude.ai while signed in) ----------
// Every picture has its own pages: '<code>.<slot>.<page>'. Two slots take turns, so a half-finished save never harms the last good one.
const backup = (() => {
  const PAGE = 180000, code = id => 'p' + [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
  let shelf = null, sent = {}, slot = {}, sentGame = '', timer = 0, busy = null, pulling = null;
  const game = () => JSON.stringify({ era: state.era, partied: state.partied, prizes: state.prizes, robot: !!state.robot, jewels: !!state.jewels, pongs: !!state.pongs });
  async function pull() {
    const docs = {}; for (const d of (await shelf.get()).docs) docs[d.id] = d.data();
    const got = { f: {}, prizes: {}, partied: 0, era: 0, ...(docs.game ? JSON.parse(docs.game.d) : {}) };
    sentGame = docs.game?.d || '';
    for (const f of FRIENDS) for (const s of [0, 1]) {
      const c = code(f.id), first = docs[`${c}.${s}.0`]; if (!first || first.era !== got.era || (got.f[f.id]?.at || 0) >= first.at) continue;
      let text = ''; for (let i = 0; i < first.n; i++) { const q = docs[`${c}.${s}.${i}`]; if (q?.at !== first.at) { text = null; break; } text += q.d; }
      if (text === null) continue;
      try { got.f[f.id] = { ops: JSON.parse(text), awake: !!first.awake, at: first.at }; sent[f.id] = first.era + ':' + first.at; slot[f.id] = s; } catch {}
    }
    while (stroke || moving || pinch) await new Promise(r => setTimeout(r, 300));       // never swap a picture under a painting finger
    const before = state; adopt(merge(state, tidy(got)));
    const fresh = FRIENDS.filter(f => state.f[f.id] !== before.f[f.id]);
    if (fresh.length || before.era !== state.era || game() !== sentGame) { save(); }
    for (const f of fresh) thumb(f);
    if (cur && fresh.includes(cur)) { showView(view); $('wake').textContent = mine(cur).awake || cur.open ? 'Ta-da!' : 'Wake up!'; }
    if (!$('home').hidden && !fight && !rain && !smooch) drawScene();
  }
  async function push() {
    const g = game(); if (g !== sentGame) { await shelf.doc('game').set({ d: g }); sentGame = g; }
    for (const f of FRIENDS) {
      const m = state.f[f.id], era = state.era; if (!m || !m.at || sent[f.id] === era + ':' + m.at) continue;
      const at = m.at, awake = !!m.awake, text = JSON.stringify(m.ops), n = Math.max(1, Math.ceil(text.length / PAGE)), s = slot[f.id] === 0 ? 1 : 0;
      for (let i = n - 1; i >= 0; i--) await shelf.doc(`${code(f.id)}.${s}.${i}`).set({ at, era, awake, n, d: text.slice(i * PAGE, (i + 1) * PAGE) });
      slot[f.id] = s; sent[f.id] = era + ':' + at;
    }
  }
  function now() {
    clearTimeout(timer); timer = 0; if (!shelf) return; if (busy) return soon();
    busy = push().catch(() => { timer = setTimeout(now, 30000); }).finally(() => { busy = null; });
  }
  function soon() { if (shelf && !timer) timer = setTimeout(now, 2500); }
  async function open() {
    if (pulling) return pulling;
    return pulling = (async () => {
      try {
        if (!shelf) {
          const use = window.claude?.use; if (!use) return;
          const [db, user] = await Promise.all([use('db'), use('user')]), id = await user?.id(); if (!db || !id) return;
          const c = db.collection('data/users/' + id); shelf = c; try { await pull(); } catch (e) { shelf = null; throw e; }
        } else await pull();
        now();
      } catch { setTimeout(open, 30000); } finally { pulling = null; }
    })();
  }
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') now(); else if (shelf) open(); });
  return { soon, now, open };
})();

// ---------- get the drawings ready ----------
function prepare(f) {
  if (f.ready) return f;
  const probe = document.createElement('canvas').getContext('2d');
  f.p = f.parts.map(([name, d, o]) => {
    const subs = d.split(/(?=M)/).filter(s => s.trim()).map(s => new Path2D(s));
    const not = subs.map(s => { const q = new Path2D(); q.rect(-50, -50, W + 100, H + 100); q.addPath(s); return q; });
    return { name, g: o.g || name, path: new Path2D(d), subs, not, o, lines: o.l && new Path2D(o.l) };
  });
  // a grid of dots that tells us which part is where, and how much is coloured
  f.dots = [];
  for (let y = 8; y < H; y += 16) for (let x = 8; x < W; x += 16) { const r = partAt(probe, f, x, y); if (r >= 0) f.dots.push([x, y, r]); }
  f.ready = true;
  return f;
}
function partAt(c, f, x, y) {
  for (let i = f.p.length - 1; i >= 0; i--) if (c.isPointInPath(f.p[i].path, x, y)) return i;
  return -1;
}
// paint can only land on the visible bit of one part: this is what keeps it inside the lines
function stencil(c, f, i) {
  c.clip(f.p[i].path);
  for (let j = i + 1; j < f.p.length; j++) for (const q of f.p[j].not) c.clip(q, 'evenodd');
}
const rnd = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const sparkly = p => /^(glit|mix):/.test(p || ''), tints = p => p.slice(p.indexOf(':') + 1).split(',');
const pale = p => tints(p).every(h => [1, 3, 5].every(i => parseInt(h.slice(i, i + 2), 16) > 185));      // pale glitter needs coloured sparkles to show up
function speck(c, x, y, k, size = 1, tinted) {
  const r = (2 + rnd(x, k) * 5) * size, v = rnd(y, k);
  c.fillStyle = tinted ? (v > 0.66 ? '#ffc93c' : v > 0.33 ? '#ff8fc4' : '#9fc8ff') : v > 0.35 ? '#ffffffdd' : '#fff3a8ee';
  c.beginPath(); c.moveTo(x, y - r * 1.6); c.lineTo(x + r * 0.5, y - r * 0.5); c.lineTo(x + r * 1.6, y); c.lineTo(x + r * 0.5, y + r * 0.5);
  c.lineTo(x, y + r * 1.6); c.lineTo(x - r * 0.5, y + r * 0.5); c.lineTo(x - r * 1.6, y); c.lineTo(x - r * 0.5, y - r * 0.5); c.fill();
}
const RAIN = ['#ff4f6d', '#ff9a3c', '#ffe03c', '#58cf7c', '#3fb2f5', '#a06bf0'];
function blend(c, list) {
  const g = c.createLinearGradient(0, 0, 640, 800), n = list.length * 3;
  for (let i = 0; i <= n; i++) g.addColorStop(i / n, list[i % list.length]);
  return g;
}
const inkOf = (c, p) => p === 'rainbow' ? blend(c, RAIN) : p.startsWith('mix:') ? blend(c, tints(p)) : p.startsWith('glit:') ? p.slice(5) : p;
// Brushed glitter sits on a fixed pattern, so going over it again keeps every sparkle
function glitter(c, x1, y1, x2, y2, s, tinted) {
  const step = Math.max(2.5, Math.min(16, s * 0.4)), r = s / 2, dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy || 1;
  for (let gy = Math.floor((Math.min(y1, y2) - r) / step); gy * step <= Math.max(y1, y2) + r; gy++) for (let gx = Math.floor((Math.min(x1, x2) - r) / step); gx * step <= Math.max(x1, x2) + r; gx++) {
    if (rnd(gx * 1.7, gy * 2.3) < 0.72) continue;
    const x = (gx + rnd(gy, gx)) * step, y = (gy + rnd(gx + 3, gy)) * step, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len));
    if (Math.hypot(x - x1 - dx * t, y - y1 - dy * t) < r * 0.9) speck(c, x, y, 1, Math.min(1, s / 30), tinted);
  }
}
// op = {k:'fill'|'brush'|'rub', r:part, c:paint, s:size, p:[x,y,x,y...]}
function drawStroke(c, op, from = 0) {
  const p = op.p, glit = sparkly(op.c), tinted = glit && pale(op.c), rain = op.k === 'brush' && op.c === 'rainbow';
  c.lineWidth = op.s; c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = op.k === 'rub' ? '#fff' : rain ? '#fff' : inkOf(c, op.c);
  const start = Math.max(0, from - 2);
  for (let i = start; i < p.length; i += 2) {
    const a = Math.max(0, i - 2);
    if (i === start && from > 0) continue;
    if (rain) c.strokeStyle = `hsl(${(i * 3) % 360} 92% 66%)`;
    c.beginPath(); c.moveTo(p[a], p[a + 1]); c.lineTo(p[i], p[i + 1] + 0.01); c.stroke();
    if (glit && op.k === 'brush') glitter(c, p[a], p[a + 1], p[i], p[i + 1], op.s, tinted);
  }
}
function drawOp(c, f, op) {
  if (op.k === 'stick' || op.k === 'peel') return;   // stickers sit on top, see drawStickers
  const list = op.k === 'fill' ? f.p.map((q, i) => i).filter(i => f.p[i].g === f.p[op.r].g) : [op.r];
  for (const i of list) {
    c.save(); stencil(c, f, i);
    if (op.k === 'fill') {
      const glit = sparkly(op.c), tinted = glit && pale(op.c);
      c.fillStyle = inkOf(c, op.c);
      c.fillRect(0, 0, W, H);
      if (glit) for (const [x, y, r] of f.dots) if (r === i && rnd(x, y) > 0.72) speck(c, x + rnd(y, x) * 16 - 8, y + rnd(x + 3, y) * 16 - 8, 1, 1, tinted);
    } else drawStroke(c, op);
    c.restore();
  }
}
function drawPaint(c, f, ops) {
  c.fillStyle = '#fff';
  for (const q of f.p) c.fill(q.path);
  for (const op of ops) drawOp(c, f, op);
}
function drawLines(c, f, awake, w = 9) {
  w *= f.pen || 1;
  for (const q of f.p) {
    for (const s of q.subs) {
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(s);
      c.globalCompositeOperation = 'source-over';
      if (q.o.bare) continue;
      c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(s);
    }
    if (q.lines) { c.lineWidth = w * 0.65; c.stroke(q.lines); }
    if (q.o.face) q.o.face(c, awake);
  }
}
// op = {k:'stick', n:sticker name, x, y, s:size, id} and {k:'peel', id} when the rubber takes one off
function stuckOn(ops) { const gone = new Set(ops.filter(o => o.k === 'peel').map(o => o.id)); return ops.filter(o => o.k === 'stick' && PICS[o.n] && !gone.has(o.id)); }
function drawStickers(c, ops) { for (const o of stuckOn(ops)) drawPic(c, o.n, o.x, o.y, o.s); }
function portrait(f, w, awake, out = document.createElement('canvas'), ops = mine(f).ops) {
  prepare(f); out.width = w; out.height = w * 1.25;
  const k = w / W, lay = document.createElement('canvas'); lay.width = w; lay.height = w * 1.25;
  const c = out.getContext('2d'), d = lay.getContext('2d');
  c.scale(k, k); d.scale(k, k);
  drawPaint(c, f, ops); drawLines(d, f, awake, w < 400 ? 13 : 9);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(lay, 0, 0); c.restore();
  drawStickers(c, ops);
  return out;
}

// ---------- sounds, made from scratch ----------
let ac;
function note(hz, when = 0, len = 0.35, type = 'sine', vol = 0.16) {
  if (state.mute) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
    o.type = type; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.05);
  } catch {}
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const sfx = {
  pick: i => note(SCALE[i % 8], 0, 0.22),
  plop: () => { note(330, 0, 0.14); note(660, 0.06, 0.2); },
  part: () => [0, 2, 4].forEach((n, i) => note(SCALE[n + 3], i * 0.07, 0.3)),
  clank: () => { note(180, 0, 0.12, 'triangle', 0.25); note(1240, 0, 0.16, 'triangle', 0.07); note(1870, 0.01, 0.12, 'sine', 0.05); },
  stomp: () => note(75, 0, 0.16, 'triangle', 0.22),
  no: () => note(196, 0, 0.18, 'triangle', 0.12),
  ready: () => [0, 3, 5].forEach((n, i) => note(SCALE[n], i * 0.1, 0.4)),
  tada: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((h, i) => note(h, i * 0.13, 0.5, 'triangle', 0.2)),
};
// A real recorded meow (stored in meow.js). "speed" a little above 1 sounds more kittenish.
let purr = null;
function readyMeow() {
  return purr ??= ac.decodeAudioData(Uint8Array.from(atob(MEOW), c => c.charCodeAt(0)).buffer);
}
sfx.meow = (speed = 1.1) => {
  if (state.mute) return;
  note(1, 0, 0.05, 'sine', 0.0002);          // wakes the sound system up
  if (ac) readyMeow().then(b => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = speed; g.gain.value = 0.7; s.connect(g).connect(ac.destination); s.start(); }).catch(() => {});
};

// Mummy's kisses (stored in kisses.js): small, soft, quick or big
const kissBufs = {};
sfx.kiss = (kind = ['small', 'soft', 'quick'][Math.random() * 3 | 0], speed = .85 + Math.random() * .4) => {
  if (state.mute) return;
  note(1, 0, 0.05, 'sine', 0.0002);
  if (ac) (kissBufs[kind] ??= ac.decodeAudioData(Uint8Array.from(atob(KISSES[kind]), c => c.charCodeAt(0)).buffer)).then(b => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = speed; g.gain.value = 0.7; s.connect(g).connect(ac.destination); s.start(); }).catch(() => {});
};

// The speaking voice: the nicest British one this device has
let talkTimer = 0;
function bestVoice() {
  const all = speechSynthesis.getVoices().filter(v => /^en[-_]GB/i.test(v.lang));
  return all.find(v => /natural|premium|enhanced|siri/i.test(v.name)) || all.find(v => /serena|kate|stephanie|martha|sonia|libby|google uk english female/i.test(v.name)) || all.find(v => v.default) || null;
}
try { speechSynthesis.getVoices(); } catch {}
function speak(t, wait = 0, pitch = 1) {
  clearTimeout(talkTimer);
  if (state.mute) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(wait ? ' ' : t); u.lang = 'en-GB'; u.rate = 0.9; u.pitch = pitch;
    const v = bestVoice(); if (v) u.voice = v;
    if (wait) { u.volume = 0; talkTimer = setTimeout(() => speak(t, 0, pitch), wait); }   // a silent word now lets iPads speak in a moment
    speechSynthesis.speak(u);
  } catch {}
}
const called = f => f.say || f.name;
function greet(f) { if (f.meows) { sfx.meow(); speak(called(f), 850); } else if (f.kisses) { sfx.kiss('big', 1); speak(called(f), 850); } else speak(called(f)); }

// ---------- sparkles ----------
const fx = $('fx'), fc = fx.getContext('2d'); let bits = [], running = false;
function burst(x, y, n, power = 7, cols = RAIN) {
  if (calm) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = power * (0.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.3, r: 4 + Math.random() * 8, life: 1, c: cols[i % cols.length], t: Math.random() * 6 }); }
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
}
let last = 0;
function tick(now) {
  const s = Math.min(3, (now - last) / 16.7); last = now;
  if (fx.width !== innerWidth || fx.height !== innerHeight) { fx.width = innerWidth; fx.height = innerHeight; }
  fc.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(b => b.life > 0);
  for (const b of bits) {
    b.x += b.vx * s; b.y += b.vy * s; b.vy += 0.13 * s; b.vx *= 0.985; b.life -= 0.013 * s; b.t += 0.1 * s;
    fc.save(); fc.translate(b.x, b.y); fc.rotate(b.t); fc.scale(b.r / 10, b.r / 10); fc.globalAlpha = Math.max(0, Math.min(1, b.life * 2)); fc.fillStyle = b.c; fc.fill(SPARK); fc.restore();
  }
  if (bits.length) requestAnimationFrame(tick); else { running = false; fc.clearRect(0, 0, fx.width, fx.height); }
}
const SPARK = new Path2D(star(0, 0, 10, 0.45));

// ---------- icons ----------
const icon = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  castle: icon('<path d="M4 21V8h3v2h3V8h4v2h3V8h3v13z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M12 8V3l4 1.5L12 6"/>'),
  undo: icon('<path d="M8 5 3.5 9.500 8 14M4 9.500h10a5.500 5.500 0 0 1 0 11h-3"/>'),
  bin: icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  on: icon('<path d="M4 9.500v5h4l5 4.500V5L8 9.500zM16.500 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>'),
  off: icon('<path d="M4 9.500v5h4l5 4.500V5L8 9.500zM17 9.500l5 5M22 9.500l-5 5"/>'),
  again: icon('<path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500"/>'),
  fill: icon('<path d="m4 12 8-8 8 8-7 7a2 2 0 0 1-3 0zM4.500 12h15M12 4 9.500 1.500"/><path d="M21 16c1 1.800 1.500 2.700 1.500 3.500a1.500 1.500 0 0 1-3 0c0-.8.5-1.700 1.500-3.500z" fill="currentColor"/>'),
  stick: icon('<path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.500L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/>'),
  closer: icon('<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5.500 5.500M7.500 10.500h6M10.500 7.500v6"/>'),
  whole: icon('<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5.500 5.500M7.500 10.500h6"/>'),
  glitter: icon('<path d="M10 4.500q1.200 6.300 7.500 7.500-6.300 1.200-7.500 7.500-1.200-6.300-7.500-7.500 6.300-1.200 7.500-7.500zM19 2.500v5M16.500 5h5M19.500 17v4M17.500 19h4"/>'),
  rub: icon('<path d="m3.500 15 10-10.500 7 6.500L12 20H8zM8.500 9.800l7 6.700M12 20h9"/>'),
};
$('back').innerHTML = I.castle; $('undo').innerHTML = I.undo; $('wipe').innerHTML = I.bin; $('again').innerHTML = I.again;

// ---------- the castle ----------
// [x, y] of each friend's window, in the same order as FRIENDS
const WINDOWS = [[317, 470], [503, 470], [70, 545], [750, 545], [317, 735], [503, 735], [70, 815], [750, 815], [512, 212, .75], [353, 212, .75]];   // third number = size; the last one is Isabella's
// castle pieces get their colour back one by one: mag(grey, colour, how many friends awake)
const mag = (grey, col, n) => `class="mag${awakeCount() >= n ? ' on' : ''}" style="--g:${grey};--c:${col}"`;
function roof(x, w, base, tip, col, n) {
  const m = x + w / 2, scal = Array.from({ length: 6 }, (_, i) => `q${w / 12} 30 ${w / 6} 0`).join('');
  return `<path d="M${m} ${tip - 75}V${tip + 10}" stroke="#6b4a6e" stroke-width="7"/><path ${mag('#cdbfd0', '#ffc93c', n)} d="M${m + 3} ${tip - 72}q32 -14 50 6t46 2l-16 26l16 22q-28 14 -46 -2t-50 -6z"/>
  <path ${mag('#a99ab2', col, n)} d="M${m} ${tip}Q${m + w * .18} ${base - 130} ${x + w} ${base}${scal.replace(/q([\d.]+) 30 ([\d.]+)/g, 'q-$1 30 -$2')}Q${m - w * .18} ${base - 130} ${m} ${tip}z"/>
  <path fill="#43204a" opacity=".16" d="M${m} ${tip}Q${m + w * .18} ${base - 130} ${x + w} ${base}q${-w / 12} 30 ${-w / 6} 0q${-w / 12} 30 ${-w / 6} 0Q${m + w * .1} ${base - 120} ${m} ${tip}z"/>`;
}
function wall(x, y, w, h, col, n) {
  let s = `<rect ${mag('#dcd3dd', col, n)} x="${x}" y="${y}" width="${w}" height="${h}"/><rect x="${x + w * .8}" y="${y}" width="${w * .2}" height="${h}" fill="#43204a" opacity=".1"/><rect x="${x}" y="${y}" width="${w * .05}" height="${h}" fill="#fff" opacity=".45"/>`;
  for (let i = 0; i < h / 75; i++) s += `<path d="M${x + 14 + (i * 97) % (w - 75)} ${y + 40 + i * 74}h34m10 0h16" stroke="#43204a" stroke-width="5" stroke-linecap="round" opacity=".13"/>`;
  return s;
}
const battle = (x, w, y, n, col, k) => Array.from({ length: n }, (_, i) => `<rect ${mag('#dcd3dd', col, k)} x="${x + i * w / (n - .45)}" y="${y - 30}" width="${w / (n - .45) * .55}" height="36" rx="5"/>`).join('');
const tree = (x, y, s, c = '#2fa77f') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-50" width="20" height="60" fill="#8a4f5f"/><path d="${bumpy(0, -120, 70, 80, 9, 1.25)}" fill="${c}"/><path d="M20 -200C95 -180 95 -60 10 -45C55 -80 60 -150 20 -200z" fill="#43204a" opacity=".13"/></g>`;
const cloud = (x, y, s, o) => `<path transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="#fff" d="M-130 30C-165 30 -165 -18 -120 -20C-115 -62 -55 -72 -35 -40C-10 -85 60 -72 62 -22C105 -38 140 30 92 30z"/>`;

function drawScene() {
  const n = awakeCount(), all = n === CASTLE.length, first = CASTLE.findIndex(f => !mine(f).awake);
  let s = `<circle cx="800" cy="330" r="120" fill="#fff1c4"/><circle cx="800" cy="330" r="190" fill="#fff1c4" opacity=".3"/>`;
  s += `<g fill="none" stroke-width="26" style="opacity:${all ? .9 : .12};transition:opacity 2s">${RAIN.map((c, i) => `<path stroke="${c}" d="M${-420 + i * 26} 1150A${920 - i * 26} ${900 - i * 26} 0 0 1 ${1420 - i * 26} 1150"/>`).join('')}</g>`;
  s += cloud(40, 330, 1, .75) + cloud(940, 190, .8, .7) + cloud(-420, 420, 1.3, .7) + cloud(1400, 480, 1.2, .7) + cloud(-250, 120, .8, .5) + cloud(1250, 120, .9, .5);
  s += `<path fill="#f58aa6" d="M-1500 1300V900Q-1100 700 -700 870T0 850T600 860T1250 820T1900 880T2500 850V1300z"/>
  <path fill="#57b9a4" d="M-1500 1300V1010Q-1000 860 -500 990T300 990T900 980T1500 940T2500 1000V1300z"/>`;
  s += [-620, -480, -330, -190, 1180, 1330, 1470, 1650].map((x, i) => tree(x, 1040 + (i % 3) * 18, .8 + (i % 3) * .2, i % 2 ? '#3fae93' : '#2b9a83')).join('');
  // centre keep, then the two towers
  s += wall(338, 185, 324, 255, '#ffd9e6', 1) + roof(312, 376, 197, 10, '#ff5c9a', 1);
  s += battle(290, 420, 440, 7, '#fff0e2', 2) + wall(290, 436, 420, 700, '#fff0e2', 2);
  s += wall(50, 520, 220, 620, '#ffd0c2', 3) + roof(25, 270, 526, 290, '#35b8b0', 4);
  s += wall(730, 520, 220, 620, '#ffd0c2', 5) + roof(705, 270, 526, 290, '#ff8f45', 6);
  // gate
const open = n >= DOOR_OPENS;
  s += `<g class="gate" role="button" tabindex="0" aria-label="${open ? 'Magic door: spelling game' : 'Magic door, locked'}"><path class="frame" stroke="#6b4a6e" stroke-width="5" fill="#6b4a6e" d="M415 1140V1062a85 85 0 0 1 170 0V1140z"/>`;
  s += open ? `<path d="M428 1140V1066a72 72 0 0 1 144 0V1140z" fill="#ffe28c"/><path d="M428 1140V1066q2 -38 24 -54V1122zM572 1140V1066q-2 -38 -24 -54V1122z" fill="#c9743f"/><g class="glow" font-family="Grandstander,sans-serif" font-weight="800" font-size="44" text-anchor="middle"><text x="474" y="1076" fill="#ff3b7f">a</text><text x="502" y="1092" fill="#1f8f88">b</text><text x="529" y="1076" fill="#7a3fc0">c</text></g></g>`
    : `<path d="M428 1140V1066a72 72 0 0 1 144 0V1140z" fill="#a3949c"/><path d="M500 996V1140M464 1008V1140M536 1008V1140" stroke="#43204a" stroke-width="5" opacity=".4"/><path d="M484 1072v-14a16 16 0 0 1 32 0v14" fill="none" stroke="#43204a" stroke-width="8"/><rect x="474" y="1068" width="52" height="42" rx="9" fill="#ffc93c" stroke="#43204a" stroke-width="5"/>${Array.from({ length: DOOR_OPENS }, (_, i) => `<path d="${star(470 + i * 30, 1030, 12)}" fill="${i < n ? '#ffc93c' : '#fff6'}" stroke="#43204a" stroke-width="3"/>`).join('')}</g>`;
  // bunting for the party
  if (all) s += Array.from({ length: 11 }, (_, i) => `<path fill="${RAIN[i % 6]}" d="M${296 + i * 38} ${452 - Math.abs(Math.sin(i * .9)) * 4}h32l-16 34z" stroke="#43204a" stroke-width="3"/>`).join('');
  // windows (Isabella is always awake)
  const izzy = FRIENDS.find(f => f.id === 'isabella');
  [...CASTLE, izzy].forEach((f, k) => {
    const i = FRIENDS.indexOf(f), [X, Y, z = 1] = WINDOWS[k], x = 0, y = 0, a = f === izzy || mine(f).awake, arch = `M${x} ${y + 225}V${y + 90}a90 90 0 0 1 180 0V${y + 225}z`;
    s += `<g class="win${f === izzy ? ' izzy' : ''}" role="button" tabindex="0" data-i="${i}" transform="translate(${X} ${Y}) scale(${z})" aria-label="${f.name}, ${a ? 'awake' : 'asleep'}"><clipPath id="c${i}"><path d="M${x} ${y - 40}h180v265h-180z"/></clipPath>
    <path class="frame" d="${arch}" fill="${a ? '#ffe28c' : '#7b5d86'}" stroke="${a ? '#fff' : '#b8a8bd'}" stroke-width="13"/>
    <g clip-path="url(#c${i})"><image class="${a ? 'bob' : ''}" style="animation-delay:-${i * .37}s" href="${f.thumb}" x="${x + 9}" y="${y + 20}" width="162" height="203"/></g>
    <rect class="sill" x="${x - 10}" y="${y + 219}" width="200" height="20" rx="8" fill="${a ? '#fff' : '#b8a8bd'}"/>${a ? '' : `<text class="zz" x="${x + 128}" y="${y + 52}" style="animation-delay:-${i * .7}s">z</text>`}</g>`;
  });
  // front lawn
  s += `<path fill="#2f9f86" d="M-1500 1300V1130Q-700 1080 0 1122T1000 1120T2500 1120V1300z"/><path fill="#ffe0b8" d="M428 1133h144q20 50 90 110h-324q70 -60 90 -110z"/>`;
  s += tree(-40, 1180, 1) + tree(1050, 1185, 1.05) + tree(-260, 1200, 1.3, '#26957a') + tree(1310, 1205, 1.3, '#26957a');
  for (let i = 0; i < 46; i++) { const x = -900 + i * 62, y = 1160 + (i * 37) % 62; if (x > 330 && x < 670) continue; s += `<path d="${flower(x, y, 13)}" class="mag${n > i % 8 ? ' on' : ''}" style="--g:#a9d6c8;--c:${['#ff7fb5', '#ffd630', '#fff'][i % 3]}"/><circle cx="${x}" cy="${y}" r="4" fill="#fff6c9"/>`; }
  if (!state.jewels) s += `<g class="excl" pointer-events="none"><path d="M352 262a34 34 0 1 0 -24 32l24 12z" fill="#fff" stroke="#43204a" stroke-width="5"/><path d="M304 246h26l11 13l-24 28l-24 -28z" fill="#5fe0d8" stroke="#43204a" stroke-width="4" stroke-linejoin="round"/><path d="M293 259h48" stroke="#43204a" stroke-width="3"/></g>`;
  const mum = FRIENDS.find(f => f.id === 'mummy');
  s += `<g class="win mummy" role="button" tabindex="0" data-i="${FRIENDS.indexOf(mum)}" aria-label="${mum.name}"><ellipse cx="346" cy="1229" rx="46" ry="9" fill="#43204a" opacity=".2"/><image class="bob" style="animation-delay:-1s" href="${mum.thumb}" x="240" y="984" width="200" height="250"/><rect class="frame" x="280" y="984" width="120" height="250" rx="20" fill="transparent" stroke="none" stroke-width="6"/>
  ${state.pongs ? '' : '<g class="excl"><path transform="translate(262 1178) scale(.62)" fill="#ff3b6c" stroke="#43204a" stroke-width="8" stroke-linejoin="round" d="M0 -17C-7 -29 -21 -31 -29 -21C-35 -14 -42 -6 -50 -2C-38 24 -19 35 0 35C19 35 38 24 50 -2C42 -6 35 -14 29 -21C21 -31 7 -29 0 -17z"/><path d="M240 1177q11 -5 22 0q11 -5 22 0" fill="none" stroke="#43204a" stroke-width="4" stroke-linecap="round"/></g>'}</g>`;
  const rusty = FRIENDS.find(f => f.id === 'rusty');
  s += `<g class="win rusty" role="button" tabindex="0" data-i="${FRIENDS.indexOf(rusty)}" aria-label="${state.robot ? 'Rusty the Robot' : 'Grumpy Rusty the Robot'}"><ellipse cx="668" cy="1226" rx="62" ry="10" fill="#43204a" opacity=".2"/><image class="bob" href="${rusty.thumb}" x="590" y="1034" width="156" height="195"/><rect class="frame" x="590" y="1034" width="156" height="195" rx="20" fill="transparent" stroke="none" stroke-width="6"/>
  ${state.robot ? '' : `<g class="excl"><path d="M736 1040a30 30 0 1 1 22 28l-20 14z" fill="#fff" stroke="#43204a" stroke-width="5"/><path d="M765 1022v22M765 1056v1" stroke="#e0283f" stroke-width="9" stroke-linecap="round"/></g>`}</g>`;
  if (n === 0) { const [x, y] = WINDOWS[first]; s += `<g class="tap" pointer-events="none"><g transform="translate(${x + 92} ${y + 165}) rotate(-12)" fill="#fff" stroke="#43204a" stroke-width="6" stroke-linejoin="round"><path d="M-13 12a13 13 0 0 1 26 0V58q8 -10 20 -4q8 -7 18 0q14 -4 18 10V92q0 34 -34 36H10q-16 -2 -26 -20L-38 76q-4 -16 12 -14l13 12z"/><path fill="none" stroke-linecap="round" d="M13 58V76M33 56V76M51 58V76"/></g></g>`; }
  $('scene').innerHTML = s;
  $('count').innerHTML = CASTLE.map((f, i) => `<svg viewBox="0 0 30 30" class="${i < n ? 'on' : ''}"><path d="${star(15, 15.5, 13, .5)}"/></svg>`).join('');
  $('count').setAttribute('aria-label', `${n} of ${CASTLE.length} friends awake`);
  $('say').textContent = all ? 'Hooray! Everyone is awake and the castle is full of colour!' : n ? `${n === 1 ? 'One friend is' : n + ' friends are'} awake. Who shall we wake next?` : 'Everyone is fast asleep, except Princess Isabella! Tap a friend and colour them in to wake them up.';
  if (open && !LEVELS.some(l => state.prizes[l.id])) $('say').textContent = (all ? 'Hooray, everyone is awake! ' : '') + 'The magic door is open. Tap it to play a spelling game!';
  $('again').hidden = n === 0 && !state.robot && !state.jewels && !state.pongs; $('refight').hidden = !state.robot; $('recatch').hidden = !state.jewels; $('repong').hidden = !state.pongs;
  $('sound').innerHTML = state.mute ? I.off : I.on;
}
// Rusty and Isabella keep the colours of their paper drawings until someone starts painting them
function coatOf(f, clean) {
  const ops = mine(f).ops;
  return f.extra && !ops.some(o => o.k === 'fill' || o.k === 'brush') ? [...ownPaint(f, clean), ...ops] : ops;
}
const thumb = f => {
  const robot = f.id === 'rusty';
  f.thumb = portrait(f, 300, robot ? (state.robot ? true : 'grumpy') : f.extra || mine(f).awake, undefined, coatOf(f, state.robot)).toDataURL();
};
function openWindow(e) {
  if (e.target.closest?.('.gate')) return openDoor();
  const g = e.target.closest?.('.win'); if (g && FRIENDS[g.dataset.i].id === 'rusty' && !state.robot) return startFight();
  if (g && FRIENDS[g.dataset.i].id === 'mummy' && !state.pongs) return startKisses();
  if (g && FRIENDS[g.dataset.i].id === 'isabella' && !state.jewels) return startCatch();
  if (g) { if (!FRIENDS[g.dataset.i].meows && !FRIENDS[g.dataset.i].kisses) sfx.pick(+g.dataset.i); openStudio(FRIENDS[g.dataset.i]); } }
$('scene').addEventListener('click', openWindow);
$('scene').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWindow(e); } });
$('sound').onclick = () => { state.mute = !state.mute; clearTimeout(talkTimer); try { speechSynthesis.cancel(); } catch {} $('sound').innerHTML = state.mute ? I.off : I.on; sfx.pick(4); save(); };

function party() {
  sfx.tada(); speak('Hooray! Everyone is awake!');
  for (let i = 0; i < 12; i++) setTimeout(() => burst(innerWidth * (.1 + Math.random() * .8), innerHeight * (.1 + Math.random() * .4), 42, 8), i * 380);
}

// ---------- colouring room ----------
const K = 1.6, paint = $('paint'), lines = $('lines'), stuck = $('stuck');
for (const c of [paint, lines, stuck]) { c.width = W * K; c.height = H * K; }
const pc = paint.getContext('2d'), lc = lines.getContext('2d'), sc = stuck.getContext('2d');
// what we are looking at: z = how many times bigger, x and y = the top left corner of the bit we can see
let view = { z: 1, x: 0, y: 0 }, looking = false, moving = null;
let cur = null, tool = 'brush', size = 1, colour = PAINTS[1], stroke = null, done = null, finished = new Set(), wasReady = false;

const TOOLS = [['s0', '<b style="width:10px;height:10px"></b>', 'Small brush'], ['s1', '<b style="width:20px;height:20px"></b>', 'Medium brush'], ['s2', '<b style="width:32px;height:32px"></b>', 'Big brush'], ['fill', I.fill, 'Fill a whole part'], ['glitter', I.glitter, 'Sparkly colours'], ['stick', I.stick, 'Stickers'], ['rub', I.rub, 'Rubber']];
$('tools').innerHTML = TOOLS.map(t => `<button data-t="${t[0]}" aria-label="${t[2]}">${t[1]}</button>`).join('');
const potStyle = p => {
  if (p === 'rainbow') return `conic-gradient(${RAIN.join()},${RAIN[0]})`; if (!sparkly(p)) return p;
  const t = tints(p), [a, b] = pale(p) ? ['#ffc93c', '#ff8fc4'] : ['#fff', '#fff6b8'], dot = (x, y, c, r) => `radial-gradient(circle at ${x}% ${y}%,${c} 0 ${r}%,#0000 ${r + 2}%)`;
  return [dot(30, 30, a, 7), dot(68, 26, b, 6), dot(52, 55, a, 8), dot(26, 68, b, 6), dot(74, 70, a, 7), t.length > 1 ? `linear-gradient(135deg,${t.join()})` : `linear-gradient(${t[0]},${t[0]})`].join();
};
let sparkles = false;         // which tray of paints is showing
const tray = () => sparkles ? SPARKLES : PAINTS.map((p, i) => [p, NAMES[i]]);
function fillPots() { $('pots').innerHTML = tray().map(([p, n], i) => `<button data-c="${i}" aria-label="${sparkles ? 'Sparkly ' + n.toLowerCase() : n}" style="background:${potStyle(p)}"></button>`).join(''); }
fillPots();
const STICK = [30, 54, 90, 145, 220]; let sticker = 'heart', big = 2;   // sticker sizes
const won = s => { const l = LEVELS.find(l => l.prize === s); if (s === 'rusty') return state.robot; if (s === 'isabella') return state.jewels; if (s === 'mummy') return state.pongs; return !l || state.prizes[l.id]; };
function fillSheet() {
  $('stickers').replaceChildren(...STICKERS.map(s => { const b = document.createElement('button'); b.dataset.s = s; b.setAttribute('aria-label', won(s) ? s + ' sticker' : 'Prize sticker, win it in a bonus game'); b.append(picCanvas(s, 110, !won(s))); return b; }));
  $('sizes').innerHTML = [8, 13, 19, 26, 34].map((w, i) => `<button data-b="${i}" aria-label="${['Teeny tiny', 'Tiny', 'Small', 'Medium', 'Big'][i]} stickers"><svg viewBox="-10 -10 20 20" width="${w}" height="${w}"><path fill="#43204a" d="${star(0, 0, 10, .55)}"/></svg></button>`).join('');
}
$('stickers').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!won(b.dataset.s)) { speak('Win this sticker in a bonus game!'); return sfx.no(); } sticker = b.dataset.s; sfx.pick(5); marks(); };
$('sizes').onclick = e => { const b = e.target.closest('button'); if (!b) return; big = +b.dataset.b; sfx.pick(big); marks(); };
function marks() {
  const st = tool === 'stick'; $('pots').classList.toggle('off', st); $('sheet').classList.toggle('off', !st);
  for (const b of $('stickers').children) b.classList.toggle('on', b.dataset.s === sticker);
  for (const b of $('sizes').children) b.classList.toggle('on', +b.dataset.b === big);
  const t = tool === 'brush' ? 's' + size : tool;
  for (const b of $('tools').children) { const on = b.dataset.t === 'glitter' ? sparkles && !st : b.dataset.t === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  for (const b of $('pots').children) { const on = tray()[b.dataset.c][0] === colour && tool !== 'rub'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
}
$('tools').onclick = e => { const b = e.target.closest('button'); if (!b) return; const t = b.dataset.t;
  if (t === 'glitter') {      // swaps the paint tray; from stickers or the rubber it goes back to painting first
    const away = tool === 'stick' || tool === 'rub'; if (away) tool = 'brush'; sparkles = away || !sparkles;
    colour = tray()[sparkles ? 22 : 1][0]; fillPots(); sfx.ready(); return marks();
  }
  if (/^s\d/.test(t)) { tool = 'brush'; size = +t[1]; } else tool = t; sfx.pick(2); marks(); };
$('pots').onclick = e => { const b = e.target.closest('button'); if (!b) return; colour = tray()[b.dataset.c][0]; if (tool === 'rub') tool = 'brush'; sfx.pick(+b.dataset.c); marks(); };

// how much is coloured
function cover(op, from = 0) {
  const f = cur, D = f.dots;
  if (op.k === 'stick' || op.k === 'peel') return;
  if (op.k === 'fill') { const g = f.p[op.r].g; D.forEach((d, i) => { if (f.p[d[2]].g === g) done[i] = 1; }); return; }
  const r2 = (op.s / 2 + 5) ** 2, v = op.k === 'rub' ? 0 : 1;
  for (let k = from; k < op.p.length; k += 2) {
    const x = op.p[k], y = op.p[k + 1], a = k ? op.p[k - 2] : x, b = k ? op.p[k - 1] : y, steps = Math.ceil(Math.hypot(x - a, y - b) / 12) || 1;
    for (let q = 1; q <= steps; q++) {
      const X = a + (x - a) * q / steps, Y = b + (y - b) * q / steps;
      for (let i = 0; i < D.length; i++) if (D[i][2] === op.r && (D[i][0] - X) ** 2 + (D[i][1] - Y) ** 2 < r2) done[i] = v;
    }
  }
}
function progress(quiet) {
  const f = cur, tot = [], got = []; let all = 0;
  f.dots.forEach((d, i) => { tot[d[2]] = (tot[d[2]] || 0) + 1; if (done[i]) { got[d[2]] = (got[d[2]] || 0) + 1; all++; } });
  const part = all / f.dots.length, pc100 = Math.min(1, part / NEEDED), ready = part >= NEEDED;
  tot.forEach((t, r) => {
    if ((got[r] || 0) / t > 0.85) { if (!finished.has(r) && !quiet) { const d = f.dots.filter(d => d[2] === r), m = d[d.length >> 1]; sparkleAt(m[0], m[1]); sfx.part(); } finished.add(r); } else finished.delete(r);
  });
  $('meter').firstChild.style.width = pc100 * 100 + '%';
  $('meter').setAttribute('aria-valuenow', Math.round(pc100 * 100));
  $('meter').classList.toggle('full', ready);
  $('wake').disabled = !ready;
  if (ready && !wasReady && !quiet) setTimeout(sfx.ready, 250);
  wasReady = ready;
  $('undo').disabled = !mine(f).ops.length;
}
function sparkleAt(x, y, n = 16) { const b = paint.getBoundingClientRect(); burst(b.left + (x - view.x) * view.z / W * b.width, b.top + (y - view.y) * view.z / H * b.height, n, 5); }
function restick(extra) { sc.clearRect(0, 0, W, H); drawStickers(sc, mine(cur).ops); if (extra) drawPic(sc, extra.n, extra.x, extra.y, extra.s); }
function repaint() {
  restick();
  pc.clearRect(0, 0, W, H); drawPaint(pc, cur, mine(cur).ops);
  done = new Uint8Array(cur.dots.length); mine(cur).ops.forEach(o => cover(o)); progress(true);
}
// ---------- looking closer ----------
function fit(v) { const z = Math.max(1, Math.min(6, v.z)); return { z, x: Math.max(0, Math.min(W - W / z, v.x)), y: Math.max(0, Math.min(H - H / z, v.y)) }; }
function showView(v) {          // draw everything again at this size, so it stays sharp
  clearTimeout(moving); moving = null; view = fit(v); $('view').style.transition = $('view').style.transform = '';
  for (const c of [pc, lc, sc]) c.setTransform(K * view.z, 0, 0, K * view.z, -view.x * K * view.z, -view.y * K * view.z);
  lc.clearRect(0, 0, W, H); drawLines(lc, cur, mine(cur).awake); repaint(); lookMarks();
}
function peek(v) {              // quick preview while it moves
  const k = v.z / view.z, b = $('glass').getBoundingClientRect();
  $('view').style.transform = `translate(${(view.x - v.x) * v.z / W * b.width}px,${(view.y - v.y) * v.z / H * b.height}px) scale(${k})`;
}
function glide(v) {
  v = fit(v); clearTimeout(moving); if (calm) return showView(v);
  $('view').style.transition = 'transform .3s'; peek(v); moving = setTimeout(() => { if (cur) showView(v); }, 310);
}
function lookMarks() {
  const b = $('look'), close = view.z > 1.01; b.innerHTML = close ? I.whole : I.closer; b.setAttribute('aria-label', close ? 'See the whole picture' : 'Look closer');
  b.classList.toggle('in', close); b.classList.toggle('on', looking); b.setAttribute('aria-pressed', looking); $('glass').classList.toggle('looking', looking);
}
$('look').onclick = () => {
  if (moving) return; endStroke(); sfx.pick(3);
  if (view.z > 1.01) { looking = false; return glide({ z: 1, x: 0, y: 0 }); }
  looking = !looking; lookMarks(); if (looking) speak('Tap the bit you want to see up close!');
};
// two fingers: pinch to look closer, slide to move about
const touches = new Map(); let pinch = null, firstDown = 0, opsBefore = 0;
const pair = () => { const [a, b] = [...touches.values()], r = $('glass').getBoundingClientRect(); return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: ((a[0] + b[0]) / 2 - r.left) / r.width, y: ((a[1] + b[1]) / 2 - r.top) / r.height }; };
function startPinch() {
  if (stroke) { if (stroke.k !== 'stick') pc.restore(); stroke = null; }      // forget the dab made by the first finger
  mine(cur).ops.length = Math.min(mine(cur).ops.length, opsBefore); save(); repaint();
  finger = null; looking = false; lookMarks(); pinch = { ...pair(), to: view };
}
function movePinch() {
  const n = pair(), g = pinch, z = Math.max(1, Math.min(6, view.z * n.d / g.d));
  g.to = fit({ z, x: view.x + g.x * W / view.z - n.x * W / z, y: view.y + g.y * H / view.z - n.y * H / z }); peek(g.to);
}

function openStudio(f) {
  cur = prepare(f); finished = new Set(); wasReady = false; stroke = null;
  $('who').textContent = f.name.replace(/ the .*|^Fairy /, '');
  if (f.by) { const b = document.createElement('small'); b.textContent = `Drawn by ${f.by}`; $('who').append(b); } $('home').hidden = true; $('studio').hidden = false;
  looking = false; touches.clear(); pinch = null;
  $('wake').textContent = mine(f).awake || f.open ? 'Ta-da!' : 'Wake up!';
  fillSheet(); showView({ z: 1, x: 0, y: 0 }); marks(); greet(f);
}
function goHome() {
  endStroke(); clearTimeout(moving); moving = null; thumb(cur); save(); backup.now(); cur = null;
  $('studio').hidden = $('hello').hidden = true; $('home').hidden = false; drawScene();
  if (awakeCount() === CASTLE.length && state.partied !== CASTLE.length) { state.partied = CASTLE.length; save(); party(); }
}

const spot = e => { const b = paint.getBoundingClientRect(); const n = v => Math.round(v * 10) / 10, m = view.z > 1.01 ? n : Math.round; return [m(view.x + (e.clientX - b.left) / b.width * W / view.z), m(view.y + (e.clientY - b.top) / b.height * H / view.z)]; };
const fine = v => Math.round(v / view.z * 10) / 10;      // up close, brushes and stickers paint finer
// little things like eyes are easier to hit than they look when we are up close
function touchPart(x, y) {
  if (view.z > 1.5) for (let i = cur.p.length - 1; i >= 0; i--) { const n = cur.p[i].o.near; if (!n) continue; lc0.lineWidth = n * 2; if (cur.p[i].subs.some(s => lc0.isPointInStroke(s, x, y))) return i; }
  return partAt(lc0, cur, x, y);
}
let finger = null;
function beginAt(x, y) {
  if (tool === 'stick') { stroke = { k: 'stick', n: sticker, x, y, s: fine(STICK[big]), id: Date.now() }; restick(stroke); return true; }
  if (tool === 'rub' && !stroke) {
    const hit = stuckOn(mine(cur).ops).findLast(o => Math.hypot(o.x - x, o.y - y) < Math.max(fine(32), o.s * .45));
    if (hit) { mine(cur).ops.push({ k: 'peel', id: hit.id }); restick(); finger = null; sfx.plop(); progress(); save(); return true; }
  }
  const r = touchPart(x, y); if (r < 0) return false;
  if (tool === 'fill') {
    const op = { k: 'fill', r, c: colour }; mine(cur).ops.push(op); drawOp(pc, cur, op); cover(op); sparkleAt(x, y, 10); sfx.plop(); finger = null; progress(); save(); return true;
  }
  stroke = { k: tool, r, s: fine(SIZES[tool === 'rub' ? 2 : size]), p: [x, y] };
  if (tool === 'brush') stroke.c = colour;
  pc.save(); stencil(pc, cur, r); drawStroke(pc, stroke); cover(stroke);
  return true;
}
const lc0 = document.createElement('canvas').getContext('2d');
paint.addEventListener('pointerdown', e => {
  if (e.button) return;
  e.preventDefault(); if (moving) return;
  if (e.pointerType === 'touch') {
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 1) { firstDown = e.timeStamp; opsBefore = mine(cur).ops.length; }
    if (touches.size === 2 && !pinch && e.timeStamp - firstDown < 350) { try { paint.setPointerCapture(e.pointerId); } catch {} return startPinch(); }
    if (touches.size > 1) return;                   // a palm resting later does no harm
  }
  if (finger !== null) return;
  if (looking) {
    const [x, y] = spot(e), z = (cur.pen || 1) < 1 && cur.open ? 4.5 : 2.5; looking = false; lookMarks(); sfx.pick(6);
    return glide({ z, x: x - W / z / 2, y: y - H / z / 2 });
  }
  finger = e.pointerId;
  try { paint.setPointerCapture(finger); } catch {}
  beginAt(...spot(e));
});
paint.addEventListener('pointermove', e => {
  if (touches.has(e.pointerId)) { touches.set(e.pointerId, [e.clientX, e.clientY]); if (pinch) { if (touches.size > 1) movePinch(); return; } }
  if (e.pointerId !== finger) return;
  const evs = e.getCoalescedEvents?.() || []; 
  for (const v of evs.length ? evs : [e]) {
    const [x, y] = spot(v);
    if (!stroke) { if (tool === 'fill' || !beginAt(x, y)) continue; }
    if (stroke?.k === 'stick') { stroke.x = Math.max(0, Math.min(W, x)); stroke.y = Math.max(0, Math.min(H, y)); restick(stroke); continue; }
    if (!stroke) return;
    const p = stroke.p, n = p.length;
    if (Math.hypot(x - p[n - 2], y - p[n - 1]) < 5 / view.z) continue;
    p.push(x, y); drawStroke(pc, stroke, n); cover(stroke, n);
  }
});
function endStroke() {
  finger = null; if (!stroke) return;
  if (stroke.k === 'stick') { sparkleAt(stroke.x, stroke.y, 8); sfx.plop(); } else pc.restore();
  mine(cur).ops.push(stroke); stroke = null; progress(); save();
}
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) paint.addEventListener(t, e => {
  touches.delete(e.pointerId);
  if (pinch) { if (touches.size === 1) { const v = pinch.to; showView(v.z < 1.15 ? { z: 1, x: 0, y: 0 } : v); } if (!touches.size) pinch = null; return; }
  if (e.pointerId === finger) endStroke();
});
for (const t of ['touchstart', 'touchmove']) $('glass').addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

$('undo').onclick = () => { endStroke(); if (mine(cur).ops.pop()) { repaint(); save(); sfx.pick(0); } };
$('wipe').onclick = () => { if (mine(cur).ops.length) ask('Clear this picture and start it again?', () => { mine(cur).ops = []; repaint(); save(); }); };
$('back').onclick = () => { sfx.pick(1); goHome(); };
$('wake').onclick = () => {
  const m = mine(cur); m.awake = true; save();
  portrait(cur, 640, true, $('star')); $('hi').textContent = cur.open ? `Hooray for ${cur.name}!` : `${cur.name} is awake!`; $('by').textContent = cur.by ? `Drawn by ${cur.by}` : ''; $('hello').hidden = false; $('home2').focus({ preventScroll: true });
  if (cur.kisses) sfx.kiss('big', 1); if (cur.meows || cur.kisses) { if (cur.meows) sfx.meow(1.15); setTimeout(sfx.tada, 750); } else sfx.tada();
  speak(cur.open ? `Hooray for ${called(cur)}!` : `${called(cur)} is awake!`, cur.meows || cur.kisses ? 2000 : 0);
  for (let i = 0; i < 4; i++) setTimeout(() => burst(innerWidth * (.25 + .17 * i), innerHeight * .35, 36, 9), i * 220);
};
$('star').onclick = () => { if (cur?.meows) sfx.meow(1 + Math.random() * 0.3); if (cur?.kisses) sfx.kiss(); };
$('home2').onclick = () => { sfx.pick(5); goHome(); };

// ---------- Rusty robot attack ----------
const HITS = 12;              // paint splats needed to clean him
const arena = $('arena'), ac2 = arena.getContext('2d');
$('fback').innerHTML = I.castle; $('refight').innerHTML = icon('<path d="M13 2 5 13h6l-1 9 9-12h-6.500z"/>');
let fight = null;
const rustyMan = FRIENDS.find(f => f.id === 'rusty');
function startFight() {
  const coat = coatOf(rustyMan);
  fight = { hits: 0, t: 0, balls: [], nuts: [], nextNut: 2.2, shake: 0, step: 0, won: 0, coat, pic: portrait(rustyMan, 640, 'grumpy', undefined, coat), last: performance.now() };
  $('fname').textContent = 'Rusty robot attack!'; $('home').classList.add('fighting'); $('fight').hidden = false; $('fend').hidden = true; $('fbar').firstChild.style.width = 0;
  $('fsay').textContent = 'Clank! Clank! I am rusty and grumpy! Splat me with paint!'; $('fsay').hidden = false;
  sfx.clank(); speak('Clank! Clank! I am rusty and grumpy! Splat me with paint!', 0, 0.4);
  requestAnimationFrame(fightTick);
}
function endFight() {
  fight = rain = smooch = null; $('fight').hidden = true; $('home').classList.remove('fighting', 'catching'); thumb(rustyMan); thumb(izzyGirl); thumb(mummy); drawScene();
}
// where Rusty is standing at this moment
function rustyBox() {
  const f = fight, w = innerWidth, h = innerHeight, tall = Math.min(h * .6, w * .85), wide = tall * .8;
  const roam = Math.max(0, Math.min(w * .5 - wide * .42, wide * .6)), k = f.won ? f.stop : Math.sin(f.t * .75);
  const hop = f.won ? Math.abs(Math.sin(f.won * 6)) * Math.max(0, 1.6 - f.won) * 50 : Math.abs(Math.sin(f.t * 4)) * 12;
  return { x: w / 2 + roam * k - wide / 2, y: h * .97 - tall - hop - (f.won ? Math.min(70, h * .1) : 0), w: wide, h: tall, lean: f.won ? 0 : Math.sin(f.t * 4) * .045 + Math.sin(f.shake * 40) * f.shake * .3 };
}
function throwPaint(x, y) {
  if (!fight || fight.won || fight.balls.length > 6) return;
  fight.balls.push({ x0: innerWidth / 2, y0: innerHeight + 20, x, y, k: 0, c: RAIN[Math.random() * 6 | 0] }); sfx.pick(Math.random() * 8 | 0);
}
function land(b) {
  const f = fight, nut = f.nuts.find(n => Math.hypot(n.x - b.x, n.y - b.y) < 62);
  if (nut) { f.nuts.splice(f.nuts.indexOf(nut), 1); burst(nut.x, nut.y, 14, 6); sfx.part(); return; }
  const r = rustyBox(), u = (b.x - r.x) / r.w, v = (b.y - r.y) / r.h;
  burst(b.x, b.y, 7, 4, [b.c]);
  if (u < .02 || u > .98 || v < 0 || v > 1) return;
  const c = f.pic.getContext('2d');                       // the splat sticks to him
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .9; c.fillStyle = b.c;
  c.fill(new Path2D(bumpy(u * 640, v * 800, 52, 48, 9, 1.55, Math.random() * 3))); c.restore();
  f.shake = .35; f.hits++; sfx.clank(); $('fbar').firstChild.style.width = f.hits / HITS * 100 + '%';
  if (f.hits === HITS / 2) { $('fsay').textContent = 'Ooh! That tickles!'; speak('Ooh! That tickles!', 0, 0.4); }
  if (f.hits >= HITS) {
    f.won = .001; f.stop = Math.sin(f.t * .75); f.nuts = []; f.balls = [];
    f.pic = portrait(rustyMan, 640, true, undefined, coatOf(rustyMan, true));
    const first = !state.robot; state.robot = true; save();
    $('fsay').textContent = 'The rust is gone! I feel happy! Will you be my friend?'; sfx.tada(); speak('The rust is gone! I feel happy! Will you be my friend?', 1100, 0.5);
    for (let i = 0; i < 4; i++) setTimeout(() => burst(innerWidth * (.2 + .2 * i), innerHeight * .4, 32, 9), i * 200);
    $('fcolour').textContent = first || !mine(rustyMan).ops.length ? 'Colour Rusty in!' : 'Hooray for Rusty!'; $('fend').hidden = false;
  }
}
function nutShape(c, x, y, r, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath();
  for (let i = 0; i < 6; i++) c.lineTo(r * Math.cos(i * Math.PI / 3), r * Math.sin(i * Math.PI / 3));
  c.closePath(); c.moveTo(r * .42, 0); c.arc(0, 0, r * .42, 0, 7); c.fillStyle = '#b9bccb'; c.fill('evenodd'); c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(); c.restore();
}
function fightTick(now) {
  const f = fight; if (!f) return;
  const s = Math.min(.05, Math.max(0, (now - f.last) / 1000)); f.last = now; f.t += s; f.shake = Math.max(0, f.shake - s); if (f.won) f.won += s;
  const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, c = ac2;
  if (arena.width !== Math.round(w * d) || arena.height !== Math.round(h * d)) { arena.width = Math.round(w * d); arena.height = Math.round(h * d); }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const r = rustyBox();
  if (!f.won) {
    const step = Math.floor(f.t * 4 / Math.PI); if (step !== f.step) { f.step = step; sfx.stomp(); }
    if ((f.nextNut -= s) < 0) { f.nextNut = 1.7; const tx = w * (.12 + Math.random() * .76); f.nuts.push({ x: r.x + r.w * .1, y: r.y + r.h * .5, vx: (tx - r.x) / 2.1, vy: -h * .42, a: 0 }); }
  }
  c.fillStyle = '#43204a33'; c.beginPath(); c.ellipse(r.x + r.w / 2, h * .97 - (f.won ? Math.min(70, h * .1) : 0), r.w * .36, 12, 0, 0, 7); c.fill();
  c.save(); c.translate(r.x + r.w / 2, r.y + r.h); c.rotate(r.lean); c.drawImage(f.pic, -r.w / 2, -r.h, r.w, r.h); c.restore();
  for (const n of f.nuts) { n.x += n.vx * s; n.y += n.vy * s; n.vy += h * .6 * s; n.a += 4 * s; nutShape(c, n.x, n.y, 25, n.a); }
  f.nuts = f.nuts.filter(n => n.y < h + 40);              // missed ones just fall on the grass: nobody can lose
  for (const b of [...f.balls]) {
    b.k += s / .28; if (b.k >= 1) { f.balls.splice(f.balls.indexOf(b), 1); land(b); if (fight !== f || f.won) break; continue; }
    const x = b.x0 + (b.x - b.x0) * b.k, y = b.y0 + (b.y - b.y0) * b.k - Math.sin(b.k * Math.PI) * 40, q = 24 - b.k * 8;
    c.fillStyle = b.c; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.stroke();
  }
  requestAnimationFrame(fightTick);
}
arena.addEventListener('pointerdown', e => { e.preventDefault(); if (smooch) return catchKiss(e.clientX, e.clientY); if (rain) { rain.to = e.clientX; try { arena.setPointerCapture(e.pointerId); } catch {} } else throwPaint(e.clientX, e.clientY); });
addEventListener('keydown', e => { if (fight && !fight.won && e.key === ' ' && e.target.tagName !== 'BUTTON') { const r = rustyBox(); throwPaint(r.x + r.w * (.35 + Math.random() * .3), r.y + r.h * (.2 + Math.random() * .5)); } });
$('fback').onclick = () => { sfx.pick(1); try { speechSynthesis.cancel(); } catch {} endFight(); };
$('refight').onclick = () => startFight();
$('fcolour').onclick = () => { const go = $('fcolour').textContent.startsWith('Colour'), who = rain ? izzyGirl : smooch ? mummy : rustyMan; endFight(); if (go) openStudio(who); };

// ---------- Isabella's jewel rain ----------
const CATCHES = 12;           // treasures needed to finish
const izzyGirl = FRIENDS.find(f => f.id === 'isabella'), TREATS = ['gem', 'heart', 'star', 'crown', 'strawberry', 'flower', 'cupcake'];
let rain = null, treats = null;
$('recatch').innerHTML = icon('<path d="M6.500 4h11L22 9.500 12 21 2 9.500zM2 9.500h20M9 9.500 12 4l3 5.500L12 21z"/>');
function startCatch() {
  treats ??= TREATS.map(t => picCanvas(t, 150));
  rain = { got: 0, t: 0, x: innerWidth / 2, to: innerWidth / 2, v: 0, drops: [], next: .6, lastX: .5, won: 0, pic: portrait(izzyGirl, 640, true, undefined, coatOf(izzyGirl)), last: performance.now() };
  $('fname').textContent = "Isabella's jewel rain!"; $('home').classList.add('fighting', 'catching'); $('fight').hidden = false; $('fend').hidden = true; $('fbar').firstChild.style.width = 0;
  $('fsay').textContent = 'Help me catch my jewels! Slide me along with your finger!'; sfx.part(); speak('Help me catch my jewels! Slide me along with your finger!', 0, 1.3);
  requestAnimationFrame(rainTick);
}
function caught(d, top, tall) {
  const g = rain; g.got++; sfx.pick(g.got); burst(d.x, d.y, 12, 5); $('fbar').firstChild.style.width = g.got / CATCHES * 100 + '%';
  // each treasure decorates her dress
  const c = g.pic.getContext('2d'), row = (g.got - 1) % 4, col = (g.got - 1) / 4 | 0;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(treats[d.k], 640 * (.43 + (col - 1) * (.055 + row * .016)) - 24, 800 * (.36 + row * .088) - 24, 48, 48); c.restore();
  if (g.got === CATCHES / 2) { $('fsay').textContent = 'Ooh, sparkly! Keep going!'; speak('Ooh, sparkly! Keep going!', 0, 1.3); }
  if (g.got < CATCHES) return;
  const first = !state.jewels; g.won = .001; g.drops = []; state.jewels = true; save();
  const t = first ? 'You caught them all! You won a sticker of me!' : 'You caught them all! Thank you!';
  $('fsay').textContent = t; sfx.tada(); speak(t, 1100, 1.3);
  for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (.15 + .17 * i), innerHeight * .4, 32, 9), i * 200);
  $('fcolour').textContent = first || !mine(izzyGirl).ops.length ? 'Colour Isabella in!' : 'Hooray for Isabella!'; $('fend').hidden = false;
}
function rainTick(now) {
  const g = rain; if (!g) return;
  const s = Math.min(.05, Math.max(0, (now - g.last) / 1000)), d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, c = ac2;
  g.last = now; g.t += s; if (g.won) g.won += s;
  if (arena.width !== Math.round(w * d) || arena.height !== Math.round(h * d)) { arena.width = Math.round(w * d); arena.height = Math.round(h * d); }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const tall = Math.min(h * .46, w * .95), edge = tall * .22, old = g.x;
  g.x += (Math.max(edge, Math.min(w - edge, g.won ? w / 2 : g.to)) - g.x) * Math.min(1, s * 9); g.v = (g.x - old) / (s || 1);
  const run = Math.min(1, Math.abs(g.v) / 120), hop = g.won ? Math.abs(Math.sin(g.won * 6)) * Math.max(0, 1.8 - g.won) * 45 : Math.abs(Math.sin(g.t * 11)) * run * 14;
  const foot = h * .97 - (g.won ? Math.min(78, h * .12) : 0), top = foot - tall - hop, size = Math.max(50, Math.min(78, h * .09));
  if (!g.won && (g.next -= s) < 0) {
    g.next = 1.05; g.lastX = Math.max(.1, Math.min(.9, g.lastX + (Math.random() - .5) * .9));   // never too far from the last one
    g.drops.push({ x: w * g.lastX, y: -size, k: Math.random() * TREATS.length | 0, a: Math.random() * 6 });
  }
  c.fillStyle = '#43204a33'; c.beginPath(); c.ellipse(g.x, foot, tall * .2, 10, 0, 0, 7); c.fill();
  c.save(); c.translate(g.x, top + tall); c.rotate(Math.max(-.16, Math.min(.16, g.v / 2600)) + Math.sin(g.t * 11) * run * .05 + (run < .1 ? Math.sin(g.t * 2.5) * .025 : 0));
  c.drawImage(g.pic, -tall * .4, -tall, tall * .8, tall); c.restore();
  for (const q of [...g.drops]) {
    q.y += h * (q.y > top + tall * .75 ? .55 : .3) * s; q.a += s * 2;
    c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.a) * .25); c.drawImage(treats[q.k], -size / 2, -size / 2, size, size); c.restore();
    if (q.y > top && q.y < top + tall * .8 && Math.abs(q.x - g.x) < tall * .24 + size * .4) { g.drops.splice(g.drops.indexOf(q), 1); caught(q, top, tall); if (rain !== g || g.won) break; }
    else if (q.y > h + size) g.drops.splice(g.drops.indexOf(q), 1);   // missed ones just roll away: nobody can lose
  }
  requestAnimationFrame(rainTick);
}
arena.addEventListener('pointermove', e => { if (rain && (e.buttons || e.pointerType === 'mouse')) rain.to = e.clientX; });
addEventListener('keydown', e => { if (rain && /^Arrow(Left|Right)$/.test(e.key)) rain.to = Math.max(0, Math.min(innerWidth, rain.to + (e.key === 'ArrowLeft' ? -1 : 1) * innerWidth * .09)); });
$('recatch').onclick = () => startCatch();

// ---------- Mummy SmoochKiss's kiss jar ----------
const KISS_GOAL = 12;         // kisses to catch
const mummy = FRIENDS.find(f => f.id === 'mummy');
let smooch = null, smoochPics = null;      // (a finished game is saved as state.pongs, its first name)
$('repong').innerHTML = icon('<path d="M12 8.500c-2-3-5.500-3-7-.5-.8 1.300-2 2.800-3.500 3.500 2.500 5 6.500 7 10.500 7s8-2 10.500-7c-1.500-.7-2.700-2.200-3.500-3.500-1.500-2.500-5-2.500-7 .5z"/><path d="M5 11.800q3.500-1.300 7 .2 3.500-1.500 7-.2"/>');
function startKisses() {
  smoochPics ??= { kiss: picCanvas('kiss', 220), heart: picCanvas('heart', 220), jar: picCanvas('jar', 400) };
  smooch = { got: 0, t: 0, next: 1.6, n: 0, kisses: [], flying: [], jar: [], puff: 0, won: 0, pic: portrait(mummy, 640, true, undefined, coatOf(mummy)), last: performance.now() };
  $('fname').textContent = "Mummy's kisses!"; $('home').classList.add('fighting'); $('fight').hidden = false; $('fend').hidden = true; $('fbar').firstChild.style.width = 0;
  const t = 'Mwah! Catch my kisses and fill up the jar!';
  $('fsay').textContent = t; sfx.kiss('big', 1); speak(t.slice(6), 850); requestAnimationFrame(kissTick);
}
function catchKiss(x, y) {
  const g = smooch; if (!g || g.won) return;
  const q = g.kisses.filter(q => Math.hypot(q.x - x, q.y - y) < q.r + 22).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (!q) return;
  g.kisses.splice(g.kisses.indexOf(q), 1); g.flying.push({ x: q.x, y: q.y, r: q.r, pic: q.pic, k: 0 }); g.got++;
  burst(q.x, q.y, 16, 7, ['#ff3b6c', '#ff7fb5', '#ffd93c', '#fff']); sfx.pick(g.got);
  $('fbar').firstChild.style.width = g.got / KISS_GOAL * 100 + '%';
  if (g.got === KISS_GOAL / 2) { $('fsay').textContent = 'Lots more kisses for you!'; speak('Lots more kisses for you!', 300); }
  if (g.got < KISS_GOAL) return;
  const first = !state.pongs, t = first ? 'One great big kiss for you! You won a sticker!' : 'One great big kiss for you!';
  g.won = .001; g.kisses = []; state.pongs = true; save(); $('fsay').textContent = t;
  sfx.kiss('big', .85); setTimeout(sfx.tada, 900); speak(t, 2100);
  for (let i = 0; i < 6; i++) setTimeout(() => burst(innerWidth * (.15 + .14 * i), innerHeight * .4, 30, 9), i * 220);
  $('fcolour').textContent = first || !mine(mummy).ops.length ? 'Colour Mummy in!' : 'Hooray for Mummy!'; $('fend').hidden = false;
}
function kissTick(now) {
  const g = smooch; if (!g) return;
  const s = Math.min(.05, Math.max(0, (now - g.last) / 1000)), d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, c = ac2;
  g.last = now; g.t += s; g.puff = Math.max(0, g.puff - s); if (g.won) g.won += s;
  if (arena.width !== Math.round(w * d) || arena.height !== Math.round(h * d)) { arena.width = Math.round(w * d); arena.height = Math.round(h * d); }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const put = (pic, x, y, z) => c.drawImage(pic, x - z / 2, y - z / 2, z, z);
  const tall = Math.min(h * .46, w * .95), roam = Math.min(w / 2 - tall * .25, tall * .8);
  if (!g.won) g.x = w / 2 + Math.sin(g.t * .7) * roam; else g.x += (w / 2 - g.x) * Math.min(1, s * 4);
  const foot = h * .97 - (g.won ? Math.min(78, h * .12) : 0), size = Math.max(70, Math.min(110, h * .125));
  const lift = Math.abs(Math.sin(g.t * (g.won ? 7 : 6))) * (g.won ? 26 : 7), my = foot - tall * .76;
  if (!g.won && (g.next -= s) < 0) {
    g.next = 1.15; g.puff = .4; sfx.kiss();
    const side = g.x > w * .7 ? -1 : g.x < w * .3 ? 1 : Math.random() < .5 ? -1 : 1;
    g.kisses.push({ x: g.x + side * tall * .1, y: my, vx: side * (35 + Math.random() * 60), r: size / 2, t: Math.random() * 6, age: 0, pic: g.n++ % 3 === 2 ? smoochPics.heart : smoochPics.kiss });
  }
  // the jar fills up with every kiss she catches
  const jar = Math.max(92, Math.min(180, h * .21)), jx = jar * .55, jy = h * .97 - jar * .47;
  put(smoochPics.jar, jx, jy, jar);
  g.jar.forEach((pic, i) => put(pic, jx + ((i % 4) - 1.5) * jar * .165, jy + jar * (.27 - (i >> 2) * .15), jar * .2));
  c.fillStyle = '#43204a33'; c.beginPath(); c.ellipse(g.x, foot, tall * .2, 10, 0, 0, 7); c.fill();
  if (g.won) { const k = Math.min(1, g.won * 2.5); put(smoochPics.heart, g.x, foot - tall * .52, tall * 1.15 * (k + Math.sin(k * Math.PI) * .2 + Math.sin(g.t * 5) * .02)); }      // one great big one
  c.save(); c.translate(g.x, foot - lift); c.rotate(Math.sin(g.t * 6) * .035); c.scale(1 + g.puff * .12, 1 - g.puff * .08); c.drawImage(g.pic, -tall * .4, -tall, tall * .8, tall); c.restore();
  for (const q of g.kisses) {
    q.age += s; q.y -= h * .09 * s; q.x = Math.max(q.r, Math.min(w - q.r, q.x + q.vx * s + Math.sin(g.t * 2 + q.t) * .6));
    put(q.pic, q.x, q.y, q.r * 2 * Math.min(1, .25 + q.age * 2) * (1 + Math.sin(g.t * 5 + q.t) * .05));
  }
  g.kisses = g.kisses.filter(q => q.y > -q.r);            // missed ones just drift away: nobody can lose
  g.flying = g.flying.filter(q => {
    q.k += s / .55; if (q.k >= 1) { g.jar.push(q.pic); sfx.plop(); return false; }
    put(q.pic, q.x + (jx - q.x) * q.k, q.y + (jy - jar * .4 - q.y) * q.k - Math.sin(q.k * Math.PI) * h * .1, q.r * 2 * (1 - q.k * .6)); return true;
  });
  requestAnimationFrame(kissTick);
}
addEventListener('keydown', e => { if (smooch && e.key === ' ' && e.target.tagName !== 'BUTTON') { const q = smooch.kisses[0]; if (q) catchKiss(q.x, q.y); } });
$('repong').onclick = () => startKisses();

// ---------- little question box ----------
let onYes = null;
function ask(q, yes) { $('q').textContent = q; onYes = yes; $('ask').hidden = false; $('no').focus({ preventScroll: true }); }
$('yes').onclick = () => { $('ask').hidden = true; onYes?.(); };
$('no').onclick = () => { $('ask').hidden = true; };
$('again').onclick = () => ask('Put everyone back to sleep and play from the beginning?', () => { state = { f: {}, mute: state.mute, partied: 0, prizes: {}, era: Math.max(Date.now(), state.era + 1) }; for (const k in seen) delete seen[k]; save(); backup.now(); FRIENDS.forEach(thumb); drawScene(); });

// ---------- spelling game (words are in spelling.js) ----------
$('qback').innerHTML = I.castle; $('hear').innerHTML = I.on;
let level = null, queue = [], word = '', at = 0, wrong = 0, busy = false;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const show = id => { for (const k of ['levels', 'play', 'won']) $(k).hidden = k !== id; $('hear').style.visibility = id === 'play' ? '' : 'hidden'; };
function openDoor() {
  const left = DOOR_OPENS - awakeCount();
  if (left > 0) { const t = `Wake ${left} more ${left === 1 ? 'friend' : 'friends'} to open the magic door!`; $('say').textContent = t; speak(t); return sfx.no(); }
  $('home').hidden = true; $('quiz').hidden = false; sfx.part(); pickLevel(); speak('Spelling treasure!');
}
function pickLevel() {
  level = null; word = ''; $('qtitle').textContent = 'Spelling treasure'; show('levels');
  $('levels').replaceChildren(...LEVELS.map(l => {
    const b = document.createElement('button'), got = state.prizes[l.id];
    b.append(picCanvas(l.prize, 220, !got)); b.insertAdjacentHTML('beforeend', `<b>${l.name}</b><small>${got ? 'Sticker won!' : 'Win a sticker'}</small>`);
    b.onclick = () => { level = l; queue = shuffle(l.words).slice(0, ROUND); $('qtitle').textContent = l.name; show('play'); nextWord(); }; return b;
  }));
}
function nextWord() {
  const done = ROUND - queue.length; $('gems').replaceChildren(...Array.from({ length: ROUND }, (_, i) => picCanvas('gem', 80, i >= done)));
  $('gems').setAttribute('aria-label', `${done} of ${ROUND} words spelled`);
  if (!queue.length) return win();
  const [w, pic] = queue[0]; word = w; at = wrong = 0; busy = false;
  const friend = FRIENDS.find(f => f.id === pic);
  $('pic').replaceChildren(friend ? portrait(friend, 480, true) : picCanvas(pic, 480));
  const others = shuffle([...'abcdefghiklmnoprstuwy'].filter(l => !w.includes(l))).slice(0, level.extra);
  $('tiles').replaceChildren(...shuffle([...w, ...others]).map(l => { const b = document.createElement('button'); b.textContent = l; b.onclick = () => tryLetter(b); return b; }));
  slots(); sfx.pick(3); speak(w);
}
function slots() { $('slots').innerHTML = [...word].map((l, i) => `<span class="${i < at ? 'ok' : i === at ? 'next' : ''}">${i < at ? l : ''}</span>`).join(''); }
function tryLetter(b) {
  if (busy || b.classList.contains('used')) return;
  for (const t of $('tiles').children) t.classList.remove('hint', 'no');
  if (b.textContent !== word[at]) {                 // no losing: a wobble, and after two misses a clue
    void b.offsetWidth; b.classList.add('no'); sfx.no();
    if (++wrong >= 2) [...$('tiles').children].find(t => t.textContent === word[at] && !t.classList.contains('used')).classList.add('hint');
    return;
  }
  b.classList.add('used'); sfx.pick(at); at++; wrong = 0; slots();
  if (at < word.length) return;
  busy = true; const cat = queue[0][1] === 'poppy'; cat ? sfx.meow(1.1) : sfx.part(); speak(word, cat ? 800 : 0); const r = $('pic').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 36, 8);
  queue.shift(); const l = level; setTimeout(() => { if (level === l && busy) nextWord(); }, cat ? 2000 : 1500);
}
function win() {
  const first = !state.prizes[level.id]; state.prizes[level.id] = true; save(); word = '';
  $('won').firstChild.textContent = first ? 'You won a new sticker!' : 'Brilliant spelling!';
  $('prize').replaceChildren(picCanvas(level.prize, 520)); show('won'); sfx.tada(); speak(first ? 'Brilliant! You won a new sticker!' : 'Brilliant spelling!');
  for (let i = 0; i < 5; i++) setTimeout(() => burst(innerWidth * (.15 + .17 * i), innerHeight * .35, 36, 9), i * 200);
}
$('more').onclick = () => { sfx.pick(2); pickLevel(); };
$('hear').onclick = () => speak(word);
$('qback').onclick = () => { sfx.pick(1); busy = false; if (level) pickLevel(); else { $('quiz').hidden = true; $('home').hidden = false; drawScene(); } };
addEventListener('keydown', e => { if (!word || $('quiz').hidden || e.ctrlKey || e.metaKey) return; const b = [...$('tiles').children].find(t => t.textContent === e.key.toLowerCase() && !t.classList.contains('used')); if (b) tryLetter(b); });

// ---------- go! ----------
function start(d) {
  load(d?.state); FRIENDS.forEach(thumb); drawScene(); backup.open();
  const f = FRIENDS.find(f => f.id === d?.open); if (f) openStudio(f);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ state, open: cur?.id }));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
