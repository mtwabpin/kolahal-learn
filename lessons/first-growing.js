// Plants and animals, for small children. 'first-growing' is what moves, in four kinds: a seed that gets water and light, an egg that becomes a
// butterfly along a path, animals that reach for their food, and animals that go home. 'first-growing-picture' draws the pictures to choose from.
const { PAINT, MIX, flat, line, spot, bow, sun } = art;
const two = (a, part, b) => `color-mix(in srgb, ${a} ${round(limit(part, 0, 1) * 100)}%, ${b})`, paint = (color) => `fill:${color};stroke:none`;
const drawn = (style) => `fill:none;${style}`;
const at = (g, x, y, size = 1, turn = 0, flip = 1) => g.group({ transform: `translate(${round(x, 2)} ${round(y, 2)}) rotate(${round(turn, 2)}) scale(${round(size * flip, 3)} ${round(size, 3)})` });
/** A scene with round corners. */
function window_(g, w, h, color = PAINT.day) {
  const id = `cut${Math.random().toString(36).slice(2, 9)}`, cut = g.add('clipPath', { id }), shape = document.createElementNS(SVG, 'rect');
  cut.append(shape);
  g.set(shape, { width: w, height: h, rx: 18 });
  const s = g.group({ 'clip-path': `url(#${id})` });
  s.add('rect', { width: w, height: h, style: paint(color) });
  return s;
}
/** What is drawn follows what is so: when a finger lets go, the thing glides to its place. value() is a list of numbers to draw, from(list) starts there. */
function glide(stage, now) {
  let shown = [];
  const m = stage.motion((s) => {
    const to = now();
    shown = shown.map((v, i) => v + (to[i] - v) * Math.min(1, s * 9));
    if (shown.every((v, i) => Math.abs(to[i] - v) < 0.004 * Math.max(1, Math.abs(to[i])))) { shown = to; m.rest(); }
    stage.draw();
  }, { go: false });
  return { value() { if (!m.on || stage.held) { m.rest(); shown = now(); } return shown; }, from(list) { if (stage.calm) return; shown = list; m.go(); } };
}
/** The grip of what is pulled. A bare one is only a ring around the thing itself. */
function grip(svg, { r = 15, bare = false } = {}) {
  const halo = svg.add('circle', { r: bare ? r : r + 8, class: 'halo e' }), dot = bare ? null : svg.add('circle', { r, class: 'grip e' });
  return { to(x, y, moved, on = true) { for (const s of [halo, dot]) if (s) { svg.set(s, { cx: x, cy: y }); svg.show(s, on); } halo.classList.toggle('here', !moved); } };
}
const dashed = (width = 4) => `fill:none;${line('accent', width)};stroke-dasharray:6 7`;
/** Dots from one place to another, over the places of a list. */
const dots = (g, list) => { for (const [x, y] of list) g.add('circle', { cx: x, cy: y, r: 3, style: flat('accent') }); };
const between = ([a, b], [c, d], from = 44, to = 44, step = 11) => { const l = Math.hypot(c - a, d - b), out = []; for (let k = from; k <= l - to; k += step) out.push([a + (c - a) * k / l, b + (d - b) * k / l]); return out; };
const mix2 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

const GREEN = MIX('good', 74), LIGHT = MIX('good', 55, '#dfe9a0'), SOIL = two('#8a5a3c', 0.72, 'var(--card)'), WET = two('#5f3b28', 0.85, 'var(--card)'), PINK = MIX('bad', 45, '#ffd3dc'), ORANGE = MIX('warn', 55, '#ee8b3a'), YELLOW = MIX('warn', 50, '#ffdf7e'), BROWN = two('#a87048', 0.85, 'var(--card)'), GRAY = two('#9a94a8', 0.85, 'var(--card)'), RED = MIX('bad', 75, '#e0503c');
const eye = (g, x, y, r = 3.4) => { g.add('circle', { cx: x, cy: y, r, style: flat('ink') }); g.add('circle', { cx: x + r * 0.3, cy: y - r * 0.35, r: r * 0.32, style: flat('white') }); };
/** A leaf from 0, 0 to the right, 40 long. */
const leaf = (g, color = GREEN) => { g.add('path', { d: 'M0 0Q12 -17 40 -3Q20 15 0 0Z', style: paint(color) }); g.add('path', { d: 'M3 0Q18 -4 34 -3', style: drawn(`stroke:${MIX('good', 45)};stroke-width:2`) }); };

// ---- A seed ----

function can(g, tilt) { // a watering can, its spout at the right; 84 wide
  const c = g.group({ transform: `rotate(${tilt})` });
  c.add('path', { d: 'M-22 -12Q-46 -14 -42 8Q-38 18 -22 14', style: drawn(line('info', 6)) });
  c.add('path', { d: 'M14 10L38 -14', style: line('info', 9) });
  c.add('path', { d: 'M32 -22L46 -8', style: line('info', 7) });
  c.add('path', { d: 'M-20 -17H16L20 20H-24Z', style: `${flat('info')};stroke:var(--info);stroke-width:5` });
  c.add('path', { d: 'M-14 -19Q-3 -36 12 -19', style: drawn(line('info', 5)) });
  c.add('path', { d: 'M-21 0H18', style: `stroke:${MIX('info', 55)};stroke-width:4` });
}
/** The plant in the ground at [x], [y]: root and shoot are from 0 to 1, lean from -1 to 1. */
function plant(g, x, y, root, shoot, lean) {
  const s = at(g, x, y), grow = (d, k, w, color) => { if (k > 0.01) s.add('path', { d, pathLength: 1, style: `fill:none;stroke:${color};stroke-width:${w};stroke-dasharray:${round(k, 3)} 2` }); };
  const pale = two('#fff3df', 0.9, 'var(--card)');
  grow('M0 50Q-5 72 3 92T0 142', root, 6, pale);
  for (const [d, from] of [['M-2 72Q-20 80 -34 98', 0.4], ['M2 84Q22 90 38 108', 0.5], ['M2 100Q-14 110 -24 128', 0.62], ['M1 112Q16 120 24 138', 0.7]]) grow(d, limit((root - from) / (1 - from), 0, 1), 3.5, pale);
  const h = 84 * shoot, tip = [lean * 46 * shoot, -h * (1 - 0.14 * Math.abs(lean))];
  if (shoot > 0.01) {
    const under = Math.min(1, shoot * 5);
    s.add('path', { d: `M0 38Q-3 20 0 ${38 - 38 * under}`, style: drawn(`stroke:${LIGHT};stroke-width:6`) });
    if (shoot > 0.2) s.add('path', { d: `M0 2Q0 ${-h * 0.62} ${round(tip[0], 1)} ${round(tip[1], 1)}`, style: drawn(`stroke:${GREEN};stroke-width:6.5`) });
    const turn = lean * 52, size = limit((shoot - 0.2) / 0.8, 0, 1);
    if (size > 0) {
      const low = limit((shoot - 0.55) / 0.45, 0, 1);
      if (low > 0) for (const q of [-1, 1]) leaf(at(s, lean * 9 * shoot, -h * 0.46, 0.72 * low, q * 12 + lean * 20, q));
      const top = at(s, ...tip, 0.35 + 0.6 * size, turn);
      for (const q of [-1, 1]) leaf(at(top, 0, 0, 1, q * -14, q), LIGHT);
      leaf(at(top, 0, 0, 0.62, -90), LIGHT);
    }
  }
  const seed = at(s, 0, 42, 1, -24);
  seed.add('path', { d: 'M-17 2Q-17 -12 -2 -11Q15 -13 17 0Q18 12 6 11Q0 7 -6 10Q-16 13 -17 2Z', style: paint(two('#e9b98a', 0.9, 'var(--card)')) });
  seed.add('path', { d: 'M-4 -6Q3 -9 9 -5', style: drawn(`stroke:${PAINT.white};stroke-width:2.5`) });
}
function garden(stage, { goals = {}, sunny = true }) {
  const svg = stage.svg(360, 326, 'A seed in the ground'), g = svg.group(), [X, Y] = [180, 174], AWAY = [74, 58], OVER = [134, 66];
  let drop = [...AWAY], water = 0, shoot = 0, angle = 72, goal = null, moved = false, help = false, held = false;
  const over = () => Math.abs(drop[0] + 46 - X) < 44 && drop[1] < 120, hasSun = () => !!(goal ? goal.sun || goal.both : sunny), hasCan = () => !(goal?.sun);
  const place = (a) => [X + 142 * Math.sin(a / 360 * TAU), Y + 4 - 142 * Math.cos(a / 360 * TAU)];
  const shown = glide(stage, () => [angle]), reached = (q) => (q.sun ? !stage.held && shoot >= 0.98 && (q.at === 0 ? Math.abs(angle) < 14 : Math.abs(angle) > 46) : water >= 1);
  // It grows while water falls on it.
  const rain = stage.motion((s) => { if (over()) { water = Math.min(1, water + s / 2.2); stage.update(); } if (water >= 1 || !over()) rain.rest(); }, { go: false, held: false });
  const look = () => { if (over() && water < 1) { if (stage.calm) water = 1; else if (!rain.on) rain.go(); } if (water >= 1 && hasSun()) shoot = Math.max(shoot, limit((78 - Math.abs(angle)) / 66, 0, 1)); };
  const canHalo = grip(svg, { r: 46, bare: true }), sunHalo = grip(svg, { r: 34, bare: true });
  stage.drawn(() => {
    if (held && !stage.held) {
      { const was = angle, ends = goal?.sun ? [goal.at, goal.at === 0 ? 0 : -goal.at] : []; for (const e of ends) if (Math.abs(angle - e) < 16) angle = e; if (angle !== was) shown.from([was]); }
      if (!over() && goal) drop = [...AWAY];
    }
    held = !!stage.held;
    look();
    g.clear();
    const s = window_(g, 360, 326), yes = goal && reached(goal), a = shown.value()[0], tip = place(a), pour = over() && water < 1, lit = shoot > 0 ? limit(a / 60, -1, 1) : 0;
    const wet = water;
    s.add('rect', { y: Y, width: 360, height: 170, style: paint(SOIL) });
    if (wet > 0) s.add('ellipse', { cx: X, cy: Y + 48, rx: 40 + 66 * wet, ry: 30 + 76 * wet, style: paint(WET), opacity: 0.85 });
    s.add('rect', { width: 360, height: Y, style: flat('day') });
    s.add('path', { d: `M0 ${Y}H360`, style: `stroke:${PAINT.ground};stroke-width:12;stroke-linecap:butt` });
    for (const [x, y, r] of [[38, 40, 7], [86, 104, 9], [300, 60, 8], [326, 128, 6], [60, 138, 5], [270, 132, 7]]) s.add('ellipse', { cx: x, cy: Y + y, rx: r * 1.4, ry: r, style: paint(two('#b79a86', 0.7, 'var(--card)')) });
    if (hasSun()) sun(s, ...tip, 18);
    plant(s, X, Y, water, shoot, lit);
    if (goal && !yes && (goal.mark || help)) {
      if (goal.sun) for (const to of goal.at === 0 ? [0] : [goal.at]) {
        s.add('circle', { cx: place(to)[0], cy: place(to)[1], r: 33, style: dashed() });
        if (!moved) { const up = to > angle ? 1 : -1, list = []; for (let k = angle + up * 20; up > 0 ? k < to - 18 : k > to + 18; k += up * 8) list.push(place(k)); dots(s, list); }
      } else if (!moved && !over()) dots(s, between(AWAY, [OVER[0] + 46, Y - 4], 58, 26));
    }
    if (hasCan()) {
      if (pour) for (let i = 0; i < 12; i++) s.add('path', { d: `M${drop[0] + 40 + (i % 4) * 8} ${drop[1] + 26 + ((i * 29 + water * 620) % Math.max(20, Y - drop[1] - 34))}v7`, style: line('info', 3.5) });
      can(at(s, ...drop), over() ? 34 : 0);
    }
    canHalo.to(drop[0], drop[1], moved, hasCan() && !over());
    sunHalo.to(...tip, moved, hasSun());
  });
  const c = stage.handle({
    at: () => drop, to(x, y) { drop = [limit(x, 34, 300), limit(y, 34, 130)]; moved = stage.held = true; },
    axes: [{ label: 'The watering can', min: 0, max: 1, step: 1, get: () => limit((drop[0] - AWAY[0]) / (OVER[0] - AWAY[0]), 0, 1), set: (v) => { drop = mix2(AWAY, OVER, v); moved = true; }, say: (v) => (v > 0.5 ? 'over the seed' : 'beside the seed') }],
  });
  const l = stage.handle({
    at: () => place(angle), to(x, y) { angle = limit(Math.atan2((x - X) / 142, Math.max(0.01, (Y + 4 - y) / 142)) * 360 / TAU, -76, 76); moved = stage.held = true; },
    axes: [{ label: 'The sun', min: -76, max: 76, step: 2, get: () => angle, set: (v) => { angle = v; moved = true; }, say: (v) => (v < -20 ? 'left' : v > 20 ? 'right' : 'high') }],
  });
  const both = () => { c.show(hasCan()); l.show(hasSun()); stage.draw(); };
  const reset = () => { drop = [...AWAY]; water = goal?.sun ? 1 : 0; shoot = goal?.sun && goal.at !== 0 ? 1 : 0; angle = goal?.from ?? 72; moved = false; };
  reset(); both();
  return {
    begin(name) { goal = goals[name] ?? null; help = false; reset(); both(); stage.update(); },
    show() { reset(); help = true; stage.update(); },
    goals, reached, go(q) { moved = true; if (q.sun) { angle = q.at; look(); } else { drop = [...OVER]; water = 1; } },
  };
}

// ---- From an egg to a butterfly ----

/** A way through places, as rounded as a curve through them: { at(k), near(x, y, from, to) } with k from 0 to 1. */
function along(list) {
  const p = [];
  for (let i = 0; i < list.length - 1; i++) for (let k = 0; k < 24; k++) {
    const [a, b, c, d] = [list[i - 1] ?? list[i], list[i], list[i + 1], list[i + 2] ?? list[i + 1]], t = k / 24;
    p.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3)));
  }
  p.push(list.at(-1));
  const far = [0];
  for (let i = 1; i < p.length; i++) far.push(far[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const length = far.at(-1);
  const at_ = (k) => { const d = limit(k, 0, 1) * length; let i = 1; while (i < p.length - 1 && far[i] < d) i++; return mix2(p[i - 1], p[i], limit((d - far[i - 1]) / (far[i] - far[i - 1] || 1), 0, 1)); };
  return { length, at: at_, near(x, y, from, to) { let best = from, d = Infinity; for (let k = from; k <= to + 1e-9; k += 0.005) { const q = at_(k), e = Math.hypot(q[0] - x, q[1] - y); if (e < d) [best, d] = [k, e]; } return best; } };
}
function egg(g, open) { // standing on a leaf, its foot at 0, 0
  if (!open) { g.add('ellipse', { cy: -13, rx: 11, ry: 14, style: `fill:${PAINT.white};stroke:${PAINT.pale};stroke-width:1.5` }); for (const x of [-5, 0, 5]) g.add('path', { d: `M${x} -23Q${x * 1.5} -13 ${x} -3`, style: drawn(`stroke:${MIX('text', 6, '#d6ccbd')};stroke-width:1.8`) }); return; }
  g.add('path', { d: 'M-11 -13L-7 -18L-3 -13L1 -18L5 -13L8 -17L11 -13Q11 1 0 1Q-11 1 -11 -13Z', style: `fill:${PAINT.white};stroke:${PAINT.pale};stroke-width:1.5` });
}
/** A caterpillar on a way: its head at [k], [size] from 0 to 1. Its feet are on the way. */
function crawler(g, path, k, size) {
  const r = 5 + 9 * size, n = 6;
  for (let i = n; i >= 0; i--) {
    const q = k - i * r * 1.25 / path.length, [x, y] = path.at(Math.max(0, q)), [x2, y2] = path.at(Math.max(0, q) + 0.004), l = Math.hypot(x2 - x, y2 - y) || 1, ux = (x2 - x) / l, uy = (y2 - y) / l, up = r * 0.95, cx = x + uy * up, cy = y - ux * up;
    if (i) { g.add('path', { d: `M${cx} ${cy}L${x} ${y}`, style: line('text', r * 0.3) }); g.add('circle', { cx, cy, r: r * (1 - 0.03 * i), style: paint(i % 2 ? GREEN : LIGHT) }); continue; }
    const head = at(g, cx + uy * r * 0.35, cy - ux * r * 0.35, r / 14, Math.atan2(uy, ux) * 360 / TAU);
    for (const s of [0, 1]) { head.add('path', { d: `M${2 + s * 7} -13Q${4 + s * 8} -22 ${8 + s * 9} -24`, style: drawn(line('text', 2)) }); head.add('circle', { cx: 8 + s * 9, cy: -24, r: 2.6, style: flat('bad') }); }
    head.add('circle', { r: 16, style: paint(YELLOW) });
    eye(head, 2, -2, 2.8); eye(head, 10, -2, 2.8);
    head.add('path', { d: 'M1 6q5 4 9 0', style: drawn(line('ink', 2)) });
  }
}
function chrysalis(g) { // hanging from 0, 0; 52 long
  g.add('path', { d: 'M0 -3V6', style: line('pale', 3) });
  g.add('path', { d: 'M-4 4Q-16 12 -15 26Q-13 44 0 56Q13 44 15 26Q16 12 4 4Z', style: paint(LIGHT) });
  for (const [y, w] of [[16, 12], [26, 14], [36, 12]]) g.add('path', { d: `M${-w} ${y}Q0 ${y + 7} ${w} ${y}`, style: drawn(`stroke:${GREEN};stroke-width:2.5`) });
  for (const x of [-5, 5]) g.add('circle', { cx: x, cy: 12, r: 1.9, style: flat('sun') });
}
/** A butterfly seen from above, [open] from 0 to 1. */
function butterfly(g, open = 1) {
  for (const s of [-1, 1]) {
    const w = g.group({ transform: `scale(${s * (0.25 + 0.75 * open)} ${0.55 + 0.45 * open})` });
    w.add('path', { d: 'M2 2Q34 2 27 24Q18 36 7 24Z', style: paint(YELLOW) });
    w.add('path', { d: 'M2 2Q10 -36 36 -30Q46 -8 26 3Q14 8 2 2Z', style: paint(ORANGE) });
    w.add('circle', { cx: 26, cy: -17, r: 6, style: flat('white') });
    w.add('circle', { cx: 17, cy: 17, r: 4.5, style: flat('bad') });
    g.add('path', { d: `M0 -14Q${s * 3} -25 ${s * 10} -27`, style: drawn(line('text', 2)) });
    g.add('circle', { cx: s * 10, cy: -27, r: 2, style: flat('text') });
  }
  g.add('path', { d: 'M0 -7V20', style: line('text', 6) });
  g.add('circle', { cy: -11, r: 5, style: flat('text') });
}
function flower(g, r = 20) { // its middle at 0, 0
  for (let k = 0; k < 6; k++) { const [x, y] = spot(0, 0, r * 0.72, k / 6); g.add('circle', { cx: x, cy: y, r: r * 0.5, style: paint(PINK) }); }
  g.add('circle', { r: r * 0.42, style: paint(YELLOW) });
}
const EATEN = [[96, 264], [148, 264], [200, 264]];
function life(stage, { start = 0, goals = {} }) {
  const svg = stage.svg(360, 326, 'A plant, with an egg on it'), g = svg.group(), way = along([[40, 264], [92, 264], [150, 264], [218, 264], [247, 244], [251, 200], [251, 120], [247, 76], [220, 52], [164, 52], [118, 52]]);
  // The way of the butterfly goes on from where it hangs to the flower. CRAWL is the part of the way before that.
  const CRAWL = 0.7, sky = along([[118, 84], [126, 128], [166, 156], [214, 166], [262, 150], [312, 142]]);
  const place = (k) => (k <= CRAWL ? way.at(k / CRAWL) : sky.at((k - CRAWL) / (1 - CRAWL)));
  let k = start, from = start, goal = null, moved = false, help = false, held = false;
  const reached = (q) => !stage.held && Math.abs(k - q.at) < 0.012, shown = glide(stage, () => [k]);
  /** The middle of what is pulled. */
  const middle = (v) => { const [x, y] = place(v); return v <= CRAWL - 0.03 ? [x - (y > 250 ? 8 : y < 66 ? -8 : 14), y - (y > 250 ? 14 : y < 66 ? -14 : 0)] : v <= CRAWL + 0.005 ? [118, 86] : [x, y]; };
  const halo = grip(svg, { r: 32, bare: true });
  stage.drawn(() => {
    if (held && !stage.held && goal && Math.abs(k - goal.at) < 0.06) { const was = k; k = goal.at; shown.from([was]); }
    held = !!stage.held;
    g.clear();
    const s = window_(g, 360, 326), v = shown.value()[0], yes = goal && reached(goal), hang = v >= CRAWL - 0.03, fly = v > CRAWL + 0.005;
    s.add('ellipse', { cx: 180, cy: 342, rx: 300, ry: 40, style: flat('ground') });
    s.add('path', { d: 'M318 330Q310 240 314 146', style: drawn(`stroke:${GREEN};stroke-width:6`) });
    leaf(at(s, 314, 256, 0.9, -24));
    flower(at(s, 314, 140), 32);
    // The plant: a stem, a low branch with leaves, and a high twig. What the caterpillar has eaten is gone.
    s.add('path', { d: 'M251 332V92Q251 58 218 56L90 54', style: drawn(line('wood', 9)) });
    s.add('path', { d: 'M251 300Q248 270 218 268H22', style: drawn(line('wood', 7)) });
    const size = limit(v / 0.23, 0, 1);
    EATEN.forEach(([x, y], i) => {
      const gone = limit((way.at(v / CRAWL)[0] - x + 22) / 36, 0, 1), e = at(s, x, y + 2, 1, -66);
      if (v > 0.26 || gone >= 1) { e.add('path', { d: 'M0 0L12 -2', style: drawn(`stroke:${GREEN};stroke-width:4`) }); return; }
      leaf(at(e, 0, 0, 1.25));
      for (const [bx, by, r] of [[46, -4, 13], [34, -13, 12], [30, 9, 11]].slice(0, Math.ceil(gone * 3))) e.add('circle', { cx: bx, cy: by, r, style: paint(PAINT.day) });
    });
    for (const [x, y, t, q] of [[249, 186, 24, -1], [249, 126, 30, -1]]) leaf(at(s, x, y, 0.9, t, q));
    leaf(at(s, 44, 268, 0.9, 20, -1));
    leaf(at(s, 92, 54, 0.9, 24, -1));
    egg(at(s, 40, 265, 1.3), v > 0.012);
    if (goal && !yes && (goal.mark || help)) {
      const [a, b] = middle(goal.at);
      if (goal.at !== CRAWL) s.add('circle', { cx: a, cy: b, r: 38, style: dashed() });
      else s.add('circle', { cx: 118, cy: 86, r: 38, style: dashed() });
      if (!moved) { const list = []; for (let q = v + 0.075; q < goal.at - 0.06; q += 0.018) list.push(q < CRAWL ? mix2(place(q), middle(q), 1) : place(q)); dots(s, list); }
    }
    if (!hang) { if (v > 0.012) crawler(s, way, v / CRAWL, size); }
    else if (!fly) chrysalis(at(s, 118, 56, 1.15));
    else {
      // The empty case stays behind.
      chrysalis(at(s.group({ opacity: 0.35 }), 118, 56, 1.15));
      const open = limit((v - CRAWL) / 0.09, 0, 1);
      butterfly(at(s, ...place(v), 0.6 + 0.6 * open, v > 0.97 ? -14 : 12), open);
    }
    halo.to(...(v <= 0.012 ? [40, 249] : middle(v)), moved);
  });
  stage.handle({
    at: () => (k <= 0.012 ? [40, 249] : middle(k)),
    to(x, y) {
      const most = goal ? Math.max(goal.at, from) : 1, a = Math.max(0, k - 0.09), b = Math.min(most, k + 0.09);
      let best = k, d = Infinity;
      for (let q = a; q <= b + 1e-9; q += 0.005) { const [mx, my] = middle(Math.min(q, b)), e = Math.hypot(mx - x, my - y); if (e < d - 1e-6) [best, d] = [Math.min(q, b), e]; }
      k = best; moved = true;
    },
    axes: [{ label: 'The way from the egg to the butterfly', min: 0, max: 1, step: 0.01, get: () => k, set: (v) => { k = v; moved = true; }, say: (v) => (v < 0.02 ? 'egg' : v < CRAWL - 0.03 ? 'caterpillar' : v < CRAWL + 0.01 ? 'chrysalis' : 'butterfly') }],
  });
  return {
    begin(name) { goal = goals[name] ?? null; if (goal?.from !== undefined) k = goal.from; from = k; moved = help = false; stage.update(); },
    show() { k = from; moved = false; help = true; stage.update(); },
    goals, reached, go(q) { k = q.at; moved = true; },
  };
}

// ---- Who eats what? ----

function fly(g) { // 30 wide
  for (const s of [-1, 1]) g.add('ellipse', { cx: s * 9, cy: -6, rx: 10, ry: 5.5, transform: `rotate(${s * -24} ${s * 9} -6)`, style: `fill:${PAINT.white};stroke:${PAINT.pale};stroke-width:1.5` });
  g.add('ellipse', { cy: 2, rx: 7, ry: 10, style: paint(MIX('text', 8, '#1c1b33')) });
  for (const y of [2, 7]) g.add('path', { d: `M-5 ${y}Q0 ${y + 2} 5 ${y}`, style: drawn(line('pale', 1.5)) });
  for (const s of [-1, 1]) g.add('circle', { cx: s * 4, cy: -7, r: 3.6, style: flat('bad') });
}
function worm(g) { g.add('path', { d: 'M-26 2Q-18 -12 -9 0T9 0T25 -6', style: drawn(`stroke:${PINK};stroke-width:9`) }); g.add('circle', { cx: 24, cy: -7, r: 1.7, style: flat('ink') }); for (const x of [-14, -2, 10]) g.add('path', { d: `M${x} -5l2 8`, style: `stroke:${MIX('bad', 60)};stroke-width:1.5` }); }
function seeds(g) { for (const [x, y] of [[-16, 2], [-5, -3], [5, 3], [15, -2], [-6, 7], [10, 9]]) g.add('ellipse', { cx: x, cy: y, rx: 5.5, ry: 3.6, transform: `rotate(-28 ${x} ${y})`, style: paint(YELLOW) + `;stroke:${ORANGE};stroke-width:1.2` }); }
function leaves(g) { g.add('path', { d: 'M30 4Q4 2 -22 4', style: drawn(line('wood', 3.5)) }); for (const [x, t] of [[-20, 180], [-8, 128], [-6, -128], [8, 52], [10, -56], [20, 130]]) leaf(at(g, x, 4, 0.62, t)); }
const FOOD = { fly, worm, seeds, leaves };

/** A giraffe, its neck turned up by [turn] degrees. Gives the place of its mouth. */
const NECK = { foot: [128, 206], long: 132 };
const mouth = (turn) => { const a = turn / 360 * TAU; return [NECK.foot[0] + NECK.long * Math.cos(a) + 32, NECK.foot[1] - NECK.long * Math.sin(a) + 7]; };
function giraffe(g, turn) {
  const a = turn / 360 * TAU, [fx, fy] = NECK.foot, [hx, hy] = [fx + NECK.long * Math.cos(a), fy - NECK.long * Math.sin(a)], coat = YELLOW, patch = BROWN;
  g.add('path', { d: 'M40 206Q24 216 26 250', style: drawn(`stroke:${coat};stroke-width:5`) });
  g.add('path', { d: 'M26 248v12', style: line('ink', 7) });
  for (const [x, c] of [[62, two(coat, 0.8, patch)], [128, two(coat, 0.8, patch)], [48, coat], [114, coat]]) { g.add('path', { d: `M${x} 232V302`, style: `stroke:${c};stroke-width:12;stroke-linecap:butt` }); g.add('path', { d: `M${x - 6} 302H${x + 6}V310H${x - 6}Z`, style: flat('ink') }); }
  // The neck grows narrow towards the head.
  const nx = Math.sin(a), ny = Math.cos(a), w = [25, 10];
  g.add('path', { d: `M${fx - nx * w[0] - 8 * Math.cos(a)} ${fy - ny * w[0] + 8 * Math.sin(a)}L${hx - nx * w[1]} ${hy - ny * w[1]}L${hx + nx * w[1]} ${hy + ny * w[1]}L${fx + nx * w[0]} ${fy + ny * w[0]}Z`, style: `fill:${coat};stroke:${coat};stroke-width:5` });
  g.add('path', { d: `M${fx - nx * (w[0] + 2)} ${fy - ny * (w[0] + 2)}L${hx - nx * (w[1] + 2)} ${hy - ny * (w[1] + 2)}`, style: `stroke:${patch};stroke-width:6` });
  g.add('path', { d: 'M34 214Q34 190 64 190L118 182Q152 184 150 216Q148 246 118 246H62Q36 244 34 214Z', style: paint(coat) });
  for (const [x, y, r, t] of [[58, 212, 11, 10], [84, 204, 12, 50], [82, 230, 10, 20], [108, 222, 12, 70], [130, 206, 10, 30], [132, 232, 8, 0]]) at(g, x, y, r / 10, t).add('path', { d: 'M-9 -5L2 -10L10 -2L5 9L-7 7Z', style: `${paint(patch)};stroke:${patch};stroke-width:3` });
  for (const [k, q, r] of [[0.2, -5, 9], [0.36, 6, 7.5], [0.5, -4, 7], [0.64, 3, 6], [0.78, -2, 5], [0.9, 2, 4]]) at(g, fx + (hx - fx) * k + nx * q, fy + (hy - fy) * k + ny * q, r / 10, 40 * k * 10).add('path', { d: 'M-9 -5L2 -10L10 -2L5 9L-7 7Z', style: `${paint(patch)};stroke:${patch};stroke-width:3` });
  const h = at(g, hx, hy, 1.15);
  for (const x of [-4, 5]) { h.add('path', { d: `M${x} -10L${x - 2} -25`, style: `stroke:${coat};stroke-width:4` }); h.add('circle', { cx: x - 2, cy: -26, r: 4, style: paint(patch) }); }
  h.add('path', { d: 'M-8 -8Q-24 -18 -25 -6Q-18 0 -8 -2Z', style: paint(coat) });
  h.add('path', { d: 'M-11 -4Q-8 -15 6 -13Q18 -8 28 -2Q37 4 33 10Q28 15 14 12Q-10 14 -11 -4Z', style: paint(coat) });
  h.add('path', { d: 'M23 -3Q37 2 34 10Q29 16 18 12Q16 2 23 -3Z', style: paint(two('#fff0d8', 0.85, 'var(--card)')) });
  h.add('circle', { cx: 29, cy: 2, r: 1.5, style: flat('ink') });
  h.add('path', { d: 'M21 10Q26 11 32 8', style: drawn(line('ink', 1.6)) });
  eye(h, 6, -4, 3.4);
}
/** A frog that looks to the right, its mouth at 196, 196, in 220 by 130 from 10, 170. open: with its mouth open. */
const LIPS = [198, 212];
function frog(g, open) {
  const skin = GREEN, dark = MIX('good', 82, '#1d3a2c');
  g.add('path', { d: 'M52 292Q34 236 84 198Q116 166 160 172Q206 178 202 210Q198 246 160 268Q128 292 52 292Z', style: paint(skin) });
  g.add('path', { d: 'M202 212Q198 246 160 268Q134 286 108 288Q140 262 148 228Q176 220 202 212Z', style: paint(two('#f4f0c0', 0.75, 'var(--card)')) });
  for (const [x, y, r] of [[92, 214, 7], [116, 196, 6], [76, 238, 6], [108, 232, 5]]) g.add('circle', { cx: x, cy: y, r, style: paint(dark) });
  g.add('path', { d: 'M150 250Q160 272 156 292', style: `fill:none;stroke:${skin};stroke-width:13` });
  g.add('path', { d: 'M150 296H178M154 294L172 290', style: `stroke:${skin};stroke-width:6` });
  g.add('path', { d: 'M54 290Q40 244 78 242Q116 244 110 274Q106 290 84 292Z', style: `fill:${skin};stroke:${dark};stroke-width:3` });
  g.add('path', { d: 'M62 294H116M96 292L112 286', style: `stroke:${skin};stroke-width:9` });
  g.add('circle', { cx: 158, cy: 170, r: 19, style: paint(skin) });
  g.add('circle', { cx: 161, cy: 167, r: 13, style: flat('white') });
  eye(g, 165, 167, 7.5);
  if (open) g.add('path', { d: 'M204 200Q182 202 166 218Q184 228 200 224Z', style: paint(two('#8c2f45', 0.9, 'var(--card)')) });
  else g.add('path', { d: 'M202 210Q176 224 146 214', style: drawn(line('ink', 3)) });
  g.add('circle', { cx: 192, cy: 190, r: 1.8, style: flat('ink') });
}
/** A hen that looks to the right. tip is where the point of its beak is: the body goes along, and bends down. */
const BEAK = [236, 128];
function hen(g, [tx, ty]) {
  const down = limit((ty - BEAK[1]) / 170, 0, 1), dx = limit(tx - BEAK[0] - 10 * down, -70, 50), tilt = 20 * down, b = at(g, 120 + dx, 220, 1, tilt), a = tilt / 360 * TAU;
  const chest = [120 + dx + 44 * Math.cos(a) + 22 * Math.sin(a), 220 + 44 * Math.sin(a) - 22 * Math.cos(a)], dark = two('#8a4a30', 0.85, 'var(--card)'), coat = two('#c9794a', 0.88, 'var(--card)');
  for (const x of [108, 132]) { g.add('path', { d: `M${x + dx} 250V300`, style: `stroke:${ORANGE};stroke-width:6` }); g.add('path', { d: `M${x + dx - 9} 304L${x + dx} 299L${x + dx + 16} 304M${x + dx} 299L${x + dx + 8} 307`, style: drawn(`stroke:${ORANGE};stroke-width:5`) }); }
  for (const [d, c] of [['M-46 6Q-92 -22 -82 -62Q-58 -50 -38 -22Z', dark], ['M-44 2Q-76 -44 -54 -74Q-36 -52 -28 -20Z', coat], ['M-48 12Q-100 8 -102 -28Q-74 -26 -42 -8Z', coat]]) b.add('path', { d, style: paint(c) });
  b.add('path', { d: 'M-58 -12Q-34 -26 0 -28Q40 -40 58 -20Q66 14 38 32Q-2 52 -38 30Q-58 14 -58 -12Z', style: paint(coat) });
  const head = [tx - 32, ty - 2], turn = 46 * down;
  const h0 = [tx - 32 * Math.cos(turn / 360 * TAU), ty - 32 * Math.sin(turn / 360 * TAU)];
  g.add('path', { d: `M${chest[0] - 4} ${chest[1] + 16}Q${chest[0] + 20} ${(chest[1] + h0[1]) / 2} ${h0[0]} ${h0[1]}`, style: `fill:none;stroke:${coat};stroke-width:36` });
  b.add('path', { d: 'M-34 -6Q-4 -18 24 -4Q14 26 -14 22Q-32 18 -34 -6Z', style: paint(dark) });
  b.add('path', { d: 'M-20 6Q-6 14 12 8M-14 14Q-4 20 6 16', style: drawn(`stroke:${coat};stroke-width:2.5`) });
  const h = at(g, ...h0, 1, turn);
  for (const [x, y, r] of [[-9, -20, 7], [1, -24, 8], [10, -19, 6.5]]) h.add('circle', { cx: x, cy: y, r, style: paint(RED) });
  h.add('ellipse', { cx: 14, cy: 15, rx: 5, ry: 9, style: paint(RED) });
  h.add('circle', { r: 20, style: paint(coat) });
  h.add('path', { d: 'M17 -8L33 1L16 8Z', style: `${paint(YELLOW)};stroke:${YELLOW};stroke-width:2` });
  eye(h, 7, -4, 3.8);
  return head;
}
const SCENES_ = {
  giraffe: { rest: mouth(16), foods: [['leaves', mouth(58)[0] + 12, mouth(58)[1] - 2]], near: 30, eats: ['leaves'] },
  frog: { rest: [LIPS[0] + 8, LIPS[1]], foods: [['fly', 260, 166]], near: 30, eats: ['fly'] },
  hen: { rest: BEAK, foods: [['seeds', 222, 288], ['worm', 312, 288]], near: 32, eats: ['seeds', 'worm'] },
};
function meal(stage, { who, foods, goals = {} }) {
  const svg = stage.svg(360, 326, 'An animal and its food'), g = svg.group();
  let S, list, neck, wanted, stops, tip, eaten = [], caught = null, moved = false, help = false, held = false, old = false, goal = null, v = 0;
  /** One animal with what is there to eat. */
  const take = (name, what) => {
    who = name; S = SCENES_[who]; list = what ?? S.foods; neck = who === 'giraffe'; tip = [...S.rest];
    wanted = list.map((f, i) => [f, i]).filter(([f]) => S.eats.includes(f[0]));
    stops = [S.rest, ...wanted.map(([f]) => [f[1], f[2]])];
  };
  take(who ?? Object.values(goals)[0].who, foods);
  const reached = () => !stage.held && eaten.length === wanted.length, shown = glide(stage, () => [...tip]);
  const bite = () => { for (const [f, i] of wanted) if (!eaten.includes(i) && caught === null && Math.hypot(tip[0] - f[1], tip[1] - f[2]) < S.near) { if (who === 'frog') caught = i; else eaten = [...eaten, i]; } };
  const back = () => { if (caught !== null && !eaten.includes(caught)) eaten = [...eaten, caught]; const was = [...tip]; if (!(neck && eaten.length)) tip = [...S.rest]; else tip = mouth(58); shown.from(was); };
  const turnOf = ([x, y]) => limit(Math.atan2(NECK.foot[1] - (y - 7), x - 32 - NECK.foot[0]) * 360 / TAU, -6, 76);
  const halo = grip(svg, { r: 34, bare: true });
  stage.drawn(() => {
    if (!stage.held) old = false;
    bite();
    if (held && !stage.held) back();
    held = !!stage.held;
    g.clear();
    const s = window_(g, 360, 326), t = shown.value(), rest = Math.hypot(t[0] - S.rest[0], t[1] - S.rest[1]) < 3, yes = goal && reached();
    if (rest && !stage.held) caught = null;
    s.add('ellipse', { cx: 180, cy: 352, rx: 320, ry: 62, style: flat('ground') });
    if (neck) { // a tree with its leaves high up
      s.add('path', { d: 'M318 306Q326 200 312 92H336Q332 200 346 306Z', style: flat('wood') });
      s.add('path', { d: 'M322 128Q300 92 250 100', style: drawn(line('wood', 5)) });
      for (const [x, y, r] of [[330, 40, 44], [290, 30, 30], [356, 76, 34], [310, 66, 28]]) s.add('circle', { cx: x, cy: y, r, style: paint(GREEN) });
    }
    if (who === 'frog') { s.add('ellipse', { cx: 120, cy: 302, rx: 104, ry: 14, style: paint(two('#8f8aa0', 0.7, 'var(--card)')) }); for (const [x, h] of [[24, 92], [38, 66], [336, 70], [350, 96]]) s.add('path', { d: `M${x} 312Q${x + 3} ${312 - h * 0.6} ${x + 8} ${312 - h}`, style: drawn(`stroke:${GREEN};stroke-width:5`) }); }
    list.forEach(([kind, x, y], i) => {
      if (eaten.includes(i) && !(who === 'frog' && !rest && caught === i)) return;
      const mine = wanted.some(([, k]) => k === i);
      if (mine && !yes && goal && (goal.mark || help) && caught === null) { s.add('circle', { cx: x, cy: y, r: 30, style: dashed() }); if (!moved && !eaten.length && i === wanted[0][1]) dots(s, neck ? [26, 32, 38, 44].map((a) => mouth(a)) : who === 'frog' ? between(S.rest, [x, y], 38, 24, 9) : between(S.rest, [x, y], 36, 36)); }
      FOOD[kind](at(s, ...(caught === i ? t : [x, y]), kind === 'fly' ? 1.15 : 1));
    });
    if (neck) { const a = turnOf(t); giraffe(s, a); if (eaten.length) leaf(at(s, mouth(a)[0] + 2, mouth(a)[1], 0.7, -20)); }
    if (who === 'frog') {
      const open = !rest || (goal && !yes);
      frog(s, open);
      if (open) { const [x, y] = rest ? [t[0] + 2, t[1] + 2] : t, m = [LIPS[0] - 14, LIPS[1] + 2]; s.add('path', { d: `M${m[0]} ${m[1]}Q${(m[0] + x) / 2} ${(m[1] + y) / 2 - 8} ${x} ${y}`, style: drawn(`stroke:${PINK};stroke-width:10`) }); s.add('circle', { cx: x, cy: y, r: 9, style: paint(PINK) }); if (caught !== null) FOOD[list[caught][0]](at(s, x, y, 1.15)); }
    }
    if (who === 'hen') hen(s, t);
    const [mx, my] = neck ? mouth(turnOf(t)) : t;
    halo.to(mx - { giraffe: 20, frog: 0, hen: 22 }[who], my - { giraffe: 8, frog: 0, hen: 4 }[who], moved, !yes);
  });
  stage.handle({
    at: () => tip,
    to(x, y) {
      if (old) return; // a finger that still holds the animal of the task before
      moved = true;
      if (neck) tip = mouth(turnOf([x, y]));
      else if (who === 'frog') { const d = Math.hypot(x - LIPS[0], y - LIPS[1]), k = Math.min(1, 64 / (d || 1)); /* A frog's tongue is about a third as long as its body. */ tip = [Math.max(LIPS[0] + 4, LIPS[0] + (x - LIPS[0]) * k), LIPS[1] + (y - LIPS[1]) * k]; }
      else tip = [limit(x, 176, 336), limit(y, 84, 292)];
      v = eaten.length;
    },
    axes: [{ label: 'The mouth of the animal', min: 0, max: 2, step: 1, get: () => Math.max(v, eaten.length), say: (n) => (n ? wanted[Math.min(Math.ceil(n), wanted.length) - 1][0][0] : 'nothing'),
      set(n) { n = Math.min(n, wanted.length); moved = true; v = n; const i = Math.min(Math.floor(n), stops.length - 2); tip = neck ? mouth(16 + 42 * limit(n, 0, 1)) : mix2(stops[i], stops[i + 1], n - i); bite(); if (n > stops.length - 1.01) back(); } }],
  });
  const reset = () => { tip = [...S.rest]; eaten = []; caught = null; v = 0; moved = false; };
  return {
    begin(name) { goal = goals[name] ?? null; if (goal) take(goal.who ?? who, goal.foods ?? foods); help = false; old = !!stage.held; reset(); stage.update(); },
    show() { reset(); help = true; stage.update(); },
    goals, reached, go() { eaten = wanted.map(([, i]) => i); tip = neck ? mouth(58) : [...S.rest]; v = eaten.length; moved = true; },
  };
}
// ---- Who lives where? ----

function fish(g, color = ORANGE) { // looks to the right, 64 wide
  g.add('path', { d: 'M-16 0Q-30 -18 -38 -16Q-32 0 -38 16Q-30 18 -16 0Z', style: paint(color) });
  g.add('path', { d: 'M-6 -13Q4 -28 16 -12Z', style: paint(color) });
  g.add('path', { d: 'M-22 0Q-6 -20 12 -16Q28 -12 32 0Q28 12 12 16Q-6 20 -22 0Z', style: paint(color) });
  const deep = two(color, 0.72, PAINT.ink);
  g.add('path', { d: 'M11 -11Q4 0 11 11M0 -9q5 4 0 8M0 1q5 4 0 8M-9 -5q5 4 0 8', style: drawn(`stroke:${deep};stroke-width:2.2`) });
  g.add('path', { d: 'M-2 4Q-14 6 -12 15Q-4 14 3 8Z', style: paint(deep) });
  eye(g, 21, -4, 3.6);
  g.add('path', { d: 'M21 6q5 3 9 -2', style: drawn(line('ink', 1.8)) });
}
function bird(g, wings = 0) { // looks to the left, 60 wide. wings: 1 while it flies
  const coat = MIX('info', 80, '#3f78c8');
  g.add('path', { d: 'M18 2L42 -8L40 8Z', style: `${paint(coat)};stroke:${coat};stroke-width:3` });
  g.add('path', { d: 'M-24 -6Q-22 -24 -6 -22Q8 -14 24 2Q14 22 -6 18Q-24 12 -24 -6Z', style: paint(coat) });
  g.add('path', { d: 'M-22 4Q-20 18 -4 18Q8 18 12 12Q-6 12 -14 -2Z', style: paint(ORANGE) });
  g.add('path', { d: 'M-23 -12L-36 -7L-23 -3Z', style: `${paint(YELLOW)};stroke:${YELLOW};stroke-width:1.5` });
  if (wings) for (const [d, c] of [['M4 -6Q8 -40 34 -46Q34 -16 16 4Z', two(coat, 0.7, PAINT.ink)], ['M-4 -4Q-8 -38 12 -50Q22 -20 14 4Z', two(coat, 0.84, PAINT.ink)]]) g.add('path', { d, style: paint(c) });
  else { g.add('path', { d: 'M-4 -4Q14 -12 28 4Q10 14 -2 8Z', style: paint(two(coat, 0.7, PAINT.ink)) }); for (const x of [-4, 5]) g.add('path', { d: `M${x} 17v9`, style: `stroke:${ORANGE};stroke-width:3` }); }
  eye(g, -14, -10, 3.4);
}
function mouse(g) { // looks to the left, 60 wide
  g.add('path', { d: 'M22 8Q44 12 40 -4T54 -12', style: drawn(`stroke:${PINK};stroke-width:4`) });
  g.add('path', { d: 'M-34 6Q-26 -10 -12 -12Q10 -24 24 -6Q30 14 14 15H-20Q-34 14 -34 6Z', style: paint(GRAY) });
  for (const [x, y] of [[-4, -16], [-14, -17]]) { g.add('circle', { cx: x, cy: y, r: 10, style: `fill:${GRAY};stroke:${two(GRAY, 0.7, PAINT.ink)};stroke-width:1.5` }); g.add('circle', { cx: x, cy: y, r: 6, style: paint(PINK) }); }
  for (const x of [-16, 10]) g.add('path', { d: `M${x} 16h-7`, style: `stroke:${PINK};stroke-width:4.5` });
  eye(g, -22, -2, 3.2);
  g.add('circle', { cx: -34, cy: 5, r: 3.6, style: paint(PINK) });
  for (const y of [5, 9]) g.add('path', { d: `M-28 ${y}l12 ${y - 5}`, style: line('ink', 1) });
}
function nest(g, calls = false) { // its rim at 0, 0; 76 wide
  for (const [x, t] of [[-16, 0], [0, 1], [16, 0]]) {
    g.add('circle', { cx: x, cy: -7 - t * 2, r: 9.5, style: paint(MIX('info', 60, '#7fa6d8')) });
    eye(g, x - 3, -9 - t * 2, 1.9); eye(g, x + 4, -9 - t * 2, 1.9);
    g.add('path', { d: calls ? `M${x - 5} ${-13 - t * 2}L${x} ${-25 - t * 2}L${x + 5} ${-13 - t * 2}Z` : `M${x - 3.5} ${-6 - t * 2}H${x + 3.5}L${x} ${-1 - t * 2}Z`, style: paint(YELLOW) });
  }
  g.add('path', { d: 'M-36 -3H36Q32 22 0 24Q-32 22 -36 -3Z', style: paint(BROWN) });
  g.add('path', { d: 'M-34 2Q0 12 34 0M-30 9Q-4 18 28 10M-22 17L10 4M-6 20L26 5M-26 4L-4 18', style: drawn(`stroke:${two('#6b442c', 0.8, 'var(--card)')};stroke-width:2.5`) });
}
/** The hole of a mouse in the ground, its chamber at 0, 0, 84 wide, with its young asleep. */
function chamber(g, young = true) {
  g.add('ellipse', { rx: 46, ry: 28, style: paint(two('#3f281c', 0.9, 'var(--card)')) });
  g.add('path', { d: 'M-36 14Q0 2 36 14Q28 26 0 27Q-28 26 -36 14Z', style: paint(YELLOW) });
  if (young) for (const x of [-26, -2]) { const b = at(g, x, 8, 0.9); b.add('path', { d: 'M-13 4Q-10 -9 3 -8Q14 -6 12 5Z', style: paint(GRAY) }); b.add('circle', { cx: -3, cy: -7, r: 4, style: paint(PINK) }); b.add('path', { d: 'M-9 1q2 2 4 0', style: drawn(line('ink', 1.5)) }); }
}
const HOMES = { fish: [288, 236], bird: [172, 68], mouse: [122, 280] }, BEGIN = { fish: [232, 136], bird: [304, 62], mouse: [138, 166] };
const TUNNEL = along([[138, 166], [130, 178], [138, 204], [176, 224], [188, 248], [164, 270], [122, 280]]);
function home(stage, { goals = {} }) {
  const svg = stage.svg(360, 326, 'A tree with a nest, a pond, and a hole in the ground'), g = svg.group(), names = ['bird', 'fish', 'mouse'];
  let pos, deep = 0, goal = null, moved = false, help = false, held = false, last = null;
  const is = (k) => Math.hypot(pos[k][0] - HOMES[k][0], pos[k][1] - HOMES[k][1]) < 2, need = () => goal?.need ?? names, reached = (q) => !stage.held && q.need.every(is);
  const reset = (all) => { pos = Object.fromEntries(names.map((k) => [k, all || !pos || need().includes(k) ? [...BEGIN[k]] : pos[k]])); if (need().includes('mouse')) deep = 0; };
  const inPond = ([x, y]) => x > 226 && y > 184, shown = glide(stage, () => names.flatMap((k) => pos[k]));
  reset(true);
  const settle = (k) => {
    const [x, y] = pos[k];
    const there = k === 'fish' ? inPond(pos.fish) : k === 'bird' ? Math.hypot(x - 140, y - 74) < 70 : deep > 0.88;
    pos[k] = there ? [...HOMES[k]] : [...BEGIN[k]];
    if (k === 'mouse') deep = there ? 1 : 0;
  };
  const halos = Object.fromEntries(names.map((k) => [k, grip(svg, { r: 40, bare: true })]));
  stage.drawn(() => {
    // All that fingers moved goes home, or back: there can be one in each hand.
    if (held && !stage.held) { const was = names.flatMap((k) => pos[k]), loose = names.filter((k) => !is(k) && pos[k].some((v, i) => v !== BEGIN[k][i])); if (loose.length) { loose.forEach(settle); shown.from(was); } }
    held = !!stage.held;
    g.clear();
    const s = window_(g, 360, 326), list = shown.value(), now = Object.fromEntries(names.map((k, i) => [k, [list[2 * i], list[2 * i + 1]]])), yes = goal && reached(goal), G = 180;
    s.add('rect', { y: G, width: 360, height: 150, style: paint(SOIL) });
    const tunnel = []; for (let k = 0; k <= 1.001; k += 0.02) tunnel.push(TUNNEL.at(k).map((n) => round(n, 1)).join(' '));
    s.add('path', { d: `M${tunnel.join('L')}`, style: drawn(`stroke:${two('#3f281c', 0.9, 'var(--card)')};stroke-width:34`) });
    s.add('rect', { width: 360, height: G - 7, style: flat('day') });
    s.add('path', { d: `M0 ${G}H114M150 ${G}H360`, style: `stroke:${PAINT.ground};stroke-width:14;stroke-linecap:butt` });
    s.add('path', { d: `M220 ${G - 8}Q222 296 288 298Q362 298 364 ${G - 8}Z`, style: paint(two('#e8d5a8', 0.7, 'var(--card)')) });
    s.add('path', { d: `M227 ${G - 3}Q230 288 288 290Q358 290 360 ${G - 3}Z`, style: paint(MIX('info', 62)) });
    for (const [x, h] of [[246, 50], [256, 34], [344, 60]]) s.add('path', { d: `M${x} ${274}q8 ${-h / 2} 0 ${-h}`, style: drawn(`stroke:${GREEN};stroke-width:5`) });
    s.add('path', { d: 'M28 182Q40 120 32 70H62Q60 120 76 182Z', style: flat('wood') });
    s.add('path', { d: 'M52 104Q110 108 206 90', style: drawn(line('wood', 9)) });
    for (const [x, y, r] of [[44, 24, 42], [8, 54, 32], [82, 22, 30], [22, 84, 22]]) s.add('circle', { cx: x, cy: y, r, style: paint(GREEN) });
    chamber(at(s, 102, 284, 1.1), true);
    nest(at(s, 112, 88), is('bird') || (stage.held && last === 'bird'));
    if (goal && !yes && (goal.mark || help)) for (const k of need()) if (!is(k)) {
      s.add('circle', { cx: k === 'bird' ? 112 : HOMES[k][0], cy: k === 'bird' ? 82 : HOMES[k][1], r: 42, style: dashed() });
      if (!moved) { if (k === 'mouse') { const l = []; for (let q = 0.24; q < 0.84; q += 0.045) l.push(TUNNEL.at(q)); dots(s, l); } else dots(s, between(BEGIN[k], k === 'bird' ? [112, 82] : HOMES[k], 46, 54)); }
    }
    if (is('fish')) for (const [x, y, r] of [[330, 222, 5], [336, 206, 3.5], [328, 194, 2.5]]) s.add('circle', { cx: x, cy: y, r, style: drawn(line('white', 2)) });
    const f = now.fish, swims = inPond(f);
    if (!swims) { s.add('circle', { cx: f[0], cy: f[1], r: 36, style: `fill:${MIX('info', 55)};stroke:${PAINT.white};stroke-width:3` }); s.add('path', { d: `M${f[0] - 22} ${f[1] - 20}q8 -8 18 -9`, style: drawn(line('white', 3)) }); }
    fish(at(s, ...f, swims ? 1.15 : 0.8));
    bird(at(s, now.bird[0], now.bird[1], 1.05), is('bird') && Math.hypot(now.bird[0] - HOMES.bird[0], now.bird[1] - HOMES.bird[1]) < 2 ? 0 : 1);
    mouse(at(s, now.mouse[0], now.mouse[1] - (now.mouse[1] < 178 ? 10 : 0), 0.82));
    for (const k of names) { const on = (!goal || need().includes(k)) && !is(k); halos[k].to(now[k][0], now[k][1] - (k === 'mouse' ? 8 : 0), moved, on); }
  });
  const handles = Object.fromEntries(names.map((k) => [k, stage.handle({
    at: () => pos[k],
    to(x, y) { moved = stage.held = true; last = k; if (k === 'mouse') { deep = TUNNEL.near(x, y, Math.max(0, deep - 0.14), Math.min(1, deep + 0.14)); pos.mouse = TUNNEL.at(deep); } else pos[k] = [limit(x, 20, 340), limit(y, 24, k === 'bird' ? 150 : 262)]; },
    axes: [{ label: { bird: 'The bird', fish: 'The fish', mouse: 'The mouse' }[k], min: 0, max: 1, step: 1, get: () => (is(k) ? 1 : 0), say: (v) => (v > 0.5 ? 'at home' : 'outside'),
      set(v) { moved = true; if (k === 'mouse') { deep = v; pos.mouse = v > 0.99 ? [...HOMES.mouse] : TUNNEL.at(v); } else pos[k] = mix2(BEGIN[k], HOMES[k], v); } }],
  })]));
  const which = () => { for (const k of names) handles[k].show(!goal || need().includes(k)); stage.draw(); };
  return {
    begin(name) { goal = goals[name] ?? null; help = false; moved = false; reset(name === 'right' || !goal); which(); stage.update(); },
    show() { help = true; moved = false; stage.update(); },
    goals, reached, go(q) { for (const k of q.need) pos[k] = [...HOMES[k]]; if (q.need.includes('mouse')) deep = 1; moved = true; },
  };
}

// kind: 'seed' (goals: {} for the water, { sun: true, at } in degrees for the sun; both: true has the can and the sun) · 'life' (goals: { from, at } from 0, the egg,
// over .25, past the leaves, and .7, the chrysalis, to 1, the flower) · 'eat' (goals: { who: 'giraffe', 'frog' or 'hen', foods: [[kind, x, y]] }) ·
// 'home' (goals: { need: [animals] }). mark: where it goes is shown from the start.
visual('first-growing', (stage, o) => {
  const d = { seed: garden, life, eat: meal, home }[o.kind](stage, o), each = (make) => Object.fromEntries(Object.entries(d.goals).map(([n, q]) => [n, make(q)]));
  return { begin: d.begin, show: d.show, checks: each((q) => () => d.reached(q)), solve: each((q) => () => { d.go(q); stage.update(); }) };
});

/** A small picture of something, 160 by 120. */
const SHOW = {
  fish: (g) => { back_(g, MIX('info', 50)); fish(at(g, 82, 62, 1.7)); },
  bird: (g) => { back_(g); bird(at(g, 80, 60, 1.6)); },
  mouse: (g) => { back_(g, PAINT.rim); mouse(at(g, 70, 66, 1.5)); },
  pond: (g) => { const s = window_(g, 160, 120); s.add('rect', { y: 46, width: 160, height: 80, style: flat('ground') }); s.add('ellipse', { cx: 80, cy: 82, rx: 66, ry: 26, style: paint(MIX('info', 64)) }); for (const [x, y] of [[50, 78], [88, 90], [106, 74]]) s.add('path', { d: `M${x - 9} ${y}q5 -5 9 0t9 0`, style: drawn(line('white', 2.5)) }); for (const [x, h] of [[16, 44], [24, 58], [144, 50]]) s.add('path', { d: `M${x} 84q5 ${-h / 2} 2 ${-h}`, style: drawn(`stroke:${GREEN};stroke-width:5`) }); },
  nest: (g) => { const s = window_(g, 160, 120); for (const [x, y, r] of [[18, 20, 40], [150, 30, 30], [140, 104, 26], [14, 100, 26]]) s.add('circle', { cx: x, cy: y, r, style: paint(GREEN) }); s.add('path', { d: 'M0 96Q70 98 160 82', style: drawn(line('wood', 11)) }); nest(at(s, 80, 68, 1.3)); },
  hole: (g) => { const s = window_(g, 160, 120, SOIL); s.add('rect', { width: 160, height: 26, style: flat('day') }); s.add('path', { d: 'M0 30H160', style: `stroke:${PAINT.ground};stroke-width:12` }); s.add('path', { d: 'M116 24Q120 60 84 78', style: drawn(`stroke:${two('#3f281c', 0.9, 'var(--card)')};stroke-width:28`) }); s.add('rect', { width: 160, height: 24, style: flat('day') }); chamber(at(s, 72, 82), false); },
  asleep: (g) => { SHOW.hole(g); mouse(at(g, 72, 80, 1)); },
  egg: (g) => { back_(g); leaf(at(g, 24, 96, 2.9), GREEN); egg(at(g, 76, 84, 2)); },
  caterpillar: (g) => { back_(g); g.add('path', { d: 'M8 94H152', style: line('wood', 9) }); crawler(g, along([[0, 90], [50, 90], [100, 90], [160, 90]]), 0.72, 0.95); },
  chrysalis: (g) => { back_(g); g.add('path', { d: 'M8 20H152', style: line('wood', 9) }); leaf(at(g, 120, 20, 0.9, 30)); chrysalis(at(g, 76, 24, 1.5)); },
  butterfly: (g) => { back_(g); butterfly(at(g, 80, 64, 1.45)); },
  root: (g) => { const s = window_(g, 160, 120); ground_(s, 34); plant(at(s, 80, 34, 0.56), 0, 0, 1, 0, 0); },
  shoot: (g) => { const s = window_(g, 160, 120); ground_(s, 78); plant(at(s, 80, 78, 0.58), 0, 0, 0, 1, 0); },
  left: (g) => lean_(g, -1), up: (g) => lean_(g, 0), right: (g) => lean_(g, 1),
  light: (g) => { const s = window_(g, 160, 120); ground_(s, 96); sun(s, 34, 46, 14); plant(at(s, 84, 96, 0.72), 0, 0, 1, 0.42, 0); },
  giraffe: (g) => { back_(g); giraffe(at(g, 26, -15, 0.43), 60); },
  frog: (g) => { back_(g); frog(at(g, 2, -66, 0.62), false); },
  hen: (g) => { back_(g); hen(at(g, 2, -32, 0.47), BEAK); },
  fly: (g) => { back_(g); fly(at(g, 80, 62, 2.6)); },
  leaves: (g) => { back_(g); leaves(at(g, 84, 54, 1.5)); },
  both: (g) => { back_(g); seeds(at(g, 46, 60, 1.35)); worm(at(g, 112, 60, 1.25)); },
};
const back_ = (g, color = PAINT.day) => g.add('rect', { width: 160, height: 120, rx: 16, style: paint(color) });
const ground_ = (s, y) => { s.add('rect', { y, width: 160, height: 120, style: paint(WET) }); s.add('path', { d: `M0 ${y}H160`, style: `stroke:${PAINT.ground};stroke-width:9` }); };
const lean_ = (g, way) => { const s = window_(g, 160, 120); ground_(s, 84); plant(at(s, 80 - 14 * way, 84, 0.66), 0, 0, 1, 1, way); };
// { show: one of SHOW } · { show: 'eaters' }: three animals, each with its food · { show: 'ring' }: egg, caterpillar, chrysalis, butterfly, and round again ·
// { show: 'homes' }: three animals, each at home
visual('first-growing-picture', (stage, o) => {
  const svg = stage.svg(...{ eaters: [340, 326], ring: [340, 300], homes: [340, 104] }[o.show] ?? [160, 120]);
  /** A picture of SHOW, [size] large. */
  const put = (name, x, y, size) => SHOW[name](at(svg, x, y, size));
  const arrow = (x1, x2, y) => { const a = svg.arrow('e bold'); a.to(x1, y, x2, y, 13); };
  if (SHOW[o.show]) SHOW[o.show](svg);
  else if (o.show === 'eaters') [['giraffe', 'leaves'], ['frog', 'fly'], ['hen', 'both']].forEach(([who, food], i) => { put(who, 12, i * 110, 0.86); put(food, 190, i * 110, 0.86); arrow(154, 184, i * 110 + 52); });
  else if (o.show === 'ring') {
    [['egg', 120, 0], ['caterpillar', 222, 104], ['chrysalis', 120, 208], ['butterfly', 18, 104]].forEach(([name, x, y]) => put(name, x - 8, y, 0.74));
    for (let i = 0; i < 4; i++) bow(svg, 171, 150, 118, i / 4 + 0.1, i / 4 + 0.155, line('accent', 4));
  } else if (o.show === 'homes') [['pond', 'fish'], ['nest', 'bird'], ['hole', 'mouse']].forEach(([place, who], i) => put(who === 'bird' ? 'nest' : who === 'fish' ? 'fish' : 'asleep', i * 115, 10, 0.69));
  else throw new Error(`first-growing-picture has no "${o.show}"`);
});
