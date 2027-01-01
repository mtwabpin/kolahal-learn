// Plus and minus for small children: first something is moved, then there is a sign for it.
// 'first-plus-minus' is what moves, { play: 'together' | 'away' | 'ten' | 'towers' }; 'first-plus-minus-picture' draws pictures to choose from.
const { PAINT, MIX, flat, line, child } = art;
const RED = 'color-mix(in srgb, var(--bad) 30%, #d23a3f)', GREEN = 'color-mix(in srgb, var(--good) 35%, #a9bd3c)', LEAF = 'color-mix(in srgb, var(--good) 45%, #4f8a4a)', CROWN = 'color-mix(in srgb, var(--good) 40%, #3f6b46)',
  DEEP = 'color-mix(in srgb, var(--warn) 18%, #4a342e)', STRAW = 'color-mix(in srgb, var(--warn) 45%, #e2bd84)', YELLOW = 'color-mix(in srgb, var(--warn) 25%, #f7bf45)', EDGE = 'color-mix(in srgb, var(--warn) 30%, #a86f14)';
const mixed = (a, b, p) => a.map((v, i) => v + (b[i] - v) * p), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), plus = (a, b) => [a[0] + b[0], a[1] + b[1]];

/** An apple with its middle at [x], [y] and [r] large, in red or green, with a number on it when it has been counted. */
function apple(g, x, y, r, { green, n } = {}) {
  const a = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)}) scale(${round(r / 20, 3)})` });
  a.add('path', { d: 'M0 -13Q0 -20 4 -24', style: line('wood', 3) });
  a.add('path', { d: 'M3 -18Q8 -27 17 -24Q13 -15 3 -18Z', style: `fill:${LEAF};stroke:none` });
  a.add('path', { d: 'M0 -14C5 -19 20 -18 20 -2C20 11 11 20 5 20C2 20 2 18.5 0 18.5C-2 18.5 -2 20 -5 20C-11 20 -20 11 -20 -2C-20 -18 -5 -19 0 -14Z', style: `fill:${green ? GREEN : RED};stroke:none` });
  if (n) a.add('text', { y: 8, class: 'middle', style: 'font-size:22px;font-weight:700;stroke:none;fill:#fffdf8' }, n);
  else a.add('path', { d: 'M-13 -4Q-13 -10 -8 -12', style: 'stroke:#fffdf8;stroke-opacity:.6;stroke-width:3' });
}
/** Where an apple was on the tree: an empty ring. */
const ring = (g, x, y, r) => g.add('circle', { cx: x, cy: y, r, style: `fill:none;stroke:${STRAW};stroke-width:${r / 8};stroke-dasharray:${r / 4} ${r * 0.28}` });
function plate(g, x, y, rx, ry, near) {
  g.add('ellipse', { cx: x, cy: y + 4, rx, ry, style: flat('soft') });
  g.add('ellipse', { cx: x, cy: y, rx, ry, style: `fill:${PAINT.white};stroke:${near ? 'var(--accent)' : PAINT.soft};stroke-width:${near ? 5 : 2}` });
  g.add('ellipse', { cx: x, cy: y, rx: rx - 11, ry: ry - 10, style: `fill:none;stroke:${MIX('info', 55, '#fffdf8')};stroke-width:3` });
}
/** Numbers and signs in a row, around [x]: a list of [text, color], where an empty text is a number that isn't known. */
function signs(g, x, y, list, size = 50) {
  list.forEach(([t, color = 'text'], i) => {
    const cx = x + (i - (list.length - 1) / 2) * size * 1.16;
    if (t === '') g.add('rect', { x: cx - size * 0.42, y: y - size * 0.5, width: size * 0.84, height: size, rx: size * 0.24, style: `fill:none;${line(color, 3)};stroke-dasharray:5 6` });
    else g.add('text', { x: cx, y: y + size * 0.35, class: 'middle', style: `font-size:${size}px;font-weight:600;stroke:none;fill:var(--${color})` }, t);
  });
}
/** A card that the signs are on, green when it is done. */
const under = (g, x, y, w, yes) => g.add('rect', { x: x - w / 2, y: y - 32, width: w, height: 64, rx: 20, style: `fill:${yes ? MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : PAINT.soft};stroke-width:2.5` });
const block = (g, x, y, w, h, color, n) => {
  g.add('rect', { x: x - w / 2 + 1.5, y: y - h / 2 + 1.5, width: w - 3, height: h - 3, rx: Math.min(w, h) * 0.2, style: color === 'yellow' ? `fill:${YELLOW};stroke:none` : flat(color) });
  if (n) g.add('text', { x, y: y + h * 0.22, class: 'middle', style: `font-size:${Math.min(h * 0.62, 30)}px;font-weight:700;stroke:none;fill:#3d2a12` }, n);
};
/** A dotted way from one place to another, with an arrow at its end. */
function way(svg, from, to, off = 34) {
  const arrow = svg.arrow(), d = far(from, to);
  arrow.to(...mixed(from, to, off / d), ...mixed(from, to, 1 - 12 / d), 15);
  svg.set(arrow.line, { style: `${line('accent', 4)};stroke-dasharray:1 9` });
  svg.set(arrow.head, { style: `${line('accent', 1)};fill:var(--accent)` });
}

/** Lets things go to their places, when a finger has let them go: each has at, and free while a finger has it. goal(t) is its place. Gives { settle, jump }, for draw() and for a start. */
function gliding(stage, all, goal) {
  const motion = stage.motion((s) => {
    let still = true;
    for (const t of all) if (!t.free) { const g = goal(t); t.at = far(g, t.at) < 0.8 ? g : mixed(t.at, g, Math.min(1, s * 11)); if (t.at !== g) still = false; }
    stage.update();
    if (still) motion.rest();
  }, { go: false, held: false });
  const jump = () => { for (const t of all) if (!t.free) t.at = goal(t); };
  return { jump, settle() { if (stage.calm) jump(); else if (!motion.on && all.some((t) => !t.free && far(goal(t), t.at) > 0.8)) motion.go(); } };
}
/** A tap on what a handle holds: act(was), with what was() gave when the finger came down. */
function tapped(stage, was, act) {
  const touch = stage.parts.at(-1).box;
  let from, before;
  touch.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; before = was(); });
  touch.addEventListener('pointerup', (e) => { if (from && far(from, [e.clientX, e.clientY]) < 9) { act(before); stage.update(); } from = null; });
  return touch;
}
const wider = (stage, touch, w, h) => Object.assign(touch.style, { width: `max(76px, ${w / stage.view.width * 100}%)`, height: `max(76px, ${h / stage.view.height * 100}%)`, margin: 0, transform: 'translate(-50%, -50%)' });
/**
 * Things that a finger carries from their place to another, and back; a tap does the same. Each is { home, on, at }: goal(t) is where it belongs as things are,
 * over(t) whether it is over the other place now, slot(t) where it would come to lie there, and put(t, on) moves it.
 */
function carried(stage, { goal, over, slot, put }) {
  const all = [], glide = gliding(stage, all, goal);
  const api = {
    all, moved: false,
    add(t, label, [out, within]) {
      Object.assign(t, { on: false, free: false, at: t.home });
      all.push(t);
      t.handle = stage.handle({
        at: () => t.at, to: (x, y) => { t.at = [x, y]; t.free = api.moved = true; },
        // From 0, at home, to 1, in the other place: on the way it is where a finger would have it.
        axes: [{ label, min: 0, max: 1, step: 1, get: () => (t.on ? 1 : 0), say: (v) => (v ? within : out), set: (v) => { api.moved = true; t.free = v > 0 && v < 1; if (t.free) t.at = mixed(t.home, slot(t), v); else put(t, v >= 1); } }],
      });
      t.touch = tapped(stage, () => t.on, (was) => { api.moved = true; put(t, !was); });
      return t;
    },
    settle() { for (const t of all) if (t.free && !stage.held) { t.free = false; put(t, over(t)); } glide.settle(); },
    jump() { api.moved = false; for (const t of all) t.free = false; glide.jump(); },
  };
  return api;
}
/** What a task asks for, by its name, and the checks and solve() of a drawing. */
const tasks = (goals, stage, { begin, show, reached, solve }) => {
  const each = (make) => Object.fromEntries(Object.entries(goals).map(([n, g]) => [n, make(g)]));
  return {
    begin(name) { begin(goals[name]); stage.update(); }, show() { show(); stage.update(); },
    checks: each((g) => () => !stage.held && reached(g)), solve: each((g) => () => { solve(g); stage.update(); }),
  };
};

/** Where [n] apples lie on a plate, from its middle, the left ones first: so that one sees how many there are. */
const LYING = { 1: [[0, 0]], 2: [[-0.5, 0], [0.5, 0]], 3: [[-0.5, -0.5], [-0.5, 0.5], [0.5, 0]], 4: [[-0.5, -0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0.5]], 5: [[-0.9, -0.55], [-0.9, 0.55], [0, 0], [0.9, -0.55], [0.9, 0.55]], 6: [[-1, -0.5], [-1, 0.5], [0, -0.5], [0, 0.5], [1, -0.5], [1, 0.5]] };
const SPOTS = [[68, 66], [150, 46], [232, 66], [106, 126], [192, 122], [262, 122]];
function tree(g, x = 0) {
  g.add('path', { d: `M${x + 150} 140Q${x + 152} 220 ${x + 132} 256H${x + 196}Q${x + 178} 220 ${x + 182} 140Z`, style: flat('wood') });
  for (const [cx, cy, r] of [[72, 88, 62], [128, 62, 60], [196, 60, 58], [252, 92, 58], [112, 118, 56], [204, 122, 56]]) g.add('circle', { cx: x + cx, cy, r, style: `fill:${CROWN};stroke:none` });
}
/** A cat that sits at [x], [y], 58 tall, and looks [look] to a side and up. */
function cat(g, x, y, color, [lx, ly] = [0, 0], side = 1) {
  const c = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` }), fill = `fill:${color};stroke:none`;
  c.add('path', { d: `M${side * 14} -6C${side * 36} -4 ${side * 34} -26 ${side * 27} -32`, style: `fill:none;stroke:${color};stroke-width:7` });
  c.add('path', { d: 'M-17 0C-19 -18 -12 -28 0 -28C12 -28 19 -18 17 0Z', style: fill });
  c.add('path', { d: 'M-18 -40L-17 -60L-4 -52H4L17 -60L18 -40Z', style: `${fill.replace('none', color)};stroke-width:2` });
  c.add('ellipse', { cx: 0, cy: -37, rx: 20, ry: 16.5, style: fill });
  for (const s of [-1, 1]) {
    c.add('circle', { cx: s * 8, cy: -39, r: 5.2, style: 'fill:#fffdf8;stroke:none' });
    c.add('circle', { cx: s * 8 + lx * 2.2, cy: -39 - ly * 2.2, r: 2.8, style: flat('ink') });
    c.add('path', { d: `M${s * 11} -30.5L${s * 24} -32.5M${s * 11} -28.5L${s * 24} -27`, style: 'stroke:#fffdf8;stroke-opacity:.7;stroke-width:1.3' });
    c.add('ellipse', { cx: s * 7, cy: -2, rx: 6.5, ry: 4, style: 'fill:#fffdf8;stroke:none' });
  }
  c.add('path', { d: 'M-2.6 -33H2.6L0 -30ZM0 -30Q-1.5 -26.5 -5 -27.5M0 -30Q1.5 -26.5 5 -27.5', style: `${line('ink', 1.5)};fill:${PAINT.ink}` });
}
const GINGER = 'color-mix(in srgb, var(--warn) 25%, #d98a4b)', GRAY = 'color-mix(in srgb, var(--info) 20%, #7d7f95)';

const PLAYS = {
  // Two plates with apples, pushed together. goals: { <check>: { sum: [3, 2], more: [1], signs, mark } }; more is on a third plate, that stays alone
  together(stage, { sum = [3, 2], more = [], signs: sign = true, goals = {} }) {
    const svg = stage.svg(360, 322, 'Plates with apples'), BIG = [180, 102], R = 22;
    let goal = null, now = { sum, more, signs: sign }, joined = null, moved = false, help = false;
    const have = () => [...now.sum, ...now.more], three = () => have().length > 2, small = () => (three() ? 0.84 : 1);
    const home = (i) => (three() ? (joined ? (joined.includes(i) ? [180, 64] : [180, 184]) : [[90, 64], [270, 64], [180, 184]][i]) : joined ? BIG : [[92, 102], [268, 102], [180, 184]][i]);
    const size = () => (three() ? [76, 54] : [84, 74]);
    const plates = [0, 1, 2].map((i) => ({ i, at: home(i), free: false })), apples = [];
    const partner = (i) => (i === 0 ? 1 : 0), near = (t, most) => plates.filter((u) => u !== t && u.i < have().length && far(u.at, t.at) < most).sort((a, b) => far(a.at, t.at) - far(b.at, t.at))[0];
    /** Where an apple lies: with those of its plate, or with all on the two that are one now. */
    const lies = (a) => {
      const pair = joined?.includes(a.plate), n = pair ? joined.reduce((s, i) => s + have()[i], 0) : have()[a.plate], k = pair && a.plate === joined[1] ? have()[joined[0]] + a.i : a.i, [x, y] = LYING[n][k];
      return [x * (pair ? 56 : 48) * small(), y * (pair ? 52 : 48) * small()];
    };
    const where = (a) => { const p = plates[a.plate]; return plus(p.free ? p.at : home(a.plate), lies(a)); };
    const glide = gliding(stage, apples, where), slide = gliding(stage, plates, (p) => home(p.i));
    const join = (i, j) => { joined = [i, j].sort(); };
    const start = () => {
      joined = null; moved = false;
      for (const p of plates) { p.free = false; p.at = home(p.i); }
      apples.splice(0, apples.length, ...have().flatMap((n, plate_) => Array.from({ length: n }, (_, i) => ({ plate: plate_, i, at: [0, 0], free: false }))));
      glide.jump();
    };
    for (const p of plates) {
      p.handle = stage.handle({
        at: () => (p.free ? p.at : home(p.i)), to(x, y) {
          moved = true;
          // Two that don't belong together come apart again when one is pulled.
          if (joined && three() && !reached() && far(home(p.i), [x, y]) > 30) { for (const u of plates) u.at = home(u.i); joined = null; }
          if (!joined) { p.at = [x, y]; p.free = true; }
        },
        axes: [{ label: `Plate ${p.i + 1}`, min: 0, max: 1, step: 1, get: () => (joined?.includes(p.i) ? 1 : 0), say: (v) => (v ? 'Together' : 'Alone'),
          set: (v) => { moved = true; p.free = v > 0 && v < 1 && !joined; if (p.free) p.at = mixed([[90, 64], [270, 64], [180, 184]].map((h, i) => (three() ? h : home(i)))[p.i], home(partner(p.i)), v * 0.6); else if (v >= 1 && !joined) join(p.i, partner(p.i)); else if (!v && joined?.includes(p.i)) joined = null; } }],
      });
      wider(stage, tapped(stage, () => joined, (was) => { moved = true; if (was) joined = was.includes(p.i) ? null : was; else if (!three()) join(0, 1); }), 150, 110);
    }
    start();
    const reached = () => !!joined && joined[0] === 0 && joined[1] === 1;
    stage.drawn(() => {
      for (const p of plates) if (p.free && !stage.held) { p.free = false; const u = near(p, three() ? 105 : 125); if (u) { join(p.i, u.i); } }
      slide.settle();
      glide.settle();
      for (const p of plates) p.handle.show(p.i < have().length && !(joined && p.i === joined[1]));
      svg.clear();
      const [rx, ry] = size(), yes = goal && !stage.held && reached(goal), held = plates.find((p) => p.free), close = held && near(held, three() ? 105 : 125), [a, b] = now.sum;
      if (joined) {
        const [x, y] = home(joined[0]);
        plate(svg, x, y, three() ? 120 : 132, three() ? 58 : 80);
        for (const p of plates) if (p.i < have().length && !joined.includes(p.i)) plate(svg, ...p.at, rx, ry);
      } else {
        const first = !moved && !stage.held && (!goal || goal.mark || help);
        if (first) svg.add('ellipse', { cx: plates[0].at[0], cy: plates[0].at[1] + 2, rx: rx + 6, ry: ry + 7, class: 'halo here e' });
        for (const p of [...plates].sort((s, t) => s.free - t.free)) if (p.i < have().length) plate(svg, ...p.at, rx, ry, p === close || (help && !moved && p.i === 1));
      }
      for (const t of [...apples].sort((s, u) => !!plates[s.plate].free - !!plates[u.plate].free)) { if (plates[t.plate].free) t.at = where(t); apple(svg, ...t.at, R * small(), { green: t.plate > 0 && !(three() && t.plate === 2) }); }
      if (!joined && !moved && !stage.held && goal?.mark) way(svg, [150, 102], [226, 102], 8);
      under(svg, 180, 282, 346, yes);
      const both = joined && reached(now), total = a + b;
      if (!now.signs && !joined) { signs(svg, 92, 282, [[String(a), 'bad']]); signs(svg, 268, 282, [[String(b), 'good']]); }
      else signs(svg, 180, 282, [[String(a), 'bad'], ['+'], [String(b), 'good'], ...(both ? [['='], [String(total)]] : [])]);
    });
    return tasks(goals, stage, { begin(g) { goal = g; now = { sum: g.sum, more: g.more ?? [], signs: g.signs ?? true }; help = false; start(); }, show() { help = true; start(); }, reached, solve() { join(0, 1); moved = true; } });
  },

  // Apples picked from a tree into a basket. goals: { <check>: { have, take, signs, mark } }
  away(stage, { have = 5, goals = {} }) {
    const svg = stage.svg(360, 346, 'A tree with apples, a child and a basket'), R = 21;
    let goal = null, list = [], n = have, help = false;
    const slot = (i) => (i < 3 ? [238 + i * 42, 207] : [259 + (i - 3) * 42, 176]);
    const put = (t, on) => { list = list.filter((u) => u !== t); if (on && list.length < 5) list.push(t); t.on = list.includes(t); };
    const things = carried(stage, { goal: (t) => (t.on ? slot(list.indexOf(t)) : t.home), over: (t) => t.at[1] > 178, slot: (t) => slot(t.on ? list.indexOf(t) : list.length), put });
    for (let i = 0; i < 6; i++) things.add({ i, home: SPOTS[i] }, `Apple ${i + 1}`, ['On the tree', 'In the basket']);
    const start = () => { list = []; for (const t of things.all) t.on = false; things.jump(); };
    stage.drawn(() => {
      things.settle();
      const gone = list.length, yes = goal && !stage.held && gone === goal.take;
      svg.clear();
      svg.add('rect', { x: 2, y: 246, width: 356, height: 24, rx: 12, style: flat('ground') });
      tree(svg);
      child(svg.group({ transform: 'translate(46 196) scale(1.05)' }), 0, 0, { who: 1, color: 'cloth', arms: yes ? -12 : 12 });
      svg.add('path', { d: 'M216 224C216 150 344 150 344 224', style: `fill:none;${line('wood', 7)}` });
      const first = !yes && !stage.held && !things.moved && (!goal || goal.mark || help) ? things.all[4] : null;
      for (const t of [...things.all].sort((a, b) => a.free - b.free)) {
        t.handle.show(t.i < n);
        if (t.i >= n) continue;
        if (t.on || t.free) ring(svg, ...t.home, R);
        if (!t.free) apple(svg, ...t.at, R, { n: t.on ? list.indexOf(t) + 1 : 0 });
      }
      // The front of the basket is before the apples in it.
      svg.add('path', { d: 'M206 224H354L341 264Q340 268 335 268H225Q220 268 219 264Z', style: `fill:${PAINT.wood};stroke:${PAINT.wood};stroke-width:5` });
      [233, 245, 257].forEach((y, k) => svg.add('line', { x1: 216 + k * 4, x2: 346 - k * 4, y1: y, y2: y, style: `stroke:${STRAW};stroke-width:6;stroke-dasharray:6 11;stroke-dashoffset:${k % 2 * 8.5}` }));
      if (first) { svg.add('circle', { cx: first.home[0], cy: first.home[1], r: 32, style: `stroke:${STRAW}`, class: 'halo here' }); if (goal) way(svg, first.home, [272, 192]); }
      const t = things.all.find((u) => u.free);
      if (t) apple(svg, ...t.at, R);
      under(svg, 180, 311, 346, yes);
      const sum = [[String(n)]], left = [['='], [String(n - gone), 'bad']];
      if (goal ? goal.signs !== false || yes : gone) sum.push(['−'], [String(goal ? goal.take : gone), 'accent']);
      if (goal ? yes : gone) sum.push(...left);
      signs(svg, 180, 311, sum);
    });
    return tasks(goals, stage, {
      begin(g) { goal = g; n = g.have; help = false; start(); }, show() { help = true; start(); },
      reached: (g) => list.length === g.take, solve(g) { things.moved = true; for (const i of [4, 2, 3, 5, 1, 0].filter((k) => k < n)) put(things.all[i], false); for (const i of [4, 2, 3, 5, 1, 0].filter((k) => k < n).slice(0, g.take)) put(things.all[i], true); },
    });
  },

  // The part that fills a box of ten. goals: { <check>: { have, parts: [[3, 2], [4]], mark } }, with the parts as they lie in rows
  ten(stage, { have = 7, parts = [[3, 2], [4, 1]], goals = {} }) {
    const svg = stage.svg(360, 346, 'A box with ten places, some of them empty, and parts to fill it'), [W, H] = [66, 54], [X, Y] = [15, 9];
    let goal = null, n = have, lying = parts, help = false;
    const cell = (i) => [X + (i % 5 + 0.5) * W, Y + (Math.floor(i / 5) + 0.5) * H], slot = (t) => { const [x, y] = cell(n); return [x + (t.size - 1) * W / 2, y]; };
    const inside = () => things.all.find((t) => t.on), fits = (t) => t.size <= 10 - n;
    const put = (t, on) => { if (on && !fits(t)) on = false; if (on) for (const u of things.all) u.on = false; t.on = on; };
    const things = carried(stage, { goal: (t) => (t.on ? slot(t) : t.home), over: (t) => t.at[1] < 146, slot, put });
    for (let k = 1; k <= 5; k++) { const t = things.add({ size: k, home: [0, 0] }, `A part of ${k}`, ['Under the box', 'In the box']); wider(stage, t.touch, k * W, H); }
    const start = () => {
      for (const t of things.all) Object.assign(t, { on: false, there: false });
      lying.forEach((row, r) => { let x = 180 - (row.reduce((s, k) => s + k * W, 0) + (row.length - 1) * 16) / 2; for (const k of row) { Object.assign(things.all[k - 1], { there: true, home: [x + k * W / 2, 240 + r * 70] }); x += k * W + 16; } });
      things.jump();
    };
    start();
    stage.drawn(() => {
      things.settle();
      const t = inside(), yes = t && t.size === 10 - n, best = things.all[9 - n];
      svg.clear();
      svg.add('rect', { x: X - 7, y: Y - 7, width: W * 5 + 14, height: H * 2 + 14, rx: 14, style: flat('wood') });
      for (let i = 0; i < 10; i++) {
        const [x, y] = cell(i);
        svg.add('rect', { x: x - W / 2 + 2, y: y - H / 2 + 2, width: W - 4, height: H - 4, rx: 10, style: `fill:${DEEP};${i < n + (t?.size ?? 0) ? 'stroke:none' : `${line('sun', 2.5)};stroke-dasharray:5 6`}` });
        if (i < n) block(svg, x, y, W - 2, H - 2, 'info');
      }
      const part = (u) => {
        const [x, y] = u.at;
        if (!u.on && !u.free && !things.moved && u === best && goal && (goal.mark || help)) svg.add('rect', { x: x - u.size * W / 2 - 6, y: y - H / 2 - 6, width: u.size * W + 12, height: H + 12, rx: 18, class: 'halo here e' });
        svg.add('rect', { x: x - u.size * W / 2 + 1, y: y - H / 2 + 1, width: u.size * W - 2, height: H - 2, rx: 13, style: `fill:${EDGE};stroke:none` });
        for (let k = 0; k < u.size; k++) block(svg, x + (k - (u.size - 1) / 2) * (W - 1), y, W - 1, H - 4, 'yellow', u.on && !u.free ? k + 1 : 0);
      };
      for (const u of things.all) { u.handle.show(u.there); if (u.there && !u.free) part(u); }
      under(svg, 180, 168, 346, yes);
      signs(svg, 180, 168, [[String(n), 'info'], ['+'], [t ? String(t.size) : '', 'warn'], ['='], [String(t ? n + t.size : 10)]], 46);
      if (goal?.mark && !things.moved && !yes) way(svg, [332, 212], [332, 104], 6);
      for (const u of things.all) if (u.free) part(u); // over everything, while a finger has it
    });
    return tasks(goals, stage, { begin(g) { goal = g; n = g.have; lying = g.parts; help = false; start(); }, show() { help = true; start(); }, reached: () => inside()?.size === 10 - n, solve() { things.moved = true; put(things.all[9 - n], true); } });
  },

  // A cat on a tower that grows as the cat is pulled up. goals: { <check>: { low, tall, mark } }, or { low, add } for one tower alone
  towers(stage, { low = 3, tall = 5, from = low, goals = {} }) {
    const svg = stage.svg(360, 346, 'Two towers of blocks with a cat on each'), LOW = 268, H = 29, W = 92;
    let goal = null, now = { low, tall }, v = from, moved = false, help = false;
    const X = () => (now.tall ? 252 : 180), top = (n) => LOW - n * H, want = () => now.tall ?? now.low + now.add;
    const start = () => { v = now.low; moved = false; };
    stage.drawn(() => {
      if (!stage.held) v = Math.round(v);
      const n = Math.round(v), x = X(), more = n - now.low, level = !stage.held && n === want(), yes = level && !!goal;
      svg.clear();
      svg.add('rect', { x: 10, y: LOW, width: 340, height: 8, rx: 4, style: flat('wood') });
      if (now.tall) {
        svg.add('line', { x1: 44, x2: 318, y1: top(now.tall), y2: top(now.tall), style: level ? line('good', 4) : `${line('sun', 3)};stroke-dasharray:6 8` });
        for (let b = 0; b < now.tall; b++) block(svg, 92, top(b + 0.5), W, H, 'info');
        cat(svg, 92, top(now.tall), GRAY, level ? [1, 0] : [0.7, n > now.tall ? 0.8 : -0.8], -1);
      }
      if (help && !moved) for (let b = now.low; b < want(); b++) svg.add('rect', { x: x - W / 2 + 2, y: top(b + 1) + 2, width: W - 4, height: H - 4, rx: 7, style: `fill:none;${line('sun', 2.5)};stroke-dasharray:5 6` });
      for (let b = 0; b < n; b++) block(svg, x, top(b + 0.5), W, H, b < now.low ? 'info' : 'yellow', b < now.low ? 0 : b - now.low + 1);
      if (!moved && (goal?.mark || help)) way(svg, [x + 52, top(v) - 4], [x + 52, top(want()) - 42], 4);
      cat(svg, x, top(v), GINGER, now.tall ? (level ? [-1, 0] : [-0.7, n > now.tall ? -0.8 : 0.8]) : [0, 0.6]);
      svg.add('circle', { cx: x, cy: top(v) - 30, r: 37, class: `halo e${moved ? '' : ' here'}` });
      under(svg, 180, 311, 346, yes);
      const sum = [[String(now.low), 'info'], ...(more ? [['+'], [String(more), 'warn']] : [])];
      if (now.tall) {
        signs(svg, 92, 311, [[String(now.tall), 'info']]);
        if (level && more) signs(svg, 148, 311, [['=']]);
        sum.forEach((s, i) => signs(svg, (more ? 204 : 252) + i * 50, 311, [s]));
      } else signs(svg, 180, 311, [...sum, ...(level && more ? [['='], [String(n)]] : [])]);
    });
    stage.handle({
      at: () => [X(), top(v) - 30], to: (_, y) => { v = limit((LOW - y - 30) / H, now.low, 7); moved = true; }, way: 'upright',
      axes: [{ label: 'The tower under the cat', min: 0, max: 7, step: 1, get: () => v, set: (n) => { v = Math.max(n, now.low); moved = true; }, say: (n) => `${Math.round(n)} blocks` }],
    });
    return tasks(goals, stage, { begin(g) { goal = now = g; help = false; start(); }, show() { help = true; start(); }, reached: () => v === want(), solve() { v = want(); moved = true; } });
  },
};
visual('first-plus-minus', (stage, options) => PLAYS[options.play](stage, options));

// { show: 'plates', sum: [3, 2] } · { show: 'plate', sum } with its signs · { show: 'tree', have, take, signs } · { show: 'box', sum } · { show: 'all' }, all pairs that make ten ·
// { show: 'towers', low, tall } · { show: 'cats' } · { show: 'rows', sum }, red apples over green ones
visual('first-plus-minus-picture', (stage, o) => {
  const svg = stage.svg(...{ plates: [220, 100], plate: [240, 170], tree: [330, o.signs ? 336 : 270], box: [190, 92], all: [240, 180], towers: [150, 140], cats: [240, 200], rows: [240, 104] }[o.show]), [a, b] = o.sum ?? [];
  if (o.show === 'plates') [[a, 56, false], [b, 164, true]].forEach(([n, x, green]) => { plate(svg, x, 48, 52, 44); for (const [px, py] of LYING[n]) apple(svg, x + px * 36, 51 + py * 37, 16.5, { green }); });
  else if (o.show === 'plate') {
    plate(svg, 120, 56, 104, 52);
    LYING[a + b].forEach(([px, py], i) => apple(svg, 120 + px * 46, 58 + py * 38, 17, { green: i >= a }));
    signs(svg, 120, 142, [[String(a), 'bad'], ['+'], [String(b), 'good'], ['='], [String(a + b)]], 40);
  } else if (o.show === 'tree') {
    svg.add('rect', { x: 30, y: 246, width: 270, height: 20, rx: 10, style: flat('ground') });
    tree(svg);
    for (let i = 0; i < o.have; i++) if (i < o.have - o.take) apple(svg, ...SPOTS[i], 26); else ring(svg, ...SPOTS[i], 25);
    if (o.signs) signs(svg, 165, 300, [[String(o.have)], ['−'], [String(o.take), 'accent'], ['='], [String(o.have - o.take), 'bad']], 54);
  } else if (o.show === 'box') {
    svg.add('rect', { x: 3, y: 3, width: 184, height: 86, rx: 12, style: flat('wood') });
    for (let i = 0; i < 10; i++) { const x = 27 + i % 5 * 34, y = 27.5 + Math.floor(i / 5) * 37; svg.add('rect', { x: x - 15, y: y - 16.5, width: 30, height: 33, rx: 7, style: `fill:${DEEP};stroke:none` }); if (i < a + b) block(svg, x, y, 32, 35, i < a ? 'info' : 'yellow'); }
  } else if (o.show === 'all') {
    for (let r = 0; r < 5; r++) {
      const y = 20 + r * 35, n = 9 - r;
      for (let i = 0; i < 10; i++) block(svg, 39 + i * 18, y, 18, 27, i < n ? 'info' : 'yellow');
      for (const [x, k, color] of [[14, n, 'info'], [226, 10 - n, 'warn']]) svg.add('text', { x, y: y + 9, class: 'middle', style: `font-size:25px;font-weight:600;stroke:none;fill:var(--${color})` }, k);
    }
  } else if (o.show === 'towers') {
    for (const [x, n] of [[42, o.tall], [108, o.low]]) for (let i = 0; i < o.tall; i++) {
      const y = 124 - i * 24;
      if (i < n) block(svg, x, y, 52, 24, 'info'); else svg.add('rect', { x: x - 24, y: y - 10, width: 48, height: 20, rx: 5, style: `fill:none;${line('warn', 2.5)};stroke-dasharray:5 5` });
    }
  } else if (o.show === 'cats') {
    for (const [x, low] of [[66, 5], [174, 3]]) { for (let i = 0; i < 5; i++) block(svg, x, 184 - i * 25, 76, 25, i < low ? 'info' : 'yellow', i < low ? 0 : i - low + 1); cat(svg, x, 71, low === 5 ? GRAY : GINGER, [low === 5 ? 1 : -1, 0], low === 5 ? -1 : 1); }
  } else [[a, 30], [b, 80]].forEach(([n, y], k) => { for (let i = 0; i < n; i++) apple(svg, 28 + i * 46, y, 18, { green: k > 0 }); });
});
