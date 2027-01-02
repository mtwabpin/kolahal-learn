// Sorting for small children: baskets for colors, a slide to the hole that fits, bears in a row, two rules that cross, flowers that go on.
// 'first-sort' is what moves, { play: 'color' | 'shape' | 'size' | 'two' | 'next' }; 'first-sort-picture' draws pictures to choose from.
// Colors are never alone: red (R) has dots, blue (B) has stripes, and yellow (Y) is plain.
const { PAINT, flat, line, number } = art;
const DARK = art.MIX('text', 8, '#15152b'), CREAM = 'color-mix(in srgb, var(--warn) 30%, #f0d9a8)', FUR = 'color-mix(in srgb, var(--warn) 30%, #a8713d)';
const COLOR = { R: 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', B: 'color-mix(in srgb, var(--info) 45%, #2f6f9f)', Y: 'color-mix(in srgb, var(--warn) 40%, #f0b23c)' }, LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', LIGHT = '#fffdf8';
const own = (color) => `fill:${color};stroke:none`;
const mixed = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const halo = (g, [x, y], r, here = true) => g.add('circle', { cx: x, cy: y, r, class: `halo e${here ? ' here' : ''}` });
/** A dotted way from one place to another, with an arrow at its end. */
function way(g, from, to, [skip, stop] = [34, 12]) {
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

// ---- Things with a color and a shape ----

/** Shapes around 0, 0. None of them goes through the hole of another: the circle is wider than the square, and narrower than its diagonal. */
const FORM = { C: 'M0 -23A23 23 0 1 1 -0.01 -23Z', S: 'M-19 -19H19V19H-19Z', T: 'M0 -32L28 16H-28Z', P: 'M-30 -20H30V20H-30Z' };
/** A thing at [x], [y]: 'RC' is a red circle with dots. size 1 is about 46 wide. */
function thing(g, [color, form], x, y, size = 1) {
  const id = `form${Math.random().toString(36).slice(2, 9)}`, a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  a.add('clipPath', { id }).append(Object.assign(document.createElementNS(SVG, 'path')));
  a.root.querySelector('path').setAttribute('d', FORM[form]);
  a.add('path', { d: FORM[form], style: own(COLOR[color]) });
  const on = a.group({ 'clip-path': `url(#${id})` });
  if (color === 'R') for (const [u, v] of [[0, 2], [-12, -8], [12, -8], [-12, 12], [12, 12], [0, -18], [0, 22]]) on.add('circle', { cx: u, cy: v, r: 3.6, style: own(LIGHT) });
  if (color === 'B') for (let u = -50; u <= 50; u += 11) on.add('path', { d: `M${u - 20} 35L${u + 20} -35`, style: `stroke:${LIGHT};stroke-width:3.5` });
  a.add('path', { d: FORM[form], style: `fill:none;stroke:${COLOR[color]};stroke-width:4;stroke-linejoin:round` });
}
/** A woven basket, [w] wide at its top, with its rim at [x], [y] and a flag with its color. */
function basket(g, x, y, w, color, here) {
  g.add('path', { d: `M${x - w / 2} ${y}H${x + w / 2}L${x + w / 2 - 14} ${y + 84}Q${x + w / 2 - 16} ${y + 92} ${x + w / 2 - 26} ${y + 92}H${x - w / 2 + 26}Q${x - w / 2 + 16} ${y + 92} ${x - w / 2 + 14} ${y + 84}Z`, style: `fill:${CREAM};stroke:${here ? 'var(--accent)' : PAINT.wood};stroke-width:${here ? 5 : 3}` });
  g.add('rect', { x: x - w / 2 - 5, y: y - 6, width: w + 10, height: 14, rx: 7, style: flat('wood') });
  thing(g, `${color}P`, x, y + 49, 1);
}

// ---- By color ----

// goals: { <check>: { balls: 'RBrb', baskets: 'RB', mark } }: a small letter is a small ball.
function colors(stage, { balls = 'RBRB', baskets = 'RB', goals = {} }) {
  const svg = stage.svg(360, 322, 'Balls, and a basket for each color'), things = movers(stage), RIM = 222;
  let goal = null, all = balls, bins = baskets, help = false;
  const X = (k) => 180 + (k - (bins.length - 1) / 2) * (bins.length > 2 ? 116 : 172), wide = () => (bins.length > 2 ? 100 : 130), is = (t) => all[t.i]?.toUpperCase();
  const own_ = (t) => bins.indexOf(is(t)), put = (t, on) => { t.in = on; };
  const rest = (t) => {
    if (t.in) { const mates = things.all.filter((u) => u.in && u.i < all.length && is(u) === is(t)), n = mates.length, k = mates.indexOf(t); return [X(own_(t)) + (k - (n - 1) / 2) * Math.min(34, (wide() - 44) / Math.max(1, n - 1)), RIM - 20]; }
    const row = all.length > 4 ? 3 : all.length, r = Math.floor(t.i / row), n = Math.min(row, all.length - r * row);
    return [180 + (t.i % row - (n - 1) / 2) * (row > 3 ? 84 : 104) + (r ? 14 : -6), all.length > 4 ? 42 + r * 74 : 76 + (t.i % 2) * 22];
  };
  for (let i = 0; i < 6; i++) {
    const t = { i, in: false, size: 74, rest: () => rest(t), keys: { label: `Ball ${i + 1}`, min: 0, max: 1, get: () => (t.in ? 1 : 0), set: (v) => put(t, !!v), say: (v) => (v ? 'In its basket' : 'Out') } };
    // In the basket of another color it doesn't stay: it goes back, and its own basket is shown.
    t.drop = (x, y) => { if (y < 150) return put(t, false); const k = [...bins].reduce((best, _, j) => (Math.abs(X(j) - x) < Math.abs(X(best) - x) ? j : best), 0); if (k === own_(t)) put(t, true); else { put(t, false); help = t; } };
    things.add(t);
  }
  const fill = (g) => { all = g.balls; bins = g.baskets; help = false; for (const t of things.all) put(t, false); things.jump(); }, reached = () => things.all.every((t) => t.i >= all.length || t.in);
  fill({ balls, baskets });
  stage.drawn(() => {
    things.settle();
    if (help?.in || stage.held) help = false;
    const first = things.all.find((t) => t.i < all.length && !t.in), show = help || (goal?.mark && !things.moved ? first : null);
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 318, rx: 20, style: `fill:${art.MIX('good', 16)};stroke:none` });
    for (const t of things.all) t.handle.show(t.i < all.length);
    const draw = (t) => thing(svg, `${is(t)}C`, ...t.p, (all[t.i] === is(t) ? 1.12 : 0.72) * (t.free ? 1.12 : 1));
    for (const t of things.all) if (t.i < all.length && t.in && !t.free) draw(t);
    [...bins].forEach((c, k) => basket(svg, X(k), RIM, wide(), c, show && own_(show) === k));
    if (goal && first && !stage.held) halo(svg, (help || first).rest(), 36, !things.moved || !!help);
    if (show && show === first && !things.moved) way(svg, show.rest(), [X(own_(show)), RIM - 14], [38, 6]);
    for (const t of things.all) if (t.i < all.length && (!t.in || t.free)) draw(t);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g); }, show() { fill(goal); help = things.all[0]; }, reached,
    solve() { things.moved = true; for (const t of things.all) put(t, t.i < all.length); },
    async film(f) { for (const t of things.all) if (t.i < all.length && !t.in) await f.move(t.rest(), [X(own_(t)), RIM + 20], 0.7); },
  });
}

// ---- By shape ----

// goals: { <check>: { holes: 'CS', queue: ['RC', 'BS'], from, mark } }: the slide points to hole [from] first. No two alike follow each other, so it has to be turned each time.
function slide(stage, { holes = 'CTS', queue = ['RC', 'BS', 'YT'], from = 1, goals = {} }) {
  const svg = stage.svg(360, 326, 'A slide to turn, and a box with holes'), things = movers(stage), TOP = [180, 92], LOW = 196, BOX = 256;
  let goal = null, pits = holes, list = queue, at = from, done = 0, run = null, tries = 0;
  const X = (k) => 180 + (k - (pits.length - 1) / 2) * (pits.length > 2 ? 112 : 190), tip = () => [X(at), LOW], take = (x) => limit(x, X(0), X(pits.length - 1));
  // The piece on its way: down the slide, then through the hole, or back up when it doesn't fit.
  const go = stage.motion((s) => {
    if (!run) return go.rest();
    run.p += s / 0.9;
    if (run.p >= 1) { if (run.fits) done++; else tries++; run = null; go.rest(); }
    stage.update();
  }, { go: false });
  const send = () => {
    if (run || done >= list.length) return;
    const fits = list[done][1] === pits[at];
    if (stage.calm) { if (fits) done++; else tries++; } else { run = { p: 0, fits }; go.go(); }
  };
  const knob = things.add({ rest: tip, size: 84, room: [60, LOW, 300, LOW], drop(x) { at = [...pits].reduce((best, _, k) => (Math.abs(X(k) - x) < Math.abs(X(best) - x) ? k : best), 0); send(); }, tap: () => send(), keys: { label: 'The slide', min: 1, max: 3, get: () => at + 1, set(v) { if (run) return; at = Math.min(v, pits.length) - 1; send(); }, say: (v) => `To hole ${v}` } });
  const fill = (g) => { go.rest(); run = null; pits = g.holes; list = g.queue; at = g.from ?? 0; done = tries = 0; things.jump(); }, reached = () => done === list.length;
  fill({ holes, queue, from });
  const path = () => {
    if (!run) return TOP;
    const end = [X(at), LOW], over = [X(at), BOX - 12], p = run.p;
    if (run.fits) return p < 0.55 ? mixed(TOP, end, p / 0.55) : mixed(end, [X(at), BOX + 30], (p - 0.55) / 0.45);
    return p < 0.4 ? mixed(TOP, end, p / 0.4) : p < 0.6 ? mixed(end, over, Math.min(1, (p - 0.4) / 0.12)) : mixed(over, TOP, (p - 0.6) / 0.4);
  };
  stage.drawn(() => {
    knob.p = [take(knob.p[0]), LOW];
    things.settle();
    const x = knob.p[0], now = list[done], k = now ? pits.indexOf(now[1]) : -1;
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 322, rx: 20, style: `fill:${art.MIX('info', 14)};stroke:none` });
    // Those that wait.
    list.slice(done + 1, done + 4).forEach((t, i) => thing(svg, t, 244 + i * 46, 34, 0.66));
    const d = Math.hypot(x - TOP[0], LOW - TOP[1]), u = [(x - TOP[0]) / d, (LOW - TOP[1]) / d], n = [-u[1], u[0]], s = (p, side, r) => [0, 1].map((i) => round(p[i] + n[i] * side * r, 1)).join(' ');
    const A = [TOP[0] - u[0] * 20, TOP[1] - u[1] * 20], B = [x, LOW];
    svg.add('path', { d: `M${s(A, 1, 30)}L${s(B, 1, 30)}L${s(B, -1, 30)}L${s(A, -1, 30)}Z`, style: `fill:${PAINT.soft};stroke:none` });
    for (const side of [1, -1]) svg.add('path', { d: `M${s(A, side, 32)}L${s(B, side, 32)}`, style: line('wood', 7) });
    // The box, and its holes as one sees them from above.
    svg.add('path', { d: 'M8 226H352V302Q352 316 338 316H22Q8 316 8 302Z', style: `fill:${PAINT.wood};stroke:none` });
    [...pits].forEach((f, i) => { const right = !run && goal && ((goal.mark && !things.moved) || tries > 0) && i === k; svg.add('path', { d: FORM[f], transform: `translate(${X(i)} ${BOX + 16}) scale(1.14)`, style: `fill:${DARK};stroke:${right ? 'var(--accent)' : CREAM};stroke-width:${right ? 6 : 3};stroke-linejoin:round` }); });
    const grip = [x, LOW];
    if (!run && now) {
      halo(svg, grip, 26, true);
      if (goal?.mark && !things.moved && X(k) !== x) { const s = Math.sign(X(k) - x); way(svg, grip, [X(k) - s * 26, LOW], [32, 0]); }
    }
    svg.add('circle', { cx: x, cy: LOW, r: 15, class: 'grip e' });
    svg.add('path', { d: `M${x - 4} ${LOW - 5}l-5 5l5 5M${x + 4} ${LOW - 5}l5 5l-5 5`, style: 'stroke:var(--card);stroke-width:3.5' });
    knob.handle.show(!run && !!now);
    if (now) { const [a, b] = path(), sunk = run?.fits && run.p > 0.75 ? 1 - (run.p - 0.75) * 3 : 1; thing(svg, now, a, Math.min(b, BOX + 16), Math.max(0.1, sunk)); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g); }, show() { fill(goal); tries = 1; }, reached: () => reached() && !run,
    solve() { things.moved = true; go.rest(); run = null; at = pits.indexOf(list.at(-1)[1]); done = list.length; },
    async film(f) { for (let n = 0; n < 5 && done < list.length; n++) { await f.move(tip(), [X(pits.indexOf(list[done][1])), LOW], 0.8); await f.wait(1.1); } },
  });
}

// ---- By size ----

/** A bear that stands, its feet at [x], [y], 92 tall times [size]. */
function bear(g, x, y, size) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 15, cy: -82, r: 8, style: own(FUR) }); a.add('circle', { cx: s * 15, cy: -82, r: 4, style: own(CREAM) }); a.add('ellipse', { cx: s * 11, cy: -6, rx: 10, ry: 7, style: own(FUR) }); a.add('ellipse', { cx: s * 21, cy: -36, rx: 6, ry: 13, transform: `rotate(${-s * 22} ${s * 21} -36)`, style: own(FUR) }); }
  a.add('ellipse', { cx: 0, cy: -28, rx: 21, ry: 25, style: own(FUR) });
  a.add('ellipse', { cx: 0, cy: -26, rx: 12, ry: 16, style: own(CREAM) });
  a.add('circle', { cx: 0, cy: -66, r: 21, style: own(FUR) });
  a.add('ellipse', { cx: 0, cy: -59, rx: 9.5, ry: 7.5, style: own(CREAM) });
  for (const s of [-1, 1]) a.add('circle', { cx: s * 8, cy: -71, r: 2.6, style: own(DARK) });
  a.add('ellipse', { cx: 0, cy: -62, rx: 3.8, ry: 2.8, style: own(DARK) });
  a.add('path', { d: 'M-4 -57q4 3.5 8 0', style: `fill:none;stroke:${DARK};stroke-width:1.6` });
}
/** How large bear 1 to 5 is. */
const TALL = [0, 0.56, 0.82, 1.1, 1.4, 1.72];
// goals: { <check>: { row: [2, 3, 1], mark } }: the sizes as they stand first.
function sizes(stage, { row = [3, 1, 5, 2, 4], goals = {} }) {
  const svg = stage.svg(360, 292, 'Bears in a row'), things = movers(stage), LOW = 226;
  let goal = null, order = [];
  // Large ones need more room than small ones.
  const width = (t) => 26 + 46 * TALL[t.n], X = (t) => { const all = order.reduce((s, u) => s + width(u), 0), k = 344 / Math.max(all, 300); let x = 180 - all * k / 2; for (const u of order) { if (u === t) return x + width(u) * k / 2; x += width(u) * k; } return 180; };
  const body = (t) => [X(t), LOW - 46 * TALL[t.n]];
  const sort = (t, x) => { const rest = order.filter((u) => u !== t), k = rest.filter((u) => u.p[0] < x).length; order = rest.toSpliced(k, 0, t); };
  for (let i = 0; i < 5; i++) {
    const t = { i, n: 1, size: 68, rest: () => body(t), drop: (x) => sort(t, x), keys: { label: `Bear ${i + 1}`, min: 1, max: 5, get: () => Math.max(0, order.indexOf(t)) + 1, set(v) { const rest = order.filter((u) => u !== t); order = rest.toSpliced(Math.min(v - 1, rest.length), 0, t); }, say: (v) => `Place ${v}` } };
    things.add(t);
  }
  const fill = (list) => { order = things.all.slice(0, list.length); order.forEach((t, i) => { t.n = list[i]; }); things.jump(); };
  const sorted = () => [...order].sort((a, b) => a.n - b.n), reached = () => order.every((t, i) => !i || t.n > order[i - 1].n);
  fill(row);
  stage.drawn(() => {
    // The others make room while one is held.
    for (const t of order) if (t.free) sort(t, t.p[0]);
    things.settle();
    const yes = reached() && !stage.held;
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 288, rx: 20, style: `fill:${art.MIX('info', 14)};stroke:none` });
    svg.add('path', { d: `M0 ${LOW - 8}H360V270Q360 290 340 290H20Q0 290 0 270Z`, style: flat('ground') });
    // From small to large: a wedge under the row.
    svg.add('path', { d: 'M24 264L336 244V276L24 270Z', style: `fill:${yes ? 'var(--accent)' : PAINT.pale};stroke:${yes ? 'var(--accent)' : PAINT.pale};stroke-width:3` });
    for (const t of things.all) t.handle.show(order.includes(t));
    if (goal && !yes && !stage.held) {
      // The first one that isn't at its place.
      const want = sorted(), k = order.findIndex((t, i) => t !== want[i]), t = want[k], [x, y] = t.rest();
      halo(svg, [x, y], 30 + 14 * TALL[t.n], !things.moved);
      if (goal.mark && !things.moved) { const to = X(order[k]) - 14; svg.add('path', { d: `M${x} ${y - 46}Q${(x + to) / 2} 44 ${to} 104`, style: 'fill:none;stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' }); svg.add('path', { d: 'M9 0L-8 -7V7Z', transform: `translate(${to - 2} 108) rotate(118)`, style: 'stroke:var(--accent);stroke-width:1;fill:var(--accent)' }); }
    }
    for (const t of [...order].sort((a, b) => a.free - b.free)) bear(svg, t.p[0], t.p[1] + 46 * TALL[t.n], TALL[t.n] * (t.free ? 1.06 : 1));
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g.row); }, show() { fill(goal.row); }, reached,
    solve() { things.moved = true; order = sorted(); },
    async film(f) { for (let n = 0; n < 5 && !reached(); n++) { const want = sorted(), k = order.findIndex((t, i) => t !== want[i]); await f.move(want[k].rest(), [k ? order[k].rest()[0] - 24 : 24, LOW - 60], 1); } },
  });
}

// ---- Two rules ----

const ROWS = 'RBY', COLS = 'CTS', CX = [106, 184, 262], CY = [140, 206, 272];
/** What is looked for: a color with its pattern, and a shape, [x] and [y] in the middle. find: with a magnifying glass, for a task. */
function wanted(g, x, y, row, col, { find, here } = {}) {
  const w = find ? 168 : 126, at = x + (find ? 21 : 0);
  g.add('rect', { x: x - w / 2, y: y - 25, width: w, height: 50, rx: 16, style: `fill:${here ? art.MIX('good', 45) : 'var(--card)'};stroke:${here ? 'var(--good)' : 'var(--accent)'};stroke-width:3` });
  if (find) { g.add('path', { d: `M${x - 53} ${y + 5}l10 10`, style: line('wood', 7) }); g.add('circle', { cx: x - 60, cy: y - 3, r: 11, style: `fill:${PAINT.soft};stroke:var(--text);stroke-width:4` }); }
  thing(g, `${ROWS[row]}P`, at - 29, y, 0.72);
  g.add('path', { d: FORM[COLS[col]], transform: `translate(${at + 29} ${y + (col === 1 ? 5 : 0)}) scale(.68)`, style: 'fill:none;stroke:var(--text);stroke-width:5;stroke-linejoin:round' });
}
// goals: { <check>: { row, col, from: [row, col], mark } }: a frame for the color, and one for the shape. What has both is where they cross.
// The sign at the top shows what to find, for a child who can't read. Without a task it shows what the frames have.
function two(stage, { start = [0, 0], goals = {} }) {
  const svg = stage.svg(360, 360, 'Shapes in rows and columns, and two frames to pull'), things = movers(stage), GX = 334, GY = 331;
  let goal = null, r = start[0], c = start[1];
  const near = (list, v) => list.reduce((best, w, k) => (Math.abs(w - v) < Math.abs(list[best] - v) ? k : best), 0);
  const across = things.add({ rest: () => [GX, CY[r]], size: 72, room: [GX, CY[0], GX, CY[2]], drop: (x, y) => { r = near(CY, y); }, keys: { label: 'The frame for the color', min: 1, max: 3, get: () => r + 1, set: (v) => { r = v - 1; }, say: (v) => ['Red with dots', 'Blue with stripes', 'Plain yellow'][v - 1] } });
  const down = things.add({ rest: () => [CX[c], GY], size: 72, room: [CX[0], GY, CX[2], GY], drop: (x) => { c = near(CX, x); }, keys: { label: 'The frame for the shape', min: 1, max: 3, get: () => c + 1, set: (v) => { c = v - 1; }, say: (v) => ['Circle', 'Triangle', 'Square'][v - 1] } });
  const reached = (g) => r === g.row && c === g.col;
  stage.drawn(() => {
    things.settle();
    const y = across.p[1], x = down.p[0], yes = goal && reached(goal) && !stage.held, still = far(across.p, across.rest()) < 1 && far(down.p, down.rest()) < 1 && !stage.held;
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 356, rx: 20, style: `fill:${PAINT.face};stroke:none` });
    wanted(svg, CX[1], 31, goal ? goal.row : r, goal ? goal.col : c, { find: !!goal, here: yes });
    svg.add('rect', { x: 6, y: y - 31, width: 302, height: 62, rx: 18, style: 'fill:var(--accent);fill-opacity:.2;stroke:var(--accent);stroke-width:4' });
    svg.add('rect', { x: x - 36, y: 62, width: 72, height: 242, rx: 18, style: 'fill:var(--accent);fill-opacity:.2;stroke:var(--accent);stroke-width:4' });
    [...COLS].forEach((f, k) => svg.add('path', { d: FORM[f], transform: `translate(${CX[k]} 88) scale(.72)`, style: `fill:none;stroke:var(--text);stroke-width:4.5;stroke-linejoin:round` }));
    [...ROWS].forEach((f, k) => thing(svg, `${f}P`, 37, CY[k], 0.66));
    [...ROWS].forEach((f, i) => [...COLS].forEach((s, k) => {
      const here = still && i === r && k === c, dy = s === 'T' ? 7 : 0;
      if (here) svg.add('rect', { x: CX[k] - 34, y: CY[i] - 29, width: 68, height: 58, rx: 15, style: `fill:${yes ? art.MIX('good', 45) : 'var(--card)'};stroke:none` });
      thing(svg, f + s, CX[k], CY[i] + dy, here ? 1.08 : 0.8);
    }));
    const arrows = goal && !yes && !stage.held;
    for (const [p, side] of [[across.p, true], [down.p, false]]) {
      const open = arrows && (side ? r !== goal.row : c !== goal.col);
      halo(svg, p, 24, open);
      svg.add('circle', { cx: p[0], cy: p[1], r: 15, class: 'grip e' });
      svg.add('path', { d: 'M-4 -5l-5 5l5 5M4 -5l5 5l-5 5', transform: `translate(${p[0]} ${p[1]})${side ? ' rotate(90)' : ''}`, style: 'stroke:var(--card);stroke-width:3.5' });
      if (open && goal.mark && !things.moved) { const to = side ? [GX, CY[goal.row]] : [CX[goal.col], GY]; way(svg, p, to, [28, 20]); }
    }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; [r, c] = g.from; things.jump(); }, show() { [r, c] = goal.from; goal = { ...goal, mark: true }; things.jump(); }, reached,
    solve(g) { things.moved = true; [r, c] = [g.row, g.col]; },
    async film(f, g) { if (r !== g.row) await f.move([GX, CY[r]], [GX, CY[g.row]], 1); if (c !== g.col) await f.move([CX[c], GY], [CX[g.col], GY], 1); },
  });
}

// ---- What comes next ----

const PART = 29, POT = 276;
/** A flower in a pot with its middle at [x]: [n] parts tall, a pair of leaves at the end of each. */
function flower(g, x, n, { low = POT, part = PART } = {}) {
  const top = low - 8 - n * part, k = part / PART;
  g.add('path', { d: `M${x} ${low}V${top}`, style: `stroke:${LEAF};stroke-width:${7 * k}` });
  for (let i = 1; i <= Math.floor(n + 0.01); i++) { const y = low - 8 - (i - 0.5) * part; for (const s of [-1, 1]) g.add('path', { d: `M${x} ${y + 7 * k}Q${x + s * 8 * k} ${y - 9 * k} ${x + s * 23 * k} ${y - 5 * k}Q${x + s * 18 * k} ${y + 9 * k} ${x} ${y + 7 * k}Z`, style: own(LEAF) }); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add('circle', { cx: round(x + Math.sin(a) * 13 * k, 1), cy: round(top - 6 * k - Math.cos(a) * 13 * k, 1), r: 7.5 * k, style: own(COLOR.Y) }); }
  g.add('circle', { cx: x, cy: top - 6 * k, r: 10 * k, style: own(FUR) });
  g.add('path', { d: `M${x - 21 * k} ${low - 6 * k}H${x + 21 * k}L${x + 15 * k} ${low + 22 * k}H${x - 15 * k}Z`, style: `fill:${COLOR.R};stroke:${COLOR.R};stroke-width:4` });
}
// goals: { <check>: { row: [1, 2, 3], want, from, mark } }: the last flower is pulled.
function next(stage, { row = [2, 3, 4], start = 1, goals = {} }) {
  const svg = stage.svg(360, 330, 'Flowers in a row, and the last one to pull'), things = movers(stage), X = [46, 132, 218, 308];
  let goal = null, list = row, v = start, help = false, tries = 0;
  const Y = (n) => POT - 14 - n * PART, take = (y) => limit((POT - 14 - y) / PART, 1, 7);
  const knob = things.add({ rest: () => [X[3], Y(v)], size: 84, room: [X[3], Y(7), X[3], Y(1)], drop(x, y) { v = Math.round(take(y)); if (goal && v !== goal.want && ++tries > 1) help = true; }, keys: { label: 'The last flower', min: 1, max: 7, get: () => v, set: (n) => { v = n; }, say: (n) => `${n} tall` } });
  stage.drawn(() => {
    things.settle();
    const at = take(knob.p[1]), yes = goal && v === goal.want && !stage.held && far(knob.p, knob.rest()) < 1;
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 326, rx: 20, style: `fill:${art.MIX('info', 14)};stroke:none` });
    svg.add('path', { d: 'M0 290H360V308Q360 328 340 328H20Q0 328 0 308Z', style: flat('wood') });
    svg.add('rect', { x: X[3] - 42, y: 12, width: 84, height: 312, rx: 18, style: `fill:${art.MIX('accent', 16)};stroke:var(--accent);stroke-width:3;stroke-dasharray:6 7` });
    if (yes || help) { const all = [...list, goal.want]; for (let i = 1; i < 4; i++) way(svg, [X[i - 1], Y(all[i - 1])], [X[i], Y(all[i])], [26, 26]); }
    list.forEach((n, i) => flower(svg, X[i], n));
    flower(svg, X[3], at);
    [...list, Math.round(at)].forEach((n, i) => svg.add('text', { x: X[i], y: 316, class: 'middle', style: `font-size:21px;font-weight:600;stroke:none;fill:${i === 3 ? 'var(--accent)' : LIGHT}` }, n));
    halo(svg, [X[3], Y(at)], 29, !things.moved);
    if (!things.moved && (goal?.mark || !goal) && !yes) { const s = goal && goal.want < v ? 1 : -1, y = Y(v) + s * 34; way(svg, [X[3], y], [X[3], y + s * 42], [0, 0]); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; list = g.row; v = g.from; help = false; tries = 0; things.jump(); }, show() { v = goal.from; help = true; things.jump(); },
    reached: (g) => v === g.want, solve(g) { things.moved = true; v = g.want; },
    film: (f, g) => f.move([X[3], Y(v)], [X[3], Y(g.want)], 1.5),
  });
}

const PLAYS = { color: colors, shape: slide, size: sizes, two, next };
visual('first-sort', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'things', list: ['RC', 'BS'] }, one to three · { show: 'basket', color, balls } · { show: 'hole', form } · { show: 'bears', list } ·
// { show: 'bears', list: [1, 0, 5] }, 0: an empty place · { show: 'flowers', list, gap }, gap: an empty place at the end · { show: 'cross', row, col } · { show: 'sign', row, col }, in places
visual('first-sort-picture', (stage, o) => {
  const svg = stage.svg(...{ things: [170, 110], basket: [180, 150], hole: [160, 110], bears: [Math.max(160, o.list?.length * 86), 170], flowers: o.list?.length === 1 ? [160, 170] : [300, 210], cross: [200, 190], sign: [180, 60] }[o.show]);
  if (o.show === 'things') o.list.forEach((t, i) => thing(svg, t, 85 + (i - (o.list.length - 1) / 2) * 54, t[1] === 'T' ? 62 : 55, o.list.length > 1 ? 1 : 1.7));
  else if (o.show === 'sign') wanted(svg, 90, 30, o.row, o.col, { find: true });
  else if (o.show === 'flowers' && o.list.length === 1) { svg.add('path', { d: 'M14 163H146', style: line('wood', 8) }); flower(svg, 80, o.list[0], { low: 140, part: 24 }); } else if (o.show === 'basket') { for (let i = 0; i < o.balls; i++) thing(svg, `${o.color}C`, 90 + (i - (o.balls - 1) / 2) * 36, 32); basket(svg, 90, 50, 140, o.color); } else if (o.show === 'hole') { svg.add('rect', { x: 14, y: 4, width: 132, height: 102, rx: 18, style: `fill:${PAINT.wood};stroke:none` }); svg.add('path', { d: FORM[o.form], transform: `translate(80 ${o.form === 'T' ? 64 : 55}) scale(1.5)`, style: `fill:${DARK};stroke:${CREAM};stroke-width:3;stroke-linejoin:round` }); } else if (o.show === 'bears') { const w = stage.view.width; svg.add('path', { d: `M10 163H${w - 10}`, style: line('ground', 7) }); o.list.forEach((n, i) => { const x = w / 2 + (i - (o.list.length - 1) / 2) * 84; if (n) bear(svg, x, 159, TALL[n]); else svg.add('rect', { x: x - 34, y: 50, width: 60, height: 106, rx: 14, style: `fill:${art.MIX('accent', 16)};stroke:var(--accent);stroke-width:3;stroke-dasharray:6 7` }); }); } else if (o.show === 'flowers') {
    svg.add('path', { d: 'M8 203H292', style: line('wood', 8) });
    const all = o.list.length + (o.gap ? 1 : 0), x = (i) => 150 + (i - (all - 1) / 2) * 70;
    o.list.forEach((n, i) => flower(svg, x(i), n, { low: 180, part: 20 }));
    if (o.gap) svg.add('rect', { x: x(all - 1) - 30, y: 12, width: 60, height: 184, rx: 14, style: `fill:${art.MIX('accent', 16)};stroke:var(--accent);stroke-width:3;stroke-dasharray:6 7` });
  } else {
    svg.add('rect', { x: 4, y: 62, width: 192, height: 68, rx: 18, style: 'fill:var(--accent);fill-opacity:.2;stroke:var(--accent);stroke-width:4' });
    svg.add('rect', { x: 64, y: 4, width: 72, height: 182, rx: 18, style: 'fill:var(--accent);fill-opacity:.2;stroke:var(--accent);stroke-width:4' });
    thing(svg, `${o.row}P`, 34, 96, 0.72);
    svg.add('path', { d: FORM[o.col], transform: 'translate(100 32) scale(.8)', style: 'fill:none;stroke:var(--text);stroke-width:4.5;stroke-linejoin:round' });
    svg.add('rect', { x: 68, y: 66, width: 64, height: 60, rx: 14, style: own('var(--card)') });
    thing(svg, o.row + o.col, 100, o.col === 'T' ? 102 : 96, 1.05);
  }
});
