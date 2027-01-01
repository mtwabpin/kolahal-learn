// Coins for small children: made-up coins of 1, 2, 5 and 10. A coin is changed, a price is paid, a few coins fill a bar, change is given, who has enough.
// 'first-coins' is what moves, { play: 'swap' | 'pay' | 'few' | 'back' | 'enough' }; 'first-coins-picture' draws pictures to choose from.
const { PAINT, flat, line, child, number } = art;
const DARK = art.MIX('text', 8, '#15152b'), LIGHT = '#fffdf8', RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', YELLOW = 'color-mix(in srgb, var(--warn) 40%, #f0b23c)', BLUE = 'color-mix(in srgb, var(--info) 45%, #2f6f9f)';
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
// ---- Coins and things to buy ----

/** How large a coin is, its color and its edge. */
const COIN = { 1: [21, '#c98a5c', '#8a5233'], 2: [23, '#b9bfcb', '#747c8f'], 5: [26, '#e3b64a', '#9c7320'], 10: [29, '#f2cf63', '#b0584a'] };
const sum = (list) => list.reduce((a, b) => a + b, 0);
/** A coin of [v] with its middle at [x], [y]. blank: without its number, for one under another. Around its edge are as many dots as it is worth. */
function coin(g, x, y, v, k = 1, blank = false) {
  const [r, color, edge] = COIN[v], a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(k, 3)})` });
  a.add('circle', { r, style: `fill:${edge};stroke:none` });
  a.add('circle', { r: r - (v === 10 ? 7.5 : 6), style: `fill:${color};stroke:none` });
  for (let i = 0; i < v; i++) { const [x1, y1] = art.spot(0, 0, r - (v === 10 ? 3.8 : 3), i / v); a.add('circle', { cx: round(x1, 1), cy: round(y1, 1), r: 1.9, style: `fill:${LIGHT};stroke:none` }); }
  if (!blank) a.add('text', { y: r * 0.33, class: 'middle', style: `font-size:${round(r * (v === 10 ? 0.88 : 1.02), 1)}px;font-weight:700;stroke:none;fill:#2a2030` }, v);
}
/** Things to buy, each about 64 by 64 with its middle at 0, 0. */
const GOODS = {
  ball(g) { g.add('circle', { r: 29, style: `fill:${RED};stroke:none` }); g.add('path', { d: 'M-28 -7Q0 12 28 -7M-20 21Q0 2 20 21', style: `stroke:${LIGHT};stroke-width:6;fill:none` }); },
  boat(g) {
    g.add('path', { d: 'M-3 6V-32', style: line('wood', 4) });
    g.add('path', { d: 'M1 -30L26 2H1Z', style: `fill:${LIGHT};stroke:${PAINT.pale};stroke-width:1.5` });
    g.add('path', { d: 'M-7 -22L-25 2H-7Z', style: `fill:${YELLOW};stroke:none` });
    g.add('path', { d: 'M-34 8H34Q28 28 16 29H-16Q-28 28 -34 8Z', style: `fill:${BLUE};stroke:none` });
  },
  kite(g) {
    g.add('path', { d: 'M0 14Q12 22 2 28T6 38', style: `stroke:${LEAF};stroke-width:3;fill:none` });
    for (const [d, c] of [['M0 -34L-24 -8H0Z', RED], ['M0 -34L24 -8H0Z', YELLOW], ['M-24 -8L0 20V-8Z', BLUE], ['M24 -8L0 20V-8Z', LEAF]]) g.add('path', { d, style: `fill:${c};stroke:none` });
  },
  car(g) {
    g.add('path', { d: 'M-34 14V2Q-34 -5 -24 -6L-14 -21Q-12 -24 -8 -24H10Q14 -24 17 -20L26 -6Q34 -4 34 4V14Z', style: `fill:${RED};stroke:none` });
    g.add('path', { d: 'M-15 -7L-8 -18H-1V-7ZM4 -7V-18H10L18 -7Z', style: flat('day') });
    for (const x of [-18, 18]) { g.add('circle', { cx: x, cy: 15, r: 9.5, style: `fill:${DARK};stroke:none` }); g.add('circle', { cx: x, cy: 15, r: 4, style: `fill:${LIGHT};stroke:none` }); }
  },
};
/** A price on a tag, with its middle at [x], [y]. */
function tag(g, x, y, n) {
  g.add('path', { d: `M${x - 32} ${y}L${x - 19} ${y - 18}H${x + 27}V${y + 18}H${x - 19}Z`, style: `fill:${LIGHT};stroke:var(--accent);stroke-width:3;stroke-linejoin:round` });
  g.add('circle', { cx: x - 21, cy: y, r: 3, style: 'fill:var(--accent);stroke:none' });
  g.add('text', { x: x + 5, y: y + 10, class: 'middle', style: 'font-size:28px;font-weight:700;stroke:none;fill:#2a2030' }, n);
}
const goods = (g, name, x, y, k = 1) => GOODS[name](g.group({ transform: `translate(${x} ${y}) scale(${k})` }));
/** A card with a number: with a dashed edge until it is what it should be. */
function card(g, x, y, n, yes, w = 76, h = 64) {
  g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 16, style: `fill:${yes ? art.MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:2.5${yes ? '' : ';stroke-dasharray:6 6'}` });
  number(g, x, y, n, 42);
}
const panel = (g, x, y, w, h, color = 'face') => g.add('rect', { x, y, width: w, height: h, rx: 20, style: flat(color) });
/** The place of one of [n] in a row around [x], not more than [wide] in all. */
const inRow = (x, n, i, gap, wide) => x + (i - (n - 1) / 2) * Math.min(gap, wide / Math.max(1, n - 1));
const SAY = (v) => `A coin of ${v}`;

// ---- A box that changes coins ----

// goals: { <check>: { give: coins to put in, get: what comes out, mark } }
function swap(stage, { give = [5], get = [1, 1, 1, 1, 1], goals = {} }) {
  const svg = stage.svg(360, 312, 'A box that changes coins'), things = movers(stage), TOP = 38, BOX = 146, OUT = 268;
  let goal = { give, get }, inside = new Set();
  const all = () => inside.size === goal.give.length;
  for (let i = 0; i < 5; i++) {
    const t = { i, size: 70, room: [24, 24, 336, 220], rest: () => (inside.has(i) ? [180, BOX] : [inRow(180, goal.give.length, i, 66, 272), TOP]), drop: (x, y) => { if (y > 84) inside.add(i); }, tap: () => inside.add(i),
      keys: { label: `Coin ${i + 1}`, min: 0, max: 1, get: () => (inside.has(i) ? 1 : 0), set: (v) => { if (v) inside.add(i); else if (!all()) inside.delete(i); }, say: (v) => (v ? 'In the box' : 'Above the box') } };
    things.add(t);
  }
  const outs = Array.from({ length: 10 }, (_, i) => things.add({ rest: () => (all() && i < goal.get.length ? [inRow(180, goal.get.length, i, 64, 280), OUT] : [180, BOX + 20]) }));
  stage.drawn(() => {
    things.settle();
    const rest = things.all.slice(0, 5).filter((t) => t.i < goal.give.length && !inside.has(t.i));
    svg.clear();
    panel(svg, 0, 230, 360, 78);
    if (all()) outs.slice(0, goal.get.length).forEach((t, i) => { if (t.p[1] > BOX + 24) coin(svg, ...t.p, goal.get[i], 1.15); });
    // The box: a slot above, a light for each that it is worth, and a way out below.
    svg.add('path', { d: 'M124 92H236L214 116H146Z', style: flat('wood') });
    svg.add('rect', { x: 84, y: 110, width: 192, height: 92, rx: 20, style: `fill:${BLUE};stroke:none` });
    svg.add('path', { d: 'M136 200H224L238 226H122Z', style: flat('wood') });
    const n = sum(goal.give), have = sum([...inside].map((i) => goal.give[i])), line_ = n > 5 ? 5 : n;
    for (let i = 0; i < n; i++) svg.add('circle', { cx: 180 + (i % 5 - (line_ - 1) / 2) * 32, cy: (n > 5 ? 141 : 156) + Math.floor(i / 5) * 30, r: 11, style: i < have ? flat('sun') : `fill:${DARK};fill-opacity:.35;stroke:none` });
    if (rest.length && !stage.held) halo(svg, rest[0].rest(), 33, !things.moved);
    if (rest.length && !things.moved && !stage.held) dotted(svg, [rest[0].p[0], TOP], [180, 106], [34, 0]);
    for (const t of things.all.slice(0, 5)) {
      const on = t.i < goal.give.length && !inside.has(t.i);
      t.handle.show(on);
      if (on) coin(svg, ...t.p, goal.give[t.i], 1.15);
    }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; inside = new Set(); things.jump(); }, show() { things.moved = false; }, reached: all,
    solve(g) { things.moved = true; g.give.forEach((_, i) => inside.add(i)); },
    async film(f, g) { for (let i = 0; i < g.give.length; i++) await f.move(things.all[i].rest(), [180, 130], 0.7); await f.wait(0.5); },
  });
}

// ---- Paying ----

// goals: { <check>: { thing, price, purse: the coins there are, 6 at most } }
function pay(stage, { thing = 'ball', price = 4, purse = [1, 2, 5, 1, 2], goals = {} }) {
  const svg = stage.svg(360, 312, 'A thing with its price, and coins to pay'), things = movers(stage), MAT = 158, LOW = 268;
  let goal = { thing, price, purse }, mat = [];
  const has = () => sum(mat.map((i) => goal.purse[i]));
  const put = (i, on) => { mat = mat.filter((j) => j !== i); if (on) mat.push(i); };
  for (let i = 0; i < 6; i++) {
    things.add({ i, size: 62, rest: () => (mat.includes(i) ? [inRow(180, mat.length, mat.indexOf(i), 62, 290), MAT] : [inRow(180, goal.purse.length, i, 62, 290), LOW]), drop: (x, y) => { put(i, y < 214); }, tap: () => { put(i, !mat.includes(i)); },
      keys: { label: `Coin ${i + 1}`, min: 0, max: 1, get: () => (mat.includes(i) ? 1 : 0), set: (v) => put(i, v > 0), say: (v) => `${SAY(goal.purse[i] ?? 1)}, ${v ? 'paid' : 'in your hand'}` } });
  }
  const reached = (g) => has() === g.price;
  stage.drawn(() => {
    things.settle();
    const now = has(), yes = now === goal.price, still = !stage.held;
    svg.clear();
    goods(svg, goal.thing, 62, 54, 1.25);
    tag(svg, 152, 54, goal.price);
    card(svg, 290, 52, now, yes);
    svg.add('path', { d: yes ? 'M206 46h26M206 62h26' : now > goal.price ? 'M208 42L230 54L208 66' : 'M230 42L208 54L230 66', style: `${line(yes ? 'good' : 'pale', 6)};fill:none;stroke-linecap:round;stroke-linejoin:round`, transform: yes || !now ? null : 'translate(438 0) scale(-1 1)', opacity: now ? 1 : 0 });
    svg.add('rect', { x: 4, y: 106, width: 352, height: 104, rx: 22, style: `fill:${art.MIX('good', 20)};stroke:${now ? 'none' : 'var(--accent)'};stroke-width:3;stroke-dasharray:7 7` });
    panel(svg, 0, 226, 360, 84);
    const mine = things.all.filter((t) => t.i < goal.purse.length), first = mine.find((t) => !mat.includes(t.i));
    if (!things.moved && still && first) { halo(svg, first.p, 31); dotted(svg, first.p, [first.p[0] + 24, 172], [34, 0]); }
    // Too much: one of them has to come back.
    if (now > goal.price && still) { const t = mine.find((u) => u.i === mat.at(-1)), [x, y] = t.rest(); halo(svg, [x, y], 31); dotted(svg, [x, y], [x, 236], [34, 0]); }
    for (const t of things.all) { const on = t.i < goal.purse.length; t.handle.show(on); if (on && !t.free) coin(svg, ...t.p, goal.purse[t.i], 1.05); }
    for (const t of mine) if (t.free) coin(svg, ...t.p, goal.purse[t.i], 1.2);
  });
  /** Coins of the purse that make the price: the largest first. */
  const exact = (g) => { let left = g.price; return g.purse.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).filter(([v]) => v <= left && (left -= v) >= 0).map(([, i]) => i); };
  return tasks(goals, stage, {
    begin(g) { goal = g; mat = []; things.jump(); }, show() { things.moved = false; }, reached,
    solve(g) { things.moved = true; mat = exact(g); },
    async film(f, g) { for (const i of mat) put(i, false); for (const i of exact(g)) await f.move(things.all[i].rest(), [180, MAT], 0.9); },
  });
}

// ---- Few coins ----

// goals: { <check>: { price, slots: how many coins, the fewest that make the price } }. Each coin is as long as it is worth, in a bar as long as the price.
function few(stage, { price = 8, slots = 3, goals = {} }) {
  const svg = stage.svg(360, 312, 'A bar to fill, and coins'), things = movers(stage), UNIT = 22, BAR = 128, TOP = 44, LOW = 262, KINDS = [1, 2, 5];
  let goal = { price, slots }, held = [null, null, null];
  const slotX = (i) => inRow(180, goal.slots, i, 78, 240), full = () => held.slice(0, goal.slots);
  const now = () => sum(full().map((v) => v ?? 0));
  const into = (v, x, from = -1) => {
    // To the free place that is nearest, or in place of the nearest one.
    const near = (list) => list.toSorted((a, b) => Math.abs(slotX(a) - x) - Math.abs(slotX(b) - x))[0], all = [...Array(goal.slots).keys()], free = all.filter((i) => held[i] === null || i === from), to = free.length ? near(free) : near(all);
    if (from >= 0) held[from] = null;
    held[to] = v;
  };
  KINDS.forEach((v, i) => things.add({ kind: v, size: 84, room: [24, 30, 336, 282], rest: () => [180 + (i - 1) * 104, LOW], drop: (x, y) => { if (y < 210) into(v, x); }, tap: () => into(v, 180),
    keys: { label: SAY(v), min: 0, max: 1, get: () => (full().includes(v) ? 1 : 0), set: (on) => { if (on) into(v, 180); else { const k = held.lastIndexOf(v); if (k >= 0) held[k] = null; } }, say: (on) => (on ? 'In the bar' : 'Not in the bar') } }));
  for (let i = 0; i < 3; i++) things.add({ slot: i, size: 72, room: [24, 30, 336, 282], rest: () => [slotX(i), TOP], drop: (x, y) => { const v = held[i]; if (v === null) return; if (y > 190) held[i] = null; else into(v, x, i); }, tap: () => { held[i] = null; },
    keys: { label: `Place ${i + 1}`, min: 0, max: 1, get: () => (held[i] === null ? 0 : 1), set: (v) => { if (!v) held[i] = null; }, say: () => (held[i] === null ? 'Empty' : SAY(held[i])) } });
  const reached = (g) => now() === g.price;
  const best = (g) => { let left = g.price; const out = []; while (left > 0 && out.length < 9) { const v = KINDS.findLast((k) => k <= left); out.push(v); left -= v; } return out; };
  stage.drawn(() => {
    // A coin that was let go is at once back in its heap, so there is always another one.
    things.settle();
    for (const t of things.all) if (!t.free) t.p = t.rest();
    const n = now(), yes = n === goal.price, still = !stage.held, used = full().filter((v) => v !== null).length;
    svg.clear();
    for (let i = 0; i < goal.slots; i++) svg.add('circle', { cx: slotX(i), cy: TOP, r: 33, style: `fill:${PAINT.face};stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:3;${yes ? '' : 'stroke-dasharray:7 7'}` });
    // Where to begin: the largest coin that fits. The way from the 5 goes past the numbers of the bar.
    const first = things.all[KINDS.indexOf(best(goal)[0])];
    if (!things.moved && still && first.kind === 5) dotted(svg, first.p, [slotX(goal.slots - 1) + 35, TOP + 16], [42, 0]);
    // The bar: as long as the price, and each coin as long as it is worth.
    const from = Math.min(180 - goal.price * UNIT / 2, 345 - goal.slots * 5 * UNIT), h = 52;
    svg.add('rect', { x: from, y: BAR - h / 2, width: goal.price * UNIT, height: h, rx: 8, style: flat('soft') });
    let x = from;
    for (const v of full()) {
      if (v === null) continue;
      const [, color, edge] = COIN[v];
      svg.add('rect', { x: x + 1.5, y: BAR - h / 2 + 4, width: v * UNIT - 3, height: h - 8, rx: 7, style: `fill:${color};stroke:${edge};stroke-width:2.5` });
      for (let k = 1; k < v; k++) svg.add('path', { d: `M${x + k * UNIT} ${BAR - h / 2 + 10}v${h - 20}`, style: `stroke:${edge};stroke-width:1.5;stroke-opacity:.5` });
      svg.add('text', { x: x + v * UNIT / 2, y: BAR + 8, class: 'middle', style: 'font-size:22px;font-weight:700;stroke:none;fill:#2a2030' }, v);
      x += v * UNIT;
    }
    svg.add('rect', { x: from, y: BAR - h / 2, width: goal.price * UNIT, height: h, rx: 8, style: `fill:none;stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:3.5` });
    for (let k = 1; k <= goal.price; k++) svg.add('text', { x: from + (k - 0.5) * UNIT, y: BAR + 46, class: 'middle', style: `font-size:16px;font-weight:${k === goal.price ? 700 : 500};stroke:none;fill:${k === goal.price ? 'var(--accent)' : 'var(--text)'}` }, k);
    panel(svg, 0, 212, 360, 98);
    for (const t of things.all) {
      if (t.kind) {
        for (const dx of [7, 3.5]) coin(svg, t.rest()[0] + dx, LOW - dx, t.kind, 1.35, true);
        if (!t.free) coin(svg, t.rest()[0], LOW, t.kind, 1.35);
      } else { const on = t.slot < goal.slots && held[t.slot] !== null; t.handle.show(on); if (on && !t.free) coin(svg, ...t.p, held[t.slot], 1.1); }
    }
    if (!things.moved && still) halo(svg, first.p, 40);
    // All places are taken, and the bar isn't right: one has to go back.
    if (used === goal.slots && !yes && still) for (let i = 0; i < goal.slots; i++) halo(svg, [slotX(i), TOP], 31);
    for (const t of things.all) if (t.free) coin(svg, ...t.p, t.kind ?? held[t.slot] ?? 1, 1.35);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; held = [null, null, null]; things.jump(); }, show() { things.moved = false; }, reached,
    solve(g) { things.moved = true; held = [...best(g), null, null, null].slice(0, 3); },
    async film(f, g) { held = [null, null, null]; for (const [i, v] of best(g).entries()) await f.move(things.all.find((t) => t.kind === v).rest(), [slotX(i), TOP], 1); },
  });
}

// ---- Giving back ----

// goals: { <check>: { thing, price, paid: one coin } }
function back(stage, { thing = 'kite', price = 7, paid = 10, goals = {} }) {
  const svg = stage.svg(360, 312, 'A shop: a thing, a coin that was paid, and a row of numbers'), things = movers(stage), KINDS = [1, 2, 5], LOW = 270, ROW = 200, X = (v) => 20 + (v - 0.5) * 32, PLATE = [214, 60];
  let goal = { thing, price, paid }, given = [], past = null;
  const at = () => goal.price + sum(given);
  const give = (v) => { if (at() === goal.paid) return; if (at() + v > goal.paid) past = v; else { given.push(v); past = null; } };
  KINDS.forEach((v, i) => things.add({ kind: v, size: 84, room: [24, 24, 336, 288], rest: () => [180 + (i - 1) * 104, LOW], drop: (x, y) => { if (y < 226) give(v); }, tap: () => give(v),
    keys: { label: SAY(v), min: 0, max: 9, get: () => given.filter((k) => k === v).length, set: (n) => { const have = given.filter((k) => k === v).length; if (n > have) give(v); else if (n < have) { given.splice(given.lastIndexOf(v), 1); past = null; } }, say: (n) => `${n} given back` } }));
  const reached = (g) => at() === g.paid;
  const best = (g) => { let left = g.paid - g.price; const out = []; while (left > 0) { const v = KINDS.findLast((k) => k <= left); out.push(v); left -= v; } return out; };
  const jump = (a, b, color, dashed) => {
    const [x, u] = [X(a), X(b)], h = Math.min(50, 24 + (b - a) * 7), out = u > 352, end = Math.min(u, 352);
    svg.add('path', { d: `M${x} ${ROW - 18}Q${(x + end) / 2} ${ROW - 18 - h * 1.4} ${end} ${out ? ROW - 40 : ROW - 20}`, style: `stroke:${color};stroke-width:5;fill:none;stroke-linecap:round${dashed ? ';stroke-dasharray:1 10' : ''}` });
  };
  stage.drawn(() => {
    things.settle();
    for (const t of things.all) if (!t.free) t.p = t.rest();
    const now = at(), yes = now === goal.paid, still = !stage.held;
    svg.clear();
    goods(svg, goal.thing, 42, 40, 1);
    tag(svg, 46, 98, goal.price);
    // What was paid, and the plate for what goes back.
    coin(svg, 118, 58, goal.paid, 1.15);
    svg.add('ellipse', { cx: PLATE[0], cy: PLATE[1], rx: 54, ry: 38, style: `fill:${PAINT.face};stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:3;${yes ? '' : 'stroke-dasharray:7 7'}` });
    child(svg.group({ transform: 'translate(316 28) scale(1.45)' }), 0, 0, { who: 2, color: 'info', arms: 10 });
    heap(svg, given, ...PLATE, given.length > 4 ? 0.56 : given.length > 2 ? 0.68 : 0.85);
    if (!things.moved && still) dotted(svg, things.all[0].p, [PLATE[0] - 22, PLATE[1] + 42], [40, 0]);
    for (let v = 1; v <= 10; v++) {
      const own = v === goal.price, end = v === goal.paid, in_ = v > goal.price && v <= now;
      svg.add('rect', { x: X(v) - 14.5, y: ROW - 16, width: 29, height: 34, rx: 8, style: `fill:${in_ ? art.MIX('good', 40) : own ? art.MIX('accent', 50) : v > goal.paid ? 'none' : PAINT.soft};stroke:${end ? 'var(--good)' : own ? 'var(--accent)' : 'none'};stroke-width:3` });
      svg.add('text', { x: X(v), y: ROW + 8, class: 'middle', style: `font-size:19px;font-weight:${own || end ? 700 : 500};stroke:none;fill:${v > goal.paid ? 'var(--muted)' : 'var(--text)'}` }, v);
    }
    let from = goal.price;
    for (const v of given) { jump(from, from + v, 'var(--good)'); from += v; }
    if (past && still) jump(from, from + past, 'var(--warn)', true);
    panel(svg, 0, 230, 360, 80);
    if (!things.moved && still) halo(svg, things.all[0].p, 36);
    for (const t of things.all) {
      for (const dx of [7, 3.5]) coin(svg, t.rest()[0] + dx, LOW - dx, t.kind, 1.15, true);
      if (!t.free) coin(svg, t.rest()[0], LOW, t.kind, 1.15);
      t.handle.show(!yes);
    }
    for (const t of things.all) if (t.free) coin(svg, ...t.p, t.kind, 1.3);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; given = []; past = null; things.jump(); }, show() { things.moved = false; }, reached,
    solve(g) { things.moved = true; given = best(g); past = null; },
    async film(f, g) { given = []; for (const v of best(g)) await f.move(things.all.find((t) => t.kind === v).rest(), PLATE, 1.1); },
  });
}

// ---- Enough? ----

/** Coins in two rows at most, around [x]. */
function heap(g, list, x, y, k = 0.95) { const rows = list.length > 3 ? [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))] : [list]; rows.forEach((r, j) => r.forEach((v, i) => coin(g, inRow(x, r.length, i, 50 * k, 160), y + (j - (rows.length - 1) / 2) * 50 * k, v, k))); }
// goals: { <check>: { thing, price, left: coins, right: coins } }: one of the two has enough.
function enough(stage, { thing = 'boat', price = 6, left = [5, 2], right = [2, 2, 1], goals = {} }) {
  const svg = stage.svg(360, 312, 'Two children with coins, and a thing to buy'), things = movers(stage), XS = [90, 270];
  let goal = { thing, price, left, right }, who = -1, asked = false;
  const has = (k) => sum(k ? goal.right : goal.left), can = (k) => has(k) >= goal.price;
  const give = (k) => { who = k >= 0 && can(k) ? k : -1; if (k >= 0) asked = true; };
  const t = things.add({ size: 104, room: [44, 44, 316, 274], rest: () => (who < 0 ? [180, 264] : [XS[who] + (who ? -45 : 45), 66]), drop: (x, y) => give(y > 224 ? -1 : x < 180 ? 0 : 1),
    keys: { label: 'What to buy', min: 0, max: 2, get: () => who + 1, set: (v) => give(v - 1), say: (v) => ['In the shop', 'With the child on the left', 'With the child on the right'][v] } });
  // A tap on a child gives it the thing too.
  stage.tap((x, y) => { if (who < 0 && y < 222) { things.moved = true; give(x < 180 ? 0 : 1); stage.update(); } });
  stage.drawn(() => {
    things.settle();
    const still = !stage.held;
    svg.clear();
    XS.forEach((x, k) => {
      const mine = who === k;
      svg.add('rect', { x: x - 86, y: 4, width: 172, height: 214, rx: 20, style: `fill:${mine ? art.MIX('good', 22) : PAINT.face};stroke:${mine ? 'var(--good)' : 'none'};stroke-width:3` });
      child(svg.group({ transform: `translate(${x + (k ? 42 : -42)} 28) scale(1.35)` }), 0, 0, { who: k ? 3 : 1, color: k ? 'info' : 'cloth', arms: 12 });
      heap(svg, k ? goal.right : goal.left, x, 166, 0.95);
      // How much it is in all comes up when somebody was asked.
      if (asked && still && who !== k) number(svg, x + (k ? -40 : 40), 64, has(k), 40);
      if (mine && !t.free) number(svg, x + (k ? -45 : 45), 116, has(k), 30);
    });
    if (who < 0 && !things.moved && still) { halo(svg, t.p, 44); for (const s of [-1, 1]) dotted(svg, [180 + s * 44, 246], [180 + s * 92, 222], [0, 0]); }
    tag(svg, 268, 268, goal.price);
    goods(svg, goal.thing, ...t.p.map((v) => round(v, 1)), t.free ? 1.15 : who < 0 ? 1.05 : 0.85);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; who = -1; asked = false; things.jump(); }, show() { who = -1; things.moved = false; asked = true; }, reached: () => who >= 0,
    solve() { things.moved = true; give(can(0) ? 0 : 1); },
    film: (f) => f.move(t.rest(), [XS[can(0) ? 0 : 1], 120], 1.3),
  });
}

const PLAYS = { swap, pay, few, back, enough };
visual('first-coins', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'coins', list } · { show: 'price', thing, price } · { show: 'paid', thing, price, paid }
visual('first-coins-picture', (stage, o) => {
  const svg = stage.svg(o.show === 'paid' ? 240 : 160, 112);
  panel(svg, 0, 0, o.show === 'paid' ? 240 : 160, 112);
  if (o.show === 'coins') { heap(svg, o.list, 80, 56, o.list.length === 1 ? 1.5 : 0.95); return; }
  goods(svg, o.thing, 46, 56, 1);
  tag(svg, 122, 56, o.price);
  if (o.show === 'paid') coin(svg, 196, 56, o.paid, 1.2);
});
