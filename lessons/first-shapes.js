// Shapes for small children: a corner is pulled, a picture is built, a half is mirrored, a pattern goes on.
// 'first-shapes' is what moves, { show: 'corners' | 'build' | 'mirror' | 'pattern' }, for the four lessons; 'first-shapes-picture' draws pictures to look at.
const { PAINT, MIX, flat, line, child, number } = art;
/** Dark in both themes: eyes, and the holes of things. */
const DARK = MIX('text', 8, '#15152b');
const TINT = { triangle: MIX('bad', 72), square: 'var(--info)', circle: PAINT.sun, wing: PAINT.cloth };
const fill = (color) => `fill:${TINT[color] ?? PAINT[color] ?? color};stroke:none`;
/** Filled, with round corners. */
const soft = (color, width = 6) => `fill:${TINT[color] ?? color};stroke:${TINT[color] ?? color};stroke-width:${width}`;
/** A place where something goes. */
const empty = (on) => `fill:${on ? MIX('accent', 22) : PAINT.face};stroke:var(--accent);stroke-width:3;stroke-dasharray:6 7`;
const list = (points) => points.map(([x, y]) => `${round(x, 1)},${round(y, 1)}`).join(' ');
const far = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
const between = ([a, b], [c, d], p = 0.5) => [a + (c - a) * p, b + (d - b) * p];
/** How far p is from the line between a and b. */
const off = (p, a, b) => { const l = far(a, b) ** 2, t = l ? limit(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l, 0, 1) : 0; return far(p, between(a, b, t)); };
const eyes = (g, x, y, r) => {
  for (const s of [-1, 1]) g.add('circle', { cx: x + s * r * 0.5, cy: y - r * 0.15, r: r * 0.15, style: fill(DARK) });
  g.add('path', { d: `M${round(x - r * 0.34, 1)} ${round(y + r * 0.3, 1)}q${round(r * 0.34, 1)} ${round(r * 0.34, 1)} ${round(r * 0.68, 1)} 0`, style: `stroke:${DARK};stroke-width:${round(r * 0.13, 1)}` });
};

/**
 * A finger on the drawing takes the thing nearest to it: things() gives { id, at: [x, y], r }, where r is how near is near enough. take(id), move(id, x, y)
 * and drop(id, tapped) say what happens. With keys: space chooses the next thing, arrows move it, and Enter lets it go.
 */
function hand(stage, { things, take = () => {}, move, drop = () => {}, label }) {
  const pad = Object.assign(make('div'), { tabIndex: 0 });
  let held = null, by = [0, 0], from = [0, 0], tapped = true, finger = null, chosen = 0;
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', `${label}. Space chooses, arrow keys move, Enter lets go.`);
  pad.style.cssText = 'position:absolute;inset:0;touch-action:none;border-radius:16px';
  const start = (t, x, y) => { [held, by, from, tapped] = [t.id, [t.at[0] - x, t.at[1] - y], [x, y], true]; stage.held = true; held = take(t.id) ?? t.id; stage.update(); };
  const end = () => { if (held === null) return; const id = held; held = finger = null; stage.held = false; drop(id, tapped); stage.update(); };
  pad.addEventListener('pointerdown', (e) => {
    if (held !== null) return;
    const [x, y] = stage.place(e), near = things().map((t) => [far(t.at, [x, y]) - t.r, t]).filter(([d]) => d < 0).sort((a, b) => a[0] - b[0])[0];
    if (!near) return;
    finger = e.pointerId;
    try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    start(near[1], x, y);
  });
  pad.addEventListener('pointermove', (e) => {
    if (held === null || e.pointerId !== finger) return;
    const [x, y] = stage.place(e);
    if (far([x, y], from) > 9) tapped = false;
    if (!tapped) { move(held, x + by[0], y + by[1]); stage.update(); }
  });
  for (const name of ['pointerup', 'pointercancel']) pad.addEventListener(name, (e) => { if (e.pointerId === finger) end(); });
  pad.addEventListener('blur', end);
  pad.addEventListener('keydown', (e) => {
    const way = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key], all = things();
    if (!way && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (way && all.length) {
      if (held === null) start(all[chosen % all.length], ...all[chosen % all.length].at);
      tapped = false;
      from = [from[0] + way[0], from[1] + way[1]];
      move(held, from[0] + by[0], from[1] + by[1]);
      stage.update();
    } else { end(); if (e.key === ' ') chosen++; }
  });
  stage.box.append(pad);
  // A task can begin while a finger still holds something of the one before.
  return { letGo() { held = finger = null; stage.held = false; } };
}
/** Lets something glide: glide(f) calls f(0 to 1) in a third of a second, or f(1) at once when the phone's animations are off. */
function glider(stage) {
  let f = null, p = 0;
  const run = stage.motion((s) => { p = Math.min(1, p + s / 0.32); f?.(p * p * (3 - 2 * p)); if (p >= 1) { f = null; run.rest(); } stage.update(); }, { go: false });
  const glide = (act) => { if (stage.calm) act(1); else { [f, p] = [act, 0]; run.go(); } };
  glide.stop = () => { f = null; run.rest(); };
  return glide;
}
/** A round thing to hold. */
const grip = (g, [x, y], { color = 'e', r = 17, here, n } = {}) => {
  g.add('circle', { cx: x, cy: y, r: r + 9, class: `halo ${color}${here ? ' here' : ''}` });
  g.add('circle', { cx: x, cy: y, r, class: `grip ${color}` });
  if (n) g.add('text', { x, y: y + 7.5, class: 'on middle', style: 'font-size:21px' }, n);
};

// ---- Corners ----

const SQUARE = [[105, 62], [255, 62], [255, 212], [105, 212]];
/** Whether these corners make a shape one can see: no two on each other, none so flat or so sharp that it isn't a corner, and no side across another. */
function shaped(p, loose = -1) {
  const n = p.length, at = (i) => p[(i + n) % n];
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [at(i - 1), at(i), at(i + 1)], angle = Math.acos(limit(((a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])) / (far(a, b) * far(c, b) || 1), -1, 1)) * 360 / TAU;
    if (far(b, c) < 50 || angle < 20 || (angle > 163 && i !== loose)) return false;
    for (let j = i + 1; j < i + n - 1; j++) if (off(b, at(j), at(j + 1)) < 24) return false;
    for (let j = i + 2; j < i + n - 1; j++) {
      const [d, e] = [at(j), at(j + 1)], side = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
      if (side(b, c, d) * side(b, c, e) < 0 && side(d, e, b) * side(d, e, c) < 0) return false;
    }
  }
  return true;
}
const inside = ([x, y], p) => p.reduce((yes, [a, b], i) => { const [c, d] = p[(i + 1) % p.length]; return (b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a ? !yes : yes; }, false);
/** A shape with its sides, and a face where there is room for one. */
function shape(g, p, { width = 9, face = true, color = 'triangle', less = 0 } = {}) {
  g.add('polygon', { points: list(p), style: `fill:${TINT[color]};fill-opacity:.55;stroke:var(--info);stroke-width:${width}` });
  const room_ = (q) => (inside(q, p) ? Math.min(...p.map((a, i) => off(q, a, p[(i + 1) % p.length]))) - less : 0);
  if (!face) return;
  const c = p.reduce(([x, y], [a, b]) => [x + a / p.length, y + b / p.length], [0, 0]);
  // A little to each side there may be more room, in a shape with a corner that goes in.
  const [best, room] = [c, ...p.map((a) => between(c, a, 0.3))].map((q) => [q, room_(q)]).reduce((a, b) => (b[1] > a[1] * 1.25 ? b : a));
  if (room > 7) eyes(g, ...best, Math.min(room * 0.72, 26));
}
// goals: { <check>: { points, grow, only, square } }: the corners to begin with, whether a side can be pulled out, the one corner that moves,
// and whether it is to be a square. most: how many corners there can be.
function corners(stage, { goals = {}, points = [[80, 210], [270, 236], [190, 66]], grow = false, most = 4 }) {
  const svg = stage.svg(360, 300, 'A shape. Its corners can be pulled.'), g = svg.group();
  let p = points.map((q) => [...q]), start = p, goal = { grow }, moved = false, done = false, help = false, fresh = -1, line_ = null;
  const open = () => goal.grow && p.length < most;
  const sides = () => p.map((a, i) => between(a, p[(i + 1) % p.length]));
  const place = (i, x, y) => {
    const to = [limit(x, 30, 330), limit(y, 30, 270)];
    for (let k = 0; k < 9; k++) {
      const q = p.map((c, j) => (j === i ? between(to, p[i], k / 9) : c));
      if (shaped(q, i === fresh ? i : -1)) { p = q; return; }
    }
  };
  const fingers = hand(stage, {
    label: 'The corners of a shape',
    things: () => [...p.map((at, i) => ({ id: i, at, r: 52 })).filter((t) => goal.only === undefined || t.id === goal.only), ...(open() ? sides().map((at, i) => ({ id: 100 + i, at, r: 44 })) : [])],
    take(i) {
      if (i < 100) return i;
      fresh = i - 99;
      line_ = [p[i - 100], p[(i - 99) % p.length]];
      p = p.toSpliced(fresh, 0, between(...line_));
      return fresh;
    },
    move(i, x, y) { place(i, x, y); moved = true; },
    drop(i) {
      if (i === fresh && off(p[i], ...line_) < 26) { p = p.toSpliced(i, 1); moved = false; }
      fresh = -1;
      if (goal.square && far(p[i], SQUARE[i]) < 36) p[i] = [...SQUARE[i]];
    },
  });
  const reached = (o) => !stage.held && (o.square ? far(p[o.only], SQUARE[o.only]) < 1 : o.grow ? p.length === o.points.length + 1 : p.some((q, i) => far(q, start[i]) > 40));
  stage.drawn(() => {
    done = Object.values(goals).includes(goal) && reached(goal);
    g.clear();
    if (goal.square) g.add('polygon', { points: list(SQUARE), style: empty() });
    shape(g, p, { less: open() ? 15 : 0 });
    if (open()) sides().forEach((q, i) => {
      const hint = !moved && (i === goal.side || help);
      g.add('circle', { cx: q[0], cy: q[1], r: 22, class: `halo a${hint ? ' here' : ''}` });
      g.add('circle', { cx: q[0], cy: q[1], r: 13, class: 'grip a' });
      g.add('path', { d: `M${q[0] - 6} ${q[1]}h12M${q[0]} ${q[1] - 6}v12`, style: 'stroke:var(--card);stroke-width:3' });
    });
    p.forEach((q, i) => {
      if (goal.only !== undefined && goal.only !== i && !done) { g.add('circle', { cx: q[0], cy: q[1], r: 17, class: 'grip e' }); g.add('text', { x: q[0], y: q[1] + 7.5, class: 'on middle', style: 'font-size:21px' }, i + 1); } else grip(g, q, { n: i + 1, here: !moved && !done && (goal.only ?? goal.first) === i });
    });
    if (goal.first !== undefined && !moved) { const [x, y] = p[goal.first]; arrow(g, x - 30, y - 8, x - 84, y - 8); }
    if (goal.side !== undefined && !moved) { const [x, y] = sides()[goal.side]; arrow(g, x + 24, y - 24, x + 62, y - 62, 'a'); }
  });
  const begin = (name) => { fingers.letGo(); goal = goals[name] ?? { grow }; p = (goal.points ?? points).map((q) => [...q]); start = p.map((q) => [...q]); moved = help = false; fresh = -1; stage.update(); };
  return {
    begin,
    show() { p = start.map((q) => [...q]); moved = false; help = true; stage.update(); },
    checks: each(goals, (o) => () => reached(o)),
    solve: each(goals, (o) => () => { moved = true; if (o.square) p[o.only] = [...SQUARE[o.only]]; else if (o.grow) { const [x, y] = sides()[o.side ?? 0]; p = p.toSpliced((o.side ?? 0) + 1, 0, pushed(p, o.side ?? 0, x, y)); } else p[o.first ?? 0] = [96, 52]; stage.update(); }),
    film: each(goals, (o) => async (film) => {
      const i = o.square ? o.only : o.grow ? o.side ?? 0 : o.first ?? 0, from = o.grow ? sides()[i] : p[i];
      await film.move(from, o.square ? SQUARE[i] : o.grow ? pushed(p, i, ...from) : [96, 52], 1.5);
    }),
  };
}
const each = (goals, f) => Object.fromEntries(Object.entries(goals).map(([name, o]) => [name, f(o)]));
/** A place out from the middle of side i, where a corner of a bigger shape can be. */
const pushed = (p, i, x, y) => { const [a, b] = [p[i], p[(i + 1) % p.length]], l = far(a, b), c = p.reduce(([u, v], q) => [u + q[0] / p.length, v + q[1] / p.length], [0, 0]), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l], s = (x - c[0]) * n[0] + (y - c[1]) * n[1] < 0 ? -1 : 1; return [limit(x + s * n[0] * 62, 30, 330), limit(y + s * n[1] * 62, 30, 270)]; };
/** A short dotted arrow: pull it this way. */
function arrow(g, x1, y1, x2, y2, color = 'e') {
  const l = far([x1, y1], [x2, y2]), [u, v] = [(x2 - x1) / l, (y2 - y1) / l], c = `var(--${color === 'a' ? 'info' : 'accent'})`;
  g.add('path', { d: `M${round(x1, 1)} ${round(y1, 1)}L${round(x2 - u * 12, 1)} ${round(y2 - v * 12, 1)}`, style: `stroke:${c};stroke-width:4.5;stroke-dasharray:1 9` });
  g.add('path', { d: `M${round(x2, 1)} ${round(y2, 1)}L${round(x2 - u * 15 - v * 9, 1)} ${round(y2 - v * 15 + u * 9, 1)}L${round(x2 - u * 15 + v * 9, 1)} ${round(y2 - v * 15 - u * 9, 1)}Z`, style: `fill:${c};stroke:none` });
}

// ---- Build ----

const box = (w, h = w) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const ground = (g, y, h) => g.add('path', { d: `M0 ${y + 14}Q180 ${y - 12} 360 ${y + 14}V${h - 16}Q360 ${h} 344 ${h}H16Q0 ${h} 0 ${h - 16}Z`, style: flat('ground') });
const waves = (g, x, y, w) => { let d = `M${x} ${y}`; for (let i = 0; i < w / 36; i++) d += 'q9 -9 18 0t18 0'; g.add('path', { d, style: line('white', 4) }); };
/** pieces: a shape, what it is, where it goes (to) and where it lies (from). still: it is at its place already. */
const BUILD = {
  house: {
    height: 300, from: 'roof', back(g) { ground(g, 244, 300); },
    pieces: [{ is: 'square', p: box(124), to: [238, 190], still: true }, { is: 'triangle', p: [[-82, 40], [82, 40], [0, -40]], to: [238, 86], from: [88, 230] }],
    then(g) {
      g.add('path', { d: 'M222 252V208Q222 192 238 192Q254 192 254 208V252Z', style: flat('wood') });
      for (const x of [186, 264]) { g.add('rect', { x, y: 148, width: 28, height: 28, rx: 4, style: flat('sun') }); }
      g.add('circle', { cx: 238, cy: 92, r: 11, style: flat('sun') });
      child(g, 96, 200, { who: 2, arms: -14 });
      art.sun(g, 54, 54, 19);
    },
  },
  square: {
    height: 270, arrow: [92, 100, 152, 46], back() {},
    pieces: [{ is: 'triangle', p: [[-68, -68], [-68, 68], [68, 68]], to: [236, 90], still: true }, { is: 'triangle', p: [[-68, -68], [68, -68], [68, 68]], to: [236, 90], from: [92, 188] }],
    then(g) { eyes(g, 236, 90, 32); },
  },
  boat: {
    height: 330, back(g, done) { g.add('rect', { x: 0, y: 176, width: 360, height: 52, rx: 16, style: flat('day') }); waves(g, 14, 196, 60); waves(g, 276, 196, 60); g.add('path', { d: 'M152 38V150', style: line('wood', 7) }); if (done) { art.sun(g, 300, 54, 18); g.add('path', { d: 'M104 152V146Q104 138 116 138Q128 138 128 146V152Z', style: flat('info') }); art.head(g, 116, 124, 15, { who: 3 }); } },
    pieces: [
      { is: 'square', p: box(72), to: [180, 184], from: [56, 282] }, { is: 'triangle', p: [[-36, -36], [36, -36], [-36, 36]], to: [256, 184], from: [142, 282] },
      { is: 'triangle', p: [[-43, -43], [43, 43], [-43, 43]], to: [203, 97], from: [228, 276] }, { is: 'triangle', p: [[-36, -36], [36, -36], [36, 36]], to: [104, 184], from: [314, 282] },
    ],
    then(g) { g.add('path', { d: 'M152 34l-34 12 34 12Z', style: flat('sun') }); for (const x of [162, 198]) g.add('circle', { cx: x, cy: 184, r: 10, style: flat('white') }); waves(g, 86, 222, 190); },
  },
  fish: {
    height: 330, back(g) { g.add('rect', { width: 360, height: 222, rx: 16, style: flat('day') }); waves(g, 26, 26, 60); waves(g, 270, 40, 60); g.add('path', { d: 'M28 222q-12 -24 0 -44t0 -40M330 222q12 -22 0 -40t2 -34', style: line('ground', 8) }); },
    pieces: [{ is: 'square', p: box(96), to: [170, 118], from: [66, 276] }, { is: 'triangle', p: [[-27, 0], [27, -48], [27, 48]], to: [93, 118], from: [180, 276] }, { is: 'triangle', p: [[-27, 0], [27, -48], [27, 48]], to: [247, 118], from: [290, 276] }],
    then(g) { g.add('circle', { cx: 150, cy: 100, r: 10, style: flat('white') }); g.add('circle', { cx: 148, cy: 100, r: 5, style: flat('ink') }); g.add('path', { d: 'M168 128q18 12 30 -2', style: line('white', 5) }); for (const [x, y, r] of [[54, 84, 7], [44, 62, 5], [58, 44, 4]]) g.add('circle', { cx: x, cy: y, r, style: line('white', 3) }); },
  },
};
const LOOSE = [['square', 50, 62], ['square', 130, 62], ['triangle', 214, 62], ['triangle', 302, 62], ['triangle', 214, 148], ['triangle', 302, 148]];
/** goals: { <check>: one of BUILD }. Without goals: shapes to build with as one likes, and a tap turns one. */
function build(stage, { goals = {} }) {
  const free = !Object.keys(goals).length, high = free ? 330 : Math.max(...Object.values(goals).map((n) => BUILD[n].height)), svg = stage.svg(360, high, free ? 'Shapes to build with. A tap turns one.' : 'Shapes, and places where they go');
  const g = svg.group(), glide = glider(stage);
  let now = null, pieces = [], held = -1, moved = false, help = false, turned = false, back = null;
  const same = (a, b) => list(a.p) === list(b.p), full = (k) => pieces.some((q) => q.in === k);
  const begin = (name) => {
    fingers.letGo();
    glide.stop();
    back = null;
    now = BUILD[goals[name]] ?? null;
    pieces = now ? now.pieces.map((q, i) => ({ ...q, at: [...(q.still ? q.to : q.from)], in: q.still ? i : -1 }))
      : LOOSE.map(([is, x, y]) => ({ is, p: is === 'square' ? box(72) : [[-36, -36], [36, 36], [-36, 36]], at: [x, y], turn: 0 }));
    held = -1;
    moved = help = false;
    stage.update();
  };
  const reached = () => !stage.held && pieces.every((q) => q.in >= 0);
  const fingers = hand(stage, {
    label: 'Shapes to move',
    things: () => pieces.map((q, id) => ({ id, at: q.at, r: 54 })).filter(({ id }) => free || pieces[id].in < 0),
    take(i) {
      glide.stop();
      // The one that is held lies on top. Another one that was on its way back is there at once.
      const [q] = pieces.splice(i, 1);
      if (back && back !== q) back.at = [...back.from];
      back = null;
      pieces.push(q);
      held = pieces.length - 1;
      return held;
    },
    move(i, x, y) { pieces[i].at = [limit(x, 20, 340), limit(y, 20, high - 20)]; moved = true; },
    drop(i, tapped) {
      const q = pieces[i];
      held = -1;
      if (free) { if (tapped) { q.turn = (q.turn + 90) % 360; turned = true; } else q.at = q.at.map((v) => snap(v - 2, 9) + 2); return; }
      const k = now.pieces.findIndex((s, j) => !full(j) && same(s, q) && far(s.to, q.at) < 62);
      if (k >= 0) { q.at = [...now.pieces[k].to]; q.in = k; return; }
      if (tapped) return;
      const from = [...q.at];
      back = q;
      glide((p) => { q.at = between(from, q.from, p); });
    },
  });
  stage.drawn(() => {
    const done = now && pieces.every((q) => q.in >= 0);
    g.clear();
    if (free) g.add('rect', { width: 360, height: high, rx: 16, style: flat('face') });
    now?.back(g, done);
    if (now && !done) now.pieces.forEach((s, k) => { if (!full(k)) g.add('polygon', { points: list(s.p.map(([x, y]) => [x + s.to[0], y + s.to[1]])), style: empty(held >= 0 && same(s, pieces[held])) }); });
    const order = pieces.map((q, i) => [q, i]).sort((a, b) => (a[0].in < 0) - (b[0].in < 0));
    for (const [q, i] of order) {
      const s = g.group({ transform: `translate(${round(q.at[0], 1)} ${round(q.at[1], 1)})${q.turn ? ` rotate(${q.turn})` : ''}` });
      s.add('polygon', { points: list(q.p), style: `fill:${TINT[q.is]};stroke:var(--card);stroke-width:${i === held ? 5 : 3}` });
      // That a tap turns one: a round arrow on each triangle, until one was turned.
      if (free && !turned && q.is === 'triangle') art.bow(s.group({ transform: 'translate(-13 13) scale(.8)' }), 0, 0, 13, 0.1, 0.9, line('white', 4.5));
    }
    if (done) now.then(g);
    else if (now && !moved && now.pieces.length === 2) { const a = pieces.at(-1).at, b = now.pieces.at(-1).to; arrow(g, ...(now.arrow ?? [...between(a, b, 0.42), ...between(a, b, 0.72)])); }
  });
  begin('');
  return {
    begin, show() { help = true; for (const q of pieces) if (q.in < 0) q.at = [...q.from]; stage.update(); },
    checks: each(goals, () => reached),
    solve: each(goals, () => () => { glide.stop(); for (const q of pieces) if (q.in < 0) { q.in = now.pieces.findIndex((s, j) => !full(j) && same(s, q)); q.at = [...now.pieces[q.in].to]; } moved = true; stage.update(); }),
    film: each(goals, () => async (film) => { for (const s of now.pieces) if (!s.still) await film.move(s.from, s.to, 1); }),
  };
}

// ---- Mirror ----

/** The right half of something with two sides, from the middle at 0, 0. Each is [d, color]. */
const HALF = {
  butterfly: [['M0 -12C14 -92 104 -128 126 -84C142 -42 84 2 0 6Z', 'wing'], ['M0 4C62 2 112 34 96 78C80 116 20 92 0 34Z', 'square']],
  ladybird: [['M0 -74C64 -74 104 -34 104 18C104 76 60 110 0 110Z', 'triangle']],
  heart: [['M0 -58C22 -112 112 -96 104 -22C98 34 34 74 0 104Z', 'triangle']],
};
const SPOTS = { butterfly: [[78, -70, 17], [34, -30, 10], [56, 50, 16]], ladybird: [[42, -32, 16], [66, 26, 17], [30, 72, 14]] };
/** One half, on the side s: 1 is the right one and -1 the left one. */
function half(g, what, s = 1, { color, spots = SPOTS[what] ?? [] } = {}) {
  const k = g.group({ transform: `scale(${s} 1)` });
  for (const [d, own] of HALF[what]) k.add('path', { d, style: fill(color ?? own) });
  for (const [x, y, r] of spots) k.add('circle', { cx: x, cy: y, r, style: fill(what === 'ladybird' ? 'ink' : 'circle') });
  return k;
}
function middle(g, what) {
  if (what === 'butterfly') {
    for (const s of [-1, 1]) g.add('path', { d: `M0 -46q${s * 4} -34 ${s * 24} -44`, style: line('ink', 4) });
    g.add('ellipse', { cx: 0, cy: 6, rx: 9, ry: 46, style: fill('ink') });
    g.add('circle', { cx: 0, cy: -46, r: 13, style: fill('ink') });
  } else if (what === 'ladybird') {
    for (const s of [-1, 1]) g.add('path', { d: `M${s * 10} -94q${s * 4} -18 ${s * 20} -22`, style: line('ink', 4) });
    g.add('path', { d: 'M-40 -66Q-36 -104 0 -104Q36 -104 40 -66Q0 -82 -40 -66Z', style: fill('ink') });
    for (const s of [-1, 1]) g.add('circle', { cx: s * 15, cy: -86, r: 5, style: fill('white') });
    g.add('path', { d: 'M0 -74V110', style: line('ink', 4) });
  }
}
/** The line in the middle. */
const fold = (g, x, y1, y2) => g.add('path', { d: `M${x} ${y1}V${y2}`, style: `${line('pale', 3)};stroke-dasharray:7 8` });
const HEART = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU / 2, s = Math.sin(a); return [180 - 7.2 * 16 * s ** 3, 138 - 7.2 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
const PENS = ['var(--accent)', 'var(--info)', TINT.triangle, PAINT.sun];
/** goals: { <check>: { do: 'draw' | 'fold' | 'spot', what } }. Without goals: a sheet to draw on. */
function mirror(stage, { goals = {} }) {
  const svg = stage.svg(360, 300, 'Two sides, and a line in the middle'), g = svg.group(), glide = glider(stage), X = 180, Y = 148, LIES = [180, 262];
  let goal = { do: 'draw', free: true }, lines = [], pen = [96, 92], k = 1, spot = [...LIES], tries = 0, moved = false, help = false;
  const begin = (name) => {
    fingers.letGo();
    glide.stop();
    goal = goals[name] ?? { do: 'draw', free: true };
    [lines, k, spot, tries, moved, help] = [[], 1, [...LIES], 0, false, false];
    pen = goal.free ? [96, 92] : [...HEART[0]];
    stage.update();
  };
  const last = () => SPOTS[goal.what].at(-1), target = () => [X + last()[0], Y + last()[1]];
  const long = () => lines.reduce((sum, l) => sum + l.p.reduce((s, q, i) => s + (i ? far(q, l.p[i - 1]) : 0), 0), 0);
  const reached = (o) => !stage.held && (o.do === 'draw' ? long() > 170 : o.do === 'fold' ? k === -1 : far(spot, target()) < 1);
  const TIP = 128;
  const fingers = hand(stage, {
    label: 'A side to draw on or to move',
    things: () => (goal.do === 'draw' ? [{ id: 0, at: pen, r: 900 }] : goal.do === 'fold' ? [{ id: 1, at: [X + TIP * k, Y - 78], r: 70 }] : [{ id: 2, at: spot, r: 60 }]),
    take(i) { glide.stop(); if (i === 0) lines.push({ color: PENS[lines.length % PENS.length], p: [] }); },
    move(i, x, y) {
      moved = true;
      if (i === 0) { const q = [limit(x, 12, 348), limit(y, 12, 288)], l = lines.at(-1).p; if (!l.length) l.push(pen); if (far(q, l.at(-1)) > 3) l.push(q); pen = q; } else if (i === 1) k = limit((x - X) / TIP, -1, 1);
      else spot = [limit(x, 20, 340), limit(y, 20, 280)];
    },
    drop(i) {
      if (i === 0) { if (!lines.at(-1).p.length) lines.pop(); if (lines.length > 40) lines.shift(); } else if (i === 1) { const from = k, to = k < 0.35 ? -1 : 1; glide((p) => { k = p === 1 ? to : from + (to - from) * p; }); } else if (far(spot, target()) < Math.min(38, far(LIES, target()) / 2)) spot = target();
      else if (moved && ++tries > 1) help = true;
    },
  });
  const spotOf = (w) => fill(w === 'ladybird' ? 'ink' : 'circle');
  stage.drawn(() => {
    g.clear();
    if (goal.do === 'draw') {
      g.add('rect', { x: 2, y: 2, width: 356, height: 296, rx: 18, style: `fill:${PAINT.face};stroke:${PAINT.soft};stroke-width:3` });
      if (!goal.free) g.add('polyline', { points: list(HEART), style: 'stroke:var(--accent);stroke-width:4;stroke-dasharray:2 11' });
      fold(g, X, 14, 286);
      for (const l of lines) for (const s of [1, -1]) g.add('polyline', { points: list(l.p.map(([x, y]) => [X + s * (x - X), y])), style: `stroke:${l.color};stroke-width:13` });
      const done = !goal.free && reached(goal), twin = [2 * X - pen[0], pen[1]];
      if (done) return;
      if (moved || goal.free) g.add('circle', { cx: twin[0], cy: twin[1], r: 13, style: `fill:${PAINT.face};stroke:var(--accent);stroke-width:4` });
      grip(g, pen, { here: !moved, r: 15 });
      if (!moved && !goal.free) { const [x, y] = HEART[7], [u, v] = HEART[9], a = Math.atan2(v - y, u - x) * 360 / TAU; g.add('path', { d: 'M12 0L-7 10V-10Z', transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${round(a, 1)})`, style: 'fill:var(--accent);stroke:none' }); }
      return;
    }
    const m = g.group({ transform: `translate(${X} ${Y})` }), w = goal.what;
    if (goal.do === 'fold') {
      half(m, w, -1);
      if (k >= 0) half(m, w, Math.max(k, 0.02));
      // Turned over, one sees its other side, a little lighter: and that it fits.
      else { const b = half(m, w, k, { color: MIX('accent', 30, PAINT.white), spots: [] }); b.root.setAttribute('opacity', 0.72); for (const [d] of HALF[w]) b.add('path', { d, style: `stroke:${PAINT.white};stroke-width:3` }); }
      middle(m, w);
      if (k !== -1) grip(g, [X + TIP * k, Y - 78], { here: !moved });
      if (!moved) arrow(g, X + 92, 22, X - 92, 22);
      return;
    }
    const all = SPOTS[w], yes = far(spot, target()) < 1;
    half(m, w, -1);
    half(m, w, 1, { spots: all.slice(0, -1) });
    middle(m, w);
    if (!yes) {
      if (help) g.add('circle', { cx: target()[0], cy: target()[1], r: last()[2] + 5, style: empty() });
      g.add('circle', { cx: spot[0], cy: spot[1], r: last()[2] + (stage.held ? 20 : 9), class: `halo e${moved ? '' : ' here'}`, style: 'stroke-width:3' });
    }
    g.add('circle', { cx: spot[0], cy: spot[1], r: last()[2], style: spotOf(w) });
  });
  if (stage.controls && goal.free && !Object.keys(goals).length) stage.buttons([[sign('M7 21Q6.175 21 5.588 20.413T5 19V6H4V4H9V3H15V4H20V6H19V19Q19 19.825 18.413 20.413T17 21H7ZM17 6H7V19H17V6ZM9 17H11V8H9V17ZM13 17H15V8H13V17Z', 'An empty sheet'), () => { lines = []; pen = [96, 92]; }]]);
  return {
    begin, show() { help = true; spot = [...LIES]; moved = false; stage.update(); },
    checks: each(goals, (o) => () => reached(o)),
    solve: each(goals, (o) => () => { glide.stop(); moved = true; if (o.do === 'draw') { lines = [{ color: PENS[0], p: HEART }]; pen = [...HEART.at(-1)]; } else if (o.do === 'fold') k = -1; else spot = target(); stage.update(); }),
    film: each(goals, (o) => async (film) => {
      if (o.do === 'draw') { for (const [a, b] of [[0, 14], [14, 27], [27, 40]]) await film.move(HEART[a], HEART[b], 0.7); } else if (o.do === 'fold') { await film.move([X + TIP, Y - 78], [X - TIP, Y - 78], 1.6); await film.wait(0.4); } else await film.move(LIES, target(), 1.2);
    }),
  };
}

// ---- Pattern ----

const KIND = { T: 'triangle', S: 'square', C: 'circle' };
/** One flag, as large as s, hanging from x, y. */
function flag(g, kind, x, y, s, style) {
  const own = style ?? soft(KIND[kind], 5), r = s / 2 - 2.5, a = { style: own };
  if (kind === 'T') g.add('polygon', { ...a, points: list([[x - r, y + 3], [x + r, y + 3], [x, y + s - 3]]) });
  else if (kind === 'S') g.add('rect', { ...a, x: x - r, y: y + 3, width: 2 * r, height: 2 * r });
  else g.add('circle', { ...a, cx: x, cy: y + r + 3, r });
}
const tree = (g, x, y, s = 1) => { const t = g.group({ transform: `translate(${x} ${y}) scale(${s})` }); t.add('rect', { x: -7, y: -60, width: 14, height: 60, rx: 4, style: flat('wood') }); for (const [a, b, r] of [[0, -98, 30], [-20, -74, 22], [20, -74, 22]]) t.add('circle', { cx: a, cy: b, r, style: flat('ground') }); };
/** A row of flags on a string, from x1 to x2. gap: the places that are empty, and unit: how many belong together, if that is shown. */
function row(g, text, { x = 0, y = 20, pitch = 54, size = 46, gap = [], unit = 0, on = false, mark = true } = {}) {
  const at = (i) => x + pitch * (i + 0.5);
  if (unit) for (let i = 0; i < text.length; i += unit) { const n = Math.min(unit, text.length - i); g.add('rect', { x: at(i) - pitch / 2 + 2, y: y - 9, width: pitch * n - 4, height: size + 20, rx: 14, style: `fill:${MIX('accent', i / unit % 2 ? 14 : 30)};stroke:none` }); }
  g.add('path', { d: `M${x} ${y}H${x + pitch * text.length}`, style: line('wood', 4) });
  [...text].forEach((kind, i) => {
    if (gap.includes(i)) { if (mark) g.add('rect', { x: at(i) - size / 2, y: y + 3, width: size, height: size - 2, rx: 10, style: empty(on) }); } else flag(g, kind, at(i), y, size);
  });
  return at;
}
/** goals: { <check>: { pull: true, row } or { row: 'TSTSTS', gap: [5], tray: 'TS', unit: 2 } }. pull: the string is pulled out of a bag. */
function pattern(stage, { goals = {}, row: text = 'TCTC' }) {
  const svg = stage.svg(360, 250, 'Flags on a string'), id = `bag${Math.random().toString(36).slice(2, 8)}`, g = svg.group(), FROM = 236, TO = 46, MOUTH = 290, Y = 62, glide = glider(stage);
  g.root.before(Object.assign(document.createElementNS(SVG, 'clipPath'), { id }));
  const clip = svg.root.querySelector('clipPath');
  clip.append(svg.set(document.createElementNS(SVG, 'rect'), { x: -30, y: 0, width: MOUTH + 30, height: 250 }));
  let goal = { pull: true, row: text, free: true }, end = FROM, gap = [], held = null, at = [0, 0], moved = false, help = false;
  const begin = (name) => { fingers.letGo(); glide.stop(); goal = goals[name] ?? { pull: true, row: text, free: true }; gap = [...(goal.gap ?? [])]; [end, held, moved, help] = [FROM, null, false, false]; stage.update(); };
  const lies = (i) => { const n = goal.tray.length; return [180 + (i - (n - 1) / 2) * 112, 196]; };
  const P = 54, put = (i) => [18 + P * (i + 0.5), Y - 4 + 23], reached = (o) => !stage.held && (o.pull ? end <= TO + 6 : !gap.length);
  const fingers = hand(stage, {
    label: 'Flags to move',
    things: () => (goal.pull ? [{ id: 'end', at: [end, Y], r: 70 }] : gap.length ? [...goal.tray].map((kind, i) => ({ id: kind, at: lies(i), r: 56 })) : []),
    take(i) { glide.stop(); if (!goal.pull) { held = i; at = lies(goal.tray.indexOf(i)); } },
    move(i, x, y) { moved = true; if (goal.pull) end = limit(x, TO, FROM); else at = [limit(x, 20, 340), limit(y, 20, 230)]; },
    drop(i, tapped) {
      if (goal.pull) { if (end < TO + 40) end = TO; return; }
      const k = gap.findIndex((j) => far(put(j), at) < 50);
      if (k >= 0 && goal.row[gap[k]] === i) { gap.splice(k, 1); held = null; return; }
      if (tapped) { held = null; return; }
      if (k >= 0) help = true; // the flags that belong together are shown
      const from = [...at], to = lies(goal.tray.indexOf(i));
      glide((p) => { at = between(from, to, p); if (p === 1) held = null; });
    },
  });
  stage.drawn(() => {
    g.clear();
    if (goal.pull) {
      const out = g.group({ 'clip-path': `url(#${id})` }), PITCH = 55;
      g.add('rect', { x: 196, y: 152, width: 164, height: 11, rx: 5, style: flat('wood') });
      for (const x of [214, 334]) g.add('rect', { x, y: 158, width: 10, height: 82, rx: 4, style: flat('wood') });
      ground(g, 226, 250);
      tree(g, 46, 236, 1.4);
      out.add('path', { d: `M${end} ${Y}H${MOUTH}`, style: line('wood', 4) });
      for (let i = 0; i < 6; i++) { const x = end + 46 + i * PITCH; if (x - 30 < MOUTH) flag(out, goal.row[i % goal.row.length], x, Y, 50); }
      // The bag lies on a table, with its opening to the left.
      g.add('path', { d: 'M292 44Q330 22 350 52Q366 100 350 140Q346 153 326 153H300Q282 146 290 124Z', style: fill('wing') });
      g.add('ellipse', { cx: 292, cy: 90, rx: 13, ry: 48, style: `fill:${DARK};stroke:${PAINT.sun};stroke-width:5` });
      g.root.append(out.root);
      if (end > TO || goal.free) grip(g, [end, Y], { here: !moved });
      if (!moved) arrow(g, end - 34, Y, end - 112, Y);
      return;
    }
    row(g, goal.row, { x: 18, y: Y - 4, pitch: P, size: 46, gap, on: !!held, unit: help && gap.length ? goal.unit : 0 });
    if (!gap.length) { ground(g, 218, 250); child(g, 128, 172, { who: 1, arms: -14 }); child(g, 232, 172, { who: 0, arms: -14, color: 'info' }); return; }
    [...goal.tray].forEach((kind, i) => {
      const [x, y] = lies(i);
      g.add('rect', { x: x - 48, y: y - 48, width: 96, height: 96, rx: 24, style: flat('face') });
      if (held !== kind) flag(g, kind, x, y - 33, 66);
    });
    if (held) { const near = gap.some((j) => far(put(j), at) < 50), s = near ? 46 : 66; flag(g, held, at[0], at[1] - s / 2, s); }
  });
  return {
    begin, show() { help = true; gap = [...goal.gap]; stage.update(); },
    checks: each(goals, (o) => () => reached(o)),
    solve: each(goals, (o) => () => { glide.stop(); moved = true; held = null; if (o.pull) end = TO; else gap = []; stage.update(); }),
    film: each(goals, (o) => async (film) => { if (o.pull) await film.move([FROM, Y], [TO, Y], 2); else for (const j of o.gap) await film.move(lies(o.tray.indexOf(o.row[j])), put(j), 1.1); }),
  };
}

visual('first-shapes', (stage, o) => ({ corners, build, mirror, pattern })[o.show](stage, o));

// ---- Pictures ----

const SHAPES = {
  thin: [[14, 104], [146, 84], [44, 20]], tall: [[60, 12], [110, 108], [38, 104]], triangle: [[80, 14], [134, 106], [26, 106]], square: [[36, 16], [124, 16], [124, 104], [36, 104]],
  long: [[12, 40], [140, 22], [148, 78], [20, 96]], five: [[80, 10], [136, 50], [115, 110], [45, 110], [24, 50]], leaning: [[18, 20], [112, 30], [142, 104], [40, 100]],
};
// { show: 'shape', is: one of SHAPES, or 'circle', count: true for dots at its corners } · { show: 'many' } · { show: 'build', is: one of BUILD, done } ·
// { show: 'apart' }, two triangles · { show: 'sides', what, other: true for two sides that differ } · { show: 'part', what, side, as } · { show: 'flag', kind } · { show: 'row', row, gap } · { show: 'party' }
visual('first-shapes-picture', (stage, o) => {
  const size = { build: o.is === 'square' ? [180, 180] : [360, 300], many: [300, 130], apart: [230, 120], sides: [300, 250], part: [160, 120], row: [330, 66], party: [360, 200] }[o.show] ?? [160, 120], svg = stage.svg(...size);
  if (o.show === 'shape') {
    if (o.is === 'circle') { svg.add('circle', { cx: 80, cy: 60, r: 48, style: `fill:${TINT.circle};fill-opacity:.55;stroke:var(--info);stroke-width:7` }); return; }
    shape(svg, SHAPES[o.is], { width: 7, face: false, color: o.color });
    if (o.count) for (const [x, y] of SHAPES[o.is]) svg.add('circle', { cx: x, cy: y, r: 9, class: 'grip e' });
  } else if (o.show === 'many') [[[14, 112], [92, 112], [50, 18]], [[108, 22], [196, 52], [112, 76]], [[206, 112], [286, 104], [268, 14]], [[116, 114], [190, 112], [184, 82]]].forEach((p, i) => shape(svg, p, { width: 6, face: i !== 3, color: ['triangle', 'circle', 'wing', 'triangle'][i] }));
  else if (o.show === 'build') {
    const b = BUILD[o.is], g = o.is === 'square' ? svg.group({ transform: 'translate(-146 0)' }) : svg;
    b.back(g, o.done);
    b.pieces.forEach((q, i) => g.add('polygon', { points: list(q.p.map(([x, y]) => [x + q.to[0], y + q.to[1]])), style: i === o.gap ? empty() : `fill:${TINT[q.is]};stroke:var(--card);stroke-width:3` }));
    if (o.done) b.then(g);
  } else if (o.show === 'apart') {
    svg.add('polygon', { points: '14,14 14,106 106,106', style: fill('triangle') });
    svg.add('polygon', { points: '124,14 216,14 216,106', style: fill('triangle') });
  } else if (o.show === 'sides') {
    const g = svg.group({ transform: 'translate(150 132)' });
    half(g, o.what, -1);
    const k = o.other ? g.group({ transform: 'scale(.55)' }) : g;
    half(k, o.what, 1);
    middle(g, o.what);
    if (o.line) fold(svg, 150, 4, 246);
  } else if (o.show === 'part') {
    const g = svg.group({ transform: `translate(${o.side < 0 ? 108 : 52} 58) scale(.52)` });
    if (o.as === 'ball') g.add('path', { d: 'M0 -84A84 84 0 0 1 0 84Z', style: fill('triangle') });
    else half(g, o.what, o.side);
    fold(svg, o.side < 0 ? 108 : 52, 2, 118);
  } else if (o.show === 'flag') flag(svg, o.kind, 80, 18, 84);
  else if (o.show === 'row') row(svg, o.row, { x: 3, y: 9, pitch: 54, size: 46, gap: o.gap ?? [] });
  else {
    svg.add('rect', { width: 360, height: 200, rx: 18, style: flat('day') });
    svg.add('path', { d: 'M0 176Q180 160 360 176V182Q360 200 342 200H18Q0 200 0 182Z', style: flat('ground') });
    tree(svg, 30, 186, 1.1);
    tree(svg, 330, 186, 1.1);
    row(svg, 'TSCTSC', { x: 30, y: 46, pitch: 50, size: 40 });
    child(svg, 136, 124, { who: 2, arms: -14 });
    child(svg, 222, 124, { who: 3, arms: -14, color: 'info' });
  }
});
