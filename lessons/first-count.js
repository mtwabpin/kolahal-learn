// Counting for small children: how many, as many, five and some more, one more.
// 'first-count' is what moves, { play: 'basket' | 'pairs' | 'box' | 'stairs' }; 'first-count-picture' draws pictures to choose from.
const { PAINT, flat, line, child, bow, number } = art;
const RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', GREEN = 'color-mix(in srgb, var(--good) 35%, #a9bd3c)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', DEEP = 'color-mix(in srgb, var(--warn) 18%, #4a342e)', STRAW = 'color-mix(in srgb, var(--warn) 45%, #e2bd84)';
const mixed = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Five as on a die, in the order it fills: three are on a slant, and five has one in the middle. */
const FIVE = [[-1, -1], [0, 0], [1, 1], [1, -1], [-1, 1]];

/** An apple with its middle at [x], [y] and [r] large, with a number on it when it has been counted. */
function apple(g, x, y, r, n, big) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(r / 20, 3)})` });
  a.add('path', { d: 'M0 -13Q0 -20 4 -24', style: line('wood', 3) });
  a.add('path', { d: 'M3 -18Q8 -27 17 -24Q13 -15 3 -18Z', style: `fill:${LEAF};stroke:none` });
  a.add('path', { d: 'M0 -14C5 -19 20 -18 20 -2C20 11 11 20 5 20C2 20 2 18.5 0 18.5C-2 18.5 -2 20 -5 20C-11 20 -20 11 -20 -2C-20 -18 -5 -19 0 -14Z', style: `fill:${RED};stroke:none` });
  if (n) a.add('text', { y: big ? 9.5 : 8, class: 'middle', style: `font-size:${big ? 27 : 22}px;font-weight:700;stroke:none;fill:#fffdf8` }, n);
  else a.add('path', { d: 'M-13 -4Q-13 -10 -8 -12', style: 'stroke:#fffdf8;stroke-opacity:.55;stroke-width:3' });
}
function pear(g, x, y, r) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(r / 20, 3)})` });
  a.add('path', { d: 'M0 -20Q0 -25 4 -28', style: line('wood', 3) });
  a.add('path', { d: 'M0 -21C7 -21 8 -14 9 -8C10 -3 17 0 17 8C17 16 9 20 0 20C-9 20 -17 16 -17 8C-17 0 -10 -3 -9 -8C-8 -14 -7 -21 0 -21Z', style: `fill:${GREEN};stroke:none` });
  a.add('path', { d: 'M-10 7Q-10 2 -6 0', style: 'stroke:#fffdf8;stroke-opacity:.55;stroke-width:3' });
}
/** Where something goes: an empty ring. */
const ring = (g, x, y, r, color = 'pale') => g.add('circle', { cx: x, cy: y, r, style: `${line(color, 2.5)};stroke-dasharray:5 6;fill:none` });

/** A basket that one looks into, [w] wide and [h] deep, with its front under that. */
function basket(g, x, y, w, h) {
  const front = h * 0.26, inner = (by, style) => g.add('rect', { x: x - w / 2 + by, y: y + by, width: w - 2 * by, height: h - 2 * by, rx: h * 0.3 - by, style });
  for (const s of [-1, 1]) g.add('path', { d: `M${x + s * (w / 2 - 6)} ${y + h * 0.24}q${s * 24} ${h * 0.2} 0 ${h * 0.4}`, style: line('wood', 7) });
  g.add('rect', { x: x - w / 2, y, width: w, height: h + front, rx: h * 0.3, style: flat('wood') });
  // Woven: one row over the gaps of the other.
  [0.22, 0.66].forEach((p, i) => g.add('line', { x1: x - w / 2 + h * (0.14 + 0.1 * i), x2: x + w / 2 - h * (0.14 + 0.1 * i), y1: y + h + front * p, y2: y + h + front * p, style: `stroke:${STRAW};stroke-width:${h * 0.07};stroke-dasharray:${h * 0.06} ${h * 0.11};stroke-dashoffset:${i * h * 0.085}` }));
  inner(0, `fill:${DEEP};stroke:none`);
  inner(h * 0.03, `fill:none;${line('wood', h * 0.075)}`);
  inner(h * 0.03, `fill:none;stroke:${STRAW};stroke-width:${h * 0.05};stroke-dasharray:${h * 0.05} ${h * 0.085}`);
}
/** The box for ten: two rows of five places, each [w] by [h]. */
const PLACE = (i, w, h) => [(i % 5 + 0.5) * w, (Math.floor(i / 5) + 0.5) * h];
function box(g, x, y, w, h) {
  g.add('rect', { x: x - 7, y: y - 7, width: w * 5 + 14, height: h * 2 + 14, rx: 14, style: flat('wood') });
  for (let i = 0; i < 10; i++) { const [cx, cy] = PLACE(i, w, h); g.add('rect', { x: x + cx - w / 2 + 2, y: y + cy - h / 2 + 2, width: w - 4, height: h - 4, rx: 9, style: `fill:${DEEP};stroke:none` }); }
}
/** The number that is wanted, or the one that is there, with as many dots: as on a die, or as in the box for ten. */
function card(g, x, y, n, { yes, goal, rows } = {}) {
  const w = rows ? 84 : 104, h = rows ? 96 : 84, of = (a, b, on = true) => g.add('circle', { cx: a, cy: b, r: 4.6, style: on ? flat('accent') : `fill:none;stroke:${PAINT.pale};stroke-width:1.2` });
  g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 18, style: `fill:${yes ? art.MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : goal ? 'var(--accent)' : PAINT.soft};stroke-width:2.5${goal && !yes ? ';stroke-dasharray:6 6' : ''}` });
  number(g, rows ? x : x - 20, rows ? y - 17 : y, n, rows ? 46 : n > 9 ? 42 : 50);
  for (let i = 0; i < (rows ? 10 : n); i++) {
    if (rows) of(x - 26 + i % 5 * 13, y + 20 + Math.floor(i / 5) * 13, i < n);
    else { const [a, b] = FIVE[i % 5]; of(x + 29 + a * 11, y + (n > 5 ? (i < 5 ? -18 : 18) : 0) + b * 11); }
  }
}

/**
 * Things that a finger carries from their place to another, and back; a tap does the same. Each is { home, on, at }: goal(t) is where it belongs as things are,
 * over(t) whether it is over the other place now, slot(t) where it would come to lie there, and put(t, on) moves it. settle() is for draw(), and jump() puts all
 * in their places at once.
 */
function carried(stage, { goal, over, slot, put }) {
  const all = [];
  const motion = stage.motion((s) => {
    let still = true;
    for (const t of all) if (!t.free) { const g = goal(t); t.at = far(g, t.at) < 0.8 ? g : mixed(t.at, g, Math.min(1, s * 13)); if (t.at !== g) still = false; }
    stage.update();
    if (still) motion.rest();
  }, { go: false, held: false });
  const api = {
    all, moved: false,
    add(t, label, [out, within], wide) {
      Object.assign(t, { on: false, free: false, at: t.home });
      all.push(t);
      t.handle = stage.handle({
        at: () => t.at, to: (x, y) => { t.at = [x, y]; t.free = api.moved = true; },
        // From 0, at home, to 1, in the other place: on the way it is where a finger would have it.
        axes: [{ label, min: 0, max: 1, step: 1, get: () => (t.on ? 1 : 0), say: (v) => (v ? within : out), set: (v) => { api.moved = true; t.free = v > 0 && v < 1; if (t.free) t.at = mixed(t.home, slot(t), v); else put(t, v >= 1); } }],
      });
      const touch = stage.parts.at(-1).box;
      if (wide) Object.assign(touch.style, { width: `${wide / stage.view.width * 100}%`, marginLeft: `${-wide / stage.view.width * 50}%` });
      let from, was;
      touch.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; was = t.on; });
      touch.addEventListener('pointerup', (e) => { if (from && far(from, [e.clientX, e.clientY]) < 9) { api.moved = true; put(t, !was); stage.update(); } from = null; });
      return t;
    },
    settle() {
      for (const t of all) if (t.free && !stage.held) { t.free = false; put(t, over(t)); }
      if (stage.calm) for (const t of all) { if (!t.free) t.at = goal(t); } else if (!motion.on && all.some((t) => !t.free && far(goal(t), t.at) > 0.8)) motion.go();
    },
    jump() { api.moved = false; for (const t of all) { t.free = false; t.at = goal(t); } },
  };
  return api;
}
/** A dotted way from one place to another, with an arrow at its end. */
function way(svg, from, to, color = 'var(--accent)') {
  const arrow = svg.arrow(), d = far(from, to);
  arrow.to(...mixed(from, to, 34 / d), ...mixed(from, to, 1 - 20 / d), 15);
  svg.set(arrow.line, { style: `stroke:${color};stroke-width:4;stroke-dasharray:1 9` });
  svg.set(arrow.head, { style: `stroke:${color};stroke-width:1;fill:${color}` });
}
const halo = (g, [x, y], r) => g.add('circle', { cx: x, cy: y, r, class: 'halo here e' });
/** What a task asks for, by its name, and the checks and solve() of a drawing. */
const tasks = (goals, stage, { begin, show, reached, solve }) => {
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g)]));
  return {
    begin(name) { begin(goals[name], name === 'right'); stage.update(); }, show() { show(); stage.update(); },
    checks: each((g) => () => !stage.held && reached(g)), solve: each((g) => () => { solve(g); stage.update(); }),
  };
};

const PLAYS = {
  // Apples into a basket, one by one. goals: { <check>: { make: how many, from: how many are in it, lie: those that can't be taken out, mark } }
  basket(stage, { start = 0, goals = {} }) {
    const svg = stage.svg(360, 346, 'Apples on a table, and a basket'), R = 26, HOME = [[60, 126], [180, 126], [60, 42], [180, 42], [300, 42]];
    let goal = null, list = [], lie = 0, help = false;
    const slot = (i) => { const [a, b] = FIVE[i % 5]; return [(i < 5 ? 100 : 260) + a * 49, 243 + b * 33]; };
    const here = (t) => t.i >= lie && t.i < lie + 5;
    const put = (t, on) => { list = list.filter((u) => u !== t); if (on) list.push(t); t.on = on; };
    const things = carried(stage, { goal: (t) => (t.on ? slot(list.indexOf(t)) : t.home), over: (t) => t.at[1] > 172, slot: (t) => slot(t.on ? list.indexOf(t) : list.length), put });
    for (let i = 0; i < 10; i++) things.add({ i, home: HOME[i % 5] }, `Apple ${i + 1}`, ['On the table', 'In the basket']);
    const fill = (n) => { for (const t of things.all) put(t, t.i < n); things.jump(); };
    fill(start);
    stage.drawn(() => {
      things.settle();
      const n = list.length, yes = goal && !stage.held && n === goal.make;
      svg.clear();
      basket(svg, 180, 176, 338, 134);
      if (goal && (goal.mark || help)) for (let i = n; i < goal.make; i++) ring(svg, ...slot(i), R - 2, 'sun');
      card(svg, 300, 126, goal ? goal.make : n, { yes, goal });
      const first = things.all.filter((t) => here(t) && !t.on).sort((a, b) => far(a.home, slot(n)) - far(b.home, slot(n)))[0];
      if ((!goal || goal.mark || help) && first && !things.moved && !stage.held && !yes) { halo(svg, first.home, 36); if (goal) way(svg, first.home, slot(n)); }
      for (const t of [...things.all].sort((a, b) => a.free - b.free)) {
        t.handle.show(here(t));
        if (t.i >= lie + 5) continue;
        const at = list.indexOf(t) + 1;
        // The last number says how many there are.
        if (at && at === n && !t.free) svg.add('circle', { cx: t.at[0], cy: t.at[1], r: R + 5, style: `fill:none;${line('sun', 3.5)}` });
        apple(svg, ...t.at, R, t.free ? 0 : at, at === n);
      }
    });
    return tasks(goals, stage, {
      begin(g) { goal = g; lie = g.lie ?? 0; help = false; fill(g.from ?? 0); },
      show() { help = true; fill(goal.from ?? 0); },
      reached: (g) => list.length === g.make,
      solve(g) { things.moved = true; for (const t of things.all) if (here(t)) put(t, t.i < g.make); },
    });
  },

  // A line from each child to an apple. goals: { <check>: { children, apples, mark } }
  pairs(stage, { children = 3, apples = 4, joined = true, goals = {} }) {
    const svg = stage.svg(360, 318, 'Children and apples'), LOW = 276, R = 25;
    let goal = null, count = [children, apples];
    const across = (n, i) => 180 + (i - (n - 1) / 2) * (n > 4 ? 72 : n > 3 ? 84 : 108);
    const grips = [0, 1, 2, 3].map((i) => ({ i, to: null, at: [0, 0], free: false }));
    let moved = false;
    const kids = () => grips.slice(0, count[0]), home = (t) => [across(count[0], t.i), 140], place = (k) => [across(count[1], k), LOW];
    const taken = (k, but) => kids().some((t) => t !== but && t.to === k);
    const near = (t, [x, y], most = 1e9) => Array.from({ length: count[1] }, (_, k) => k).filter((k) => !taken(k, t) && far(place(k), [x, y]) < most).sort((a, b) => far(place(a), [x, y]) - far(place(b), [x, y]))[0] ?? null;
    const first = (t) => t.to ?? near(t, home(t));
    for (const t of grips) {
      t.handle = stage.handle({
        at: () => t.at, to: (x, y) => { t.at = [x, y]; t.free = moved = true; },
        axes: [{ label: `Child ${t.i + 1}`, min: 0, max: 1, step: 1, get: () => (t.to === null ? 0 : 1), say: (v) => (v ? 'Has an apple' : 'Has no apple'),
          set: (v) => { const k = first(t); moved = true; t.free = v > 0 && v < 1 && k !== null; if (t.free) t.at = mixed(home(t), place(k), v); else t.to = v >= 1 ? k : null; } }],
      });
      const touch = t.touch = stage.parts.at(-1).box;
      let from, was;
      touch.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; was = t.to; });
      touch.addEventListener('pointerup', (e) => { if (from && far(from, [e.clientX, e.clientY]) < 9) { moved = true; t.to = null; t.to = was === null ? near(t, home(t)) : null; stage.update(); } from = null; });
    }
    const all = () => kids().filter((t) => t.to !== null).length === Math.min(...count);
    const fill = (on) => { moved = false; for (const t of grips) Object.assign(t.touch.style, count[0] > 3 ? { width: `${84 / 3.6}%`, marginLeft: `${-42 / 3.6}%` } : { width: '', marginLeft: '' }); for (const t of grips) Object.assign(t, { to: on && t.i < Math.min(...count) ? t.i : null, free: false }); };
    fill(joined);
    stage.drawn(() => {
      for (const t of grips) {
        if (t.free && !stage.held) { t.free = false; t.to = null; t.to = near(t, t.at, 62); }
        if (!t.free) t.at = t.to === null ? home(t) : place(t.to);
        t.handle.show(t.i < count[0]);
      }
      svg.clear();
      const over = all() && !stage.held;
      svg.add('rect', { x: 0, y: 96, width: 360, height: 14, rx: 7, style: flat('ground') });
      svg.add('rect', { x: 0, y: LOW - 42, width: 360, height: 82, rx: 20, style: `fill:${PAINT.face};stroke:${PAINT.soft};stroke-width:2` });
      for (const t of kids()) child(svg.group({ transform: `translate(${across(count[0], t.i)} 24) scale(1.35)` }), 0, 0, { who: t.i, color: ['cloth', 'info', 'sun', 'wall'][t.i] });
      for (let k = 0; k < count[1]; k++) {
        if (over && !taken(k)) svg.add('circle', { cx: place(k)[0], cy: LOW, r: 33, style: `fill:${art.MIX('warn', 24)};${line('sun', 4)}` });
        apple(svg, ...place(k), R);
      }
      for (const t of kids()) {
        const [x, y] = home(t), [ax, ay] = t.at, on = !t.free && t.to !== null;
        if (over && t.to === null) { svg.add('line', { x1: x, y1: 112, x2: x, y2: 128, style: line('pale', 5) }); ring(svg, x, y + 14, R, 'pale'); continue; } // the apple that isn't there
        svg.add('line', { x1: x, y1: 112, x2: ax, y2: on ? ay - 25 : ay, style: line('accent', 6) });
        svg.add('circle', { cx: x, cy: 112, r: 5, style: flat('accent') });
        if (on) { svg.add('circle', { cx: ax, cy: ay - 23, r: 7, style: flat('accent') }); continue; }
        svg.add('circle', { cx: ax, cy: ay, r: 24, class: `halo e${!moved && t === kids().find((u) => u.to === null) ? ' here' : ''}` });
        svg.add('circle', { cx: ax, cy: ay, r: 15, class: 'grip e' });
      }
      const t = kids().find((u) => u.to === null);
      if (goal?.mark && !moved && t) way(svg, home(t), place(t.i));
    });
    return tasks(goals, stage, {
      begin(g) { goal = g; count = [g.children, g.apples]; fill(false); }, show() { fill(false); },
      reached: all, solve: () => { for (const t of kids()) t.to ??= near(t, home(t)); },
    });
  },

  // A row of five and single apples into a box for ten. rows: how many rows of five there are to take. goals: { <check>: { make, rows, singles, from: [rows, singles], mark } }
  box(stage, { rows = 1, singles = 4, from = [1, 2], goals = {} }) {
    const svg = stage.svg(360, 346, 'A box with ten places, and apples'), R = 25, [W, H] = [66, 62], [X, Y] = [15, 9];
    let goal = null, have = [rows, singles], help = false;
    const list = () => things.all.filter((t) => t.on).sort((a, b) => a.turn - b.turn), size = (l) => l.reduce((s, t) => s + t.size, 0);
    const before = (t) => { const l = list(), fives = l.filter((u) => u.size === 5); return t.size === 5 ? fives.indexOf(t) * 5 : fives.length * 5 + l.filter((u) => u.size === 1).indexOf(t); };
    const middle = (t, i) => { const [x, y] = PLACE(i, W, H); return [X + (t.size === 5 ? W * 2.5 : x), Y + y]; };
    let turn = 0;
    const put = (t, on) => { if (on && !t.on) { if (size(list()) + t.size > 10) return; t.turn = ++turn; } t.on = on; };
    const things = carried(stage, { goal: (t) => (t.on ? middle(t, before(t)) : t.home), over: (t) => t.at[1] < 145, put,
      slot: (t) => (t.on ? middle(t, before(t)) : middle(t, t.size === 5 ? list().filter((u) => u.size === 5).length * 5 : size(list()))) });
    for (let i = 0; i < 2; i++) things.add({ size: 5, i, home: [180, 182 + i * 76] }, 'A row of 5 apples', ['Under the box', 'In the box'], 330);
    for (let i = 0; i < 4; i++) things.add({ size: 1, i, home: [34 + i * 66, 274] }, `Apple ${i + 1}`, ['Under the box', 'In the box'], 66); // no wider than its place, so that a finger takes the apple it is on
    const there = (t) => t.i < have[t.size === 5 ? 0 : 1];
    const fill = ([a, b]) => { turn = 0; for (const t of things.all) t.on = false; for (const t of things.all) put(t, t.i < (t.size === 5 ? a : b)); things.jump(); };
    fill(from);
    stage.drawn(() => {
      things.settle();
      const l = list(), n = size(l), yes = goal && !stage.held && n === goal.make;
      svg.clear();
      box(svg, X, Y, W, H);
      if (goal && (goal.mark || help)) for (let i = n; i < goal.make; i++) { const [x, y] = PLACE(i, W, H); ring(svg, X + x, Y + y, R - 3, 'sun'); }
      if (have[1]) card(svg, 311, 280, goal ? goal.make : n, { yes, goal, rows: true });
      const first = yes ? null : things.all.find((t) => there(t) && !t.on && (!goal || t.size <= goal.make - n));
      for (const t of [...things.all].sort((a, b) => a.free - b.free || b.size - a.size)) {
        t.handle.show(there(t));
        if (!there(t)) continue;
        const [x, y] = t.at;
        if (t.size === 5) {
          svg.add('rect', { x: x - 163, y: y - 29, width: 326, height: 58, rx: 14, style: `fill:${PAINT.rim};stroke:${PAINT.wood};stroke-width:3` });
          if (t === first && !things.moved && !stage.held) svg.add('rect', { x: x - 169, y: y - 35, width: 338, height: 70, rx: 20, class: 'halo here e' });
          for (let k = 0; k < 5; k++) apple(svg, x + (k - 2) * W, y + 2, R - 2);
        } else {
          if (t === first && !things.moved && !stage.held && goal) halo(svg, t.at, 34);
          apple(svg, x, y + 2, R, t.on && !t.free && l.some((u) => u.size === 5) ? before(t) + 1 : 0);
        }
      }
      if (goal?.mark && first?.size === 5 && !things.moved && !stage.held) way(svg, [180, 170], [180, n ? 100 : 40], STRAW);
    });
    return tasks(goals, stage, {
      begin(g) { goal = g; have = [g.rows ?? 1, g.singles ?? 4]; help = false; fill(g.from ?? [0, 0]); },
      show() { help = true; fill(goal.from ?? [0, 0]); },
      reached: (g) => size(list()) === g.make,
      solve(g) { things.moved = true; const r = Math.min(have[0], Math.floor(g.make / 5)), s = g.make - r * 5; for (const t of things.all) t.on = false; for (const t of things.all) if (t.i < (t.size === 5 ? r : s)) put(t, true); },
    });
  },

  // Steps, each one block higher than the one before, and a child that a finger leads up and down. goals: { <check>: { at, from, mark, flag, near } }
  stairs(stage, { start = 4, who = 2, goals = {} }) {
    const svg = stage.svg(360, 346, 'Stairs of blocks with the numbers 1 to 10, and a child on them');
    let v = start, goal = null, moved = false, help = false;
    const X = (n) => 10 + (n - 0.5) * 34, top = (n) => 312 - n * 22;
    /** The feet: on a step, or over the edge between two. */
    const feet = (n) => { const low = Math.floor(n), p = n - low; return [X(n), p ? top(low) + (top(low + 1) - top(low)) * p - Math.sin(Math.PI * p) * 12 : top(low)]; };
    const middle = () => { const [x, y] = feet(v); return [x, y - 34]; };
    stage.drawn(() => {
      if (!stage.held) v = Math.round(v);
      const n = Math.round(v), yes = goal && !stage.held && v === goal.at;
      svg.clear();
      for (let k = 1; k <= 10; k++) {
        for (let b = 1; b <= k; b++) svg.add('rect', { x: X(k) - 16, y: top(b) + 1, width: 32, height: 20, rx: 5, style: k === n ? flat(b === k ? 'accent' : 'info') : flat(k < n ? 'day' : 'soft') });
        svg.add('text', { x: X(k), y: 337, class: 'middle', style: `font-size:${k === n ? 26 : 18}px;font-weight:${k === n ? 700 : 500};stroke:none;fill:${k === n ? 'var(--accent)' : 'var(--text)'}` }, k);
      }
      svg.add('rect', { x: 14, y: 14, width: 104, height: 84, rx: 18, style: `fill:${yes ? art.MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : PAINT.soft};stroke-width:2.5` });
      number(svg, 66, 56, n, 60);
      if (goal?.flag) { const x = X(goal.at) + 14, y = top(goal.at); svg.add('path', { d: `M${x} ${y}V${y - 88}`, style: line('wood', 4) }); svg.add('path', { d: `M${x - 2} ${y - 90}V${y - 66}L${x - 34} ${y - 78}Z`, style: flat('sun') }); }
      const [x, y] = feet(v);
      if (goal && (goal.mark || help) && !moved) {
        const from = help ? goal.near ?? goal.from : goal.from, up = goal.at > from, [fx, fy] = feet(from), [tx, ty] = feet(goal.at), s = up ? 1 : -1;
        svg.add('rect', { x: X(goal.at) - 16, y: ty + 1, width: 32, height: 20, rx: 5, style: `fill:none;${line('accent', 3)};stroke-dasharray:4 5` });
        // Beside the child that stands there, or over the step it starts from.
        const high = from === v ? 82 : 20, d = `M${fx + s * 2} ${fy - high}Q${tx + s * 2} ${Math.min(fy, ty) - high - 16} ${tx + s * 5} ${ty - 22}`;
        svg.add('path', { d, style: `${line('accent', 4)};stroke-dasharray:1 9` });
        svg.add('path', { d: `M${tx + s * 5} ${ty - 4}l-9 -15h18Z`, style: `fill:var(--accent);${line('accent', 1)}` });
      }
      svg.add('circle', { cx: x, cy: y - 34, r: 41, class: `halo e${moved ? '' : ' here'}` });
      child(svg.group({ transform: `translate(${round(x, 1)} ${round(y - 53, 1)}) scale(.94)` }), 0, 0, { who, color: 'sun', arms: yes || stage.held ? -10 : 12 });
    });
    stage.handle({
      at: middle, to: (x) => { v = limit((x - 10) / 34 + 0.5, 1, 10); moved = true; },
      axes: [{ label: 'The step', min: 1, max: 10, step: 1, get: () => v, set: (n) => { v = n; moved = true; } }],
    });
    stage.tap((x, y) => { if (y > 100 && x > 10 && x < 350) { v = limit(Math.floor((x - 10) / 34) + 1, 1, 10); moved = true; stage.update(); } });
    const set = (g) => { v = g.from; moved = false; };
    return tasks(goals, stage, { begin(g) { goal = g; help = false; set(g); }, show() { help = true; set(goal); }, reached: (g) => v === g.at, solve: (g) => { v = g.at; moved = true; } });
  },
};
visual('first-count', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'basket', count, numbers } · { show: 'row', count } · { show: 'pairs', children, apples } · { show: 'rows' }, five apples close together over four pears ·
// { show: 'apple' | 'pear' } · { show: 'box', count, numbers } · { show: 'tower', count, of: how high the tallest beside it is } · { show: 'steps' }
visual('first-count-picture', (stage, o) => {
  const svg = stage.svg(...{ basket: [180, 130], row: [240, 70], pairs: [180, 176], rows: [260, 140], apple: [120, 90], pear: [120, 90], box: [190, 92], tower: [120, 10 + 24 * (o.of ?? 5)], steps: [200, 140] }[o.show]);
  if (o.show === 'basket') {
    basket(svg, 90, 4, 166, 98);
    for (let i = 0; i < o.count; i++) apple(svg, 90 + FIVE[i][0] * 38, 54 + FIVE[i][1] * 24, 18, o.numbers ? i + 1 : 0, i + 1 === o.count);
  } else if (o.show === 'row') for (let i = 0; i < o.count; i++) apple(svg, 120 + (i - (o.count - 1) / 2) * 66, 38, 25);
  else if (o.show === 'pairs') {
    const at = (n, i) => 90 + (i - (n - 1) / 2) * (n > 3 ? 44 : 56);
    // What is over is on the left: the mark of the right picture comes on the right.
    const none = Math.max(0, o.children - o.apples), over = Math.max(0, o.apples - o.children);
    for (let i = 0; i < Math.min(o.children, o.apples); i++) svg.add('line', { x1: at(o.children, i + none), y1: 74, x2: at(o.apples, i + over), y2: 132, style: line('accent', 5) });
    for (let i = 0; i < o.children; i++) child(svg, at(o.children, i), 16, { who: i, color: ['cloth', 'info', 'sun', 'wall'][i] });
    for (let i = 0; i < o.apples; i++) {
      if (i < over) svg.add('circle', { cx: at(o.apples, i), cy: 150, r: 22, style: `fill:${art.MIX('warn', 24)};${line('sun', 3)}` });
      apple(svg, at(o.apples, i), 151, 17);
    }
    for (let i = 0; i < none; i++) ring(svg, at(o.children, i), 104, 17);
  } else if (o.show === 'rows') {
    for (let i = 0; i < 5; i++) apple(svg, 130 + (i - 2) * 37, 36, 17);
    for (let i = 0; i < 4; i++) pear(svg, 130 + (i - 1.5) * 72, 106, 18);
  } else if (o.show === 'apple') apple(svg, 60, 50, 32);
  else if (o.show === 'pear') pear(svg, 60, 49, 32);
  else if (o.show === 'box') {
    box(svg, 10, 9, 34, 37);
    for (let i = 0; i < o.count; i++) { const [x, y] = PLACE(i, 34, 37); apple(svg, 10 + x, 10.5 + y, 14, o.numbers && i > 4 ? i + 1 : 0); }
  } else if (o.show === 'tower') for (let b = 0; b < o.count; b++) svg.add('rect', { x: 35, y: 24 * ((o.of ?? 5) - 1 - b) + 6, width: 50, height: 22, rx: 6, style: flat(b === o.count - 1 ? 'accent' : 'info') });
  else {
    for (let k = 0; k < 4; k++) for (let b = 0; b <= k; b++) svg.add('rect', { x: 20 + k * 42, y: 128 - b * 19, width: 38, height: 17, rx: 5, style: flat(k > 1 ? 'soft' : b === k ? 'accent' : 'info') });
    child(svg, 81, 52, { who: 2, color: 'sun' });
    for (const [x, from, to] of [[39, 74, 106], [125, 84, 48]]) { const a = svg.arrow(); a.to(x, from, x, to, 15); svg.set(a.line, { style: line('accent', 5) }); svg.set(a.head, { style: `fill:var(--accent);${line('accent', 1)}` }); }
  }
});
