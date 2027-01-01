// Where bell curves don't fit: a bell to lay over data, by its top and by its shoulder. Heights it covers. Incomes it can't cover, and it even promises
// some below zero. On an axis where each step doubles the income, the same data are a bell.
visual('statistics-distribution-bell-fit', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(11), ALL = 4000, normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const incomes = Array.from({ length: ALL }, () => 20 * Math.exp(0.7 * normal())); // invented: half have less than 20
  const VIEWS = [
    { name: 'Heights', data: Array.from({ length: ALL }, () => 165 + 7 * normal()), from: 135, to: 195, bins: 30, marks: [140, 150, 160, 170, 180, 190], unit: 'height in cm', start: [152, 11] },
    { name: 'Incomes', data: incomes, from: -40, to: 120, bins: 32, marks: [-40, 0, 40, 80, 120], unit: 'coins a day', start: [50, 22] },
    { name: 'By doubling', data: incomes.map((v) => Math.log2(v / 20)), from: -4.5, to: 4.5, bins: 30, marks: [-4, -3, -2, -1, 0, 1, 2, 3, 4], unit: 'coins a day: each step doubles', words: (v) => say(20 * 2 ** v), start: [-1.5, 1.6] },
  ].map((v) => {
    const wide = (v.to - v.from) / v.bins, shares = Array(v.bins).fill(0);
    for (const d of v.data) { const i = Math.floor((d - v.from) / wide); if (i >= 0 && i < v.bins) shares[i] += 1 / ALL; }
    return { ...v, wide, shares, most: Math.max(...shares), bell: [...v.start] };
  });
  let view = 0;
  const now = () => VIEWS[view];
  /** The part of a bell below z, good to 7 places (Abramowitz and Stegun, 26.2.17). */
  const below = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), q = Math.exp(-z * z / 2) / Math.sqrt(TAU) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - q : q; };
  const upTo = (v) => below((v - now().bell[0]) / now().bell[1]);
  /** How much of the heap and the bell lie on each other: 100% if they are the same. */
  const covered = () => now().shares.reduce((s, p, i) => s + Math.min(p, upTo(now().from + (i + 1) * now().wide) - upTo(now().from + i * now().wide)), 0);
  const beyond = () => (view === 1 ? upTo(0) : 0);

  const LEFT = 14, RIGHT = 346, FLOOR = 236, TALL = 190, ROOM = 218;
  const X = (v) => LEFT + (v - now().from) / (now().to - now().from) * (RIGHT - LEFT), unit = () => (RIGHT - LEFT) / (now().to - now().from);
  const svg = stage.svg(360, 280, 'A heap of data and a bell curve over it, with two points to pull');
  const back = svg.group(), bars = svg.add('path', { class: 'a area', style: 'stroke-width:1' }), wrong = svg.add('path', { class: 'c area plain', style: 'fill-opacity:.6' }), bell = svg.add('path', { class: 'e heavy' });
  const wrongName = svg.add('text', { x: 16, class: 'c strong' });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  /** The height of the bell at a value, in units of the drawing. Its area is that of the heap, so a wide one is low. */
  const high = (v) => Math.exp(-(((v - now().bell[0]) / now().bell[1]) ** 2) / 2) / (now().bell[1] * Math.sqrt(TAU)) * now().wide / now().most * TALL;
  const top = () => [X(now().bell[0]), FLOOR - high(now().bell[0])], shoulder = () => { const v = now().bell[0] + now().bell[1]; return [X(v), FLOOR - high(v)]; };

  let drawn = -1;
  function draw() {
    const v = now();
    if (drawn !== view) {
      back.clear();
      back.add('line', { x1: LEFT, x2: RIGHT, y1: FLOOR, y2: FLOOR, class: 'axis' });
      for (const m of v.marks) {
        back.add('line', { x1: X(m), x2: X(m), y1: FLOOR, y2: FLOOR + 5, class: 'axis' });
        back.add('text', { x: limit(X(m), 20, 340), y: FLOOR + 20, class: 'middle' }, (v.words ?? say)(m));
      }
      back.add('text', { x: 180, y: 275, class: 'middle' }, v.unit);
      svg.set(bars, { d: v.shares.map((p, i) => (p ? `M${round(X(v.from + i * v.wide), 1)} ${FLOOR}v${round(-p / v.most * TALL, 1)}h${round(v.wide * unit(), 1)}v${round(p / v.most * TALL, 1)}Z` : '')).join('') });
      drawn = view;
    }
    const path = (from, to) => Array.from({ length: 81 }, (_, k) => { const w = from + (to - from) * k / 80; return `${k ? 'L' : 'M'}${round(X(w), 1)} ${round(FLOOR - high(w), 1)}`; }).join('');
    svg.set(bell, { d: path(v.from, v.to) });
    svg.show(wrong, beyond() > 0.001);
    svg.show(wrongName, beyond() > 0.004);
    if (view === 1) {
      svg.set(wrong, { d: `${path(v.from, 0)}L${X(0)} ${FLOOR}L${X(v.from)} ${FLOOR}Z` });
      svg.set(wrongName, { y: FLOOR - high(-12) - 22 }, 'less than 0');
    }
    [top(), shoulder()].forEach(([x, y], i) => { for (const e of grips[i]) svg.set(e, { cx: x, cy: y }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `Heap and bell agree: [e:${say(covered() * 100, 1)}%]${view === 1 ? ` | the bell says that [c:${say(beyond() * 100, 1)}%] earn less than nothing` : ''}`);
  /** As narrow as the picture is tall: a narrower bell would stand out at the top. */
  const narrow = () => now().wide * TALL / (now().most * ROOM * Math.sqrt(TAU));
  const step = () => (now().to - now().from) / 320;
  const move = (v) => { now().bell[0] = limit(round(v, 4), now().from + 0.08 * (now().to - now().from), now().to - 0.3 * (now().to - now().from)); }, widen = (v) => { now().bell[1] = limit(round(v, 4), narrow(), 0.25 * (now().to - now().from)); };
  // The axes count in 320 parts of the picture, as the numbers differ from heap to heap.
  const say1 = (v) => `${say(v / 3.2, 0)}% of the width`;
  stage.handle({ at: top, way: 'sideways', to: (x) => move(now().from + (x - LEFT) / unit()), axes: [{ label: 'The middle of the bell', min: 0, max: 320, step: 1, get: () => (now().bell[0] - now().from) / step(), set: (v) => move(now().from + v * step()), say: say1 }] });
  stage.handle({ at: shoulder, way: 'sideways', to: (x) => widen((x - LEFT) / unit() + now().from - now().bell[0]), axes: [{ label: 'The width of the bell', min: 0, max: 320, step: 1, get: () => now().bell[1] / step(), set: (v) => widen(v * step()), say: say1 }] });
  stage.choice({ label: 'The data', options: VIEWS.map((v) => v.name), get: () => view, set: (v) => { view = v; } });
  /** The best bell there is, found by looking around. */
  function best() {
    let [m, s] = now().bell, found = covered();
    for (let d = 24; d >= 1; d /= 2) for (let again = true; again;) {
      again = false;
      for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]]) {
        move(m + a * step()); widen(s + b * step());
        if (covered() > found + 1e-6) { found = covered(); [m, s] = now().bell; again = true; }
      }
    }
    now().bell = [m, s];
    return found;
  }
  return {
    checks: { heights: () => view === 0 && covered() >= 0.94, incomes: () => view === 1 && covered() >= 0.76, doubling: () => view === 2 && covered() >= 0.94 },
    solve: Object.fromEntries(['heights', 'incomes', 'doubling'].map((name, i) => [name, () => { view = i; best(); stage.update(); }])),
  };
});
