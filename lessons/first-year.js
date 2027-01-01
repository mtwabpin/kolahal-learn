// Days and seasons, for small children. 'first-year' is what moves, in four kinds: the wheel of the week, the tree in a year, a child to dress,
// and the sun over a tree with its shadow. 'first-year-picture' draws the pictures to choose from.
const { PAINT, MIX, PEOPLE, flat, line, mod, spot, bow, sun, moon, stars, house, head } = art;
const two = (a, part, b) => `color-mix(in srgb, ${a} ${round(limit(part, 0, 1) * 100)}%, ${b})`, paint = (color) => `fill:${color};stroke:none`;
/** A group at [x], [y], [size] large and turned by so many degrees. */
const at = (g, x, y, size = 1, turn = 0) => g.group({ transform: `translate(${round(x, 2)} ${round(y, 2)}) rotate(${round(turn, 2)}) scale(${round(size, 3)})` });
/** A group that shows only what is inside a shape: inside(g, 'circle', { cx, cy, r }). */
function inside(g, tag, attributes) {
  const id = `cut${Math.random().toString(36).slice(2, 9)}`, cut = g.add('clipPath', { id }), shape = document.createElementNS(SVG, tag);
  cut.append(shape);
  g.set(shape, attributes);
  return g.group({ 'clip-path': `url(#${id})` });
}
/** A dotted arrow along a circle, in either direction. */
function way(g, x, y, r, from, to, color = 'accent') {
  const style = `${line(color, 4)};stroke-dasharray:1 9`;
  if (to > from) bow(g, x, y, r, from, to, style);
  else bow(g.group({ transform: `translate(${2 * x} 0) scale(-1 1)` }), x, y, r, -from, -to, style);
}
/** What is drawn follows what is so: when a finger lets go, the thing glides to its place. value() is what to draw, from(v) starts there. */
function glide(stage, now) {
  let shown = now();
  const m = stage.motion((s) => {
    shown += (now() - shown) * Math.min(1, s * 12);
    if (Math.abs(now() - shown) < 0.002) { shown = now(); m.rest(); }
    stage.draw();
  }, { go: false });
  return { value() { if (!m.on || stage.held) { m.rest(); shown = now(); } return shown; }, from(v) { if (stage.calm) return; shown = v; m.go(); } };
}
/** The grip of what is pulled: a point with a ring around it, which beats until it was moved. */
function grip(svg, r = 15, color = 'e') {
  const halo = svg.add('circle', { r: r + 8, class: `halo ${color}` }), dot = svg.add('circle', { r, class: `grip ${color}` });
  return { to(x, y, moved) { for (const s of [halo, dot]) svg.set(s, { cx: x, cy: y }); halo.classList.toggle('here', !moved); }, show(on) { svg.show(halo, on); svg.show(dot, on); } };
}
const dashed = (color = 'accent', width = 3.5) => `fill:none;${line(color, width)};stroke-dasharray:6 7`;

// ---- The week ----

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY = [MIX('warn', 50), MIX('info', 48), MIX('good', 48), MIX('bad', 38), MIX('link', 48), two('#b5714c', 0.45, 'var(--card)'), MIX('text', 24)];
/** One day: a round thing in its color, with the first letters of its name. */
function day(g, x, y, r, d) {
  g.add('circle', { cx: x, cy: y, r, style: `fill:${DAY[d]};stroke:var(--card);stroke-width:3` });
  g.add('text', { x, y: y + r * 0.22, class: 'middle', style: `font-size:${r * 0.64}px;font-weight:600;stroke:none;fill:var(--text)` }, DAYS[d].slice(0, 3));
}
/** The wheel, in 360 by 320. t is the day at the top, counted on from a Sunday: between two days it is night. from: the day the sleeps count from. mark: a day to reach. */
function week(g, t, { from = t, mark, done } = {}) {
  const [X, Y, R] = [180, 174, 112], near = Math.round(t), f = t - near, dark = limit((Math.abs(f) - 0.16) / 0.16, 0, 1), passed = Math.round(t - from);
  g.add('circle', { cx: X, cy: Y, r: R, style: `fill:none;${line('soft', 12)}` });
  const s = inside(g, 'circle', { cx: X, cy: Y, r: 72 });
  s.add('rect', { x: X - 72, y: Y - 72, width: 144, height: 144, style: flat('day') });
  s.add('rect', { x: X - 72, y: Y - 72, width: 144, height: 144, style: flat('night'), opacity: dark });
  if (dark > 0.5) stars(s, [[-40, -30], [-16, -54], [30, -46], [48, -14], [-52, -4]].map(([a, b]) => [X + a, Y + b]));
  sun(s, ...spot(X, Y + 26, 62, f), 11);
  moon(s, ...spot(X, Y + 26, 62, f + 0.5), 14);
  s.add('ellipse', { cx: X, cy: Y + 82, rx: 110, ry: 64, style: flat('ground') });
  house(s, X, Y + 24, 0.95, dark > 0.5);
  if (dark < 0.4) s.add('text', { x: X, y: Y + 49, class: 'middle', style: 'font-size:20px;font-weight:600;stroke:none;fill:var(--text)' }, DAYS[mod(near, 7)]);
  for (let i = 0; i < 7; i++) { // a sleep between two days
    const [mx, my] = spot(X, Y, R, (i + 0.5 - t) / 7), k = mod(i - Math.round(from), 7), on = passed > 0 ? k < passed : k >= 7 + passed;
    g.add('circle', { cx: mx, cy: my, r: 13, style: on ? flat('night') : `fill:var(--card);stroke:${PAINT.soft};stroke-width:2.5` });
    moon(g, mx, my, 7.5);
    if (!on) g.set(g.root.lastChild, { style: flat('soft') });
  }
  for (let i = 0; i < 7; i++) {
    const p = mod((i - t) / 7 + 0.5, 1) - 0.5, [x, y] = spot(X, Y, R, p), r = 27 + 8 * limit(1 - Math.abs(p) * 7, 0, 1);
    day(g, x, y, r, i);
    if (mark !== undefined && mod(mark, 7) === i && (done || Math.abs(near - mark) > 0)) g.add('circle', { cx: x, cy: y, r: r + 4, style: done ? `fill:none;${line('good', 5)}` : dashed('accent', 4) });
  }
  g.add('path', { d: `M${X - 11} 4H${X + 11}L${X} 20Z`, style: `${flat('accent')};stroke:var(--accent);stroke-width:4` });
  return passed;
}
/** So many sleeps: a moon and a number. */
function sleeps(g, n) {
  g.add('rect', { x: 2, y: 4, width: 84, height: 44, rx: 22, style: flat('night') });
  moon(g, 26, 26, 12);
  g.add('text', { x: 61, y: 36, class: 'middle', style: `font-size:28px;font-weight:600;stroke:none;fill:${PAINT.moon}` }, n);
}
function wheel(stage, { start = 1, goals = {} }) {
  let t = start, from = start, goal = null, hold = null, held = false, moved = false, help = false;
  const svg = stage.svg(360, 320, 'The week as a wheel'), g = svg.group(), [X, Y, R] = [180, 174, 112];
  const reached = (q) => !stage.held && t === q.at, shown = glide(stage, () => t);
  const turn = (to) => { const ends = goal ? [Math.min(from, goal.at) - 1.4, Math.max(from, goal.at) + 1.4] : [-Infinity, Infinity]; t = limit(to, ...ends); moved = true; };
  stage.drawn(() => {
    if (held && !stage.held) { const was = t; t = Math.round(t); hold = null; shown.from(was); }
    held = !!stage.held;
    g.clear();
    const v = shown.value(), yes = goal && reached(goal);
    const passed = week(g, v, { from, mark: goal && (goal.mark || help || yes) ? goal.at : undefined, done: yes });
    if (passed > 0) sleeps(g, passed);
    if (goal && !moved) { const on = goal.at > from ? 1 : -1; way(g, X, Y, R + 42, on * (Math.abs(goal.at - from) > 3 ? 0.4 : 0.205), on * 0.075); }
  });
  // A finger anywhere on the wheel turns it, and a tap on a day brings that day up. The handle is the day at the top, for a keyboard and the film.
  const pad = document.createElement('div');
  pad.style.cssText = `position:absolute;left:${(X - 146) / 3.6}%;top:${(Y - 146) / 3.2}%;width:${292 / 3.6}%;height:${292 / 3.2}%;border-radius:50%;touch-action:none`;
  stage.box.append(pad);
  let finger = null, last = 0, far = 0;
  const part = (e) => { const [x, y] = stage.place(e); return Math.atan2(x - X, Y - y) / TAU; };
  pad.addEventListener('pointerdown', (e) => { if (finger !== null || stage.held) return; finger = e.pointerId; try { pad.setPointerCapture(finger); } catch { /* gone already */ } last = part(e); far = 0; stage.held = true; });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger) return;
    const now = part(e), by = mod(now - last + 0.5, 1) - 0.5;
    last = now; far += Math.abs(by);
    if (far > 0.012) { stage.held = true; turn(t - by * 7); stage.update(); }
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => {
    if (e.pointerId !== finger) return;
    finger = null;
    const [x, y] = stage.place(e);
    if (end === 'pointerup' && far < 0.012 && Math.hypot(x - X, y - Y) > 72) { const was = t; turn(Math.round(t + part(e) * 7)); stage.held = held = false; t = Math.round(t); shown.from(was); stage.update(); return; }
    stage.held = false;
    stage.update();
  });
  stage.handle({
    at: () => spot(X, Y, R, ((hold ?? Math.round(t)) - t) / 7),
    to(x, y) { if (finger !== null) return; /* one finger turns it */ stage.held = true; hold ??= Math.round(t); turn(t + (mod(hold - t - Math.atan2(x - X, Y - y) / TAU * 7 + 3.5, 7) - 3.5)); },
    axes: [{ label: 'The day', min: start - 7, max: start + 14, step: 1, get: () => t, set: (v) => { hold ??= Math.round(t); turn(v); }, say: () => DAYS[mod(Math.round(t), 7)] }],
  });
  return {
    begin(name) { goal = goals[name] ?? null; t = goal?.from ?? Math.round(t); from = t; hold = null; moved = help = false; stage.update(); },
    show() { t = from; hold = null; moved = false; help = true; stage.update(); },
    goals, reached, go(q) { t = q.at; moved = true; },
  };
}

// ---- The tree in a year ----

const BLOBS = [[0, -84, 25], [-27, -72, 21], [27, -72, 21], [-40, -50, 17], [40, -50, 17], [-14, -56, 22], [16, -54, 22]];
const FLOWERS = [[-8, -96], [12, -82], [-30, -80], [-22, -62], [30, -82], [36, -60], [-44, -52], [4, -64], [-8, -48], [22, -48], [46, -46]];
const near = (p, at_, wide) => limit(1 - Math.abs(mod(p - at_ + 0.5, 1) - 0.5) / wide, 0, 1);
const GREEN = MIX('good', 72), YOUNG = MIX('good', 50, '#dfe9a0'), ORANGE = MIX('warn', 60, '#e88b3c'), RED = MIX('bad', 55, '#d9603a'), SNOW = MIX('text', 6, '#fbfdff'), PINK = MIX('bad', 30, '#ffeaf0');
/** The tree at [p] of the year where there are four seasons: 0 in winter, .25 in spring, .5 in summer, .75 in autumn. Its foot is at 0, 0, and it is 110 tall. */
function tree(g, p) {
  p = mod(p, 1);
  const cold = near(p, 0, 0.17), full = p < 0.1 || p > 0.93 ? 0 : p < 0.3 ? 0.2 + 0.62 * limit((p - 0.1) / 0.15, 0, 1) : p < 0.5 ? 0.82 + 0.18 * (p - 0.3) / 0.2 : p < 0.72 ? 1 : limit((0.93 - p) / 0.17, 0, 1) * 0.6 + 0.4;
  const old = limit((p - 0.56) / 0.17, 0, 1), fresh = limit((0.45 - p) / 0.2, 0, 1);
  g.add('path', { d: 'M-8 2Q-4 -20 -5 -38L5 -38Q4 -20 9 2Z', style: flat('wood') });
  for (const [d, w] of [['M0 -34Q-4 -58 0 -92', 7], ['M-2 -34Q-16 -50 -30 -78', 5.5], ['M2 -36Q18 -50 28 -80', 5.5], ['M-10 -44Q-28 -48 -42 -54', 4.5], ['M10 -46Q28 -48 42 -54', 4.5], ['M-1 -66Q10 -76 12 -92', 3.5], ['M-1 -60Q-12 -74 -13 -92', 3.5]]) {
    g.add('path', { d, style: `fill:none;${line('wood', w)}` });
    if (cold > 0.3) g.add('path', { d, transform: `translate(-1 ${-w * 0.45})`, style: `fill:none;stroke:${SNOW};stroke-width:${w * 0.5}` });
  }
  BLOBS.forEach(([x, y, r], i) => {
    // In autumn they go one after another.
    const size = p > 0.72 ? limit(full * 1.5 - 0.1 * i, 0, 1) : full;
    if (size > 0.02) g.add('circle', { cx: x, cy: y, r: r * size, style: paint(two(i % 2 ? RED : ORANGE, old, two(YOUNG, fresh, GREEN))) });
  });
  const bloom = near(p, 0.25, 0.14);
  if (bloom > 0) for (const [x, y] of FLOWERS) { for (let k = 0; k < 5; k++) g.add('circle', { cx: x + 4 * bloom * Math.sin(k * TAU / 5), cy: y - 4 * bloom * Math.cos(k * TAU / 5), r: 3.1 * bloom, style: paint(PINK) }); g.add('circle', { cx: x, cy: y, r: 2 * bloom, style: flat('sun') }); }
  const fruit = near(p, 0.62, 0.11);
  if (fruit > 0) for (const [x, y] of FLOWERS.filter((_, i) => i % 2 === 0)) g.add('circle', { cx: x, cy: y + 6, r: 5 * Math.min(1, fruit * 2), style: flat('bad') });
  const fall = limit((p - 0.66) / 0.27, 0, 1);
  if (fall > 0 && p < 0.97) for (let i = 0; i < 14; i++) {
    const down = limit(fall * 2.6 - i * 0.14, 0, 1), x = -52 + (i * 37) % 104 + 7 * Math.sin(down * 6 + i);
    if (down > 0) at(g, x, -46 + down * (48 + (i % 3) * 4), 0.55, i * 50 + down * 160).add('path', { d: 'M0 -9Q9 -2 0 9Q-9 -2 0 -9Z', style: paint(i % 2 ? RED : ORANGE) });
  }
}
/** The same with the ground and the sky, in a round window. */
function season(g, x, y, r, p) {
  const s = inside(g, 'circle', { cx: x, cy: y, r }), cold = near(p, 0, 0.17), k = r / 100, warm = near(p, 0.5, 0.25);
  s.add('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, style: paint(two(MIX('text', 12), cold * 0.8, PAINT.day)) });
  if (warm > 0) { const o = s.group({ opacity: warm }); sun(o, x - 62 * k, y - 52 * k, 13 * k); }
  s.add('ellipse', { cx: x, cy: y + 108 * k, rx: 150 * k, ry: 62 * k, style: paint(two(SNOW, cold * 1.6, PAINT.ground)) });
  const spring = near(p, 0.25, 0.12);
  if (spring > 0) for (const [fx, fy, c] of [[-60, 72, 'sun'], [-36, 84, 'bad'], [44, 80, 'sun'], [66, 68, 'link']]) { s.add('path', { d: `M${x + fx * k} ${y + fy * k}v${-12 * k * spring}`, style: `stroke:${GREEN};stroke-width:2.5` }); s.add('circle', { cx: x + fx * k, cy: y + (fy - 13 * spring) * k, r: 5 * k * spring, style: flat(c) }); }
  tree(at(s, x, y + 58 * k, 1.12 * k), p);
  if (cold > 0.2) for (const [fx, fy] of [[-70, -30], [-48, -66], [-20, -84], [22, -78], [54, -56], [74, -18], [-64, 14], [62, 20], [-84, -6]]) s.add('circle', { cx: x + fx * k, cy: y + fy * k, r: 3.4 * k * cold, style: paint(SNOW) });
}
/** The sign of a season: a snowflake, a flower, a sun, a leaf. */
function sign4(g, x, y, r, i) {
  g.add('circle', { cx: x, cy: y, r, style: `fill:${[PAINT.day, MIX('good', 30), MIX('info', 34), MIX('warn', 24)][i]};stroke:var(--card);stroke-width:3` });
  const s = at(g, x, y, r / 22);
  if (i === 0) for (let k = 0; k < 6; k++) { const q = at(s, 0, 0, 1, k * 60); q.add('path', { d: 'M0 0V-14M0 -9L-4 -13M0 -9L4 -13', style: `fill:none;stroke:${MIX('info', 80, '#fff')};stroke-width:2.6` }); }
  if (i === 1) { for (let k = 0; k < 5; k++) { const [a, b] = spot(0, 0, 7.5, k / 5); s.add('circle', { cx: a, cy: b, r: 5.6, style: paint(MIX('bad', 55, '#ffdbe6')) }); } s.add('circle', { r: 4.6, style: flat('sun') }); }
  if (i === 2) sun(s, 0, 0, 8.5);
  if (i === 3) { s.add('path', { d: 'M8 -13Q-16 -10 -7 9Q14 6 8 -13Z', style: paint(ORANGE) }); s.add('path', { d: 'M4 -7Q-3 2 -10 14', style: `fill:none;${line('wood', 2.5)}` }); }
}
/** A palm, 80 tall: green all through the year. */
function palm(g) {
  g.add('path', { d: 'M-5 2Q0 -30 6 -58L12 -56Q8 -28 6 2Z', style: flat('wood') });
  for (const [d] of [['M9 -58Q-14 -76 -34 -52Q-12 -62 9 -58Z'], ['M9 -58Q-4 -88 -26 -80Q-8 -74 9 -58Z'], ['M9 -58Q14 -90 36 -84Q20 -76 9 -58Z'], ['M9 -58Q34 -74 50 -50Q30 -60 9 -58Z'], ['M9 -58Q24 -52 32 -34Q14 -42 9 -58Z'], ['M9 -58Q-8 -52 -14 -34Q2 -42 9 -58Z']]) g.add('path', { d, style: paint(GREEN) });
  for (const [x, y] of [[6, -54], [13, -53]]) g.add('circle', { cx: x, cy: y, r: 4, style: flat('wood') });
}
function cloud(g, color = PAINT.pale, drops = 0) {
  for (const [x, y, r] of [[-16, 0, 11], [0, -7, 15], [17, 0, 11]]) g.add('circle', { cx: x, cy: y, r, style: paint(color) });
  g.add('rect', { x: -26, y: -1, width: 53, height: 12, rx: 6, style: paint(color) });
  if (drops) for (const x of [-18, -6, 6, 18]) for (let k = 0; k < drops; k++) g.add('path', { d: `M${x} ${18 + k * 13}l-2 7`, style: line('info', 3) });
}
function year(stage, { start = 0, goals = {}, earth = false }) {
  const [X, Y, R] = earth ? [180, 163, 147] : [180, 163, 130];
  let p = start, from = start, goal = null, held = false, moved = false, help = false;
  const svg = stage.svg(360, 326, earth ? 'The Earth, with a tree at the top, one at the bottom and a palm in the middle' : 'A tree in the seasons of a year'), g = svg.group();
  const reached = (q) => !stage.held && mod(p - q.at + 0.01, 1) < 0.02, shown = glide(stage, () => p), point = earth ? grip(svg) : null;
  stage.drawn(() => {
    if (held && !stage.held) { const was = p; p = Math.round(p * 4) / 4; shown.from(was); }
    held = !!stage.held;
    g.clear();
    const v = shown.value(), [x, y] = spot(X, Y, R, v), yes = goal && reached(goal);
    if (earth) {
      g.add('circle', { cx: X, cy: Y, r: R, style: `fill:none;${line('soft', 7)}` });
      const e = inside(g, 'circle', { cx: X, cy: Y, r: 48 });
      e.add('rect', { x: X - 50, y: Y - 50, width: 100, height: 100, style: paint(MIX('info', 62)) });
      for (const d of ['M-50 -50H50V-34Q20 -22 6 -32T-28 -26T-50 -34Z', 'M-50 50H50V34Q20 24 4 32T-50 32Z', 'M50 -18Q18 -24 14 -6T28 16T50 20Z', 'M-50 -10Q-26 -16 -24 2T-50 14Z']) e.add('path', { d, transform: `translate(${X} ${Y})`, style: flat('ground') });
      // Far up and far down there are four seasons, each in its turn. In the middle it is always warm, and for a part of the year it rains.
      for (const [by, when] of [[-1, v], [1, v + 0.5]]) {
        e.add('ellipse', { cx: X, cy: Y + by * 54, rx: 36, ry: 20, style: paint(SNOW), opacity: limit(near(when, 0, 0.17) * 1.6, 0, 1) });
        const up = at(g, X, Y + by * 46, 0.7, by > 0 ? 180 : 0), warm = near(when, 0.5, 0.22);
        if (warm > 0) sun(up.group({ opacity: Math.min(1, warm * 2) }), -68, -66, 11);
        tree(up, when);
      }
      for (const [by, when] of [[1, 0.5], [-1, 0]]) {
        const side = at(g, X + by * 46, Y, 0.72, by * 90), wet = near(v, when, 0.2);
        palm(side);
        if (wet > 0) cloud(at(side.group({ opacity: Math.min(1, wet * 2) }), 8, -116, 0.95), PAINT.pale, 1);
      }
      point.to(x, y, moved);
      return;
    }
    [[-0.125, MIX('info', 26)], [0.125, MIX('good', 42)], [0.375, MIX('warn', 45)], [0.625, MIX('bad', 42)]].forEach(([a, c]) => {
      const [p1, p2] = [spot(X, Y, R, a), spot(X, Y, R, a + 0.25)];
      g.add('path', { d: `M${p1.map((n) => round(n, 1)).join(' ')}A${R} ${R} 0 0 1 ${p2.map((n) => round(n, 1)).join(' ')}`, style: `fill:none;stroke:${c};stroke-width:13;stroke-linecap:butt` });
    });
    season(g, X, Y, 104, v);
    for (let i = 0; i < 4; i++) {
      const [a, b] = spot(X, Y, R, i / 4);
      sign4(g, a, b, 22, i);
      if (goal && !yes && (goal.mark || help) && mod(goal.at * 4, 4) === i) g.add('circle', { cx: a, cy: b, r: 27, style: dashed('accent', 4) });
    }
    if (goal && !moved && (goal.mark || help)) { const by = mod(goal.at - p, 1), on = by <= 0.5 || !help; way(g, X, Y, R - 22, p + (on ? 0.05 : -0.05), on ? p + by - 0.03 : p + by - 1 + 0.03); }
    g.add('circle', { cx: x, cy: y, r: 27, style: `fill:none;stroke:${yes ? 'var(--good)' : 'var(--accent)'};stroke-width:8` });
    g.add('circle', { cx: x, cy: y, r: 32, class: `halo e${moved ? '' : ' here'}` });
  });
  stage.handle({
    at: () => spot(X, Y, R, p), to(x, y) { p += mod(Math.atan2(x - X, Y - y) / TAU - p + 0.5, 1) - 0.5; moved = true; },
    axes: [{ label: 'The time of the year', min: -1, max: 3, step: 0.25, get: () => p, set: (v) => { p = v; moved = true; }, say: (v) => ['winter', 'spring', 'summer', 'autumn'][mod(Math.round(v * 4), 4)] }],
  });
  stage.tap((x, y) => { const d = Math.hypot(x - X, y - Y); if (d < R - 30 || d > R + 32) return; const was = p; p = Math.round((p + mod(Math.atan2(x - X, Y - y) / TAU - p + 0.5, 1) - 0.5) * 4) / 4; moved = true; shown.from(was); stage.update(); });
  return {
    begin(name) { goal = goals[name] ?? null; if (goal?.from !== undefined) p = goal.from; from = p; moved = help = false; stage.update(); },
    show() { p = from; moved = false; help = true; stage.update(); },
    goals, reached, go(q) { p += mod(q.at - p, 1); moved = true; },
  };
}

// ---- What do I put on? ----

/** Clothes, each in the measures of the child: the middle of its head is at 0, 0, and its feet at 56. */
const WEAR = {
  sunhat: { at: [0, -11], box: 1.62, name: 'The sun hat', draw(g) {
    g.add('path', { d: 'M-12 -7Q-12 -23 0 -23Q12 -23 12 -7Z', style: flat('sun') });
    g.add('path', { d: 'M-12.3 -9.5Q0 -5.5 12.3 -9.5V-6H-12.3Z', style: flat('bad') });
    g.add('ellipse', { cy: -5, rx: 24, ry: 4.6, style: flat('sun') });
  } },
  woolhat: { at: [0, -13], box: 2.1, name: 'The warm hat', draw(g) {
    g.add('circle', { cy: -24, r: 5.5, style: flat('sun') });
    g.add('path', { d: 'M-14 -4Q-15 -21 0 -21Q15 -21 14 -4Z', style: flat('info') });
    for (const x of [-7, 0, 7]) g.add('path', { d: `M${x} -19.5V-9`, style: `stroke:${MIX('info', 60)};stroke-width:2` });
    g.add('rect', { x: -15.5, y: -8.5, width: 31, height: 7.5, rx: 3.7, style: flat('sun') });
  } },
  coat: { at: [0, 30], box: 1.45, name: 'The warm coat', draw(g, worn) {
    for (const s of [-1, 1]) g.add('path', { d: `M${s * 9} 19L${s * 20} ${worn?.umbrella && s > 0 ? 15 : 33}`, style: line('bad', 9) });
    g.add('path', { d: 'M-9 14H9L15 46H-15Z', style: `${flat('bad')};stroke:var(--bad);stroke-width:5` });
    g.add('path', { d: 'M0 15V47', style: `stroke:${MIX('bad', 60)};stroke-width:1.6` });
    for (const y of [22, 30, 38]) g.add('circle', { cx: 3.5, cy: y, r: 1.7, style: flat('white') });
    g.add('path', { d: 'M-9 14Q0 20 9 14', style: `fill:none;${line('white', 6)}` });
  } },
  boots: { at: [0, 49], box: 2, name: 'The rain boots', draw(g) {
    for (const s of [-1, 1]) {
      const b = g.group({ transform: `scale(${s} 1)` });
      b.add('path', { d: 'M2.5 41H10V49Q16.5 49.5 16.5 56.5H2.5Z', style: `${flat('link')};stroke:var(--link);stroke-width:1.5` });
      b.add('path', { d: 'M2.5 42.5H10', style: line('white', 2.4) });
      b.add('path', { d: 'M2 57.2H17', style: line('ink', 1.8) });
    }
  } },
  umbrella: { at: [8, -10], box: 1.15, name: 'The umbrella', draw(g) {
    g.add('path', { d: 'M19 -38V16Q19 21 15 21', style: `fill:none;${line('wood', 2.6)}` });
    g.add('path', { d: 'M-11 -20A30 26 0 0 1 49 -20Q42 -26 34 -20Q26 -26 19 -20Q12 -26 4 -20Q-4 -26 -11 -20Z', style: paint(MIX('accent', 80)) });
    g.add('path', { d: 'M4 -20Q6 -40 19 -46Q32 -40 34 -20Q26 -26 19 -20Q12 -26 4 -20Z', style: paint(MIX('warn', 62)) });
  } },
};
/** A child in summer clothes, and what it wears over them. cold: with long trousers. */
function kid(g, who, worn = {}, cold = false) {
  const { skin } = PEOPLE[who];
  for (const s of [-1, 1]) {
    g.add('path', { d: `M${s * 6} 38V${cold ? 52 : 53}`, style: line(cold ? 'info' : skin, cold ? 8 : 6) });
    if (!worn.boots) g.add('path', { d: `M${s * 6} 55H${s * 9}`, style: line('ink', 5) });
  }
  if (worn.boots) WEAR.boots.draw(g);
  for (const s of [-1, 1]) g.add('path', { d: `M${s * 9} 20L${s * 20} ${worn.umbrella && s > 0 ? 15 : 34}`, style: line(skin, 5.5) });
  g.add('path', { d: 'M-10 33H10L11 43H1.5L0 39L-1.5 43H-11Z', style: `${flat('info')};stroke:var(--info);stroke-width:3` });
  g.add('path', { d: 'M-9 15H9L10 34H-10Z', style: `${flat('sun')};stroke:${PAINT.sun};stroke-width:4` });
  for (const s of [-1, 1]) g.add('path', { d: `M${s * 9} 18L${s * 14} ${worn.umbrella && s > 0 ? 17 : 25}`, style: line('sun', 8) });
  if (worn.coat) WEAR.coat.draw(g, worn);
  head(g, 0, 0, 13, { who });
  for (const k of ['sunhat', 'woolhat']) if (worn[k]) WEAR[k].draw(g);
  if (worn.umbrella) { WEAR.umbrella.draw(g.group({ transform: 'rotate(-17 19 14)' })); g.add('circle', { cx: 19.5, cy: 14, r: 3.6, style: flat(skin) }); }
}
/** The weather in a window of [w] by [h]: 'hot', 'rain' or 'cold'. What falls is drawn by falls(), over the child. */
function weather(g, x, y, w, h, kind) {
  const s = inside(g, 'rect', { x, y, width: w, height: h, rx: 18 }), low = y + h * 0.74, k = Math.min(w, h * 1.2) / 176;
  s.add('rect', { x, y, width: w, height: h, style: paint({ hot: PAINT.day, rain: MIX('text', 30), cold: MIX('info', 16) }[kind]) });
  if (kind === 'hot') sun(s, x + 34 * k, y + 36 * k, 15 * k);
  else for (const [a, b, c] of [[0.24, 0.11, 1.25], [0.78, 0.09, 1.35]]) cloud(at(s, x + w * a, y + h * b, c * k), kind === 'rain' ? MIX('text', 52) : MIX('text', 20));
  s.add('ellipse', { cx: x + w / 2, cy: low + h * 0.3, rx: w * 0.85, ry: h * 0.34, style: paint(kind === 'cold' ? SNOW : PAINT.ground) });
  if (kind === 'rain') s.add('ellipse', { cx: x + w * 0.5, cy: y + h * 0.845, rx: w * 0.36, ry: h * 0.035, style: paint(MIX('info', 55)) });
  return s;
}
const SPOTS = Array.from({ length: 30 }, (_, i) => [(0.5 + i * 0.7549) % 1, (0.5 + i * 0.5698) % 1 * 0.93]);
function falls(s, x, y, w, h, kind, dry = () => false) {
  if (kind === 'hot') return;
  for (const [a, b] of SPOTS) {
    const px = x + a * w, py = y + h * 0.1 + b * h * 0.9;
    if (dry(px, py)) continue;
    if (kind === 'rain') s.add('path', { d: `M${round(px)} ${round(py)}l-3 12`, style: line('info', 3) });
    else s.add('circle', { cx: px, cy: py, r: 3.6, style: `fill:${SNOW};stroke:${MIX('info', 40)};stroke-width:.8` });
  }
}
const KINDS = ['hot', 'rain', 'cold'];
function dress(stage, { start = 'hot', who = 0, goals = {}, choose = false }) {
  const svg = stage.svg(360, 326, 'A child, the weather, and five things to put on'), g = svg.group(), [X, Y, S] = [174, 138, 2.5];
  const HOOKS = { sunhat: [44, 54], umbrella: [44, 163], boots: [44, 272], woolhat: [316, 88], coat: [316, 220] };
  const things = Object.fromEntries(Object.keys(HOOKS).map((k) => [k, { at: [...HOOKS[k]], on: false }])), names = Object.keys(things);
  const place = (k) => [X + WEAR[k].at[0] * S, Y + WEAR[k].at[1] * S];
  let kind = start, goal = null, moved = false, help = false, last = null, before = false;
  const loose = (k) => !things[k].on && things[k].at.some((v, i) => v !== HOOKS[k][i]);
  const put = (k, on) => { things[k].on = on; things[k].at = on ? place(k) : [...HOOKS[k]]; if (on && /hat/.test(k)) for (const o of ['sunhat', 'woolhat']) if (o !== k) put(o, false); };
  const reached = (q) => !stage.held && q.need.every((k) => things[k].on);
  stage.drawn(() => {
    // All that fingers moved goes on, or back: there can be one in each hand.
    if (before && !stage.held) { for (const k of names.filter(loose)) { const [x, y] = things[k].at; put(k, x > 96 && x < 264 && y > 10); } last = null; }
    before = !!stage.held;
    g.clear();
    const s = weather(g, 92, 0, 176, 326, kind), worn = Object.fromEntries(names.map((k) => [k, things[k].on])), yes = goal && reached(goal);
    const cover = ([x, y]) => x > X - 26 * S && x < X + 37 * S && y > Y - 42 * S;
    if (kind === 'rain' && worn.umbrella) falls(s, 92, 0, 176, 326, kind, (x, y) => cover([x, y]));
    kid(at(s, X, Y, S), who, worn, kind === 'cold');
    if (!(kind === 'rain' && worn.umbrella)) falls(s, 92, 0, 176, 326, kind, (x, y) => Math.hypot(x - X, y - Y) < 42);
    if (kind === 'cold' && !worn.coat) for (const q of [-1, 1]) for (const d of [0, 9]) s.add('path', { d: `M${X + q * (66 + d)} ${Y + 46}q${q * 6} 7 0 14t0 14`, style: `fill:none;${line('info', 3)}` });
    for (const k of names) {
      const t = things[k], [hx, hy] = HOOKS[k], show = goal?.mark || help || goal?.need.some((n) => things[n].on), want = show && goal?.need.includes(k) && !t.on && !yes, home = t.at[0] === hx && t.at[1] === hy;
      g.add('circle', { cx: hx, cy: hy, r: 41, style: `fill:${PAINT.face};stroke:${want ? 'var(--accent)' : PAINT.soft};stroke-width:${want ? 4 : 2}${home ? '' : ';stroke-dasharray:6 7'}` });
      if (want && home && !moved) g.add('circle', { cx: hx, cy: hy, r: 41, class: 'halo e here' });
    }
    if (goal?.mark && !moved) { const [hx, hy] = HOOKS[goal.need[0]], [px, py] = place(goal.need[0]), a = g.arrow('e bold'); a.to(hx + Math.sign(px - hx) * 44, hy + 4, px - Math.sign(px - hx) * 40, py + 2, 14); svg.set(a.line, { style: `${line('accent', 4)};stroke-dasharray:1 9` }); }
    for (const k of names) if (!things[k].on) { const c = WEAR[k], [x, y] = things[k].at, big = stage.held && last === k ? S : c.box; c.draw(at(g, x - (k === 'umbrella' ? 19 : c.at[0]) * big, y - (k === 'umbrella' ? -14 : c.at[1]) * big, big)); }
  });
  for (const k of names) stage.handle({
    at: () => things[k].at, to(x, y) { things[k].at = [x, y]; things[k].on = false; last = k; moved = stage.held = true; },
    axes: [{ label: WEAR[k].name, min: 0, max: 1, step: 1, get: () => (things[k].on ? 1 : 0), say: (v) => (v > 0.5 ? 'on' : 'off'),
      set(v) { moved = true; if (v > 0.99 || v < 0.01) return put(k, v > 0.5); const [a, b] = [HOOKS[k], place(k)]; things[k].on = false; things[k].at = a.map((n, i) => n + (b[i] - n) * v); } }],
  });
  if (choose) stage.buttons([
    [sign('M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7ZM11 1H13V5H11ZM11 19H13V23H11ZM1 11H5V13H1ZM19 11H23V13H19ZM3.5 4.9L4.9 3.5L7.8 6.3L6.3 7.8ZM16.2 17.7L17.7 16.2L20.5 19.1L19.1 20.5ZM3.5 19.1L6.3 16.2L7.8 17.7L4.9 20.5ZM16.2 6.3L19.1 3.5L20.5 4.9L17.7 7.8Z', 'Hot'), () => { kind = 'hot'; }],
    [sign('M7 14A5 5 0 0 1 7.3 4.2A6 6 0 0 1 18.3 5.6A4.3 4.3 0 0 1 18 14ZM7 16H9L8 21H6ZM12 16H14L13 21H11ZM17 16H19L18 21H16Z', 'Rain'), () => { kind = 'rain'; }],
    [sign('M11 1H13V4.5L15 3L16.2 4.6L13 7V10.3L15.9 8.6L16.4 4.7L18.4 5L18 7.4L21 5.7L22 7.4L19 9.1L21.3 10L20.6 11.9L16.9 10.3L14 12L16.9 13.7L20.6 12.1L21.3 14L19 14.9L22 16.6L21 18.3L18 16.6L18.4 19L16.4 19.3L15.9 15.4L13 13.7V17L16.2 19.4L15 21L13 19.5V23H11V19.5L9 21L7.8 19.4L11 17V13.7L8.1 15.4L7.6 19.3L5.6 19L6 16.6L3 18.3L2 16.6L5 14.9L2.7 14L3.4 12.1L7.1 13.7L10 12L7.1 10.3L3.4 11.9L2.7 10L5 9.1L2 7.4L3 5.7L6 7.4L5.6 5L7.6 4.7L8.1 8.6L11 10.3V7L7.8 4.6L9 3L11 4.5Z', 'Cold'), () => { kind = 'cold'; }],
  ]);
  return {
    begin(name) { goal = goals[name] ?? null; if (goal) kind = goal.weather; for (const k of names) put(k, false); moved = help = false; stage.update(); },
    show() { for (const k of names) if (!goal.need.includes(k)) put(k, false); moved = false; help = true; stage.update(); },
    goals, reached, go(q) { for (const k of q.need) put(k, true); moved = true; },
  };
}

// ---- The sun goes over ----

/** Where the shadow of something falls with the sun at [h] degrees from noon, for each 1 that it is tall: to the side, and towards us. As at 25° from the equator in March. */
const fall = (h) => { const a = h / 360 * TAU, b = 25 / 360 * TAU; return [-Math.tan(a) / Math.cos(b), Math.tan(b)]; };
const TALL = [[0, 64, 25], [-21, 50, 18], [21, 50, 18], [0, 44, 20]], DEEP = 0.5, SHADE = MIX('text', 8, '#0d0c1c');
function dog(g, hot) { // sitting, seen from its left, its nose at the left
  g.add('path', { d: 'M20 -8Q36 -12 33 -28', style: `fill:none;${line('hair-2', 6)}` });
  g.add('path', { d: 'M-12 0L-8 -32Q4 -42 14 -26Q24 -16 24 0Z', style: flat('hair-2') });
  g.add('path', { d: 'M-9 -2V-24', style: line('hair-2', 8) });
  for (const x of [-14, 12]) g.add('path', { d: `M${x} -2.5H${x + 7}`, style: line('white', 5) });
  g.add('circle', { cx: -7, cy: -43, r: 13, style: flat('hair-2') });
  g.add('path', { d: 'M-12 -46Q-28 -44 -28 -37Q-27 -31 -10 -32Z', style: `fill:${PAINT.white};stroke:none` });
  g.add('ellipse', { cx: -27, cy: -41, rx: 3.8, ry: 3.2, style: flat('ink') });
  if (hot) g.add('path', { d: 'M-21 -32q-1 9 3.5 8t2 -9Z', style: flat('bad') });
  g.add('circle', { cx: -11, cy: -47, r: 2.2, style: flat('ink') });
  g.add('path', { d: 'M-3 -54Q9 -54 7 -34Q0 -32 -3 -42Z', style: flat('ink') });
  g.add('path', { d: 'M-12 -29Q-4 -26 4 -31', style: `fill:none;${line('info', 4)}` });
}
function cat(g) { // sitting, its face to us
  g.add('path', { d: 'M12 -4Q34 0 28 -24', style: `fill:none;${line('pale', 6)}` });
  g.add('path', { d: 'M-15 0Q-17 -26 0 -32Q17 -26 15 0Z', style: flat('pale') });
  g.add('ellipse', { cy: -11, rx: 7, ry: 11, style: flat('white') });
  for (const s of [-1, 1]) {
    g.add('path', { d: `M${s * 14} -42L${s * 13} -60L${s * 3} -51Z`, style: `${flat('pale')};stroke:${PAINT.pale};stroke-width:2` });
    g.add('path', { d: `M${s * 11.5} -49L${s * 11.3} -55L${s * 7} -51Z`, style: paint(MIX('bad', 40, '#ffe0e8')) });
    g.add('path', { d: `M${s * 9} -1.5H${s * 3}`, style: line('white', 5) });
  }
  g.add('ellipse', { cy: -41, rx: 16, ry: 13.5, style: flat('pale') });
  for (const s of [-1, 1]) {
    g.add('circle', { cx: s * 6.5, cy: -43, r: 2.3, style: flat('ink') });
    for (const y of [-38, -35]) g.add('path', { d: `M${s * 8} ${y}L${s * 21} ${y + (y + 36.5) * 1.6}`, style: line('ink', 1) });
  }
  g.add('path', { d: 'M-2.5 -39.5H2.5L0 -37Z', style: flat('bad') });
  g.add('path', { d: 'M0 -37q-3 4 -5.5 1.5M0 -37q3 4 5.5 1.5', style: `fill:none;${line('ink', 1.3)}` });
}
/** The tree with its shadow in [w] by [h], the sun at [t] degrees from noon: it comes up at the left and goes down at the right. who: an animal beside it. */
function noon(g, x, y, w, h, t, { who, side = 1, hide = false, bare = false, as = t } = {}) {
  const s = inside(g, 'rect', { x, y, width: w, height: h, rx: 18 }), k = w / 360, a = at(s, x, y, k), low = limit((Math.abs(t) - 36) / 30, 0, 1), tall = h / k;
  const floor = tall * 0.64, foot = floor + 22, [fx, fy] = fall(as);
  a.add('rect', { width: 360, height: tall, style: flat('day') });
  a.add('rect', { width: 360, height: tall, style: paint(two('#ef9a72', 0.5, 'var(--card)')), opacity: low * 0.8 });
  if (!hide) sun(a, ...sunAt(t, floor), 19);
  a.add('rect', { y: floor, width: 360, height: tall - floor, style: flat('ground') });
  const dark = a.group({ opacity: bare ? 0 : 0.38 });
  dark.add('path', { d: `M-7 -1L${44 * fx} ${44 * fy * DEEP - 3}V${44 * fy * DEEP + 3}L7 4Z`, transform: `translate(180 ${foot})`, style: paint(SHADE) });
  for (const [cx, z, r] of TALL) dark.add('ellipse', { cx: 180 + cx + z * fx, cy: foot + z * fy * DEEP, rx: r * Math.hypot(1, fx * 0.8), ry: r * DEEP, style: paint(SHADE) });
  a.add('path', { d: `M172 ${foot + 2}Q176 ${foot - 18} 175 ${foot - 38}H185Q184 ${foot - 18} 189 ${foot + 2}Z`, style: flat('wood') });
  for (const [cx, z, r] of TALL) a.add('circle', { cx: 180 + cx, cy: foot - z, r, style: paint(GREEN) });
  if (who) (who === 'cat' ? cat : dog)(at(a, 180 + side * 106, foot + 18, 1.2), Math.abs(as - overAnimal(side)) > 8);
}
const sunAt = (t, floor) => { const a = t / 360 * TAU; return [180 + 146 * Math.sin(a), floor - (floor - 40) * Math.cos(a)]; };
/** With the sun there, the shadow is over the animal at this side. */
const overAnimal = (side) => -side * 57;
function over(stage, { start = -66, goals = {} }) {
  const H = 312, floor = H * 0.64, svg = stage.svg(360, H, 'The sun over a tree, and the shadow of the tree'), g = svg.group(), point = svg.add('circle', { r: 32, class: 'halo e' });
  let t = start, from = start, goal = null, held = false, moved = false, help = false;
  const near_ = (q) => Math.abs(t - q.at) <= (q.room ?? 8), reached = (q) => !stage.held && near_(q), shown = glide(stage, () => t);
  stage.drawn(() => {
    if (held && !stage.held && goal && near_(goal)) { const was = t; t = goal.at; shown.from(was); }
    held = !!stage.held;
    g.clear();
    const v = shown.value(), yes = goal && reached(goal), [x, y] = sunAt(v, floor);
    noon(g, 0, 0, 360, H, v, { who: goal?.who, side: goal?.side });
    if (goal && !yes && (goal.mark || help)) { const [mx, my] = sunAt(goal.at, floor); g.add('circle', { cx: mx, cy: my, r: 34, style: dashed('accent', 4) }); }
    if (goal && !moved && (goal.mark || help)) {
      const up = goal.at > t, list = []; for (let a = t + (up ? 17 : -17); up ? a < goal.at - 16 : a > goal.at + 16; a += up ? 7 : -7) list.push(sunAt(a, floor));
      for (const [a, b] of list) g.add('circle', { cx: a, cy: b, r: 3, style: flat('accent') });
    }
    svg.set(point, { cx: x, cy: y });
    point.classList.toggle('here', !moved);
  });
  stage.handle({
    at: () => sunAt(t, floor), to(x, y) { t = limit(Math.atan2((x - 180) / 146, Math.max(0.01, (floor - y) / (floor - 40))) * 360 / TAU, -78, 78); moved = true; },
    axes: [{ label: 'The sun', min: -78, max: 78, step: 2, get: () => t, set: (v) => { t = v; moved = true; }, say: (v) => (v < -20 ? 'morning' : v > 20 ? 'evening' : 'noon') }],
  });
  return {
    begin(name) { goal = goals[name] ?? null; if (goal) { goal.at ??= overAnimal(goal.side); if (goal.from !== undefined) t = goal.from; } from = t; moved = help = false; stage.update(); },
    show() { t = from; moved = false; help = true; stage.update(); },
    goals, reached: (q) => reached({ ...q, at: q.at ?? overAnimal(q.side) }), go(q) { t = q.at ?? overAnimal(q.side); moved = true; },
  };
}

// kind: 'week' (goals: { from, at } in days counted from a Sunday) · 'tree' (goals: { from, at } as a part of a year from the winter; earth: true for the whole Earth)
// 'dress' (goals: { weather, need: [things] }; choose: true for buttons with the weather) · 'sun' (goals: { from, at } in degrees from noon, or { who, side } for the
// shadow over an animal). mark: where it goes is shown from the start.
visual('first-year', (stage, o) => {
  const d = { week: wheel, tree: year, dress, sun: over }[o.kind](stage, o), each = (make) => Object.fromEntries(Object.entries(d.goals).map(([n, q]) => [n, make(q)]));
  return { begin: d.begin, show: d.show, checks: each((q) => () => d.reached(q)), solve: each((q) => () => { d.go(q); stage.update(); }) };
});

// { show: 'week', day } · { show: 'day', day } · { show: 'tree', at } · { show: 'trees' } for the four in a ring · { show: 'weather', weather } ·
// { show: 'thing', thing } · { show: 'kid', weather, worn: [things], who } · { show: 'shadow', at, as, hide, bare, who, side }, with as: the sun the shadow is drawn for, hide: no sun, bare: no shadow
visual('first-year-picture', (stage, o) => {
  const [w, h] = { week: [360, 320], trees: [300, 300], kid: [160, 176], shadow: [220, 165] }[o.show] ?? [160, 120], svg = stage.svg(w, h);
  if (o.show === 'week') week(svg, o.day);
  else if (o.show === 'day') day(svg, 80, 60, 54, o.day);
  else if (o.show === 'tree') season(svg, 80, 60, 58, o.at);
  else if (o.show === 'trees') for (let i = 0; i < 4; i++) { const [x, y] = spot(150, 150, 92, i / 4); season(svg, x, y, 54, i / 4); way(svg, 150, 150, 104, i / 4 + 0.105, i / 4 + 0.148); }
  else if (o.show === 'weather') falls(weather(svg, 0, 0, 160, 120, o.weather), 0, 0, 160, 120, o.weather);
  else if (o.show === 'thing') { const c = WEAR[o.thing], k = c.box * 1.3; c.draw(at(svg, 80 - (o.thing === 'umbrella' ? 19 : c.at[0]) * k, 60 - (o.thing === 'umbrella' ? -14 : c.at[1]) * k, k)); }
  else if (o.show === 'kid') { const s = weather(svg, 0, 0, 160, 176, o.weather); kid(at(s, 76, 82, 1.4), o.who ?? 0, Object.fromEntries((o.worn ?? []).map((k) => [k, true])), o.weather === 'cold'); falls(s, 0, 0, 160, 176, o.weather, (x, y) => Math.abs(x - 80) < 54 && y > 22); }
  else if (o.show === 'shadow') noon(svg, 0, 0, w, h, o.at, o);
  else throw new Error(`first-year-picture has no "${o.show}"`);
});
