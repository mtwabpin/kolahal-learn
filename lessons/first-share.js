// Sharing for small children: deal out in turns, towers made level, a tray for everybody, boats with room for a group, a cake for more children.
// 'first-share' is what moves, { play: 'turns' | 'level' | 'left' | 'boats' | 'cake' }; 'first-share-picture' draws pictures to choose from.
const { PAINT, flat, line, child, head, number, spot, piece } = art;
const DARK = art.MIX('text', 8, '#15152b'), CREAM = 'color-mix(in srgb, var(--warn) 30%, #f0d9a8)', CRUST = 'color-mix(in srgb, var(--warn) 30%, #b57a3c)', RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)';
const ORANGE = 'color-mix(in srgb, var(--warn) 30%, #e67a2e)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', BLUE = 'color-mix(in srgb, var(--info) 45%, #2f6f9f)', GRAY = 'color-mix(in srgb, var(--text) 12%, #9a93a3)', PINK = 'color-mix(in srgb, var(--bad) 30%, #e9a9ae)';
/** The black cat, which is seen on a dark page too. */
const NIGHT = 'color-mix(in srgb, var(--text) 22%, #1b1b2e)';
/** A plate: bright, but not glaring in a dark theme. */
const PLATE = 'color-mix(in srgb, var(--card) 68%, #fffdf8)';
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
 * Things that a finger carries. Each is { rest(): its place as things are, drop(x, y): it was let go there, tap(): instead of a drag, size and wide: how large the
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
      const { box } = stage.parts.at(-1), tall = t.size ?? 92, wide = t.wide ?? tall, part = (v) => v / stage.view.width * 100;
      Object.assign(box.style, { width: `${part(wide)}%`, height: 'auto', aspectRatio: `${wide} / ${tall}`, margin: `${-part(tall) / 2}% 0 0 ${-part(wide) / 2}%` });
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

// ---- In turns ----

/** A cookie with its middle at [x], [y], [r] large. */
function cookie(g, x, y, r) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(r / 20, 3)})` });
  a.add('circle', { r: 20, style: own(CRUST) });
  a.add('circle', { r: 16.5, style: own(CREAM) });
  for (const [u, v] of [[-7, -6], [5, -9], [9, 4], [-3, 4], [-10, 6], [2, 11]]) a.add('circle', { cx: u, cy: v, r: 2.8, style: own(DARK) });
}
const plate = (g, x, y, w, h) => { g.add('ellipse', { cx: x, cy: y, rx: w / 2, ry: h / 2, style: `fill:${PLATE};stroke:${PAINT.pale};stroke-width:2.5` }); g.add('ellipse', { cx: x, cy: y, rx: w / 2 - 8, ry: h / 2 - 7, style: `fill:none;${line('soft', 2.5)}` }); };
/** Where n cookies lie on a plate. */
const ON = (n) => [[], [[0, 0]], [[-0.5, 0], [0.5, 0]], [[-0.5, -0.5], [0.5, -0.5], [0, 0.5]], [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]], [[-1, -0.5], [0, -0.5], [1, -0.5], [-0.5, 0.5], [0.5, 0.5]], [[-1, -0.5], [0, -0.5], [1, -0.5], [-1, 0.5], [0, 0.5], [1, 0.5]]][n];
const WHO = [0, 1, 2, 3], SHIRT = ['cloth', 'info', 'sun', 'wall'];
const MOST = 6;
// goals: { <check>: { all, kids, given: how many each child has to begin with, mark } }
function turns(stage, { all = 6, kids = 3, given = [], goals = {} }) {
  const svg = stage.svg(360, 322, 'Children with plates, and cookies to deal out'), things = movers(stage), Y = 158;
  let goal = null, total = all, lists = [];
  const X = (k) => 180 + (k - (lists.length - 1) / 2) * (lists.length > 3 ? 88 : 116);
  const where = (t) => lists.findIndex((l) => l.includes(t));
  const put = (t, k) => { if (k === where(t) || (k >= 0 && lists[k].length >= MOST)) return; lists = lists.map((l) => l.filter((u) => u !== t)); if (k >= 0) lists[k].push(t); };
  /** Whose turn it is: the first of those who have least. */
  const turn = () => lists.reduce((best, l, k) => (l.length < lists[best].length ? k : best), 0);
  const fullest = () => lists.reduce((best, l, k) => (l.length > lists[best].length ? k : best), 0);
  const rest = (t) => {
    const k = where(t);
    if (k >= 0) { const [a, b] = ON(lists[k].length)[lists[k].indexOf(t)], s = lists.length > 3 ? 23 : 29; return [X(k) + a * s, Y + b * s]; }
    const top = total > 6 ? Math.ceil(total / 2) : total, i = t.i % top, n = t.i < top ? top : total - top;
    return [180 + (i - (n - 1) / 2) * (total > 6 ? 62 : 54), total > 6 ? (t.i < top ? 250 : 294) : 272];
  };
  for (let i = 0; i < 9; i++) {
    const t = { i, size: 58, rest: () => rest(t), drop: (x, y) => put(t, y > 218 ? -1 : lists.reduce((best, l, k) => (Math.abs(X(k) - x) < Math.abs(X(best) - x) ? k : best), 0)), keys: { label: `Cookie ${i + 1}`, min: 0, max: 4, get: () => where(t) + 1, set: (v) => put(t, Math.min(v, lists.length) - 1), say: (v) => (v ? `On plate ${v}` : 'On the table') } };
    // A tap gives it to the one whose turn it is, or takes it back.
    t.tap = () => put(t, where(t) >= 0 ? -1 : turn());
    things.add(t);
  }
  const fill = (g) => { total = g.all; lists = Array.from({ length: g.kids ?? 3 }, () => []); let i = 0; (g.given ?? []).forEach((n, k) => { for (let j = 0; j < n; j++) lists[k].push(things.all[i++]); }); things.jump(); };
  const reached = () => lists.every((l) => l.length * lists.length === total);
  fill({ all, kids, given });
  stage.drawn(() => {
    things.settle();
    const few = lists.length > 3, size = few ? [80, 72] : [106, 84], left = things.all.filter((t) => t.i < total && where(t) < 0), yes = reached() && !stage.held, now = turn();
    svg.clear();
    svg.add('rect', { x: 0, y: 92, width: 360, height: 226, rx: 20, style: `fill:${PAINT.face};stroke:none` });
    lists.forEach((l, k) => {
      child(svg.group({ transform: `translate(${X(k)} 24) scale(${few ? 1.25 : 1.4})` }), 0, 0, { who: WHO[k], color: SHIRT[k], arms: 15 });
      plate(svg, X(k), Y, ...size);
      // Whose turn it is: its plate has a dotted edge.
      if (!yes && k === now) svg.add('ellipse', { cx: X(k), cy: Y, rx: size[0] / 2 + 3, ry: size[1] / 2 + 3, style: 'fill:none;stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' });
      if (yes) number(svg, X(k), 216, l.length, 30);
    });
    if (left.length) svg.add('rect', { x: 4, y: total > 6 ? 226 : 240, width: 352, height: total > 6 ? 92 : 64, rx: 20, style: `fill:${PAINT.soft};stroke:none` });
    // All are dealt out, and one child has more: from there to the one who has least.
    const next = left[0] ?? (yes ? null : lists[fullest()].at(-1));
    if (next && !stage.held && goal) {
      halo(svg, next.rest(), 27, !things.moved);
      if (!left.length || (goal.mark && !things.moved)) way(svg, next.rest(), [X(now), Y + (left.length ? size[1] / 2 : 0)], [30, 6]);
    }
    for (const t of [...things.all].sort((u, v) => u.free - v.free)) { const here = t.i < total; t.handle.show(here); if (here) cookie(svg, ...t.p, t.free ? 21 : where(t) >= 0 ? (few ? 11.5 : 14) : 19); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g); }, show() { fill(goal); }, reached,
    solve() { things.moved = true; lists = lists.map(() => []); for (const t of things.all) if (t.i < total) lists[t.i % lists.length].push(t); },
    async film(f) { for (let n = 0; n < 9 && !reached(); n++) { const t = things.all.find((u) => u.i < total && where(u) < 0) ?? lists[fullest()].at(-1); await f.move(t.rest(), [X(turn()), Y], 0.6); } },
  });
}

// ---- Towers ----

/** A cat that sits, its paws at [x], [y], 56 tall. */
function cat(g, x, y, color = GRAY, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${size})` });
  a.add('path', { d: 'M14 -4Q34 -4 29 -24', style: `fill:none;stroke:${color};stroke-width:6` });
  a.add('path', { d: 'M-17 0Q-19 -28 0 -30Q19 -28 17 0Z', style: own(color) });
  a.add('path', { d: 'M-17 -37L-15 -57L-4 -49H4L15 -57L17 -37Q16 -22 0 -22Q-16 -22 -17 -37Z', style: `fill:${color};stroke:${color};stroke-width:2` });
  a.add('ellipse', { cx: 0, cy: -8, rx: 8, ry: 8, style: own(PLATE) });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 7, cy: -39, r: 2.5, style: own(color === NIGHT ? CREAM : DARK) }); a.add('path', { d: `M${s * 8} -31l${s * 13} -2M${s * 8} -29l${s * 12} 3`, style: `stroke:${color === NIGHT ? PAINT.pale : DARK};stroke-width:1.3` }); }
  a.add('path', { d: 'M-2.5 -34h5l-2.5 3Z', style: own(PINK) });
}
const FUR = [GRAY, CRUST, NIGHT], BLOCK = 32;
const block = (g, x, y, held) => { g.add('rect', { x: x - 34, y: y - BLOCK / 2 + 1, width: 68, height: BLOCK - 2, rx: 7, style: `fill:${BLUE};stroke:${PAINT.white};stroke-width:${held ? 4 : 2}` }); for (const s of [-1, 1]) g.add('circle', { cx: x + s * 14, cy: y, r: 4, style: `fill:${PAINT.white};fill-opacity:.75;stroke:none` }); };
// goals: { <check>: { towers: [4, 2, 3], mark } }
function level(stage, { towers = [3, 1, 5], goals = {} }) {
  const svg = stage.svg(360, 322, 'Three cats on towers of blocks'), things = movers(stage), X = [66, 180, 294], LOW = 276;
  let goal = null, lists = [[], [], []];
  const where = (t) => lists.findIndex((l) => l.includes(t)), top = (k) => LOW - lists[k].length * BLOCK;
  const put = (t, k) => { if (k === where(t) || lists[k].length >= MOST) return; lists = lists.map((l) => l.filter((u) => u !== t)); lists[k].push(t); };
  const edge = (sign) => lists.reduce((best, l, k) => ((l.length - lists[best].length) * sign > 0 ? k : best), 0);
  const nearest = (x) => X.reduce((best, v, k) => (Math.abs(v - x) < Math.abs(X[best] - x) ? k : best), 0);
  for (let i = 0; i < 12; i++) {
    const t = { i, size: 62, wide: 84, rest() { const k = where(t); return k < 0 ? [180, 400] : [X[k], LOW - (lists[k].indexOf(t) + 0.5) * BLOCK]; }, room: [40, 20, 320, LOW - BLOCK / 2], drop: (x) => put(t, nearest(x)), keys: { label: `Block ${i + 1}`, min: 1, max: 3, get: () => Math.max(0, where(t)) + 1, set: (v) => put(t, v - 1), say: (v) => `On tower ${v}` } };
    t.tap = () => put(t, edge(-1));
    things.add(t);
  }
  const cats = X.map((x, k) => things.add({ rest: () => [x, top(k) + (lists[k].at(-1)?.free ? BLOCK : 0)] }));
  const fill = (list) => { let i = 0; lists = list.map((n) => things.all.slice(i, i += n)); things.jump(); };
  const reached = () => lists.every((l) => l.length === lists[0].length);
  fill(towers);
  stage.drawn(() => {
    things.settle();
    const yes = reached() && !stage.held && cats.every((c) => far(c.p, c.rest()) < 1);
    svg.clear();
    svg.add('rect', { x: 0, y: 2, width: 360, height: 318, rx: 20, style: `fill:${art.MIX('info', 14)};stroke:none` });
    svg.add('path', { d: `M0 ${LOW}H360V300Q360 320 340 320H20Q0 320 0 300Z`, style: flat('ground') });
    if (yes) svg.add('path', { d: `M14 ${top(0)}H346`, style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' });
    const on = things.all.filter((t) => t.handle && where(t) >= 0), tops = lists.map((l) => l.at(-1)).filter(Boolean);
    for (const t of things.all) if (t.handle) t.handle.show(tops.includes(t) || t.free);
    for (const t of on) if (!t.free) block(svg, ...t.p);
    cats.forEach((c, k) => { cat(svg, c.p[0], c.p[1] - 1, FUR[k]); number(svg, X[k], 299, lists[k].length, 30); });
    for (const t of on) if (t.free) block(svg, ...t.p, true);
    if (goal && !reached() && !stage.held) {
      const [a, b] = [edge(1), edge(-1)], t = lists[a].at(-1);
      svg.add('rect', { x: X[a] - 38, y: t.rest()[1] - 19, width: 76, height: 38, rx: 10, style: 'fill:none;stroke:var(--accent);stroke-width:4' });
      if (goal.mark && !things.moved) { const s = Math.sign(X[b] - X[a]); way(svg, [X[a] + s * 44, t.rest()[1]], [X[b] - s * 30, t.rest()[1]], [0, 0]); }
    }
  });
  const even = (g) => g.towers.reduce((a, b) => a + b, 0) / 3;
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g.towers); }, show() { fill(goal.towers); }, reached,
    solve(g) { things.moved = true; const n = even(g); fill([n, n, n]); things.moved = true; },
    async film(f) { for (let n = 0; n < 6 && !reached(); n++) { const [a, b] = [edge(1), edge(-1)]; await f.move(lists[a].at(-1).rest(), [X[b], top(b) - BLOCK / 2], 0.9); } },
  });
}

// ---- What is left over ----

/** A rabbit that sits, its feet at [x], [y], 74 tall. */
function rabbit(g, x, y, size = 1, color = CREAM) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${y}) scale(${size})` });
  for (const s of [-1, 1]) { a.add('ellipse', { cx: s * 8, cy: -58, rx: 6, ry: 17, transform: `rotate(${s * 8} ${s * 8} -58)`, style: own(color) }); a.add('ellipse', { cx: s * 8, cy: -57, rx: 2.8, ry: 11, transform: `rotate(${s * 8} ${s * 8} -57)`, style: own(PINK) }); }
  a.add('ellipse', { cx: 0, cy: -10, rx: 20, ry: 12, style: own(color) });
  a.add('circle', { cx: 0, cy: -30, r: 17, style: own(color) });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 7, cy: -33, r: 2.4, style: own(DARK) }); a.add('ellipse', { cx: s * 11, cy: -2, rx: 9, ry: 4.5, style: own(color) }); }
  a.add('path', { d: 'M-3 -27h6l-3 3.5Z', style: own(RED) });
  a.add('path', { d: 'M-4 -20q4 3 8 0', style: `fill:none;stroke:${DARK};stroke-width:1.5` });
}
/** A carrot that lies, with its middle at [x], [y], about 58 long. */
function carrot(g, x, y, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${size})` });
  a.add('path', { d: 'M15 -3L28 -9M15 0H30M15 3L28 9', style: `stroke:${LEAF};stroke-width:4.5` });
  a.add('path', { d: 'M-27 1Q-8 -9 10 -9Q19 -8 19 0Q19 8 10 9Q-8 9 -27 1Z', style: own(ORANGE) });
  a.add('path', { d: 'M-4 -7V-2M6 8V3', style: `stroke:${DARK};stroke-opacity:.35;stroke-width:2` });
}
// goals: { <check>: { all, mark } }: how many carrots there are for three rabbits. A full row is on a tray, and the tray goes down.
function left(stage, { all = 7, goals = {} }) {
  const svg = stage.svg(360, 326, 'Carrots on trays, and three rabbits'), things = movers(stage), X = [72, 180, 288];
  let goal = null, total = all, given = 0;
  const full = () => Math.floor(total / 3), UP = (k) => 118 - (k - given) * 42, DOWN = (k) => 252 + k * 25;
  const rest = (t) => [180, t.i < given ? DOWN(t.i) : UP(t.i)];
  for (let i = 0; i < 3; i++) {
    const t = { i, size: 56, wide: 320, room: [180, 24, 180, 290], rest: () => rest(t), keys: { label: `Tray ${i + 1}`, min: 0, max: 1, get: () => (i < given ? 1 : 0), set(v) { given = v ? i + 1 : i; }, say: (v) => (v ? 'With the rabbits' : 'Full') } };
    t.drop = (x, y) => { given = y > (i < given ? 200 : 150) ? i + 1 : i; };
    t.tap = () => { given = i < given ? i : i + 1; };
    things.add(t);
  }
  // Too few for a tray: they can be pulled, and go back.
  const over = things.add({ size: 56, wide: 320, room: [180, 24, 180, 290], rest: () => [180, UP(full())], drop() {}, keys: { label: 'Too few for three rabbits', min: 0, max: 0, get: () => 0, set() {}, say: () => 'Left over' } });
  const fill = (n) => { total = n; given = 0; things.jump(); }, reached = () => given === full();
  fill(all);
  stage.drawn(() => {
    things.settle();
    const yes = reached() && !stage.held, more = total % 3;
    over.handle.show(more > 0);
    svg.clear();
    svg.add('path', { d: 'M0 196Q180 176 360 196V306Q360 324 342 324H18Q0 324 0 306Z', style: `fill:${art.MIX('good', 24)};stroke:none` });
    X.forEach((x, k) => rabbit(svg, x, 240, 1, [CREAM, GRAY, CRUST][k]));
    const tray = (x, y, here) => svg.add('rect', { x: x - 164, y: y - 18, width: 328, height: 36, rx: 12, style: `fill:${PAINT.wood};fill-opacity:.55;stroke:${here ? 'var(--accent)' : PAINT.wood};stroke-width:${here ? 4 : 2}` });
    if (more) {
      const [, y] = over.p;
      if (yes) svg.add('rect', { x: 16, y: y - 24, width: 108 * more + 4, height: 48, rx: 16, style: `fill:${PLATE};stroke:var(--accent);stroke-width:4` });
      // What is missing for one more round.
      for (let k = 0; k < 3; k++) if (k < more) carrot(svg, X[k], y); else svg.add('ellipse', { cx: X[k], cy: y, rx: 28, ry: 10, style: `fill:none;stroke:${PAINT.pale};stroke-width:2.5;stroke-dasharray:5 6` });
    }
    for (const t of [...things.all].sort((a, b) => a.free - b.free)) {
      if (t === over) continue;
      const here = t.i < full(), next = t.i === given, last = t.i === given - 1;
      t.handle.show(here && (next || last || t.free));
      if (!here) continue;
      if (t.i >= given || t.free) tray(...t.p, next && !stage.held);
      for (const x of X) carrot(svg, x, t.p[1], t.i < given && !t.free ? 0.86 : 1);
    }
    if (goal && !things.moved && !stage.held && !yes) way(svg, [180, 136], [180, 170], [4, 0]);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g.all); }, show() { fill(goal.all); }, reached,
    solve() { things.moved = true; given = full(); },
    async film(f) { for (let n = 0; n < 3 && !reached(); n++) { await f.move([180, UP(given)], [180, 250], 1); await f.wait(0.3); } },
  });
}

// ---- Groups ----

/** A mouse, its feet at [x], [y], 28 tall. */
function mouse(g, x, y, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 8, cy: -22, r: 6.5, style: own(GRAY) }); a.add('circle', { cx: s * 8, cy: -22, r: 3.5, style: own(PINK) }); }
  a.add('path', { d: 'M-10 0Q-12 -22 0 -22Q12 -22 10 0Z', style: own(GRAY) });
  for (const s of [-1, 1]) a.add('circle', { cx: s * 4, cy: -14, r: 1.7, style: own(DARK) });
  a.add('circle', { cx: 0, cy: -9.5, r: 2, style: own(RED) });
}
/** A boat for [n] mice from [x], its edge at [y]: seats are [pitch] wide. */
function boat(g, x, y, n, pitch, color = BLUE) {
  const w = n * pitch + 6, d = pitch * 0.2;
  g.add('path', { d: `M${round(x, 1)} ${y}H${round(x + w, 1)}L${round(x + w - d, 1)} ${y + pitch * 0.55}H${round(x + d, 1)}Z`, style: `fill:${color};stroke:${color};stroke-width:3` });
  g.add('path', { d: `M${round(x + d, 1)} ${y + pitch * 0.2}H${round(x + w - d, 1)}`, style: `stroke:${PAINT.white};stroke-width:2.5` });
}
const SEAT = 38, FROM = 40, HIGH = 62, ALL = 10;
// goals: { <check>: { at, from, mark } }: for how many there is to be room in a boat.
function boats(stage, { start = 3, goals = {} }) {
  const svg = stage.svg(360, 326, 'A boat to pull longer, and 10 mice'), things = movers(stage);
  let v = start, goal = null, help = false, tries = 0;
  const grip = () => [FROM + v * SEAT + 22, HIGH], take = (x) => limit((x - 22 - FROM) / SEAT, 1, 5);
  const knob = things.add({ rest: grip, size: 80, room: [FROM + SEAT + 22, 0, FROM + 5 * SEAT + 22, 326], drop(x) { v = Math.round(take(x)); if (goal && v !== goal.at && ++tries > 1) help = true; }, keys: { label: 'The boat', min: 1, max: 5, get: () => v, set: (n) => { v = n; }, say: (n) => `Room for ${n}` } });
  stage.drawn(() => {
    things.settle();
    const at = take(knob.p[0]), n = Math.round(at), many = Math.floor(ALL / n), extra = ALL - many * n, P = 30, w = n * P + 6, gap = n === 1 ? 24 : 10;
    svg.clear();
    svg.add('rect', { x: 0, y: 104, width: 360, height: 152, style: `fill:${art.MIX('info', 34)};stroke:none` });
    svg.add('path', { d: 'M0 256H360V306Q360 324 342 324H18Q0 324 0 306Z', style: `fill:${CREAM};stroke:none` });
    svg.add('path', { d: 'M0 104V20Q0 2 18 2H342Q360 2 360 20V104Z', style: `fill:${PAINT.face};stroke:none` });
    // The one to pull, with a place for each mouse, as far as nobody sits there.
    for (let i = goal?.at ?? 0; i < n; i++) svg.add('path', { d: `M${FROM + 3 + (i + 0.5) * SEAT - 12} ${HIGH - 6}v-16a12 12 0 0 1 24 0v16`, style: `fill:none;stroke:${PAINT.pale};stroke-width:3;stroke-dasharray:4 5` });
    // Those who want to go along: in their places, or waiting above the one that is missing.
    if (goal) for (let i = 0; i < goal.at; i++) mouse(svg.group({ opacity: 0.75 }), FROM + 3 + (i + 0.5) * SEAT, i < n ? HIGH + 2 : 34, 1);
    boat(svg, FROM, HIGH, at, SEAT);
    number(svg, 322, 36, n, 46);
    if (goal && v !== goal.at && !stage.held && ((goal.mark && !things.moved) || help)) {
      const x = FROM + goal.at * SEAT + 22, s = Math.sign(x - grip()[0]);
      way(svg, [grip()[0] + s * 30, HIGH], [x + s * 24, HIGH], [0, 0]);
    }
    halo(svg, [knob.p[0], HIGH], 24, !things.moved);
    svg.add('circle', { cx: knob.p[0], cy: HIGH, r: 15, class: 'grip e' });
    svg.add('path', { d: `M${knob.p[0] - 4} ${HIGH - 5}l-5 5l5 5M${knob.p[0] + 4} ${HIGH - 5}l5 5l-5 5`, style: 'stroke:var(--card);stroke-width:3.5' });
    // The same boats on the water, as many as get full.
    const row = Math.min(many, Math.floor((348 + gap) / (w + gap))), rows = Math.ceil(many / row);
    for (let i = 0; i < many; i++) {
      const r = Math.floor(i / row), c = Math.min(row, many - r * row), x = 180 + (i % row - (c - 1) / 2) * (w + gap) - w / 2, y = rows === 1 ? 182 : 150 + r * 72;
      for (let k = 0; k < n; k++) mouse(svg, x + 3 + (k + 0.5) * P, y + 2, 1);
      boat(svg, x, y, n, P);
    }
    for (let i = 0; i < extra; i++) mouse(svg, 180 + (i - (extra - 1) / 2) * 44, 306, 1.3);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; v = g.from; help = false; tries = 0; things.jump(); }, show() { v = goal.from; help = true; things.jump(); },
    reached: (g) => v === g.at, solve(g) { things.moved = true; v = g.at; },
    film: (f, g) => f.move(grip(), [FROM + g.at * SEAT + 22, HIGH], 1.5),
  });
}

// ---- One cake ----

/** A round cake in [n] equal pieces, the first one towards [first], in parts of a round. only: how many are there. */
function cake(g, x, y, r, n, { first = 0.75, apart = 4, only = n } = {}) {
  for (let i = 0; i < only; i++) {
    const a = first + i / n, [dx, dy] = n > 1 ? spot(0, 0, apart, a) : [0, 0], p = g.group({ transform: `translate(${round(x + dx, 1)} ${round(y + dy, 1)}) rotate(${round((a - 0.5 / n) * 360, 1)})` });
    p.add('path', { d: piece(0, 0, r, 1 / n), style: own(CRUST) });
    p.add('path', { d: piece(0, 0, r * 0.9, 1 / n), style: own(PINK) });
    const [cx, cy] = n > 1 ? spot(0, 0, r * 0.58, 0.5 / n) : [0, 0];
    p.add('circle', { cx, cy, r: r * 0.13, style: own(RED) });
  }
}
// goals: { <check>: { at, want, mark } }: how many children are at the table, and how many are to be.
function cakes(stage, { at = 1, goals = {} }) {
  const svg = stage.svg(360, 328, 'A cake on a table, and children'), things = movers(stage), M = [180, 126], R = 72, AWAY = 101;
  let goal = null, table = [], help = false;
  const rest = (t) => { const k = table.indexOf(t); return k >= 0 ? spot(...M, AWAY, 0.75 + k / table.length) : [66 + t.i * 76, 292]; };
  const sit = (t, on) => { const k = table.indexOf(t); if (on && k < 0) table.push(t); else if (!on && k >= 0 && table.length > 1) table.splice(k, 1); };
  for (let i = 0; i < 4; i++) {
    const t = { i, size: 72, rest: () => rest(t), drop: (x, y) => sit(t, y < 250), tap: () => sit(t, !table.includes(t)), keys: { label: `Child ${i + 1}`, min: 0, max: 1, get: () => (table.includes(t) ? 1 : 0), set: (v) => sit(t, !!v), say: (v) => (v ? 'At the table' : 'Away') } };
    things.add(t);
  }
  const fill = (n) => { table = things.all.slice(0, n); things.jump(); };
  fill(at);
  stage.drawn(() => {
    things.settle();
    const n = table.length, yes = goal && n === goal.want;
    svg.clear();
    svg.add('circle', { cx: M[0], cy: M[1], r: AWAY - 8, style: `fill:${PAINT.wood};fill-opacity:.6;stroke:none` });
    svg.add('circle', { cx: M[0], cy: M[1], r: R + 6, style: `fill:${PLATE};stroke:${PAINT.pale};stroke-width:2` });
    svg.add('rect', { x: 20, y: 258, width: 320, height: 68, rx: 24, style: `fill:${PAINT.soft};stroke:none` });
    cake(svg, ...M, R - 4, n);
    if (goal && !yes && !stage.held) {
      const more = n < goal.want, who = more ? things.all.find((t) => !table.includes(t)) : table.at(-1);
      halo(svg, who.rest(), 30, !things.moved);
      if ((goal.mark || help) && !things.moved && more) way(svg, who.rest(), [M[0] + 62, M[1] + 76], [34, 0]);
      if (!more && !things.moved) way(svg, who.rest(), [who.rest()[0], 300], [32, 0]);
    }
    for (const t of [...things.all].sort((a, b) => a.free - b.free)) head(svg, ...t.p, t.free ? 23 : 20, { who: WHO[t.i] });
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; help = false; fill(g.at); }, show() { help = true; fill(goal.at); },
    reached: (g) => table.length === g.want,
    solve(g) { things.moved = true; while (table.length < g.want) sit(things.all.find((t) => !table.includes(t)), true); while (table.length > g.want) sit(table.at(-1), false); },
    async film(f, g) { for (let n = 0; n < 4 && table.length !== g.want; n++) { const more = table.length < g.want, t = more ? things.all.find((u) => !table.includes(u)) : table.at(-1); await f.move(t.rest(), more ? [180, 200] : [180, 300], 1); await f.wait(0.5); } },
  });
}

const PLAYS = { turns, level, left, boats, cake: cakes };
visual('first-share', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'plates', list: [2, 2, 1] } · { show: 'child', who } · { show: 'cat', who } · { show: 'towers', list } · { show: 'left', rabbits, each, over }, over: carrots that nobody has ·
// { show: 'kids', count } · { show: 'carrots', count, rabbits } · { show: 'groups', size, count } · { show: 'mice', count } · { show: 'cake', n, only }
visual('first-share-picture', (stage, o) => {
  const svg = stage.svg(...{ plates: [230, 140], child: [160, 120], cat: [160, 120], towers: [200, 190], left: [220, 170], carrots: [300, 160], groups: [220, 110], mice: [300, 120], cake: [180, 180], kids: [240, 60] }[o.show]);
  if (o.show === 'plates') o.list.forEach((n, k) => {
    const x = 39 + k * 76;
    child(svg, x, 15, { who: WHO[k], color: SHIRT[k], arms: 14 });
    plate(svg, x, 102, 72, 66);
    for (const [a, b] of ON(n)) cookie(svg, x + a * 20, 102 + b * 20, 10);
  });
  else if (o.show === 'child') child(svg.group({ transform: 'translate(80 34) scale(1.5)' }), 0, 0, { who: WHO[o.who], color: SHIRT[o.who] });
  else if (o.show === 'kids') for (let i = 0; i < o.count; i++) head(svg, 120 + (i - (o.count - 1) / 2) * 56, 30, 20, { who: WHO[i] });
  else if (o.show === 'cat') cat(svg, 78, 110, FUR[o.who], 1.7);
  else if (o.show === 'towers') {
    svg.add('path', { d: 'M6 180H194', style: line('ground', 8) });
    o.list.forEach((n, k) => { const x = 38 + k * 62; for (let i = 0; i < n; i++) block(svg.group({ transform: `translate(${x} ${163 - i * 26}) scale(.8)` }), 0, 0); cat(svg, x, 175 - n * 26, FUR[k], 0.8); });
  } else if (o.show === 'left') {
    for (let k = 0; k < o.rabbits; k++) { const x = 110 + (k - (o.rabbits - 1) / 2) * 70; rabbit(svg, x, 78, 0.95, [CREAM, GRAY, CRUST][k]); for (let i = 0; i < o.each; i++) carrot(svg, x, 94 + i * 20, 0.9); }
    for (let i = 0; i < o.over; i++) { const x = 110 + (i - (o.over - 1) / 2) * 74; svg.add('rect', { x: x - 36, y: 134, width: 72, height: 32, rx: 12, style: `fill:${PLATE};stroke:var(--accent);stroke-width:3.5` }); carrot(svg, x, 150, 0.95); }
  } else if (o.show === 'carrots') {
    for (let i = 0; i < o.count; i++) carrot(svg, 150 + (i - (o.count - 1) / 2) * 60, 20, 0.92);
    for (let k = 0; k < o.rabbits; k++) rabbit(svg, 150 + (k - (o.rabbits - 1) / 2) * 90, 152, 1.3, [CREAM, GRAY, CRUST][k]);
  } else if (o.show === 'groups') {
    const w = o.size * 26 + 6, row = Math.max(1, Math.floor(226 / (w + 8)));
    for (let i = 0; i < o.count; i++) { const r = Math.floor(i / row), c = Math.min(row, o.count - r * row), x = 110 + (i % row - (c - 1) / 2) * (w + 8) - w / 2, y = (o.count > row ? 30 : 58) + r * 54; for (let k = 0; k < o.size; k++) mouse(svg, x + 3 + (k + 0.5) * 26, y + 2, 0.92); boat(svg, x, y, o.size, 26); }
  } else if (o.show === 'mice') for (let i = 0; i < o.count; i++) { const n = Math.ceil(o.count / 2); mouse(svg, 150 + (i % n - (n - 1) / 2) * 54, 52 + Math.floor(i / n) * 58, 1.6); }
  else cake(svg, 90, 90, 80, o.n, { apart: 5, only: o.only });
});
