// Halves and doubles for small children: two plates, a cut in the middle, a mirror, a snake twice as long, socks in pairs.
// 'first-halves-doubles' is what moves, { play: 'share' | 'cut' | 'mirror' | 'snakes' | 'pairs' }; 'first-halves-doubles-picture' draws pictures to choose from.
const { PAINT, flat, line, child, bow, number, spot } = art;
const RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', STRAW = 'color-mix(in srgb, var(--warn) 30%, #f0d9a8)';
const CRUST = 'color-mix(in srgb, var(--warn) 30%, #b57a3c)', CHEESE = 'color-mix(in srgb, var(--warn) 35%, #f5cf6b)', DARK = art.MIX('text', 8, '#15152b'), LIGHT = '#fffdf8', BLUE = 'color-mix(in srgb, var(--info) 45%, #2f6f9f)', YELLOW = 'color-mix(in srgb, var(--warn) 40%, #f0b23c)';
/** A plate, paper, a mirror: bright, but not glaring in a dark theme. */
const PLATE = 'color-mix(in srgb, var(--card) 68%, #fffdf8)';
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
// ---- Sharing ----

/** A strawberry with its middle at [x], [y], [r] large. */
function berry(g, x, y, r) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(r / 20, 3)})` });
  a.add('path', { d: 'M0 21C-9 19 -19 3 -18 -6C-17 -14 -8 -14 0 -13C8 -14 17 -14 18 -6C19 3 9 19 0 21Z', style: `fill:${RED};stroke:none` });
  for (const [u, v] of [[-9, -3], [0, -4], [9, -3], [-5, 5], [5, 5], [0, 13]]) a.add('ellipse', { cx: u, cy: v, rx: 1.3, ry: 2, style: `fill:${STRAW};stroke:none` });
  a.add('path', { d: 'M0 -18L4 -15L13 -17L9 -10L3 -8L0 -4L-3 -8L-9 -10L-13 -17L-4 -15Z', style: `fill:${LEAF};stroke:${LEAF};stroke-width:2` });
}
const plate = (g, x, y, w, h) => { g.add('ellipse', { cx: x, cy: y, rx: w / 2, ry: h / 2, style: `fill:${PLATE};stroke:${PAINT.pale};stroke-width:2.5` }); g.add('ellipse', { cx: x, cy: y, rx: w / 2 - 10, ry: h / 2 - 9, style: `fill:none;${line('soft', 2.5)}` }); };
/** Where n berries lie on a plate. */
const ON = (n) => (n === 1 ? [[0, 0]] : n === 2 ? [[-0.5, 0], [0.5, 0]] : n === 3 ? [[-1, 0], [0, 0], [1, 0]] : n === 4 ? [[-0.5, -1], [0.5, -1], [-0.5, 1], [0.5, 1]] : [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]);
// goals: { <check>: { left, right, all, mark } }: how many are on the plates to begin with, and how many there are in all.
function share(stage, { left = 0, right = 0, all = 6, goals = {} }) {
  const svg = stage.svg(360, 316, 'Two children with plates, and strawberries'), things = movers(stage), X = [92, 268], Y = 170;
  let goal = null, total = all, lists = [[], []], help = false;
  const where = (t) => lists.findIndex((l) => l.includes(t));
  const put = (t, k) => { if (k === where(t) || (k >= 0 && lists[k].length >= 6)) return; lists = lists.map((l) => l.filter((u) => u !== t)); if (k >= 0) lists[k].push(t); };
  const rest = (t) => { const k = where(t); if (k < 0) return [180 + (t.i - (total - 1) / 2) * Math.min(57, 340 / total), 280]; const [a, b] = ON(lists[k].length)[lists[k].indexOf(t)]; return [X[k] + a * 46, Y + b * 21]; };
  for (let i = 0; i < 8; i++) {
    const t = { i, size: 62, rest: () => rest(t), drop: (x, y) => put(t, y > 236 ? -1 : x < 180 ? 0 : 1), keys: { label: `Strawberry ${i + 1}`, min: 0, max: 2, get: () => where(t) + 1, set: (v) => put(t, v - 1), say: (v) => ['On the table', 'On the left plate', 'On the right plate'][v] } };
    // A tap gives it to the one who has less, or takes it back.
    t.tap = () => put(t, where(t) >= 0 ? -1 : lists[0].length <= lists[1].length ? 0 : 1);
    things.add(t);
  }
  const fill = (a, b, n) => { total = n; lists = [[], []]; for (const t of things.all) put(t, t.i < a ? 0 : t.i < a + b ? 1 : -1); things.jump(); };
  const reached = () => lists[0].length === lists[1].length && lists[0].length * 2 === total;
  fill(left, right, all);
  stage.drawn(() => {
    things.settle();
    const [a, b] = lists.map((l) => l.length), given = a + b === total, more = a > b ? 0 : 1, start = !things.moved && !stage.held;
    svg.clear();
    svg.add('rect', { x: 0, y: 92, width: 360, height: 224, rx: 20, style: `fill:${PAINT.face};stroke:none` });
    X.forEach((x, k) => {
      child(svg.group({ transform: `translate(${x} 24) scale(1.5)` }), 0, 0, { who: k ? 2 : 0, color: k ? 'info' : 'cloth', arms: 16 });
      plate(svg, x, Y, 168, 106);
      number(svg, x + (k ? 58 : -58), 52, [a, b][k], 44);
    });
    if (reached()) svg.add('path', { d: 'M166 44h28M166 60h28', style: line('good', 7) });
    if (a + b < total) svg.add('rect', { x: 4, y: 246, width: 352, height: 66, rx: 20, style: `fill:${PAINT.soft};stroke:none` });
    const first = things.all.filter((t) => t.i < total && where(t) < 0);
    // The next one to give, also when both have the same and some are left.
    if (goal && !stage.held && first[0]) halo(svg, first[0].rest(), 30);
    if (goal?.mark && start && first[0]) { way(svg, first[0].p, [X[0] - 20, Y + 44], [32, 4]); }
    // All are given out, and one has more: from there to there.
    if (given && a !== b && !stage.held && (goal || help)) { const s = more ? -1 : 1, t = lists[more].at(-1), dots = 'stroke:var(--accent);stroke-width:4'; halo(svg, t.rest(), 27); svg.add('path', { d: `M${180 - s * 70} 234Q180 292 ${180 + s * 64} 242`, style: `fill:none;${dots};stroke-dasharray:1 9` }); svg.add('path', { d: 'M9 0L-8 -7V7Z', transform: `translate(${180 + s * 68} 238) rotate(${s > 0 ? -38 : -142})`, style: `${dots};stroke-width:1;fill:var(--accent)` }); }
    for (const t of [...things.all].sort((u, v) => u.free - v.free)) { t.handle.show(t.i < total); if (t.i < total) berry(svg, ...t.p, t.free ? 24 : 20); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; help = false; fill(g.left ?? 0, g.right ?? 0, g.all); }, show() { help = true; fill(goal.left ?? 0, goal.right ?? 0, goal.all); },
    reached,
    solve(g) { things.moved = true; lists = [[], []]; for (const t of things.all) if (t.i < g.all) put(t, t.i % 2); },
    async film(f, g) {
      for (let n = 0; n < 8 && !reached(); n++) {
        const [a, b] = lists.map((l) => l.length), t = things.all.find((u) => u.i < g.all && where(u) < 0) ?? lists[a > b ? 0 : 1].at(-1), k = a <= b ? 0 : 1;
        await f.move(t.rest(), [X[k], Y], 0.7);
      }
    },
  });
}

// ---- Cutting ----

/** What is cut, with its middle at 0, 0. All of it is the same on both sides of each cut that a task asks for. */
const FOOD = {
  bread(g) { g.add('rect', { x: -110, y: -70, width: 220, height: 140, rx: 20, style: `fill:${CRUST};stroke:none` }); g.add('rect', { x: -98, y: -58, width: 196, height: 116, rx: 13, style: `fill:${STRAW};stroke:none` }); },
  toast(g) { g.add('rect', { x: -84, y: -84, width: 168, height: 168, rx: 16, style: `fill:${CRUST};stroke:none` }); g.add('rect', { x: -73, y: -73, width: 146, height: 146, rx: 9, style: `fill:${STRAW};stroke:none` }); },
  pizza(g) {
    g.add('circle', { r: 104, style: `fill:${CRUST};stroke:none` });
    g.add('circle', { r: 91, style: `fill:${CHEESE};stroke:none` });
    for (let i = 0; i < 4; i++) { const [x, y] = spot(0, 0, 54, (i + 0.5) / 4); g.add('circle', { cx: x, cy: y, r: 19, style: `fill:${RED};stroke:none` }); g.add('circle', { cx: x, cy: y, r: 12, style: 'fill:none;stroke:#fffdf8;stroke-opacity:.35;stroke-width:3' }); }
  },
};
const WIDE = { bread: [110, 70], toast: [84, 84], pizza: [104, 104] };
const BIG = [[-200, -200], [200, -200], [200, 200], [-200, 200]];
/** The part of a polygon on one side of a line: n is the way out of it, through a place c. */
const sideOf = (poly, [cx, cy], [nx, ny]) => poly.flatMap((p, i) => {
  const q = poly[(i + 1) % poly.length], d = (v) => (v[0] - cx) * nx + (v[1] - cy) * ny, [a, b] = [d(p), d(q)];
  return [...(a >= 0 ? [p] : []), ...(a * b < 0 ? [mixed(p, q, a / (a - b))] : [])];
});
/** The food in parts: cuts is a list of { at: [x, y], turn }, where turn is that of the line from upright, in parts of a round. apart: how far the parts are from each other. */
function pieces(g, food, cuts, apart, { only, ghost } = {}) {
  let parts = [{ poly: BIG, by: [0, 0] }];
  for (const { at, turn } of cuts) { const n = [Math.cos(turn * TAU), Math.sin(turn * TAU)]; parts = parts.flatMap(({ poly, by }) => [-1, 1].map((s) => ({ poly: sideOf(poly, at, n.map((v) => v * s)), by: by.map((v, i) => v + n[i] * s * apart) }))); }
  parts.forEach(({ poly, by }, i) => {
    const id = `cut${Math.random().toString(36).slice(2, 9)}`, out = g.group({ transform: `translate(${round(by[0], 1)} ${round(by[1], 1)})`, ...(only && !only.includes(i) ? { opacity: ghost ?? 0.18 } : {}) });
    out.add('clipPath', { id }).append(Object.assign(document.createElementNS(SVG, 'polygon')));
    out.root.querySelector('polygon').setAttribute('points', poly.map((p) => p.map((v) => round(v, 1)).join(',')).join(' '));
    FOOD[food](out.group({ 'clip-path': `url(#${id})` }));
  });
}
/** A cut that isn't made yet. */
const knife = (g, a, b) => { g.add('path', { d: `M${a}L${b}`, style: `stroke:${PAINT.white};stroke-width:9` }); g.add('path', { d: `M${a}L${b}`, style: 'stroke:var(--accent);stroke-width:4.5;stroke-dasharray:9 8' }); };
// goals: { <check>: { food, way: 'side' | 'down' | 'turn', from, done: cuts that are made already } }. from: where the line begins, -1 to 1, or its turn.
function cut(stage, { food = 'pizza', way: kind = 'side', from = -0.6, goals = {} }) {
  const svg = stage.svg(360, 316, 'Something to eat, and a line to cut it'), things = movers(stage), M = [180, 168], ROUND = 134;
  let goal = { food, way: kind, from }, v = from, tries = 0;
  const wide = () => WIDE[goal.food], target = () => (goal.way === 'turn' ? 0.125 : 0), near = () => (goal.way === 'turn' ? 0.022 : 0.13);
  const grip = () => (goal.way === 'side' ? [M[0] + v * wide()[0], M[1] - wide()[1] - 32] : goal.way === 'down' ? [M[0] - wide()[0] - 32, M[1] + v * wide()[1]] : spot(...M, ROUND, v));
  const take = ([x, y]) => (goal.way === 'side' ? limit((x - M[0]) / wide()[0], -0.8, 0.8) : goal.way === 'down' ? limit((y - M[1]) / wide()[1], -0.8, 0.8) : limit(Math.atan2(x - M[0], M[1] - y) / TAU, -0.2, 0.2));
  const let_ = (u) => { v = u; if (Math.abs(v - target()) < near()) v = target(); else tries++; };
  const knob = things.add({ rest: grip, drop: (...p) => let_(take(p)), keys: { label: 'The cut', min: 0, max: 8, get: () => Math.round(v / (goal.way === 'turn' ? 0.03125 : 0.2)) + 4, set: (k) => let_((k - 4) * (goal.way === 'turn' ? 0.03125 : 0.2)), say: (k) => `Place ${k}` } });
  const reached = () => v === target();
  stage.drawn(() => {
    if (knob.free) v = take(knob.p);
    knob.p = grip(); // it goes along its own way only
    things.settle();
    const yes = reached() && !stage.held, turn = goal.way === 'turn' ? v : goal.way === 'down' ? 0.25 : 0, [w, h] = wide(), g = svg;
    svg.clear();
    const at = goal.way === 'side' ? [v * w, 0] : goal.way === 'down' ? [0, v * h] : [0, 0], k = g.group({ transform: `translate(${M[0]} ${M[1]})` });
    g.root.prepend(g.add('ellipse', { cx: M[0], cy: M[1], rx: 168, ry: 130, style: `fill:${PAINT.face};stroke:${PAINT.soft};stroke-width:3` }));
    pieces(k, goal.food, [...(goal.done ?? []), ...(yes ? [{ at, turn }] : [])], yes ? 9 : goal.done ? 4 : 0);
    if (!yes) {
      const reach = goal.way === 'side' ? h + 16 : goal.way === 'down' ? w + 16 : 118, [a, b] = [spot(...at, reach, turn), spot(...at, reach, turn + 0.5)];
      knife(k, goal.way === 'down' ? [-reach, at[1]] : a, goal.way === 'down' ? [reach, at[1]] : b);
      // After a cut beside the middle: the small part, laid over the large one.
      if (tries && !stage.held && goal.way !== 'turn') { const q = goal.way === 'side' ? [[-at[0], -h], [-at[0], h]] : [[-w, -at[1]], [w, -at[1]]]; k.add('path', { d: `M${q[0]}L${q[1]}`, style: `stroke:${DARK};stroke-width:3.5;stroke-dasharray:2 8` }); }
      const q = grip();
      if (!things.moved && !stage.held) {
        if (goal.way === 'turn') bow(g, ...M, ROUND + 2, v + 0.055, 0.115, `${line('accent', 4)};stroke-dasharray:1 9`);
        else { const to = goal.way === 'side' ? [M[0], q[1]] : [q[0], M[1]]; way(g, q, to, [28, -2]); }
      }
      halo(g, q, 25, !things.moved);
      g.add('circle', { cx: q[0], cy: q[1], r: 16, class: 'grip e' });
    }
    knob.handle.show(!yes);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; v = g.from; tries = 0; things.jump(); }, show() { v = goal.from; tries = 1; things.jump(); },
    reached, solve() { things.moved = true; v = target(); },
    async film(f) { const a = [...grip()], was = v; v = target(); const b = [...grip()]; v = was; if (goal.way === 'turn') { await f.move(a, b, 1.3); } else await f.move(a, b, 1.3); },
  });
}

// ---- The mirror ----

/** A penguin that looks to the right, its feet at [x], [y], 34 wide and 74 tall. s: -1 in the mirror. */
function penguin(g, x, y, s = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${y}) scale(${round(0.88 * s, 2)} 1)` });
  for (const u of [-5, 5]) a.add('path', { d: `M${u - 4} 0h11q0 -6 -7 -6z`, style: flat('sun') });
  a.add('path', { d: 'M-13 -4C-17 -24 -14 -42 -9 -50C-11 -66 -4 -74 2 -74C10 -74 13 -66 11 -58C10 -52 14 -40 14 -26C14 -14 12 -4 9 -3H-10Z', style: `fill:${DARK};stroke:${PAINT.white};stroke-width:1.5` });
  a.add('path', { d: 'M1 -50C7 -50 11 -40 11 -26C11 -14 9 -7 4 -6C-3 -8 -4 -22 -3 -32C-3 -42 -2 -48 1 -50Z', style: `fill:${LIGHT};stroke:none` });
  a.add('path', { d: 'M10 -65L17 -61L10 -58Z', style: flat('sun') });
  a.add('circle', { cx: 5, cy: -65, r: 2.6, style: `fill:${LIGHT};stroke:none` });
  a.add('path', { d: 'M-8 -44Q-13 -28 -7 -18', style: `stroke:${PAINT.pale};stroke-width:3` });
}
const ROW = 6, PITCH = 34, GLASS = 3, EDGE = 356; // the mirror stands a little after the last penguin
/** A row of penguins on the ice, and a mirror after the first [v]. */
function icy(svg, v, { high = 236, all = 5, top = 34 } = {}) {
  const m = ROW + v * PITCH + GLASS, base = high - 68, id = `ice${Math.random().toString(36).slice(2, 9)}`, [a, b] = [`${id}a`, `${id}b`];
  for (const [n, x, w] of [[a, 0, m], [b, m, EDGE - m]]) { svg.add('clipPath', { id: n }).append(document.createElementNS(SVG, 'rect')); svg.set(svg.root.querySelector(`#${n} rect`), { x, y: 0, width: w, height: high }); }
  svg.add('rect', { x: 0, y: top, width: 360, height: high - top, rx: 18, style: flat('day') });
  svg.add('path', { d: `M0 ${base - 12}H360V${high - 18}Q360 ${high} 342 ${high}H18Q0 ${high} 0 ${high - 18}Z`, style: `fill:${art.MIX('info', 52)};stroke:none` });
  const front = svg.group({ 'clip-path': `url(#${a})` }), glass = svg.group({ 'clip-path': `url(#${b})` });
  for (let i = 0; i < all; i++) penguin(front, ROW + (i + 0.5) * PITCH, base);
  glass.add('rect', { x: m, y: top + 12, width: 360 - m, height: base - top + 4, style: `fill:${art.MIX('info', 20, PLATE)};stroke:none` });
  glass.add('path', { d: `M${m + 20} ${base + 8}L${m + 142} ${top + 14}H${m + 182}L${m + 60} ${base + 8}Z`, style: `fill:${LIGHT};fill-opacity:.28;stroke:none` });
  for (let i = 0; i < all; i++) penguin(glass, 2 * m - ROW - (i + 0.5) * PITCH, base, -1);
  svg.add('rect', { x: m, y: top + 12, width: EDGE - m, height: base - top + 4, rx: 4, style: `fill:none;${line('wood', 7)}` });
  return [m, base];
}
// goals: { <check>: { at, from, mark } }: after how many penguins the mirror is to stand.
function mirror(stage, { start = 2, goals = {} }) {
  const svg = stage.svg(360, 268, 'Penguins in a row, and a mirror to pull'), things = movers(stage), Y = 208;
  let v = start, goal = null, help = false;
  const grip = () => [ROW + GLASS + v * PITCH, Y], take = (x) => limit((x - ROW - GLASS) / PITCH, 1, 5);
  let tries = 0;
  const knob = things.add({ rest: grip, room: [ROW + GLASS + PITCH, 0, ROW + GLASS + 5 * PITCH, 268], drop: (x) => { v = Math.round(take(x)); if (goal && v !== goal.at && ++tries > 1) help = true; }, keys: { label: 'The mirror', min: 1, max: 5, get: () => v, set: (n) => { v = n; }, say: (n) => `After ${n} penguins` } });
  stage.drawn(() => {
    things.settle();
    const at = take(knob.p[0]), n = Math.round(at);
    svg.clear();
    const [m] = icy(svg, at, { high: 268, top: 46 });
    // How many stand here, and how many there.
    if (n > 1) for (const x of [(ROW + m) / 2, m + (m - ROW) / 2]) number(svg, x, 22, n, 40);
    if (goal && v !== goal.at && !stage.held && ((goal.mark && !things.moved) || help)) { const x = ROW + GLASS + goal.at * PITCH; svg.add('path', { d: `M${x} 50V196`, style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:3 9' }); const s = Math.sign(x - m) || 1; way(svg, [m, Y + 34], [x + s * 6, Y + 34], [0, 0]); }
    halo(svg, [m, Y], 26, !things.moved);
    svg.add('circle', { cx: m, cy: Y, r: 17, class: 'grip e' });
    svg.add('path', { d: `M${m - 5} ${Y - 6}l-6 6l6 6M${m + 5} ${Y - 6}l6 6l-6 6`, style: 'stroke:var(--card);stroke-width:3.5' });
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; v = g.from; help = false; tries = 0; things.jump(); }, show() { v = goal.from; help = true; things.jump(); },
    reached: (g) => v === g.at, solve(g) { things.moved = true; v = g.at; },
    film: (f, g) => f.move(grip(), [ROW + GLASS + g.at * PITCH, Y], 1.5),
  });
}

// ---- The snakes ----

const UNIT = 36, LEFT = 18;
/** A snake [n] parts long, its tail at [x] and its middle at [y]: n can have a fraction while it is pulled. */
function snake(g, x, y, n, color, { ghost = false } = {}) {
  const r = 15, end = x + n * UNIT, body = `M${x + 5} ${y}Q${x + 10} ${y - r} ${x + 24} ${y - r}H${end - 16}Q${end - 1} ${y - r} ${end - 1} ${y}Q${end - 1} ${y + r} ${end - 16} ${y + r}H${x + 24}Q${x + 10} ${y + r} ${x + 5} ${y}Z`;
  if (ghost) return g.add('path', { d: body, style: `fill:${color};fill-opacity:.35;stroke:${color};stroke-width:3;stroke-dasharray:5 5` });
    g.add('path', { d: `M${end - 3} ${y + 3}h9m0 0l5 -4m-5 4l5 4`, style: `stroke:${RED};stroke-width:2.5` });
  g.add('path', { d: body, style: `fill:${color};stroke:none` });
  for (let i = 1; i < n - 0.3; i++) g.add('path', { d: `M${x + i * UNIT} ${y - r}V${y + r}`, style: `stroke:${PAINT.white};stroke-width:4` });
  for (const u of [-1, 1]) g.add('circle', { cx: end - 13, cy: y - 2 + u * 5.5, r: 3.6, style: `fill:${LIGHT};stroke:none` });
  for (const u of [-1, 1]) g.add('circle', { cx: end - 12, cy: y - 2 + u * 5.5, r: 1.8, style: `fill:${DARK};stroke:none` });
}
// goals: { <check>: { other, at, from, mark } }: how long the blue snake is, and how long the red one is to be.
function snakes(stage, { other = 3, start = 4, goals = {} }) {
  const svg = stage.svg(360, 250, 'A blue snake, and a red one to pull'), things = movers(stage), [UP, LOW] = [66, 176];
  let v = start, goal = null, blue = other, help = false, tries = 0;
  const grip = () => [LEFT + v * UNIT - 14, LOW], take = (x) => limit((x + 14 - LEFT) / UNIT, 1, 9);
  const head = things.add({ rest: grip, room: [LEFT + UNIT - 14, 0, LEFT + 9 * UNIT - 14, 250], drop: (x) => { v = Math.round(take(x)); if (goal && v !== goal.at && ++tries > 1) help = true; }, keys: { label: 'The red snake', min: 1, max: 9, get: () => v, set: (n) => { v = n; }, say: (n) => `${n} long` } });
  stage.drawn(() => {
    things.settle();
    const at = take(head.p[0]), yes = !stage.held && !things.all.some((t) => far(t.rest(), t.p) > 1) && (goal ? v === goal.at : v === 2 * blue || blue === 2 * v), half = blue > v;
    svg.clear();
    svg.add('rect', { x: 0, y: 4, width: 360, height: 242, rx: 20, style: `fill:${art.MIX('good', 20)};stroke:none` });
    svg.add('path', { d: `M${LEFT + 3} 22V228`, style: line('pale', 3) });
    for (let i = 1; i <= 9; i++) svg.add('path', { d: `M${LEFT + i * UNIT} 22V228`, style: `stroke:${PAINT.pale};stroke-opacity:.45;stroke-width:1.5;stroke-dasharray:2 8` });
    snake(svg, LEFT, UP, blue, BLUE);
    snake(svg, LEFT, LOW, at, RED);
    // The shorter one, twice: it fits exactly.
    const show = yes || help || (goal?.mark && !things.moved);
    if (show && !stage.held) for (const k of [0, 1]) snake(svg, LEFT + k * (half && yes ? v : half ? goal.at : blue) * UNIT, 121, half && yes ? v : half ? goal.at : blue, half ? RED : BLUE, { ghost: true });
    const q = head.p;
    if (!yes) halo(svg, q, 27, !things.moved);
    if (!things.moved && !yes) { const s = goal && goal.at < v ? -1 : 1; for (const k of s > 0 ? [1] : [-1]) way(svg, [q[0], LOW + 42], [q[0] + k * 48, LOW + 42], [0, 0]); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; blue = g.other; v = g.from; help = false; tries = 0; things.jump(); }, show() { v = goal.from; help = true; things.jump(); },
    reached: (g) => v === g.at, solve(g) { things.moved = true; v = g.at; },
    film: (f, g) => f.move(grip(), [LEFT + g.at * UNIT - 14, LOW], 1.5),
  });
}

// ---- Pairs ----

/** A sock with its middle at [x], [y], about 44 by 66. s: which way its toes look. */
function sock(g, x, y, s = 1, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(s * size, 3)} ${size})` });
  a.add('path', { d: 'M-15 -24H7V4Q7 8 12 10L20 13Q27 17 25 24Q23 31 13 31H-3Q-15 31 -15 18Z', style: `fill:${BLUE};stroke:${BLUE};stroke-width:3` });
  a.add('path', { d: 'M-15 -8H7M-15 2H7', style: 'stroke:#fffdf8;stroke-width:4.5;stroke-linecap:butt' });
  a.add('rect', { x: -18, y: -33, width: 28, height: 12, rx: 4, style: `fill:${YELLOW};stroke:none` });
  a.add('path', { d: 'M20 13Q27 17 25 24Q23 31 13 31Q12 20 20 13Z', style: `fill:${YELLOW};stroke:${YELLOW};stroke-width:3` });
}
const LIE = [[62, 78], [180, 78], [298, 78], [62, 208], [180, 208], [298, 208]];
// goals: { <check>: { count, paired: how many pairs there are to begin with } }
function pairs(stage, { count = 5, paired = 0, goals = {} }) {
  const svg = stage.svg(360, 286, 'Socks to pull into pairs'), things = movers(stage);
  let goal = null, n = count, help = false;
  const places = () => (n === 2 ? [LIE[3], LIE[5]] : n === 3 ? [LIE[0], LIE[2], LIE[4]] : n === 4 ? [LIE[0], LIE[2], LIE[3], LIE[5]] : LIE);
  const live = () => things.all.filter((t) => t.i < n), alone = () => live().filter((t) => !t.with);
  const split = (t) => { if (t.with) { t.with.with = null; t.with = null; } };
  const join = (t, u) => { split(t); t.with = u; u.with = t; t.leads = false; u.leads = true; };
  const rest = (t) => { const [x, y] = places()[(t.with && !t.leads ? t.with : t).i] ?? [180, 130]; return t.with ? [x + (t.leads ? -24 : 24), y] : [x, y]; };
  const nearest = (t, p, most) => alone().filter((u) => u !== t).sort((a, b) => far(a.rest(), p) - far(b.rest(), p)).find((u) => far(u.rest(), p) < most);
  for (let i = 0; i < 6; i++) {
    const t = { i, size: 78, with: null, leads: false, rest: () => rest(t), room: [30, 40, 330, 246], keys: { label: `Sock ${i + 1}`, min: 0, max: 1, get: () => (t.with ? 1 : 0), set(v) { if (!v) split(t); else if (!t.with) { const u = nearest(t, t.rest(), 1e9); if (u) join(t, u); } }, say: (v) => (v ? 'In a pair' : 'Alone') } };
    t.drop = (x, y) => { const old = t.with; split(t); const u = nearest(t, [x, y], 78); if (u) join(t, u); else if (old && far(old.rest(), [x, y]) < 60) join(t, old); };
    things.add(t);
  }
  const fill = (m, p) => { n = m; for (const t of things.all) Object.assign(t, { with: null, leads: false }); for (let k = 0; k < p; k++) join(things.all[2 * k + 1], things.all[2 * k]); things.jump(); };
  const reached = () => alone().length === n % 2;
  fill(count, paired);
  stage.drawn(() => {
    things.settle();
    const yes = reached() && !stage.held;
    svg.clear();
    svg.add('rect', { x: 0, y: 4, width: 360, height: 278, rx: 22, style: `fill:${art.MIX('warn', 16)};stroke:none` });
    for (const t of live()) if (t.with && t.leads && !t.free && !t.with.free) { const [x, y] = places()[t.i]; svg.add('rect', { x: x - 55, y: y - 48, width: 110, height: 92, rx: 22, style: `fill:${PLATE};stroke:var(--good);stroke-width:4` }); }
    // The one that is left over, and an empty place beside it.
    if (yes) for (const t of alone()) { const [x, y] = t.rest(); svg.add('rect', { x: x - 30, y: y - 48, width: 74, height: 92, rx: 22, style: `fill:${PLATE};stroke:${YELLOW};stroke-width:4;stroke-dasharray:7 7` }); }
    const [a, b] = alone();
    if (goal && !things.moved && !stage.held && a && b) { const [s, t] = goal.paired ? [b, a] : [a, b]; halo(svg, s.rest(), 42); way(svg, s.rest(), t.rest(), [46, 36]); }
    for (const t of [...things.all].sort((u, v) => u.free - v.free)) { t.handle.show(t.i < n); if (t.i < n) sock(svg, ...t.p, t.with && t.leads ? -1 : 1, t.free ? 1.12 : 1); }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; fill(g.count, g.paired ?? 0); }, show() { fill(goal.count, goal.paired ?? 0); },
    reached,
    solve() { things.moved = true; for (let [a, b] = alone(); b; [a, b] = alone()) join(a, b); },
    async film(f) { for (let k = 0; k < 3 && !reached(); k++) { const [a, b] = alone(); await f.move(a.rest(), b.rest(), 0.9); } },
  });
}

const PLAYS = { share, cut, mirror, snakes, pairs };
visual('first-halves-doubles', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'plates', left, right } · { show: 'berries', count } · { show: 'food', food, cuts: [[x, y, turn]], only: the parts that count } · { show: 'mirror', count } ·
// { show: 'penguins', count } · { show: 'snakes', blue, red } · { show: 'socks', count } · { show: 'dots', count }
visual('first-halves-doubles-picture', (stage, o) => {
  const svg = stage.svg(...{ plates: [180, 150], berries: [240, 64], food: [180, 180], mirror: [360, 210], penguins: [180, 92], snakes: [360, 120], socks: [180, 130], dots: [180, 130] }[o.show]);
  if (o.show === 'plates') {
    [o.left, o.right].forEach((n, k) => {
      const x = 46 + k * 88;
      child(svg, x, 15, { who: k ? 2 : 0, color: k ? 'info' : 'cloth', arms: 14 });
      plate(svg, x, 104, 84, 76);
      for (let i = 0; i < n; i++) { const [a, b] = ON(n)[i]; berry(svg, x + a * 23, 104 + b * 15, 11); }
    });
  } else if (o.show === 'berries') for (let i = 0; i < o.count; i++) berry(svg, 120 + (i - (o.count - 1) / 2) * 38, 32, 17);
  else if (o.show === 'food') pieces(svg.group({ transform: 'translate(90 90) scale(.72)' }), o.food, (o.cuts ?? []).map(([x, y, turn]) => ({ at: [x, y], turn })), 7, { only: o.only });
  else if (o.show === 'mirror') icy(svg, o.count, { high: 210, top: 0 });
  else if (o.show === 'penguins') { const k = o.count > 5 ? 2 : 1, g = svg.group({ transform: `translate(90 ${k > 1 ? 46 : 84}) scale(${k > 1 ? 0.56 : 0.95})` }), per = k > 1 ? Math.ceil(o.count / 2) : o.count; for (let i = 0; i < o.count; i++) penguin(g, (i % per - ((i < per ? per : o.count - per) - 1) / 2) * 36, Math.floor(i / per) * 80); }
  else if (o.show === 'snakes') { svg.add('path', { d: `M${LEFT + 3} 4V116`, style: line('pale', 3) }); snake(svg, LEFT, 32, o.blue, BLUE); snake(svg, LEFT, 88, o.red, RED); }
  else if (o.show === 'socks') { const n = Math.ceil(o.count / 2); for (let i = 0; i < o.count; i++) { const k = Math.floor(i / 2), x = (n > 2 ? [46, 134, 90] : [46, 134])[k], y = n > 2 ? (k < 2 ? 34 : 96) : 65, one = i === o.count - 1 && o.count % 2; sock(svg, x + (one ? 0 : i % 2 ? 18 : -18), y, i % 2 || one ? 1 : -1, n > 2 ? 0.72 : 0.9); } }
  else if (o.show === 'dots') { number(svg, 90, 30, o.count, 52); const n = Math.ceil(o.count / 2); for (let i = 0; i < o.count; i++) svg.add('circle', { cx: 90 + (Math.floor(i / 2) - (n - 1) / 2) * 32, cy: 78 + (i % 2) * 32, r: 12, style: flat(i === o.count - 1 && o.count % 2 ? 'sun' : 'info') }); }
});
