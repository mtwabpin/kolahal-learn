// Where things are, for small children: in front and behind, between, left and right, my left and your left, a room from above.
// 'first-where-is-it' is what moves, { play: 'behind' | 'between' | 'hands' | 'around' | 'above' }; 'first-where-is-it-picture' draws pictures to choose from.
const { PAINT, flat, line, spot } = art;
const DARK = art.MIX('text', 8, '#15152b'), LIGHT = '#fffdf8', ORANGE = 'color-mix(in srgb, var(--warn) 25%, #e58a35)', PINK = 'color-mix(in srgb, var(--bad) 30%, #f0a0a8)', BROWN = 'color-mix(in srgb, var(--warn) 15%, #8a5a3a)', DEEP = 'color-mix(in srgb, var(--warn) 15%, #5f4030)', BEAR = 'color-mix(in srgb, var(--warn) 15%, #a8703f)';
const STRAW = 'color-mix(in srgb, var(--warn) 30%, #f0d9a8)', CRUST = 'color-mix(in srgb, var(--warn) 30%, #b57a3c)', CARD = 'color-mix(in srgb, var(--warn) 25%, #c99a63)', CARD_IN = 'color-mix(in srgb, var(--warn) 20%, #8f6a42)';
const YELLOW = 'color-mix(in srgb, var(--warn) 40%, #f0b23c)', RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', GREEN = 'color-mix(in srgb, var(--good) 35%, #6fae4e)', BLUE = 'color-mix(in srgb, var(--info) 45%, #2f6f9f)';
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
const shade = (g, x, y, w) => g.add('ellipse', { cx: x, cy: y, rx: w / 2, ry: w / 8, style: `fill:${DARK};fill-opacity:.16;stroke:none` });
/** A cat that sits and looks at you: its feet at [x], [y], about 62 by 100 times [size]. */
function cat(g, x, y, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  a.add('path', { d: 'M20 -8Q46 -4 42 -26Q40 -36 46 -42', style: `stroke:${ORANGE};stroke-width:9` });
  a.add('path', { d: 'M-24 -2C-28 -26 -18 -50 0 -50C18 -50 28 -26 24 -2Q0 4 -24 -2Z', style: `fill:${ORANGE};stroke:none` });
  a.add('path', { d: 'M-10 -2C-13 -20 -8 -38 0 -38C8 -38 13 -20 10 -2Z', style: `fill:${LIGHT};fill-opacity:.85;stroke:none` });
  for (const s of [-1, 1]) {
    a.add('ellipse', { cx: s * 12, cy: -3, rx: 9, ry: 5.5, style: `fill:${LIGHT};stroke:none` });
    a.add('path', { d: `M${s * 27} -66L${s * 24} -100L${s * 5} -87Z`, style: `fill:${ORANGE};stroke:${ORANGE};stroke-width:4` });
    a.add('path', { d: `M${s * 21} -84L${s * 21} -93L${s * 14} -88Z`, style: `fill:${PINK};stroke:${PINK};stroke-width:2` });
  }
  a.add('ellipse', { cx: 0, cy: -67, rx: 29, ry: 24, style: `fill:${ORANGE};stroke:none` });
  a.add('path', { d: 'M0 -90V-80M-7 -88V-81M7 -88V-81', style: `stroke:${BROWN};stroke-width:3.5` });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 11, cy: -69, r: 4, style: `fill:${DARK};stroke:none` }); a.add('path', { d: `M${s * 15} -58l${s * 15} -3M${s * 15} -55l${s * 15} 2`, style: `stroke:${DARK};stroke-width:1.6;stroke-opacity:.7` }); }
  a.add('path', { d: 'M-3.5 -62H3.5L0 -58Z', style: `fill:${PINK};stroke:${PINK};stroke-width:1.5` });
  a.add('path', { d: 'M-7 -55Q-3 -51 0 -57Q3 -51 7 -55', style: `stroke:${DARK};stroke-width:2` });
}
/** A dog that sits and looks at you, as large as the cat. */
function dog(g, x, y, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  a.add('path', { d: 'M20 -12Q36 -18 38 -34', style: `stroke:${BROWN};stroke-width:9` });
  a.add('path', { d: 'M-26 -2C-30 -28 -18 -52 0 -52C18 -52 30 -28 26 -2Q0 4 -26 -2Z', style: `fill:${BROWN};stroke:none` });
  a.add('path', { d: 'M-11 -2C-14 -22 -8 -38 0 -38C8 -38 14 -22 11 -2Z', style: `fill:${STRAW};stroke:none` });
  for (const s of [-1, 1]) a.add('ellipse', { cx: s * 13, cy: -3, rx: 10, ry: 6, style: `fill:${STRAW};stroke:none` });
  a.add('path', { d: 'M-25 -70C-25 -90 -12 -97 0 -97C12 -97 25 -90 25 -70C25 -52 13 -43 0 -43C-13 -43 -25 -52 -25 -70Z', style: `fill:${BROWN};stroke:none` });
  for (const s of [-1, 1]) { a.add('path', { d: `M${s * 18} -93C${s * 36} -94 ${s * 38} -70 ${s * 32} -56C${s * 24} -54 ${s * 22} -72 ${s * 18} -93Z`, style: `fill:${DEEP};stroke:${DEEP};stroke-width:2` }); a.add('circle', { cx: s * 10, cy: -75, r: 4, style: `fill:${DARK};stroke:none` }); }
  a.add('ellipse', { cx: 0, cy: -57, rx: 13, ry: 11, style: `fill:${STRAW};stroke:none` });
  a.add('ellipse', { cx: 0, cy: -63, rx: 6, ry: 4.5, style: `fill:${DARK};stroke:none` });
  a.add('path', { d: 'M-6 -53Q-3 -49 0 -54Q3 -49 6 -53', style: `stroke:${DARK};stroke-width:2` });
}
/** A duck from the side, its feet at [x], [y], about 70 by 74. */
function duck(g, x, y, size = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(size, 3)})` });
  for (const u of [-6, 8]) a.add('path', { d: `M${u} -12V-3h8`, style: `stroke:${ORANGE};stroke-width:4.5` });
  a.add('path', { d: 'M20 -62L36 -57L20 -51Z', style: `fill:${ORANGE};stroke:${ORANGE};stroke-width:3` });
  a.add('path', { d: 'M-36 -38C-28 -30 -20 -34 -8 -36C2 -38 0 -46 -2 -54C-4 -66 4 -75 13 -75C23 -75 28 -66 26 -57C24 -48 30 -42 29 -30C28 -14 16 -8 2 -8C-18 -8 -34 -16 -36 -38Z', style: `fill:${YELLOW};stroke:none` });
  a.add('path', { d: 'M-18 -30Q-4 -36 10 -30Q6 -16 -6 -17Q-14 -18 -18 -30Z', style: `fill:${ORANGE};fill-opacity:.6;stroke:none` });
  a.add('circle', { cx: 15, cy: -62, r: 3.4, style: `fill:${DARK};stroke:none` });
}
/** A box of cardboard: the middle of its front edge at [x], [y], [w] wide. */
function carton(g, x, y, w = 124, h = 66) {
  const l = x - w / 2, r = x + w / 2, top = y - h;
  g.add('path', { d: `M${l} ${top}L${l + 14} ${top - 24}H${r - 14}L${r} ${top}Z`, style: `fill:${CARD_IN};stroke:none` });
  g.add('path', { d: `M${l} ${top}H${r}V${y - 5}Q${r} ${y} ${r - 5} ${y}H${l + 5}Q${l} ${y} ${l} ${y - 5}Z`, style: `fill:${CARD};stroke:none` });
  g.add('rect', { x: x - 11, y: top, width: 22, height: h, style: `fill:${STRAW};fill-opacity:.7;stroke:none` });
  g.add('path', { d: `M${l + 14} ${y - 26}v-14m-5 5l5 -6l5 6M${l + 30} ${y - 26}v-14m-5 5l5 -6l5 6`, style: `stroke:${DEEP};stroke-width:2.5;stroke-opacity:.6` });
}
function room(g, w, h, low) {
  g.add('rect', { width: w, height: h, rx: 18, style: `fill:${art.MIX('info', 18)};stroke:none` });
  g.add('path', { d: `M0 ${low}H${w}V${h - 18}Q${w} ${h} ${w - 18} ${h}H18Q0 ${h} 0 ${h - 18}Z`, style: `fill:${art.MIX('warn', 24)};stroke:none` });
}

// ---- In front and behind ----

/** Where the cat can sit: how near it is makes it larger. */
const SPOTS = { front: [180, 288], behind: [180, 172], left: [56, 238], right: [304, 238] };
const size = (y) => 0.86 + (y - 172) / 116 * 0.26;
const beside = (k) => k === 'left' || k === 'right';
// goals: { <check>: { to: 'front' | 'behind' | 'beside', from, mark } }
function behind(stage, { start = 'left', goals = {} }) {
  const svg = stage.svg(360, 306, 'A box on the floor, and a cat to pull'), things = movers(stage), names = Object.keys(SPOTS);
  let at = start, goal = null, help = false, tries = 0;
  const up = (k) => { const [x, y] = SPOTS[k]; return [x, y - 50]; };
  const close = (p) => names.toSorted((a, b) => far(up(a), p) - far(up(b), p))[0];
  const t = things.add({ size: 120, rest: () => up(at), room: [36, 104, 324, 244], drop: (...p) => { at = close(p); if (goal && !reached(goal) && ++tries > 1) help = true; }, keys: { label: 'The cat', min: 0, max: 3, get: () => names.indexOf(at), set: (v) => { at = names[v]; }, say: (v) => ['In front of the box', 'Behind the box', 'Beside the box, on the left', 'Beside the box, on the right'][v] } });
  const reached = (g) => (g.to === 'beside' ? beside(at) : at === g.to);
  stage.drawn(() => {
    things.settle();
    const [x, mid] = t.p, y = mid + 50, before = y > 226, aim = goal && (goal.to === 'beside' ? 'right' : goal.to);
    svg.clear();
    room(svg, 360, 306, 128);
    svg.add('ellipse', { cx: 180, cy: 222, rx: 172, ry: 76, style: `fill:${art.MIX('accent', 26)};stroke:none` });
    const puss = () => { shade(svg, x, y, 74); cat(svg, x, y, size(y)); };
    if (!before) puss();
    shade(svg, 180, 231, 150);
    carton(svg, 180, 230);
    if (before) puss();
    if (goal && !stage.held && (!things.moved || help) && !reached(goal)) {
      halo(svg, [x, mid], 54);
      if (goal.mark || help) {
        const [u, v] = SPOTS[aim];
        svg.add('ellipse', { cx: u, cy: v, rx: 42, ry: 13, style: 'fill:none;stroke:var(--accent);stroke-width:4;stroke-dasharray:7 7' });
        if (at === 'left' && aim === 'front') way(svg, [x + 20, y + 4], [u - 44, v], [14, 4]);
      }
    }
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; at = g.from; help = false; tries = 0; things.jump(); }, show() { at = goal.from; help = true; things.jump(); },
    reached, solve(g) { things.moved = true; at = g.to === 'beside' ? 'right' : g.to; },
    film: (f, g) => f.move(up(at), up(g.to === 'beside' ? 'right' : g.to), 1.4),
  });
}

// ---- Between ----

const ANIMALS = { cat, dog, duck };
/** Bread from the side: the lower or the upper half of a roll, with its middle at [x] and its flat side at [y]. */
function bun(g, x, y, top) {
  if (top) { g.add('path', { d: `M${x - 78} ${y}C${x - 84} ${y - 34} ${x - 46} ${y - 54} ${x} ${y - 54}C${x + 46} ${y - 54} ${x + 84} ${y - 34} ${x + 78} ${y}Z`, style: `fill:${CRUST};stroke:${CRUST};stroke-width:6` }); for (const [u, v] of [[-38, -32], [-12, -42], [16, -36], [42, -28], [0, -22]]) g.add('ellipse', { cx: x + u, cy: y + v, rx: 4.5, ry: 2.6, style: `fill:${STRAW};stroke:none` }); } else g.add('path', { d: `M${x - 78} ${y}H${x + 78}Q${x + 80} ${y + 30} ${x + 54} ${y + 30}H${x - 54}Q${x - 80} ${y + 30} ${x - 78} ${y}Z`, style: `fill:${CRUST};stroke:${CRUST};stroke-width:6` });
  g.add('path', { d: `M${x - 74} ${y}H${x + 74}`, style: `stroke:${STRAW};stroke-width:7` });
}
const cheese = (g, x, y) => { g.add('path', { d: `M${x - 70} ${y - 9}H${x + 70}V${y + 7}L${x + 48} ${y + 7}L${x + 34} ${y + 20}L${x + 20} ${y + 7}H${x - 70}Z`, style: `fill:${YELLOW};stroke:${YELLOW};stroke-width:5` }); for (const [u, r] of [[-44, 4], [-8, 3], [50, 3.5]]) g.add('circle', { cx: x + u, cy: y - 1, r, style: `fill:${ORANGE};stroke:none` }); };
const meadow = (g, w, h, low) => { g.add('rect', { width: w, height: h, rx: 18, style: flat('day') }); g.add('path', { d: `M0 ${low}Q${w / 2} ${low - 16} ${w} ${low}V${h - 18}Q${w} ${h} ${w - 18} ${h}H18Q0 ${h} 0 ${h - 18}Z`, style: flat('ground') }); };
// goals: { <check>: { middle: who is to be between, row: as they stand at first, mark } | { bread: true } }. The duck is the one that is pulled.
function between(stage, { row = ['cat', 'duck', 'dog'], goals = {} }) {
  const svg = stage.svg(360, 306, 'Animals in a row: the duck can be pulled'), things = movers(stage), X = [66, 180, 294], LOW = 236, MID = 196;
  let order = [...row], goal = null, help = false, inside = false, tries = 0;
  const bread = () => !!goal?.bread;
  const shift = (x) => { const k = X.map((v) => Math.abs(v - x)).reduce((best, d, i, l) => (d < l[best] ? i : best), 0), rest = order.filter((a) => a !== 'duck'); order = rest.toSpliced(k, 0, 'duck'); };
  const who = {};
  for (const a of ['cat', 'dog']) who[a] = things.add({ rest: () => [X[order.indexOf(a)], MID] });
  const t = who.duck = things.add({ size: 112, room: [44, 60, 316, 262], rest: () => (bread() ? (inside ? [180, 180] : [180, 268]) : [X[order.indexOf('duck')], MID]),
    drop(x, y) { if (bread()) inside = y < 222; else shift(x); if (goal && !reached(goal) && ++tries > 1) help = true; },
    keys: { label: 'The one to pull', min: 0, max: 2, get: () => (bread() ? (inside ? 1 : 0) : order.indexOf('duck')), set(v) { if (bread()) inside = v > 0; else shift(X[v]); }, say: (v) => (bread() ? (v ? 'In the bread' : 'On the table') : `Place ${v + 1}`) } });
  const lid = things.add({ rest: () => [180, inside ? 168 : 112] });
  const reached = (g) => (g.bread ? inside : order[1] === g.middle);
  stage.drawn(() => {
    // The others make room while the duck is still held.
    if (t.free && stage.held && !bread()) { shift(t.p[0]); if (stage.calm) for (const a of ['cat', 'dog']) who[a].p = who[a].rest(); }
    things.settle();
    const yes = goal && !stage.held && reached(goal), start = goal && !stage.held && !yes && (!things.moved || help);
    svg.clear();
    if (bread()) {
      svg.add('rect', { width: 360, height: 306, rx: 18, style: `fill:${art.MIX('warn', 16)};stroke:none` });
      svg.add('ellipse', { cx: 180, cy: 222, rx: 128, ry: 20, style: `fill:${PLATE};stroke:${PAINT.pale};stroke-width:2.5` });
      bun(svg, 180, 192, false);
      if (!t.free) cheese(svg, ...t.p);
      bun(svg, ...lid.p, true);
      if (t.free) cheese(svg, ...t.p);
      if (start) { svg.add('rect', { x: 92, y: 250, width: 176, height: 44, rx: 22, class: 'halo e here' }); svg.add('path', { d: 'M278 272Q330 262 322 200Q316 156 284 152', style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:1 9' }); svg.add('path', { d: 'M268 151l16 -8l-1 16Z', style: 'stroke:var(--accent);stroke-width:1;fill:var(--accent)' }); }
      return;
    }
    meadow(svg, 360, 306, 176);
    art.sun(svg, 318, 44, 17);
    if (start && (goal.mark || help)) svg.add('ellipse', { cx: goal.middle === 'duck' ? (X[0] + X[1]) / 2 : 66, cy: LOW + 24, rx: 30, ry: 9, style: 'fill:none;stroke:var(--accent);stroke-width:4;stroke-dasharray:6 6' });
    for (const a of ['cat', 'dog', 'duck']) { const [x, y] = who[a].p, k = a === 'duck' ? 1.12 : 1; shade(svg, x, LOW + 2, 76); ANIMALS[a](svg, x, y + 40, k); }
    if (start) { const s = Math.sign((goal.middle === 'duck' ? 1 : 0) - order.indexOf('duck')); halo(svg, t.p, 54); way(svg, [t.p[0] + s * 20, 124], [t.p[0] + s * 92, 124], [0, 0]); }
    // One on this side, and one on that side.
    if (yes && !t.free) for (const s of [-1, 1]) svg.add('path', { d: `M${180 + s * 20} 266Q${180 + s * 62} 288 ${180 + s * 104} 266`, style: `${line('accent', 4.5)};stroke-dasharray:1 9` });
  });
  const aim = (g) => (g.bread ? [180, 176] : [X[g.middle === 'duck' ? 1 : order.indexOf('duck') === 2 ? 0 : order.indexOf(g.middle) === 0 ? 0 : 2], MID]);
  return tasks(goals, stage, {
    begin(g) { goal = g; order = [...(g.row ?? row)]; inside = help = false; tries = 0; t.handle.show(true); things.jump(); }, show() { order = [...(goal.row ?? row)]; inside = false; help = true; things.jump(); },
    reached, solve(g) { things.moved = true; if (g.bread) inside = true; else shift(aim(g)[0]); },
    film: (f, g) => f.move(t.rest(), aim(g), 1.5),
  });
}

// ---- Left and right ----

const SIDE = { left: 'info', right: 'warn' };
/** A glove with its thumb to the right for s = 1, its wrist at [x], [y]. */
function glove(g, x, y, s, color, k = 1, turn = 0) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${turn}) scale(${s * k} ${k})` }), c = `var(--${color})`;
  a.add('path', { d: 'M-13 -4V-24Q-13 -42 0 -42Q11 -42 12 -28L12 -24L20 -30Q28 -33 28 -24Q26 -14 13 -6V-4Z', style: `fill:${c};stroke:${c};stroke-width:5` });
  a.add('rect', { x: -16, y: -8, width: 31, height: 13, rx: 5, style: `fill:${LIGHT};stroke:${c};stroke-width:2.5` });
}
/** A bare hand in the same place. */
const palm = (g, x, y, s, skin, k = 1, turn = 0) => { const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${turn}) scale(${s * k} ${k})` }); a.add('path', { d: 'M-9 2V-20Q-9 -33 0 -33Q9 -33 9 -20L9 -18L16 -23Q22 -25 21 -18Q19 -10 9 -4V2Z', style: `fill:${PAINT[skin]};stroke:${PAINT[skin]};stroke-width:4` }); };
/**
 * A child from behind, or from the front, its middle at [x] and the top of its head at [y], 190 tall. up: how each arm goes, left and right of the child: true up,
 * false down. worn: { left, right } gloves. Gives the places of its left and right hand.
 */
function figure(g, x, y, { front = false, who = 1, up = { left: true, right: true }, worn = {}, color = 'cloth' } = {}) {
  const { skin, hair } = art.PEOPLE[who], hands = {};
  for (const u of [-1, 1]) g.add('path', { d: `M${x + u * 15} ${y + 156}V${y + 186}`, style: line('ink', 17) });
  for (const name of ['left', 'right']) {
    const s = (name === 'left' ? -1 : 1) * (front ? -1 : 1), [hx, hy] = up[name] ? [x + s * 86, y + 50] : [x + s * 62, y + 142];
    g.add('path', { d: up[name] ? `M${x + s * 28} ${y + 88}Q${x + s * 74} ${y + 96} ${hx} ${hy + 4}` : `M${x + s * 28} ${y + 88}Q${x + s * 50} ${y + 104} ${hx} ${hy - 4}`, style: line(skin, 15) });
    hands[name] = [hx, hy, s];
  }
  g.add('path', { d: `M${x - 24} ${y + 80}H${x + 24}L${x + 36} ${y + 158}H${x - 36}Z`, style: `fill:${PAINT[color] ?? `var(--${color})`};stroke:${PAINT[color] ?? `var(--${color})`};stroke-width:12` });
  if (front) art.head(g, x, y + 36, 37, { who });
  else {
    // The back of a head: hair, two ears, and a bow.
    for (const u of [-1, 1]) g.add('circle', { cx: x + u * 37, cy: y + 42, r: 7, style: flat(skin) });
    g.add('path', { d: `M${x - 37} ${y + 36}A37 37 0 0 1 ${x + 37} ${y + 36}L${x + 38} ${y + 78}Q${x} ${y + 92} ${x - 38} ${y + 78}Z`, style: flat(hair) });
    g.add('path', { d: `M${x} ${y + 36}l-20 -11v22ZM${x} ${y + 36}l20 -11v22Z`, style: `fill:${YELLOW};stroke:${YELLOW};stroke-width:5` });
    g.add('circle', { cx: x, cy: y + 36, r: 6, style: `fill:${ORANGE};stroke:none` });
  }
  for (const [name, [hx, hy, s]] of Object.entries(hands)) {
    const turn = up[name] ? 0 : 180, k = up[name] ? -s : s; // the thumb is on the side of the head when a hand is up, seen from behind
    if (worn[name]) glove(g, hx, hy, k, SIDE[name], 1, turn); else palm(g, hx, hy, k, skin, 1, turn);
  }
  return hands;
}
function ball(g, x, y, r = 22) {
  g.add('circle', { cx: x, cy: y, r, style: `fill:${RED};stroke:none` });
  g.add('path', { d: `M${x - r + 2} ${y - 3}Q${x} ${y + r * 0.5} ${x + r - 2} ${y - 3}`, style: `stroke:${LIGHT};stroke-width:${r * 0.22}` });
  g.add('path', { d: `M${x - r * 0.5} ${y - r * 0.5}q${r * 0.2} ${-r * 0.25} ${r * 0.45} ${-r * 0.25}`, style: `stroke:${LIGHT};stroke-opacity:.7;stroke-width:${r * 0.16}` });
}
const hills = (g, w, h) => { meadow(g, w, h, h * 0.62); g.root.insertBefore(g.add('path', { d: `M0 ${h * 0.64}L${w * 0.2} ${h * 0.26}L${w * 0.36} ${h * 0.5}L${w * 0.56} ${h * 0.2}L${w} ${h * 0.64}Z`, style: `fill:${art.MIX('info', 46)};stroke:none` }), g.root.lastElementChild.previousElementSibling); };
// goals: { <check>: { take: 'left' | 'right' | 'ball', hand, mark } }
function hands(stage, { goals = {}, take = 'ball' }) {
  const svg = stage.svg(360, 330, 'A child from behind, who looks at the hills as you do'), things = movers(stage), HAND = { left: [94, 76], right: [266, 76] }, HOME = [180, 286];
  let goal = null, what = take, worn = { left: true, right: true }, at = null, help = false, tries = 0;
  const grab = (k) => (what === 'ball' ? [HAND[k][0], HAND[k][1] - 42] : [HAND[k][0], HAND[k][1] - 20]);
  const fits = (k) => what === 'ball' || what === k;
  const t = things.add({ rest: () => (at ? grab(at) : HOME), room: [26, 26, 334, 300],
    drop(x, y) { const k = x < 180 ? 'left' : 'right'; at = far([x, y], grab(k)) < 84 && fits(k) ? k : null; if (goal && at !== goal.hand && ++tries > 1) help = true; },
    keys: { label: 'The thing to pull', min: 0, max: 2, get: () => (at ? ['left', 'right'].indexOf(at) + 1 : 0), set: (v) => { const k = [null, 'left', 'right'][v]; at = k && fits(k) ? k : null; }, say: (v) => ['Below', 'In the left hand', 'In the right hand'][v] } });
  stage.drawn(() => {
    things.settle();
    svg.clear();
    hills(svg, 360, 330);
    const on = what !== 'ball' && at === what && !t.free && far(t.p, t.rest()) < 1;
    figure(svg, 180, 30, { worn: { ...worn, ...(on ? { [what]: true } : {}) } });
    const start = goal && !stage.held && (!things.moved || help) && at !== goal.hand;
    if (start) { halo(svg, t.p, 42); if (goal.mark || help) { const k = goal.hand, s = k === 'left' ? -1 : 1; halo(svg, [HAND[k][0], HAND[k][1] - 18], 38); if (!at) way(svg, [180 + s * 34, 262], [HAND[k][0] + s * 10, 120], [14, 4]); } }
    if (what === 'ball') ball(svg, ...t.p); else if (!on) glove(svg, t.p[0], t.p[1] + 20, what === 'left' ? 1 : -1, SIDE[what], t.free ? 1.25 : 1.15);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; what = g.take; worn = { left: g.take !== 'left', right: g.take === 'ball' }; at = null; help = false; tries = 0; things.jump(); }, show() { at = null; help = true; things.jump(); },
    reached: (g) => at === g.hand, solve(g) { things.moved = true; at = g.hand; },
    film: (f, g) => f.move(HOME, grab(g.hand), 1.3),
  });
}

// ---- My left, your left ----

/** Someone from above, who sits at [x], [y] and looks along [turn], in parts of a round from the top of the picture. */
function above(g, x, y, turn, { who = 1, color = 'cloth' } = {}) {
  const { skin, hair, long } = art.PEOPLE[who], a = TAU * turn, out = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), y + u * Math.sin(a) - v * Math.cos(a)], c = PAINT[color] ?? `var(--${color})`;
  const at = (...p) => out(...p).map((v) => round(v, 1)).join(' ');
  for (const [name, s] of [['left', -1], ['right', 1]]) {
    const [ex, ey] = out(s * 30, 42);
    g.add('path', { d: `M${at(s * 27, 0)}Q${at(s * 42, 20)} ${round(ex, 1)} ${round(ey, 1)}`, style: `stroke:${c};stroke-width:14` });
    g.add('circle', { cx: ex, cy: ey, r: 12, style: `fill:var(--${SIDE[name]});stroke:${PAINT.white};stroke-width:3` });
  }
  const b = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(turn * 360, 1)})` });
  b.add('ellipse', { rx: 37, ry: 17, style: `fill:${c};stroke:none` });
  if (long) b.add('ellipse', { cy: 9, rx: 20, ry: 18, style: flat(hair) });
  b.add('path', { d: 'M-5 -20L0 -28L5 -20Z', style: `fill:${PAINT[skin]};stroke:${PAINT[skin]};stroke-width:3` });
  b.add('circle', { cy: -3, r: 20, style: flat(skin) });
  b.add('path', { d: 'M-21 -2A21 21 0 0 0 21 -2A21 15 0 0 0 -21 -2Z', style: flat(hair) });
  b.add('circle', { cy: 0, r: 19, style: flat(hair) });
}
/** A cup from above. */
function cup(g, x, y, r = 15) {
  g.add('path', { d: `M${x + r * 0.9} ${y}h${r * 0.65}`, style: `stroke:${GREEN};stroke-width:${round(r / 3, 1)}` });
  g.add('circle', { cx: x, cy: y, r, style: `fill:${GREEN};stroke:none` });
  g.add('circle', { cx: x, cy: y, r: r * 0.68, style: `fill:${DEEP};stroke:none` });
}
const TABLE = [180, 162], SEATS = [0.25, 0, -0.25], FAR = 112;
/** The seat at [part] of a round from the top, and the way one looks from there: at the table. */
const seat = (part) => spot(...TABLE, FAR, part), looks = (part) => part + 0.5;
/** Where the cup can stand: in the middle, or by a hand of the girl across from you or of yours. */
const CUPS = { middle: [180, 162], left: [214, 122], right: [146, 122], 'your left': [146, 202], 'your right': [214, 202] };
/** The hands of the girl across from you. */
const HERS = { left: [210, 92], right: [150, 92] };
/** link: dotted lines across the table, from her left hand to your right hand and from her right to your left. */
function table(g, part, { thing, link } = {}) {
  g.add('rect', { width: 360, height: 326, rx: 20, style: `fill:${art.MIX('info', 13)};stroke:none` });
  g.add('circle', { cx: TABLE[0], cy: TABLE[1], r: 84, style: `fill:${CRUST};stroke:none` });
  g.add('circle', { cx: TABLE[0], cy: TABLE[1], r: 75, style: `fill:${STRAW};stroke:none` });
  if (link) for (const x of [150, 210]) g.add('path', { d: `M${x} 110V214`, style: `stroke:${DEEP};stroke-width:4;stroke-dasharray:1 9` });
  above(g, ...seat(0.5), 0, { who: 0, color: 'muted' });
  above(g, ...seat(part), looks(part), { who: 1, color: 'wall' });
  if (thing) cup(g, ...thing, 17);
}
// goals: { <check>: { seat: 0 right, 1 across, 2 left, from, mark } | { give: which hand of the girl across is to get the cup, mark } }
function around(stage, { start = 1, goals = {} }) {
  const svg = stage.svg(360, 326, 'A round table from above: you sit at the bottom, and a girl can be pulled around it'), things = movers(stage), names = Object.keys(CUPS);
  let goal = null, k = start, at = 'middle', help = false, tries = 0;
  const part = (x, y) => limit(Math.atan2(x - TABLE[0], TABLE[1] - y) / TAU, -0.29, 0.29);
  const reached = (g) => (g.give ? at === g.give : k === g.seat), again = () => { if (goal && !reached(goal) && ++tries > 1) help = true; };
  const t = things.add({ size: 104, rest: () => seat(SEATS[k]), room: [30, 30, 330, 250], drop: (x, y) => { const p = part(x, y); k = SEATS.map((s) => Math.abs(s - p)).reduce((b, d, i, l) => (d < l[b] ? i : b), 0); again(); },
    keys: { label: 'The girl', min: 0, max: 2, get: () => k, set: (v) => { k = v; }, say: (v) => ['On your right', 'Across from you', 'On your left'][v] } });
  const c = things.add({ size: 96, rest: () => CUPS[at], room: [70, 60, 290, 264], drop: (...p) => { at = names.toSorted((a, b) => far(CUPS[a], p) - far(CUPS[b], p))[0]; again(); },
    keys: { label: 'The cup', min: 0, max: 4, get: () => names.indexOf(at), set: (v) => { at = names[v]; }, say: (v) => ['In the middle', 'By her left hand', 'By her right hand', 'By your left hand', 'By your right hand'][v] } });
  stage.drawn(() => {
    things.settle();
    const give = goal?.give, a = part(...t.p), now = goal && !stage.held && (!things.moved || help) && !reached(goal), [x, y] = seat(a), aim = (u, v, r) => svg.add('circle', { cx: u, cy: v, r, style: 'fill:none;stroke:var(--accent);stroke-width:4;stroke-dasharray:7 7' });
    t.handle.show(!give); c.handle.show(!!give);
    svg.clear();
    table(svg, a, { thing: give ? c.p : null, link: !give && !t.free && k === 1 && Math.abs(a) < 0.01 });
    if (!now) return;
    if (give) {
      svg.add('circle', { cx: c.p[0], cy: c.p[1], r: 29, style: `fill:none;stroke:${DEEP};stroke-width:3` });
      if (goal.mark || help) { const [u, v] = HERS[goal.give]; aim(u, v, 20); }
      return;
    }
    halo(svg, [x, y], 50);
    if (goal.mark || help) { const from = SEATS[k], to = SEATS[goal.seat], s = Math.sign(to - from); aim(...seat(to), 34); if (s < 0) { const g = svg.group({ transform: 'translate(360 0) scale(-1 1)' }); art.bow(g, ...TABLE, 138, -from + 0.08, -to - 0.06, `${line('accent', 4)};stroke-dasharray:1 9`); } else art.bow(svg, ...TABLE, 138, from + 0.08, to - 0.06, `${line('accent', 4)};stroke-dasharray:1 9`); }
  });
  const set = () => { k = goal.give ? 1 : goal.from; at = 'middle'; tries = 0; };
  return tasks(goals, stage, {
    begin(g) { goal = g; help = false; set(); things.jump(); }, show() { set(); help = true; things.jump(); },
    reached, solve(g) { things.moved = true; if (g.give) at = g.give; else k = g.seat; },
    film: (f, g) => (g.give ? f.move(CUPS[at], CUPS[g.give], 1.3) : f.move(seat(SEATS[k]), seat(SEATS[g.seat]), 1.3)),
  });
}

// ---- From above ----

/** A room, 300 wide and 170 deep, walls 105 high: blocks with [x, depth] from the corner at the back on the left. */
const DEEP_ = 170, WIDTH = 300;
const PLACES = { bed: [56, 92], table: [214, 92], behind: [214, 30], rug: [141, 138] };
/**
 * Draws the room as one sees it from [p]: 0 from the front, a little from above, and 1 from right above, where only the tops are left.
 * bear: where it is, one of PLACES. Gives a place of the floor in the picture.
 */
function chamber(g, p, { bear, swap = false, mark } = {}) {
  const a = (24 + 66 * p) * TAU / 360, [s, c] = [Math.sin(a), Math.cos(a)], tall = 105 * c + DEEP_ * s, y0 = (276 - tall) / 2 + 105 * c, Y = (d, h = 0) => round(y0 + d * s - h * c, 1);
  const X = (x) => (swap ? WIDTH - x : x), area = (x, d, w, e, h, style) => g.add('path', { d: `M${X(x)} ${Y(d, h)}H${X(x + w)}V${Y(d + e, h)}H${X(x)}Z`, style }), wall = (x, w, d, h, low, style) => c > 0.01 && g.add('path', { d: `M${X(x)} ${Y(d, h)}H${X(x + w)}V${Y(d, low)}H${X(x)}Z`, style });
  const block = (x, d, w, e, h, top, front, low = 0) => { area(x, d, w, e, h, `fill:${top};stroke:${top};stroke-width:2`); wall(x, w, d + e, h, low, `fill:${front};stroke:${front};stroke-width:2`); };
  const WALL = art.MIX('info', 26), FLOOR = art.MIX('warn', 26);
  wall(0, WIDTH, 0, 105, 0, `fill:${WALL};stroke:none`);
  wall(112, 54, 0, 88, 42, `fill:${art.MIX('info', 60, '#fff')};stroke:${LIGHT};stroke-width:${round(5 * c, 1)}`);
  area(0, 0, WIDTH, DEEP_, 0, `fill:${FLOOR};stroke:none`);
  g.add('ellipse', { cx: X(PLACES.rug[0]), cy: Y(138), rx: 32, ry: 23 * s, style: `fill:${art.MIX('accent', 60)};stroke:${LIGHT};stroke-width:2.5` });
  const sit = (where, h) => { if (bear === where) { const [x, d] = PLACES[where]; teddy(g, X(x), Y(d, h), p); } };
  // From the back to the front, so that what is nearer hides what is behind it.
  sit('behind', 0);
  for (const x of [170, 250]) for (const d of [70, 114]) if (c > 0.05) g.add('path', { d: `M${X(x + 4)} ${Y(d, 36)}V${Y(d)}`, style: `stroke:${DEEP};stroke-width:7` });
  block(168, 64, 92, 56, 42, CRUST, DEEP, 34);
  sit('table', 42);
  block(12, 22, 84, 12, 52, DEEP, CRUST);
  block(12, 34, 84, 102, 24, LIGHT, DEEP);
  area(26, 40, 56, 22, 27, `fill:${art.MIX('info', 42, '#fff')};stroke:${art.MIX('info', 42, '#fff')};stroke-width:5`);
  block(12, 76, 84, 60, 28, BLUE, BLUE, 8);
  sit('bed', 30);
  sit('rug', 0);
  // The walls, seen on their tops.
  const top = Y(0, 105), low = Y(DEEP_), [near, hinge] = [196, 242];
  g.add('path', { d: `M${X(near)} ${low}H${X(0)}V${top}${c > 0.01 ? `M${X(WIDTH)} ${top}` : `H${X(WIDTH)}`}V${low}H${X(hinge)}`, style: `fill:none;stroke:${PAINT.wood};stroke-width:6` });
  // The door: a gap in the wall, and from above its open leaf.
  if (p > 0.6) g.add('path', { d: `M${X(hinge)} ${low}L${X(hinge - 30)} ${Y(DEEP_ - 34)}`, style: `stroke:${LIGHT};stroke-width:6`, opacity: round((p - 0.6) / 0.4, 2) });
  if (mark) g.add('circle', { cx: X(PLACES[mark][0]), cy: Y(PLACES[mark][1]), r: 30, class: 'halo e here' });
  return ([x, d]) => [X(x), Y(d)];
}
/** A teddy bear that sits at [x], [y]. p: 1 from above, where one sees its head and its feet. */
function teddy(g, x, y, p = 0, k = 1) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y - (1 - p) * 4, 1)}) scale(${k})` }), up = (1 - p) * 24;
  for (const s of [-1, 1]) a.add('ellipse', { cx: s * 11, cy: p * 13, rx: 6.5, ry: 5.5, style: `fill:${ORANGE};stroke:none` });
  a.add('ellipse', { cx: 0, cy: -up * 0.45, rx: 14, ry: 14, style: `fill:${BEAR};stroke:none` });
  for (const s of [-1, 1]) { a.add('circle', { cx: s * 11, cy: -up - 9 + p * 4, r: 5.5, style: `fill:${BEAR};stroke:${LIGHT};stroke-width:1.2` }); }
  a.add('circle', { cx: 0, cy: -up, r: 12.5, style: `fill:${BEAR};stroke:${LIGHT};stroke-width:1.2` });
  if (p > 0.6) a.add('ellipse', { cx: 0, cy: 9, rx: 5, ry: 4, style: `fill:${STRAW};stroke:none` });
  else { for (const s of [-1, 1]) a.add('circle', { cx: s * 4.5, cy: -up - 2 + p * 9, r: 1.8, style: `fill:${DARK};stroke:none` }); a.add('ellipse', { cx: 0, cy: -up + 4 + p * 9, rx: 4.5, ry: 3.4, style: `fill:${STRAW};stroke:none` }); }
}
function bird(g, x, y) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` });
  a.add('path', { d: 'M-17 -2C-17 -16 -4 -20 4 -13C10 -8 16 -6 21 -11C21 6 8 15 -4 13C-12 12 -17 6 -17 -2Z', style: `fill:${BLUE};stroke:none` });
  a.add('path', { d: 'M-4 -2Q8 -22 14 -24Q16 -6 4 4Z', style: `fill:${art.MIX('info', 60, '#fff')};stroke:none` });
  a.add('path', { d: 'M-16 -3L-25 2L-15 5Z', style: `fill:${YELLOW};stroke:none` });
  a.add('circle', { cx: -9, cy: -5, r: 2.6, style: `fill:${LIGHT};stroke:none` });
}
// goals: { <check>: { fly: true } | { bear: where it is in the room, one of PLACES } }
function fromAbove(stage, { goals = {} }) {
  const svg = stage.svg(360, 326, 'A room, and a bird that can fly up'), things = movers(stage), [UP, DOWN] = [44, 268];
  let goal = null, v = 0, at = null, help = false, tries = 0;
  const find = () => !!goal?.bear, names = Object.keys(PLACES), K = 0.86;
  const onPlan = ([x, d]) => [14 + x * K, 170 + d * K];
  const t = things.add({ size: 92, rest: () => (find() ? (at ? onPlan(PLACES[at]) : [318, 246]) : [326, DOWN + (UP - DOWN) * v]), room: [20, 30, 336, 312],
    drop(x, y) { if (find()) { at = x > 14 + WIDTH * K + 12 || y < 158 ? null : names.toSorted((a, b) => far(onPlan(PLACES[a]), [x, y]) - far(onPlan(PLACES[b]), [x, y]))[0]; if (at !== goal.bear && ++tries > 1) help = true; } else { v = high(y); if (v > 0.84) v = 1; if (v < 0.1) v = 0; } },
    keys: { label: 'The bird, or the bear', min: 0, max: 4, get: () => (find() ? names.indexOf(at) + 1 : Math.round(v * 4)), set: (n) => { if (find()) at = names[n - 1] ?? null; else v = n / 4; }, say: (n) => (find() ? ['Beside the plan', 'On the bed', 'On the table', 'Behind the table', 'On the rug'][n] : ['Down', 'A little up', 'Half way up', 'High', 'Right above'][n]) } });
  const high = (y) => limit((DOWN - y) / (DOWN - UP), 0, 1);
  const reached = (g) => (g.bear ? at === g.bear : v === 1);
  stage.drawn(() => {
    if (!find()) { if (t.free) t.p = [326, limit(t.p[1], UP, DOWN)]; }
    things.settle();
    svg.clear();
    const start = goal && !things.moved && !stage.held;
    if (find()) {
      // The room above, and its plan below.
      chamber(svg.group({ transform: 'translate(57 -14) scale(.82 .66)' }), 0.06, { bear: goal.bear });
      svg.add('rect', { x: 4, y: 162, width: WIDTH * K + 20, height: 160, rx: 14, style: `fill:${PLATE};stroke:${PAINT.pale};stroke-width:2` });
      chamber(svg.group({ transform: `translate(14 ${170 - 53 * K}) scale(${K})` }), 1, { mark: help && at !== goal.bear ? goal.bear : null });
      if (start) { halo(svg, t.p, 34); if (goal.mark) way(svg, [318, 210], [286, 196], [0, 0]); }
      teddy(svg, ...t.p, 1, 1.15);
      return;
    }
    const p = high(t.p[1]);
    chamber(svg.group({ transform: 'translate(4 24) scale(.95)' }), p);
    svg.add('path', { d: `M326 ${UP}V${DOWN}`, style: `${line('pale', 3)};stroke-dasharray:2 9` });
    if (goal && p < 0.84) svg.add('circle', { cx: 326, cy: UP, r: 25, style: 'fill:none;stroke:var(--accent);stroke-width:3.5;stroke-dasharray:6 6' });
    if (start && v < 1) { halo(svg, t.p, 31); way(svg, t.p, [326, 130], [38, 0]); }
    bird(svg, ...t.p);
  });
  return tasks(goals, stage, {
    begin(g) { goal = g; v = 0; at = null; help = false; tries = 0; things.jump(); }, show() { v = 0; at = null; help = true; things.jump(); },
    reached, solve(g) { things.moved = true; if (g.bear) at = g.bear; else v = 1; },
    film: (f, g) => (g.bear ? f.move(t.rest(), onPlan(PLACES[g.bear]), 1.5) : f.move([326, DOWN], [326, UP], 2.2)),
  });
}

const PLAYS = { behind, between, hands, around, above: fromAbove };
visual('first-where-is-it', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'box', at: one of SPOTS } · { show: 'row', row: [three animals] } · { show: 'animal', is } · { show: 'figure', front, up, worn: { left, right } gloves, ball: the hand with a ball } ·
// { show: 'table', seat } · { show: 'room', bear } · { show: 'plan', swap } · { show: 'top' }, a cup from above · { show: 'side', is: 'cup' | 'ball' | 'box' }
visual('first-where-is-it-picture', (stage, o) => {
  const svg = stage.svg(...{ box: [200, 170], row: [240, 110], animal: [120, 110], figure: [230, 200], table: [360, 326], room: [320, 236], plan: [320, 190], top: [180, 120], side: [120, 110] }[o.show]);
  if (o.show === 'box') {
    const g = svg.group({ transform: 'scale(.5556)' }), [x, y] = SPOTS[o.at], puss = () => { shade(g, x, y, 74); cat(g, x, y, size(y)); };
    room(g, 360, 306, 128);
    if (o.at !== 'front') puss();
    shade(g, 180, 231, 150);
    carton(g, 180, 230);
    if (o.at === 'front') puss();
  } else if (o.show === 'row') { meadow(svg, 240, 110, 74); o.row.forEach((a, i) => ANIMALS[a](svg, 44 + i * 76, 96, 0.78)); }
  else if (o.show === 'animal') ANIMALS[o.is](svg, 60, 106, 1);
  else if (o.show === 'figure') { const h = figure(svg, 115, 8, { front: o.front, who: o.who ?? 1, up: o.up ?? { left: false, right: false }, worn: o.worn }); if (o.ball) { const [x, y] = h[o.ball], up = (o.up ?? {})[o.ball]; ball(svg, x, up ? y - 30 : y + 28, 20); } }
  else if (o.show === 'table') table(svg, SEATS[o.seat], { link: o.seat === 1 });
  else if (o.show === 'room') chamber(svg.group({ transform: 'translate(10 -20)' }), 0.06, { bear: o.bear });
  else if (o.show === 'plan') chamber(svg.group({ transform: 'translate(10 -43)' }), 1, { swap: o.swap });
  else if (o.show === 'top') cup(svg, 84, 60, 46);
  else if (o.is === 'cup') { svg.add('path', { d: 'M82 42q26 2 22 24t-26 16', style: `stroke:${GREEN};stroke-width:10` }); svg.add('path', { d: 'M26 24H86V78Q86 94 70 94H42Q26 94 26 78Z', style: `fill:${GREEN};stroke:none` }); } else if (o.is === 'ball') ball(svg, 60, 58, 40);
  else carton(svg, 60, 98, 96, 56);
});
