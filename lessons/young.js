// What the drawings for small children have in common: colors, people, a house, the sky, a clock. A lesson with "young": true gets this file after
// kit.js, so a drawing can take what it needs: const { PAINT, flat, line, child, sun } = art. docs/lessons.md says more.
// g is stage.svg() or a group of it. Colors are mixed from the theme's, so they are right in every theme.
'use strict';
const art = (() => {
const MIX = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
const PAINT = {
  ink: MIX('text', 30, '#15152b'), skin: MIX('warn', 35, '#f6dcc8'), 'skin-2': MIX('warn', 30, '#c08a5e'), 'skin-3': MIX('warn', 20, '#85583c'), hair: MIX('bad', 30, '#2b1f2b'), 'hair-2': MIX('warn', 35, '#8a5638'), night: MIX('info', 8, '#14132b'), day: MIX('info', 30), sun: MIX('warn', 75, '#ffd27a'), moon: MIX('warn', 30, '#fff3d6'),
  ground: MIX('good', 50), rim: MIX('warn', 45), face: MIX('text', 4), soft: MIX('text', 14), pale: MIX('text', 38), wood: MIX('warn', 62, '#5a4038'), wall: MIX('bad', 42), cloth: MIX('accent', 75), white: MIX('text', 8, '#fffdf8'),
};
/** The style of a shape: filled, without an edge, in a color of PAINT or of the theme. */
const flat = (color) => `fill:${PAINT[color] ?? `var(--${color})`};stroke:none`;
/** The style of a line. */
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

/** A clock with its 12 numbers, [r] large. Gives { put(minutes) }. hot: the one hand that counts, 'short' or 'long'. part: the way of the long hand is filled. */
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
/** The sun, [r] large, with rays up to 1.75 times that. */
const sun = (g, x, y, r) => {
  for (let i = 0; i < 8; i++) { const [a, b] = [spot(x, y, r * 1.35, i / 8), spot(x, y, r * 1.75, i / 8)]; g.add('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], style: line('sun', r * 0.24) }); }
  g.add('circle', { cx: x, cy: y, r, style: flat('sun') });
};
const moon = (g, x, y, r) => g.add('path', { d: `M${x - r * 0.1} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * 0.15}A${r * 0.8} ${r * 0.8} 0 1 1 ${x - r * 0.1} ${y - r}Z`, style: flat('moon') });
const stars = (g, list) => list.forEach(([x, y]) => g.add('circle', { cx: x, cy: y, r: 1.6, style: flat('moon') }));

/** A house on the ground at [x], [y], 52 by 48 times [size]. lit: with light in its window. */
function house(g, x, y, size = 1, lit = false) {
  const h = g.group({ transform: `translate(${round(x - 20 * size)} ${round(y - 28 * size)}) scale(${round(size, 3)})` });
  h.add('rect', { width: 40, height: 28, style: flat('white') });
  h.add('path', { d: 'M-6 0L20 -20L46 0Z', style: flat('wall') });
  h.add('rect', { x: 7, y: 8, width: 11, height: 10, style: flat(lit ? 'sun' : 'day') });
  h.add('rect', { x: 24, y: 9, width: 10, height: 19, style: flat('wood') });
}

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
  house(in_, x + w * 0.5, low + 8 * h / 120, h / 120, dark > 0.5);
}

/** People to choose from, by who: 0 to 3. */
const PEOPLE = [{ skin: 'skin-2', hair: 'hair' }, { skin: 'skin', hair: 'hair-2', long: true }, { skin: 'skin-3', hair: 'hair', long: true }, { skin: 'skin', hair: 'hair' }];
/** A face, with its middle at [x], [y] and [r] large: 13 in a scene of 160 by 120. */
function head(g, x, y, r, { who = 0, asleep = false } = {}) {
  const { skin, hair, long } = PEOPLE[who % PEOPLE.length];
  if (long) g.add('path', { d: `M${x - r} ${y - r * 0.1}A${r} ${r} 0 0 1 ${x + r} ${y - r * 0.1}L${x + r * 1.1} ${y + r * 0.95}H${x - r * 1.1}Z`, style: `${flat(hair)};stroke:${PAINT[hair]};stroke-width:${r * 0.2}` });
  g.add('circle', { cx: x, cy: y, r, style: flat(skin) });
  g.add('path', { d: `M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Q${x + r * 0.3} ${y - r * 0.2} ${x} ${y - r * 0.55}Q${x - r * 0.4} ${y - r * 0.1} ${x - r} ${y}Z`, style: flat(hair) });
  for (const s of [-1, 1]) {
    if (asleep) g.add('path', { d: `M${x + s * r * 0.38 - 2.4} ${y + r * 0.2}q2.4 2.4 4.8 0`, style: line('ink', 1.6) });
    else g.add('circle', { cx: x + s * r * 0.38, cy: y + r * 0.18, r: r * 0.11, style: flat('ink') });
  }
  g.add('path', { d: `M${x - r * 0.26} ${y + r * 0.5}q${r * 0.26} ${r * 0.24} ${r * 0.52} 0`, style: line('ink', 1.6) });
}
/** A child standing, 54 tall under the middle of its head at [x], [y]. arms: how far its hands are below its shoulders, or above with a minus. */
function child(g, x, y, { who = 0, color = 'cloth', arms = 12 } = {}) {
  for (const s of [-1, 1]) {
    g.add('path', { d: `M${x + s * 5} ${y + 38}V${y + 54}`, style: line('ink', 6) });
    g.add('path', { d: `M${x + s * 8} ${y + 20}l${s * 11} ${arms}`, style: line(PEOPLE[who % PEOPLE.length].skin, 5.5) });
  }
  g.add('path', { d: `M${x - 9} ${y + 13}H${x + 9}L${x + 13} ${y + 42}H${x - 13}Z`, style: `fill:${PAINT[color] ?? `var(--${color})`};stroke:${PAINT[color] ?? `var(--${color})`};stroke-width:4` });
  head(g, x, y, 13, { who });
}
/** The ground of a scene, 160 by 120. */
const back = (g, color) => g.add('rect', { width: 160, height: 120, rx: 16, style: flat(color) });
/** What one does in a day: each is 160 by 120, and who is one of PEOPLE. */
const SCENES = {
  bed(g, who) {
    back(g, 'night');
    moon(g, 124, 28, 13);
    stars(g, [[22, 20], [54, 30], [84, 16], [148, 54]]);
    g.add('rect', { x: 14, y: 48, width: 9, height: 56, rx: 4, style: flat('wood') });
    g.add('rect', { x: 139, y: 68, width: 9, height: 36, rx: 4, style: flat('wood') });
    g.add('rect', { x: 18, y: 84, width: 126, height: 12, style: flat('wood') });
    g.add('rect', { x: 24, y: 70, width: 44, height: 16, rx: 8, style: flat('white') });
    head(g, 50, 64, 14, { who, asleep: true });
    g.add('path', { d: 'M62 86V76Q62 62 78 62H122Q140 62 140 78V86Z', style: flat('cloth') });
  },
  breakfast(g, who) {
    back(g, 'rim');
    sun(g, 28, 28, 10);
    g.add('path', { d: 'M66 90V68Q66 60 74 60H92Q100 60 100 68V90Z', style: flat('info') });
    head(g, 83, 44, 16, { who });
    g.add('rect', { x: 14, y: 86, width: 132, height: 9, rx: 4, style: flat('wood') });
    for (const x of [26, 128]) g.add('rect', { x, y: 94, width: 7, height: 20, style: flat('wood') });
    g.add('path', { d: 'M65 70H101Q99 86 83 86Q67 86 65 70Z', style: flat('white') });
    g.add('path', { d: 'M118 68H134V86H118Z', style: flat('cloth') });
    g.add('path', { d: 'M134 72q8 0 8 5t-8 5', style: line('accent', 3) });
    g.add('path', { d: 'M28 86V76Q28 68 40 68Q52 68 52 76V86Z', style: flat('wood') });
  },
  school(g, who) {
    back(g, 'day');
    g.add('rect', { y: 102, width: 160, height: 18, rx: 9, style: flat('ground') });
    g.add('rect', { x: 62, y: 50, width: 86, height: 54, style: flat('white') });
    g.add('path', { d: 'M56 51L105 22L154 51Z', style: flat('wall') });
    g.add('circle', { cx: 105, cy: 40, r: 6.5, style: flat('white') });
    g.add('path', { d: 'M105 36V40H108', style: line('ink', 1.5) });
    for (const x of [70, 124]) for (const y of [58, 80]) g.add('rect', { x, y, width: 16, height: 14, rx: 2, style: flat('day') });
    g.add('path', { d: 'M96 104V82Q96 74 105 74Q114 74 114 82V104Z', style: flat('wood') });
    g.add('rect', { x: 13, y: 66, width: 15, height: 24, rx: 6, style: flat('bad') });
    child(g, 32, 50, { who, color: 'info' });
  },
  play(g, who) {
    back(g, 'day');
    sun(g, 26, 26, 10);
    g.add('rect', { y: 100, width: 160, height: 20, rx: 10, style: flat('ground') });
    g.add('rect', { x: 128, y: 66, width: 9, height: 38, style: flat('wood') });
    for (const [x, y, r] of [[132, 44, 20], [118, 58, 14], [146, 58, 14]]) g.add('circle', { cx: x, cy: y, r, style: flat('ground') });
    child(g, 62, 50, { who, arms: -14 });
    g.add('circle', { cx: 92, cy: 20, r: 11, style: flat('bad') });
    g.add('path', { d: 'M81.5 18Q92 26 102.5 18', style: line('white', 3) });
  },
};
/** A number, [size] tall, with its middle at [x], [y]. */
const number = (g, x, y, n, size) => g.add('text', { x, y: y + size * 0.35, class: 'middle', style: `font-size:${size}px;font-weight:600;stroke:none;fill:var(--accent)` }, n);

return { PAINT, MIX, PEOPLE, SCENES, flat, line, mod, spot, spots, piece, bow, clock, sun, moon, stars, house, sky, head, child, back, number };
})();

// A picture that shows one thing: { show: 'number', number: 5 } · { show: 'clock', at: 480 }, in minutes, with hot: 'short' or 'long' for the hand that counts,
// part: true for the filled way of the long hand, once: true for an arrow once round · { show: 'sky', at: 720 }, with clock: true for a clock beside it ·
// { show: 'bed' | 'breakfast' | 'school' | 'play', who: 0 to 3 }. A drawing for small children makes others with a visual(…) of its own.
visual('first-picture', (stage, o) => {
  const [w, h] = { clock: [160, 160], sky: [o.clock ? 260 : 160, 120], number: [160, 84] }[o.show] ?? [160, 120], svg = stage.svg(w, h);
  if (art.SCENES[o.show]) art.SCENES[o.show](svg, o.who);
  else if (o.show === 'clock') {
    const c = art.clock(svg, 80, 80, 78, o);
    c.put(o.at);
    if (o.once) art.bow(c.over, 80, 80, 40, 0.06, 0.95, art.line('info', 4));
  } else if (o.show === 'sky') {
    art.sky(svg, 0, 0, w, 120, o.at);
    if (o.clock) art.clock(svg, 200, 60, 52, { hot: 'short' }).put(o.at);
  } else if (o.show === 'number') art.number(svg, 80, 42, o.number, 64);
  else throw new Error(`first-picture has no "${o.show}"`);
});
