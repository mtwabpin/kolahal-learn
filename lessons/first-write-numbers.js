// Writing digits and a few letters, for small children: a dot is pulled along each line, in the order that is usually taught.
// 'first-write-numbers' is what moves, { play: 'pen' | 'car' | 'bug' }: what a finger pulls; 'first-write-numbers-picture' draws pictures to choose from.
const { PAINT, flat, line } = art;
const DARK = art.MIX('text', 8, '#15152b'), LIGHT = '#fffdf8', RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', YELLOW = 'color-mix(in srgb, var(--warn) 40%, #f0b23c)', PINK = 'color-mix(in srgb, var(--bad) 35%, #f0a0a8)';
const mixed = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const halo = (g, [x, y], r, here = true) => g.add('circle', { cx: x, cy: y, r, class: `halo e${here ? ' here' : ''}` });
/** A dotted way from one place to another, with an arrow at its end. */
function dotted(g, from, to, [skip, stop] = [34, 12]) {
  const a = g.arrow(), d = far(from, to);
  a.to(...mixed(from, to, skip / d), ...mixed(from, to, 1 - stop / d), 15);
  g.set(a.line, { style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' });
  g.set(a.head, { style: 'stroke:var(--accent);stroke-width:1;fill:var(--accent)' });
}
/**
 * Things that a finger carries. Each is { rest(): its place as things are, drop(x, y): it was let go there, tap(): instead of a drag, size: how large the
 * place for the finger is, room: [left, top, right, bottom], keys: { label, min, max, get, set, say } for a keyboard }. settle() is for the drawing, and
 * jump() puts all in their places at once. t.p is where it is now, and t.free whether it follows a finger.
 */
function movers(stage) {
  const all = [];
  const motion = stage.motion((s) => {
    let still = true;
    for (const t of all) if (!t.free) { const g = t.rest(); if (far(g, t.p) < 0.8) t.p = g; else { t.p = mixed(t.p, g, Math.min(1, s * 13)); still = false; } }
    if (still) motion.rest();
    stage.update();
  }, { go: false, held: false });
  const api = {
    all, moved: false,
    add(t) {
      Object.assign(t, { free: false, p: t.rest() });
      all.push(t);
      if (!t.drop) return t; // one that only makes room
      let gone = false, pulled = false, down = false;
      const [x0, y0, x1, y1] = t.room ?? [20, 20, stage.view.width - 20, stage.view.height - 20];
      t.handle = stage.handle({
        at: () => t.p,
        to(x, y) {
          if (gone || (!pulled && far([x, y], t.p) < 7)) return;
          pulled = t.free = api.moved = true;
          t.p = [limit(x, x0, x1), limit(y, y0, y1)];
        },
        axes: [{ step: 1, ...t.keys, set(v) { api.moved = true; t.keys.set(Math.round(v)); } }],
      });
      const { box } = stage.parts.at(-1), part = (t.size ?? 92) / stage.view.width * 100;
      Object.assign(box.style, { width: `${part}%`, height: 'auto', aspectRatio: '1', margin: `${-part / 2}% 0 0 ${-part / 2}%` });
      box.addEventListener('pointerdown', () => { if (!down) { down = true; gone = pulled = false; } });
      for (const end of ['pointerup', 'pointercancel']) box.addEventListener(end, () => { if (down && !pulled && !gone && end === 'pointerup' && t.tap) { api.moved = true; t.tap(); stage.update(); } down = false; });
      t.let = () => { gone = true; };
      return t;
    },
    settle() {
      for (const t of all) if (t.free && !stage.held) { t.free = false; t.drop(...t.p); }
      if (stage.calm) { for (const t of all) if (!t.free) t.p = t.rest(); } else if (!motion.on && all.some((t) => !t.free && far(t.rest(), t.p) > 0.8)) motion.go();
    },
    /** A new task: a finger that still holds something has to take it again. */
    jump() { api.moved = false; for (const t of all) { t.let?.(); t.free = false; t.p = t.rest(); } },
  };
  return api;
}
/** What each task asks for, by its name, as begin, checks, solve and film of a drawing. */
const tasks = (goals, stage, { begin, show, reached, solve, film }) => {
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g)]));
  return {
    begin(name) { begin(goals[name]); stage.update(); }, show() { show(); stage.update(); },
    checks: each((g) => () => !stage.held && reached(g)), solve: each((g) => () => { solve(g); stage.update(); }), film: each((g) => (f) => film(f, g)),
  };
};
// ---- The signs ----

/**
 * Each sign in a box of 120 by 180, as the strokes of a hand: M, L, H, V and C of a path, in the order and the direction of writing. Small letters stand
 * between 80 and 180. first: how the stroke begins, when it has two parts with a color each, and begins: which of the two that is.
 */
const GLYPHS = {
  0: { strokes: ['M60 0C20 0 4 45 4 90C4 135 20 180 60 180C100 180 116 135 116 90C116 45 100 0 60 0'] },
  1: { strokes: ['M60 0V180'] },
  2: { strokes: ['M10 42C14 12 36 0 60 0C92 0 110 20 110 48C110 88 56 134 8 180H114'] },
  3: { strokes: ['M12 24C26 6 42 0 60 0C90 0 106 18 106 42C106 68 86 84 58 84C90 84 114 102 114 130C114 162 90 180 58 180C34 180 16 170 6 152'] },
  4: { strokes: ['M38 0L8 112H116', 'M84 0V180'] },
  5: { strokes: ['M28 0L22 78C34 68 48 64 64 64C96 64 114 90 114 120C114 156 90 180 56 180C34 180 16 172 6 156', 'M28 0H106'] },
  6: { strokes: ['M92 4C46 18 8 70 8 124C8 158 30 180 60 180C92 180 112 158 112 130C112 102 92 82 62 82C34 82 12 100 8 124'] },
  7: { strokes: ['M8 0H112L48 180'] },
  8: { strokes: ['M98 32C94 10 78 0 60 0C36 0 18 16 18 40C18 82 110 84 110 134C110 162 88 180 60 180C32 180 10 162 10 134C10 86 102 80 98 32'] },
  9: { strokes: ['M106 26C94 8 78 0 58 0C28 0 8 22 8 52C8 84 28 104 56 104C84 104 106 84 106 52V14V180'], first: 'M106 26C94 8 78 0 58 0C28 0 8 22 8 52C8 84 28 104 56 104C84 104 106 84 106 52', begins: 'round' },
  c: { strokes: ['M104 104C94 88 78 80 58 80C28 80 8 102 8 130C8 160 28 180 58 180C78 180 94 172 104 156'] },
  a: { strokes: ['M106 106C94 88 78 80 58 80C28 80 8 102 8 130C8 160 28 180 56 180C84 180 106 160 106 130V88V180'], first: 'M106 106C94 88 78 80 58 80C28 80 8 102 8 130C8 160 28 180 56 180C84 180 106 160 106 130', begins: 'round' },
  d: { strokes: ['M106 106C94 88 78 80 58 80C28 80 8 102 8 130C8 160 28 180 56 180C84 180 106 160 106 130V0V180'], first: 'M106 106C94 88 78 80 58 80C28 80 8 102 8 130C8 160 28 180 56 180C84 180 106 160 106 130', begins: 'round' },
  b: { strokes: ['M14 0V180V130C14 100 36 80 64 80C92 80 112 102 112 130C112 158 92 180 64 180C40 180 22 168 14 152'], first: 'M14 0V180V130', begins: 'line' },
};
/** A path as points that are close to each other: [{ x, y, s }], s is how far along it they are. */
function walk(d, [x0, y0], k) {
  const out = [];
  let at = [0, 0];
  const add = (x, y) => { const p = [x0 + x * k, y0 + y * k], last = out.at(-1), l = last ? far([last.x, last.y], p) : 0; if (!last || l > 0.01) out.push({ x: p[0], y: p[1], s: last ? last.s + l : 0 }); };
  const go = (to, f) => { const n = Math.max(1, Math.ceil(far(at, to) * k / 2)); for (let i = 1; i <= n; i++) add(...f(i / n)); at = to; };
  for (const [, c, rest] of d.matchAll(/([MLHVC])([^MLHVC]*)/g)) {
    const v = rest.trim().split(/[\s,]+/).map(Number), from = at;
    if (c === 'M') { at = v; add(...v); continue; }
    if (c !== 'C') { const to = c === 'H' ? [v[0], at[1]] : c === 'V' ? [at[0], v[0]] : v; go(to, (p) => mixed(from, to, p)); continue; }
    for (let i = 1; i <= 40; i++) { const t = i / 40, u = 1 - t; add(...[0, 1].map((j) => u ** 3 * from[j] + 3 * u * u * t * v[j] + 3 * u * t * t * v[j + 2] + t ** 3 * v[j + 4])); }
    at = v.slice(4);
  }
  return out;
}
/** A sign at a place, [k] large: its strokes as points with their length, and where the first part ends. */
function strokesOf(name, place, k, back = false) {
  const { strokes, first, begins } = GLYPHS[name];
  return strokes.map((d) => {
    let points = walk(d, place, k);
    const all = points.at(-1).s;
    if (back) points = points.reverse().map((p) => ({ ...p, s: all - p.s }));
    return { points, all, split: first ? walk(first, place, k).at(-1).s : all, colors: first ? (begins === 'round' ? ['accent', 'info'] : ['info', 'accent']) : ['accent', 'accent'] };
  });
}
/** The place on a stroke after a way of [s], and its direction in degrees. */
function spotOn({ points }, s) {
  let i = points.findIndex((p) => p.s >= s);
  if (i < 0) i = points.length - 1;
  const b = points[i], a = points[Math.max(0, i - 1)], p = b.s > a.s ? limit((s - a.s) / (b.s - a.s), 0, 1) : 1, m = points[Math.min(points.length - 1, i + 1)], [u, v] = i ? [a, b] : [b, m];
  return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, turn: Math.atan2(v.y - u.y, v.x - u.x) * 360 / TAU };
}
/** The part of a stroke from one way to another, as a path. */
const part = (stroke, from, to) => { const a = spotOn(stroke, from), b = spotOn(stroke, to); return `M${[a, ...stroke.points.filter((p) => p.s > from && p.s < to), b].map((p) => `${round(p.x, 1)} ${round(p.y, 1)}`).join('L')}`; };
const JOIN = 'stroke-linecap:round;stroke-linejoin:round;fill:none';
/** The line to go along. */
const rail = (g, strokes, width, color = PAINT.soft) => { for (const s of strokes) g.add('path', { d: part(s, 0, s.all), style: `stroke:${color};stroke-width:${width};${JOIN}` }); };
/** What is written, up to [s] of a stroke. The straight line of a letter lies on top of the round part. */
function ink(g, stroke, s, width, color) {
  if (s <= 0.5) return;
  const { split, colors } = stroke, paths = [[0, Math.min(s, split), colors[0]], ...(s > split ? [[split, s, colors[1]]] : [])].sort((a, b) => (a[2] === 'info') - (b[2] === 'info'));
  for (const [from, to, c] of paths) g.add('path', { d: part(stroke, from, to), style: `stroke:${color ?? `var(--${c})`};stroke-width:${width};${JOIN}` });
}
/** The next arrows on a stroke, from [s] on. */
function arrows(g, stroke, s, { gap = 30, many = 3, size = 1, color = DARK } = {}) {
  for (let i = 0; i < many; i++) {
    const at = s + gap * (i + 1.25);
    if (at > stroke.all - 4) return;
    const { x, y, turn } = spotOn(stroke, at);
    g.add('path', { d: 'M-4 -7L4 0L-4 7', transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn, 1)}) scale(${size})`, style: `stroke:${color};stroke-width:4;${JOIN}`, opacity: 1 - i * 0.22 });
  }
}

// ---- What is pulled ----

const turned = (g, { x, y, turn }, k = 1) => g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn, 1)}) scale(${k})` });
/** A car from above, on its way to the right. */
function car(g, at, k = 1) {
  const a = turned(g, at, k);
  for (const x of [-15, 9]) for (const y of [-16, 11]) a.add('rect', { x, y, width: 10, height: 5, rx: 2, style: `fill:${DARK};stroke:none` });
  a.add('rect', { x: -25, y: -13.5, width: 50, height: 27, rx: 10, style: `fill:${RED};stroke:${LIGHT};stroke-width:2` });
  a.add('path', { d: 'M5 -9.5Q12 -8 12 0Q12 8 5 9.5Z', style: flat('day') });
  a.add('path', { d: 'M-15 -8Q-17 0 -15 8L-11 8V-8Z', style: flat('day') });
  for (const y of [-9, 9]) a.add('circle', { cx: 22, cy: y, r: 2.6, style: `fill:${YELLOW};stroke:none` });
}
/** A ladybug from above, on its way to the right. */
function bug(g, at, k = 1) {
  const a = turned(g, at, k);
  for (const s of [-1, 1]) { for (const x of [-9, 0, 9]) a.add('path', { d: `M${x} ${s * 12}l${x / 3} ${s * 8}`, style: `stroke:${DARK};stroke-width:3` }); a.add('path', { d: `M20 ${s * 4}q8 ${s * 1} 10 ${s * 7}`, style: `stroke:${DARK};stroke-width:2.4;fill:none` }); }
  a.add('circle', { cx: 16, cy: 0, r: 9.5, style: `fill:${DARK};stroke:none` });
  a.add('circle', { cx: -1, cy: 0, r: 17, style: `fill:${RED};stroke:${LIGHT};stroke-width:1.5` });
  a.add('path', { d: 'M-18 0H15', style: `stroke:${DARK};stroke-width:2.4` });
  for (const [x, y] of [[-8, -8], [4, -8], [-8, 8], [4, 8]]) a.add('circle', { cx: x, cy: y, r: 3.2, style: `fill:${DARK};stroke:none` });
}
/** A flower that is open, or a bud. */
function flower(g, x, y, open, k = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${k})` });
  if (!open) return a.add('circle', { r: 7, style: `fill:${PINK};stroke:${LEAF};stroke-width:3.5` });
  for (let i = 0; i < 6; i++) a.add('circle', { cx: 10.5 * Math.cos(i * TAU / 6), cy: 10.5 * Math.sin(i * TAU / 6), r: 7, style: `fill:${PINK};stroke:${LIGHT};stroke-width:1.5` });
  a.add('circle', { r: 6.5, style: `fill:${YELLOW};stroke:none` });
}

// ---- A bed of two letters ----

const BED = { k: 0.68, y: 18, tray: 172, x: [64, 296] };
/** A letter of two colors with its middle at [x] and its top at [y]. */
function letter(g, name, x, y, k, width = 20) { for (const s of strokesOf(name, [x - 60 * k, y], k)) ink(g, s, s.all, width); }
/** The bed without its ends, [x] is its middle. */
function bed(g, x = 180, y = BED.y) {
  g.add('rect', { x: x - 90, y: y + 62, width: 54, height: 30, rx: 13, style: `fill:${LIGHT};stroke:${PAINT.soft};stroke-width:2` });
  art.head(g, x - 56, y + 56, 20, { who: 1, asleep: true });
  g.add('path', { d: `M${x - 36} ${y + 96}V${y + 78}Q${x - 36} ${y + 58} ${x - 14} ${y + 58}H${x + 62}Q${x + 84} ${y + 58} ${x + 84} ${y + 80}V${y + 96}Z`, style: flat('cloth') });
  g.add('rect', { x: x - 92, y: y + 92, width: 184, height: 22, rx: 6, style: flat('wood') });
}

/**
 * goals: { <check>: { is: a sign of GLYPHS } | { bed: true } }. is: the sign without goals. A finger pulls the thing along the stroke, and only forward. What is
 * written stays when it lets go. At the end of a stroke it has to be lifted, as a pen.
 */
visual('first-write-numbers', (stage, { play = 'pen', is = '1', goals = {}, bed: asBed = false }) => {
  const svg = stage.svg(360, 306, 'A line to go along with a finger'), shapes = svg.group(), things = movers(stage), K = 1.25, LEFT = 180 - 60 * K, TOP = 40;
  const NEAR = 46, AHEAD = 50, WIDE = { pen: 22, car: 17, bug: 15 }[play];
  let goal = { is, bed: asBed }, strokes = [], now = 0, s = 0, moved = false, lifted = true, finger = null, help = false;
  const over = () => now >= strokes.length;
  const write = (name) => { strokes = strokesOf(name, [LEFT, TOP], K); now = 0; s = 0; };
  write(is ?? '1');
  /** To the place on the stroke that is nearest to the finger, a short way ahead at most. A finger that goes [by] the other way round moves nothing. */
  const step = (p, by) => {
    const ahead = strokes[now].points.filter((q) => q.s > s && q.s <= s + AHEAD);
    let best = null, d = far([spotOn(strokes[now], s).x, spotOn(strokes[now], s).y], p);
    for (const q of ahead) { const e = far([q.x, q.y], p); if (e < NEAR && e < d - 0.4) { d = e; best = q; } }
    if (!best) return;
    const turn = spotOn(strokes[now], best.s).turn * TAU / 360;
    if (by[0] * Math.cos(turn) + by[1] * Math.sin(turn) > -0.5 * Math.hypot(...by)) { s = best.s; moved = true; }
  };
  /** A finger that stops a little before the end has done the stroke too, once it lets go. */
  const ended = (room = 7) => { if (!over() && s >= strokes[now].all - room) { now++; s = 0; lifted = false; } };
  const pull = (x, y) => {
    if (!lifted || over()) return;
    const from = finger ?? [spotOn(strokes[now], s).x, spotOn(strokes[now], s).y], n = Math.max(1, Math.ceil(far(from, [x, y]) / 5)), by = [x - from[0], y - from[1]];
    for (let i = 1; i <= n && lifted && !over(); i++) { step(mixed(from, [x, y], i / n), by); ended(); }
    finger = [x, y];
  };
  const place = () => { if (over()) { const e = strokes.at(-1); return spotOn(e, e.all); } return spotOn(strokes[now], s); };

  // A finger that starts beside the dot writes too, once it comes to where the dot is, and the page doesn't scroll away under it.
  const pad = make('div');
  let touch = null;
  pad.style.cssText = 'position:absolute;inset:0;touch-action:none;border-radius:16px';
  pad.addEventListener('pointerdown', (e) => {
    if (touch !== null || stage.held || goal.bed || over()) return;
    touch = e.pointerId;
    try { pad.setPointerCapture(touch); } catch { /* a finger that is gone already */ }
    [lifted, finger, stage.held] = [true, stage.place(e), true];
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === touch) { pull(...stage.place(e)); stage.update(); } });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === touch) { touch = null; stage.held = false; stage.update(); } });
  stage.box.append(pad);

  stage.handle({
    at: () => [place().x, place().y], to: pull,
    axes: [{ label: 'Along the line', min: 0, max: 2, step: 0.1, get: () => now + (over() ? 0 : s / strokes[now].all), say: (v) => `${Math.round(v / strokes.length * 100)}%`,
      set(v) { moved = true; now = Math.min(strokes.length, Math.floor(v + 1e-6)); s = over() ? 0 : (v - now) * strokes[now].all; if (s < 0.5) s = 0; } }],
  });
  const grip = stage.parts.at(-1).box;
  Object.assign(grip.style, { width: '27%', height: 'auto', aspectRatio: '1', margin: '-13.5% 0 0 -13.5%' });
  grip.addEventListener('pointerdown', () => { lifted = true; finger = null; });
  const show = (on) => { grip.hidden = !on; };

  // A pale dot runs ahead and shows the way, until a finger takes over.
  const guide = svg.add('circle', { r: 10, style: 'fill:var(--text);fill-opacity:.75;stroke:var(--card);stroke-width:2' });
  let t = -0.6;
  const motion = stage.motion((dt) => {
    if (goal.bed || over()) { motion.rest(); svg.show(guide, false); return; }
    t += dt;
    const at = s + t * 130;
    if (at > strokes[now].all + 90) t = -0.6;
    svg.show(guide, t > 0 && at <= strokes[now].all);
    if (t > 0) { const p = spotOn(strokes[now], at); svg.set(guide, { cx: round(p.x, 1), cy: round(p.y, 1) }); }
  }, { go: false });
  svg.show(guide, false);
  const again = () => { t = -0.6; if (!stage.calm && !goal.bed && !over()) motion.go(); };

  // The bed: each letter is on the table, or at one of the two ends.
  const ends = { b: -1, d: -1 }, LOW = { d: 100, b: 260 }, tall = 90 * BED.k;
  const placed = () => ends.b === 0 && ends.d === 1;
  const move = (name, k) => { const other = name === 'b' ? 'd' : 'b'; if (k >= 0 && ends[other] === k) ends[other] = -1; ends[name] = k; if (ends.b === 1 && ends.d === 0) help = true; };
  const names = ['d', 'b'];
  for (const name of names) {
    const r = { size: 116, room: [44, 62, 316, 240], rest: () => (ends[name] < 0 ? [LOW[name], BED.tray + tall] : [BED.x[ends[name]], BED.y + tall]), drop: (x, y) => move(name, y > 160 ? -1 : x < 180 ? 0 : 1),
      keys: { label: `The letter ${name}`, min: 0, max: 2, get: () => ends[name] + 1, set: (v) => move(name, v - 1), say: (v) => ['On the table', 'At the left end', 'At the right end'][v] } };
    r.tap = () => move(name, ends[name] >= 0 ? -1 : Object.values(ends).includes(0) ? 1 : 0);
    r.name = name;
    things.add(r);
  }
  function drawBed() {
    things.settle();
    shapes.add('rect', { width: 360, height: 156, rx: 20, style: flat('face') });
    bed(shapes);
    // Where the posts of the bed go: on the outside.
    BED.x.forEach((x, k) => {
      if (Object.values(ends).includes(k)) return;
      const post = k ? x + 46 * BED.k : x - 46 * BED.k, y = BED.y;
      if (help) rail(shapes, strokesOf(k ? 'd' : 'b', [x - 60 * BED.k, y], BED.k), 20);
      else { shapes.add('path', { d: `M${post} ${y}V${y + 180 * BED.k}`, style: `stroke:${PAINT.soft};stroke-width:20;${JOIN}` }); }
      shapes.add('path', { d: `M${post} ${y}V${y + 180 * BED.k}`, style: 'stroke:var(--info);stroke-width:3;stroke-dasharray:2 8;stroke-linecap:round' });
    });
    for (const m of [...things.all].sort((u, v) => u.free - v.free)) letter(shapes, m.name, m.p[0], m.p[1] - tall, BED.k);
    // The wrong way round: both have to change places.
    if (ends.b === 1 && ends.d === 0 && !stage.held) for (const m of things.all) halo(shapes, m.p, 60);
    const next = things.all.find((m) => ends[m.name] < 0);
    if (next && !things.moved && !stage.held) { const b = things.all[1]; halo(shapes, b.p, 62); dotted(shapes, [b.p[0] - 30, b.p[1] - 40], [BED.x[0] + 20, BED.y + 2 * tall + 4], [14, 0]); }
  }
  stage.drawn(() => {
    if (!stage.held && moved && !goal.bed) ended(28);
    shapes.clear();
    show(!goal.bed && !over());
    for (const m of things.all) m.handle.show(!!goal.bed);
    if (goal.bed) { drawBed(); svg.show(guide, false); return; }
    shapes.add('rect', { width: 360, height: 306, rx: 20, style: flat(play === 'car' ? 'ground' : 'face') });
    const at = place(), calm = over() && !stage.held;
    if (play === 'pen') for (const [y, dash] of [[0, ''], [80, '4 9'], [180, '']]) shapes.add('path', { d: `M22 ${TOP + y * K}H338`, style: `stroke:${PAINT.pale};stroke-opacity:.6;stroke-width:2;stroke-dasharray:${dash || 'none'}` });
    rail(shapes, strokes, 42, play === 'car' ? PAINT.pale : PAINT.soft);
    if (play === 'car') for (const k of strokes) shapes.add('path', { d: part(k, 0, k.all), style: `stroke:${LIGHT};stroke-width:3;stroke-dasharray:10 12;fill:none` });
    strokes.forEach((k, i) => ink(shapes, k, i < now ? k.all : i === now ? s : 0, WIDE, play === 'bug' ? LEAF : null));
    if (!over()) arrows(shapes, strokes[now], s, { gap: 32, color: play === 'car' ? LIGHT : 'var(--text)' });
    if (play === 'bug') {
      const n = Number(goal.is), all = strokes.reduce((sum, k) => sum + k.all, 0), done = strokes.slice(0, now).reduce((sum, k) => sum + k.all, 0) + s;
      for (let i = 0; i < n; i++) { let u = (i + 0.6) / n * all; const open = done >= u - 1; let j = 0; while (j < strokes.length - 1 && u > strokes[j].all) u -= strokes[j++].all; const p = spotOn(strokes[j], u); flower(shapes, p.x, p.y, open, 1.25); }
    }
    if (calm) return;
    if (!stage.held) shapes.add('circle', { cx: at.x, cy: at.y, r: 24, class: `halo e${moved && !help ? '' : ' here'}` });
    if (play === 'car') car(shapes, at); else if (play === 'bug') bug(shapes, at); else shapes.add('circle', { cx: at.x, cy: at.y, r: 16, class: 'grip e' });
    if (!motion.on && !stage.held) again();
  });
  if (stage.calm === false) again();

  const reached = (g) => (g.bed ? placed() : over());
  return tasks(goals, stage, {
    begin(g) { goal = g; moved = help = false; lifted = false; finger = null; ends.b = ends.d = -1; if (!g.bed) write(g.is); things.jump(); again(); },
    show() { help = true; if (goal.bed) { ends.b = ends.d = -1; things.jump(); } again(); },
    reached,
    solve(g) { moved = things.moved = true; if (g.bed) { ends.b = 0; ends.d = 1; } else { now = strokes.length; s = 0; } },
    async film(f, g) {
      if (g.bed) { for (const [name, k] of [['b', 0], ['d', 1]]) await f.move(things.all.find((m) => m.name === name).rest(), [BED.x[k], BED.y + tall], 1); return; }
      for (let i = 1; i <= strokes.length; i++) await f.set(0, i);
    },
  });
});

// { show: 'sign', is, mirror: as in a mirror, start: with a dot and arrows where it begins, back: from its end, part: 0 or 1, only this part is written, plain: in one color } ·
// { show: 'flowers', n } · { show: 'bed', ends: 'bd' }
visual('first-write-numbers-picture', (stage, o) => {
  if (o.show === 'bed') {
    const svg = stage.svg(360, 156);
    svg.add('rect', { width: 360, height: 156, rx: 20, style: flat('face') });
    bed(svg);
    [...o.ends].forEach((name, k) => letter(svg, name, BED.x[k], BED.y, BED.k));
    return;
  }
  const svg = stage.svg(160, 128);
  svg.add('rect', { width: 160, height: 128, rx: 16, style: flat('face') });
  if (o.show === 'flowers') { for (let i = 0; i < o.n; i++) { const two = o.n > 3, top = two ? Math.ceil(o.n / 2) : o.n, row = i < top ? 0 : 1, many = row ? o.n - top : top; flower(svg, 80 + ((row ? i - top : i) - (many - 1) / 2) * 46, two ? 38 + row * 52 : 64, true, 1.25); } return; }
  const small = 'abcd'.includes(o.is) && 'ac'.includes(o.is), k = small ? 0.9 : 0.58, g = svg.group(o.mirror ? { transform: 'translate(160 0) scale(-1 1)' } : {});
  const strokes = strokesOf(o.is, [80 - 60 * k, small ? 64 - 130 * k : 64 - 90 * k], k, o.back);
  if (o.start || o.part !== undefined) rail(g, strokes, 20);
  if (o.part !== undefined) { const [s] = strokes; g.add('path', { d: o.part ? part(s, s.split + (s.all - s.split) * 0.3, s.all) : part(s, 0, s.split), style: `stroke:var(--${s.colors[o.part]});stroke-width:15;${JOIN}` }); return; }
  if (o.start) { const p = spotOn(strokes[0], 0); arrows(g, strokes[0], 4, { gap: 20, size: 0.8, color: 'var(--text)' }); g.add('circle', { cx: p.x, cy: p.y, r: 10, class: 'grip e' }); } else for (const s of strokes) ink(g, s, s.all, 14, o.plain ? 'var(--accent)' : null);
});
