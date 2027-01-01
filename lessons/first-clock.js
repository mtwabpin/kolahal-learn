// A clock for small children: a hand is pulled, and it goes to the nearest full place when it is let go.
// 'first-clock' is the clock that moves, for all four lessons; 'first-picture' draws the pictures to choose from.
const MIX = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
const PAINT = {
  ink: MIX('text', 30, '#15152b'), skin: MIX('warn', 35, '#f6dcc8'), hair: MIX('bad', 30, '#2b1f2b'), night: MIX('info', 8, '#14132b'), day: MIX('info', 30), sun: MIX('warn', 75, '#ffd27a'), moon: MIX('warn', 30, '#fff3d6'),
  ground: MIX('good', 50), rim: MIX('warn', 45), face: MIX('text', 4), soft: MIX('text', 14), pale: MIX('text', 38), wood: MIX('warn', 62, '#5a4038'), wall: MIX('bad', 42), cloth: MIX('accent', 75), white: MIX('text', 8, '#fffdf8'),
};
const flat = (color) => `fill:${PAINT[color] ?? `var(--${color})`};stroke:none`;
const line = (color, width) => `stroke:${PAINT[color] ?? `var(--${color})`};stroke-width:${width}`;
const mod = (v, n) => ((v % n) + n) % n;
/** The place at [r] from a middle, [part] of a round from the top, as a clock goes. */
const spot = (x, y, r, part) => [x + r * Math.sin(part * TAU), y - r * Math.cos(part * TAU)];
const spots = (...p) => spot(...p).map((v) => round(v, 1)).join(' ');
/** A piece of a round cake, [part] of it from the top. */
const piece = (x, y, r, part) => (part <= 0 ? '' : part >= 1 ? `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - 0.01} ${y - r}Z` : `M${x} ${y}V${y - r}A${r} ${r} 0 ${part > 0.5 ? 1 : 0} 1 ${spots(x, y, r, part)}Z`);
/** An arrow along a circle, from one part of a round to another. */
function bow(svg, x, y, r, from, to, style) {
  const g = svg.group(), size = 9, end = to - size / r / TAU, [hx, hy] = spot(x, y, r, to), turn = to * TAU;
  g.add('path', { d: `M${spots(x, y, r, from)}A${r} ${r} 0 ${end - from > 0.5 ? 1 : 0} 1 ${spots(x, y, r, end)}`, style });
  g.add('path', { d: `M0 0L${-size * 1.5} ${-size * 0.8}V${size * 0.8}Z`, transform: `translate(${round(hx, 1)} ${round(hy, 1)}) rotate(${round(turn * 360 / TAU, 1)})`, style: `${style};fill:${/stroke:([^;]+)/.exec(style)[1]};stroke-width:1;stroke-dasharray:none` });
  return g;
}

/** A clock with its 12 numbers. Gives { put(minutes) }. hot: the one hand that counts, 'short' or 'long'. part: the way of the long hand is filled. */
function clock(svg, x, y, r, { hot, part, short: near = 0.4 } = {}) {
  svg.add('circle', { cx: x, cy: y, r: r - r * 0.03, style: `fill:${PAINT.face};stroke:${PAINT.rim};stroke-width:${r * 0.07}` });
  const way = svg.add('path', { class: 'a area plain' }), marks = svg.group();
  for (let h = 1; h <= 12; h++) {
    const [tx, ty] = spot(x, y, r * 0.8, h / 12);
    svg.add('text', { x: tx, y: ty + r * 0.06, class: 'middle', style: `font-size:${r * 0.175}px;font-weight:600;fill:var(--text);stroke:none` }, h);
  }
  const over = svg.group(), long = svg.add('line', { x1: x, y1: y }), short = svg.add('line', { x1: x, y1: y });
  svg.add('circle', { cx: x, cy: y, r: r * 0.055, style: flat('text') });
  return {
    marks, over,
    /** still: the long hand stays at 12 while the short one is pulled. */
    put(t, still) {
      const [lx, ly] = spot(x, y, r * 0.66, still ? 0 : mod(t, 60) / 60), [sx, sy] = spot(x, y, r * near, mod(t, 720) / 720);
      svg.set(long, { x2: lx, y2: ly, style: line(hot === 'short' ? 'pale' : 'info', r * 0.05) });
      svg.set(short, { x2: sx, y2: sy, style: line(hot === 'long' ? 'pale' : 'accent', r * 0.1) });
      if (part) svg.set(way, { d: piece(x, y, r * 0.64, mod(t, 60) / 60) });
    },
  };
}
const sun = (g, x, y, r) => {
  for (let i = 0; i < 8; i++) { const [a, b] = [spot(x, y, r * 1.35, i / 8), spot(x, y, r * 1.75, i / 8)]; g.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: line('sun', r * 0.24) }); }
  g.add('circle', { cx: x, cy: y, r, style: flat('sun') });
};
const moon = (g, x, y, r) => g.add('path', { d: `M${x - r * 0.1} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.15}A${r * 0.8} ${r * 0.8} 0 1 1 ${x - r * 0.1} ${y - r}Z`, style: flat('moon') });
const stars = (g, list) => list.forEach(([x, y]) => g.add('circle', { cx: x, cy: y, r: 1.6, style: flat('moon') }));

/** The sky over a house, [w] by [h] at [x], [y], at a time of the day. The sun goes over it from 6 to 18, the moon from 18 to 6. */
function sky(svg, x, y, w, h, t) {
  const hour = mod(t, 1440) / 60, dark = limit(Math.max(6.6 - hour, hour - 17.4), 0, 1), low = y + h * 0.76, by = Math.min(h * 0.12, 13);
  const g = svg.group(), id = `sky${round(x)}-${round(w)}-${Math.random().toString(36).slice(2, 7)}`;
  g.add('clipPath', { id }).append(Object.assign(document.createElementNS(SVG, 'rect')));
  svg.set(g.root.querySelector('rect'), { x, y, width: w, height: h, rx: 16 });
  const in_ = g.group({ 'clip-path': `url(#${id})` });
  in_.add('rect', { x, y, width: w, height: h, style: flat('day') });
  in_.add('rect', { x, y, width: w, height: h, style: flat('night'), opacity: dark });
  if (dark > 0.5) stars(in_, [[.12, .2], [.3, .1], [.42, .34], [.62, .16], [.78, .3], [.9, .12]].map(([a, b]) => [x + a * w, y + b * h]));
  const at = (p) => [x + by * 2.4 + (w - by * 4.8) * p, low - by * 1.2 - Math.sin(Math.PI * p) * h * 0.42];
  if (hour >= 5.9 && hour <= 18.1) sun(in_, ...at(limit((hour - 6) / 12, 0, 1)), by);
  if (hour < 5.9 || hour > 18.1) moon(in_, ...at(mod(hour - 18, 24) / 12), by * 1.25);
  in_.add('ellipse', { cx: x + w / 2, cy: low + h * 0.42, rx: w * 0.75, ry: h * 0.46, style: flat('ground') });
  const s = h / 120, hx = x + w * 0.5 - 20 * s, hy = low - 20 * s;
  in_.add('rect', { x: hx, y: hy, width: 40 * s, height: 28 * s, style: flat('white') });
  in_.add('path', { d: `M${hx - 6 * s} ${hy}L${hx + 20 * s} ${hy - 20 * s}L${hx + 46 * s} ${hy}Z`, style: flat('wall') });
  in_.add('rect', { x: hx + 7 * s, y: hy + 8 * s, width: 11 * s, height: 10 * s, style: flat(dark > 0.5 ? 'sun' : 'day') });
  in_.add('rect', { x: hx + 24 * s, y: hy + 9 * s, width: 10 * s, height: 19 * s, style: flat('wood') });
}

/** A child: the middle of its head, and the color of its clothes. */
function head(g, x, y, r, asleep) {
  g.add('circle', { cx: x, cy: y, r, style: flat('skin') });
  g.add('path', { d: `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Q${x + r * 0.3} ${y - r * 0.2} ${x} ${y - r * 0.55}Q${x - r * 0.4} ${y - r * 0.1} ${x - r} ${y}Z`, style: flat('hair') });
  for (const s of [-1, 1]) {
    if (asleep) g.add('path', { d: `M${x + s * r * 0.38 - 2.4} ${y + r * 0.2}q2.4 2.4 4.8 0`, style: line('ink', 1.6) });
    else g.add('circle', { cx: x + s * r * 0.38, cy: y + r * 0.18, r: r * 0.11, style: flat('ink') });
  }
  g.add('path', { d: `M${x - r * 0.26} ${y + r * 0.5}q${r * 0.26} ${r * 0.24} ${r * 0.52} 0`, style: line('ink', 1.6) });
}
function child(g, x, y, color, arms) {
  for (const s of [-1, 1]) {
    g.add('path', { d: `M${x + s * 5} ${y + 38}V${y + 54}`, style: line('ink', 6) });
    g.add('path', { d: `M${x + s * 8} ${y + 20}l${s * 11} ${arms}`, style: line('skin', 5.5) });
  }
  g.add('path', { d: `M${x - 9} ${y + 13}H${x + 9}L${x + 13} ${y + 42}H${x - 13}Z`, style: `fill:${PAINT[color] ?? `var(--${color})`};stroke:${PAINT[color] ?? `var(--${color})`};stroke-width:4` });
  head(g, x, y, 13);
}
const back = (g, color) => g.add('rect', { width: 160, height: 120, rx: 16, style: flat(color) });
/** What one does at an hour: each is 160 by 120. */
const SCENES = {
  bed(g) {
    back(g, 'night');
    moon(g, 124, 28, 13);
    stars(g, [[22, 20], [54, 30], [84, 16], [148, 54]]);
    g.add('rect', { x: 14, y: 48, width: 9, height: 56, rx: 4, style: flat('wood') });
    g.add('rect', { x: 139, y: 68, width: 9, height: 36, rx: 4, style: flat('wood') });
    g.add('rect', { x: 18, y: 84, width: 126, height: 12, style: flat('wood') });
    g.add('rect', { x: 24, y: 70, width: 44, height: 16, rx: 8, style: flat('white') });
    head(g, 50, 64, 14, true);
    g.add('path', { d: 'M62 86V76Q62 62 78 62H122Q140 62 140 78V86Z', style: flat('cloth') });
  },
  breakfast(g) {
    back(g, 'rim');
    sun(g, 28, 28, 10);
    g.add('path', { d: 'M66 90V68Q66 60 74 60H92Q100 60 100 68V90Z', style: flat('info') });
    head(g, 83, 44, 16);
    g.add('rect', { x: 14, y: 86, width: 132, height: 9, rx: 4, style: flat('wood') });
    for (const x of [26, 128]) g.add('rect', { x, y: 94, width: 7, height: 20, style: flat('wood') });
    g.add('path', { d: 'M65 70H101Q99 86 83 86Q67 86 65 70Z', style: flat('white') });
    g.add('path', { d: 'M118 68H134V86H118Z', style: flat('cloth') });
    g.add('path', { d: 'M134 72q8 0 8 5t-8 5', style: line('accent', 3) });
    g.add('path', { d: 'M28 86V76Q28 68 40 68Q52 68 52 76V86Z', style: flat('wood') });
  },
  school(g) {
    back(g, 'day');
    g.add('rect', { y: 102, width: 160, height: 18, rx: 9, style: flat('ground') });
    g.add('rect', { x: 62, y: 50, width: 86, height: 54, style: flat('white') });
    g.add('path', { d: 'M56 51L105 22L154 51Z', style: flat('wall') });
    g.add('circle', { cx: 105, cy: 40, r: 6.5, style: flat('white') });
    g.add('path', { d: 'M105 36V40H108', style: line('ink', 1.5) });
    for (const x of [70, 124]) for (const y of [58, 80]) g.add('rect', { x, y, width: 16, height: 14, rx: 2, style: flat('day') });
    g.add('path', { d: 'M96 104V82Q96 74 105 74Q114 74 114 82V104Z', style: flat('wood') });
    g.add('rect', { x: 13, y: 66, width: 15, height: 24, rx: 6, style: flat('bad') });
    child(g, 32, 50, 'info', 12);
  },
  play(g) {
    back(g, 'day');
    sun(g, 26, 26, 10);
    g.add('rect', { y: 100, width: 160, height: 20, rx: 10, style: flat('ground') });
    g.add('rect', { x: 128, y: 66, width: 9, height: 38, style: flat('wood') });
    for (const [x, y, r] of [[132, 44, 20], [118, 58, 14], [146, 58, 14]]) g.add('circle', { cx: x, cy: y, r, style: flat('ground') });
    child(g, 62, 50, 'cloth', -14);
    g.add('circle', { cx: 92, cy: 20, r: 11, style: flat('bad') });
    g.add('path', { d: 'M81.5 18Q92 26 102.5 18', style: line('white', 3) });
  },
};
/** The way from one hour to the next: 7, a round that fills, 8. The middle is at [x], [y]. */
function between(g, x, y, t) {
  const part = mod(t, 60) / 60, h = Math.floor(mod(t, 720) / 60) || 12, near = part > 0.5 ? 1 : 0, r = 25;
  [h, h % 12 + 1].forEach((n, i) => g.add('text', { x: x + (i ? 62 : -62), y: y + 14, class: 'middle', style: `font-size:${i === near ? 40 : 28}px;font-weight:600;stroke:none;fill:${i === near ? 'var(--accent)' : PAINT.pale}` }, n));
  g.add('circle', { cx: x, cy: y, r, style: `fill:${PAINT.face};stroke:var(--info);stroke-width:2.5` });
  g.add('path', { d: piece(x, y, r, part), style: flat('info') });
}
const number = (g, x, y, n, size) => g.add('text', { x, y: y + size * 0.35, class: 'middle', style: `font-size:${size}px;font-weight:600;stroke:none;fill:var(--accent)` }, n);

// { show: 'clock' | 'bed' | 'breakfast' | 'school' | 'play' | 'part' | 'between' | 'rounds' | 'daynight' | 'sky' | 'number', at: minutes, … }
visual('first-picture', (stage, o) => {
  const [w, h] = { clock: [160, 160], part: [160, 120], between: [200, 72], rounds: [160, 110], daynight: [260, 110], sky: [o.clock ? 260 : 160, 120], number: [160, 84] }[o.show] ?? [160, 120], svg = stage.svg(w, h);
  if (SCENES[o.show]) return void SCENES[o.show](svg);
  if (o.show === 'clock') {
    const c = clock(svg, 80, 80, 78, o);
    c.put(o.at);
    if (o.once) bow(c.over, 80, 80, 40, 0.06, 0.95, line('info', 4));
  } else if (o.show === 'part') {
    svg.add('circle', { cx: 80, cy: 60, r: 50, style: `fill:${PAINT.face};stroke:var(--info);stroke-width:3` });
    svg.add('path', { d: piece(80, 60, 50, o.part), style: flat('info') });
  } else if (o.show === 'rounds') {
    for (let i = 0; i < o.count; i++) {
      const x = 80 + (i - (o.count - 1) / 2) * 50;
      bow(svg, x, 55, 19, 0.03, 0.93, line('accent', 5));
      svg.add('circle', { cx: x, cy: 55, r: 3, style: flat('text') });
    }
  } else if (o.show === 'daynight') {
    sky(svg, 0, 0, 126, 110, 660);
    sky(svg, 134, 0, 126, 110, 1380);
  } else if (o.show === 'sky') {
    sky(svg, 0, 0, w, 120, o.at);
    if (o.clock) clock(svg, 200, 60, 52, { hot: 'short' }).put(o.at);
  } else if (o.show === 'between') between(svg, 100, 36, o.at);
  else number(svg, 80, 42, o.number, 64);
});

// hand: 'short' for full hours, 'long' (the short one follows), or 'day' (the short one, twice round with the sun and the moon).
// goals: { <check>: { at, from, mark, show, once } }: the time in minutes to reach, the time it starts from, whether the place is marked from
// the start, a picture of what one does then, or once round from where it is. Without goals it moves and shows the time.
visual('first-clock', (stage, { hand = 'short', step = 60, start = 0, goals = {} }) => {
  const long = hand === 'long', day = hand === 'day', round_ = long ? 60 : 720, all = day ? 1440 : 720;
  const [X, Y, R] = day ? [180, 104, 102] : [180, 125, 123], tip = R * (long ? 0.48 : 0.4);
  let t = start, goal = null, from = start, asked = false, moved = false, help = false;
  const svg = stage.svg(360, 346, 'A clock. One hand can be pulled.'), under = svg.group(), c = clock(svg, X, Y, R, long ? { part: true, short: 0.36 } : { hot: 'short' });
  const halo = svg.add('circle', { r: 22, class: 'halo' }), grip = svg.add('circle', { r: long ? 13 : 15, class: 'grip' });
  for (const s of [halo, grip]) svg.set(s, { class: `${s === halo ? 'halo' : 'grip'} ${long ? 'a' : 'e'}` });
  /** Let go, a hand is at a full place. */
  const settle = () => {
    if (stage.held) return;
    t = Math.round(t / step) * step;
    // Pulled the other way round, a hand can be at the right number in the wrong hour: it goes back, and an arrow shows the way.
    if (!asked && goal && !goal.once && !reached(goal) && mod(t - goal.at, round_) === 0) again();
  };
  const again = () => { t = from; help = true; moved = false; };
  const reached = (g) => !stage.held && (g.once ? mod(t, 60) === 0 && t >= g.from + 60 : mod(t - g.at, all) === 0);
  /** To the place of the hand that is nearest to where a finger is, the shorter way round. */
  const pull = (x, y) => {
    if (Math.hypot(x - X, y - Y) < 10) return;
    const to = Math.atan2(x - X, Y - y) / TAU * round_;
    let by = mod(to - t, round_);
    if (by > round_ / 2 + 0.5) by -= round_;
    t += by;
    moved = true;
  };
  stage.drawn(() => {
    settle();
    const yes = goal && reached(goal), at = mod(t, round_) / round_, [x, y] = spot(X, Y, tip, at);
    c.put(t, !long);
    for (const s of [halo, grip]) svg.set(s, { cx: x, cy: y });
    halo.classList.toggle('here', !moved);
    c.marks.clear();
    c.over.clear();
    under.clear();
    if (goal && !goal.once && (goal.mark || help || yes)) {
      const to = mod(goal.at, round_) / round_, [mx, my] = spot(X, Y, R * 0.8, to);
      c.marks.add('circle', { cx: mx, cy: my, r: R * 0.145, style: yes ? flat('ground') : `stroke:var(--${long ? 'info' : 'accent'});stroke-width:3;stroke-dasharray:5 5;fill:var(--card)` });
      if (help && !yes) { const [hx, hy] = spot(X, Y, R * (long ? 0.6 : 0.4), to); c.marks.add('line', { x1: X, y1: Y, x2: hx, y2: hy, style: `${line(long ? 'info' : 'accent', 9)};stroke-dasharray:2 13` }); }
      if (!moved && (goal.mark || help) && mod(to - at, 1) > 0.15) bow(c.over, X, Y, tip, at + 30 / tip / TAU, at + mod(to - at, 1) - 0.02, `${line(long ? 'info' : 'accent', 4)};stroke-dasharray:1 9`);
    }
    if (goal?.once && !moved) bow(c.over, X, Y, tip, 0.07, 0.96, `${line('info', 4)};stroke-dasharray:1 9`);
    if (day) {
      sky(under, 8, 218, 344, 124, t);
      // Two rounds make a day: the first one fills, then the second.
      [0, 1].forEach((i) => {
        const part = limit(mod(t, 1440) / 720 - i, 0, 1), cx = i ? 326 : 34;
        under.add('circle', { cx, cy: 36, r: 26, style: `fill:${PAINT.face};stroke:${PAINT.pale};stroke-width:2.5` });
        under.add('path', { d: piece(cx, 36, 26, part), style: flat('cloth') });
      });
      if (goal && !yes) { // the sun or the moon belongs to the hour
        const [bx, by] = spot(X, Y, R + 27, mod(goal.at, 720) / 720), noon = mod(goal.at, 720) === 0, up = mod(goal.at, 1440), [px, py] = noon ? [X + 52, 14] : [bx, by];
        under.add('circle', { cx: noon ? X + 76 : px, cy: noon ? 20 : py, r: 20, style: flat(up >= 360 && up <= 1080 ? 'day' : 'night') });
        (up >= 360 && up <= 1080 ? sun : moon)(under, noon ? X + 76 : px, noon ? 20 : py, 9);
      }
      return;
    }
    const now = goal && !goal.once ? goal.at : t;
    const wide = long ? 210 : goal?.show ? 216 : 116;
    under.add('rect', { x: X - wide / 2, y: 258, width: wide, height: 84, rx: 18, style: `fill:${yes ? MIX('good', 26) : PAINT.face};stroke:${yes ? 'var(--good)' : goal && !goal.once ? 'var(--accent)' : PAINT.soft};stroke-width:2.5${goal && !goal.once && !yes ? ';stroke-dasharray:6 6' : ''}` });
    if (long) between(under, X, 300, now);
    else {
      number(under, goal?.show ? X + 56 : X, 300, mod(now, 720) / 60 > 0.99 ? Math.round(mod(now, 720) / 60) : 12, 56);
      if (goal?.show) SCENES[goal.show](under.group({ transform: `translate(${X - 102} 264) scale(.6)` }));
    }
  });
  stage.handle({
    at: () => spot(X, Y, tip, mod(t, round_) / round_), to: pull,
    axes: [{ label: long ? 'The long hand' : 'The short hand', min: 0, max: 2880, step, get: () => t, set: (v) => { t = v; moved = true; }, say: () => `${Math.floor(mod(t, 720) / 60) || 12}:${String(Math.round(mod(t, 60))).padStart(2, '0')}` }],
  });
  stage.tap((x, y) => { if (Math.hypot(x - X, y - Y) < R) { pull(x, y); stage.update(); } });
  const names = Object.keys(goals), each = (make) => Object.fromEntries(names.map((n) => [n, make(goals[n])]));
  return {
    begin(name) { goal = goals[name] ?? null; if (goal?.from !== undefined) t = goal.from; from = t; asked = name === 'right'; moved = help = false; stage.update(); },
    show() { again(); stage.update(); },
    checks: each((g) => () => reached(g)),
    solve: each((g) => () => { t = g.once ? g.from + 60 : g.at; moved = true; stage.update(); }),
  };
});
