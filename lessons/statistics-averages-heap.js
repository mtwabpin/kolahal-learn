// A heap of averages: the waits of four days are pulled up and down, and a line shows their average. An average at the edge needs
// four extreme days, one in the middle can be had in many ways. Then chance draws the days, and the averages pile up beside them.
visual('statistics-averages-heap', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(11), W = 360, H = 296, LONGEST = 20, TOP = 34, FLOOR = 254, ALL = 200, X = (i) => 50 + 60 * i, Y = (v) => FLOOR - v / LONGEST * (FLOOR - TOP), HEAP = 268;
  let days = [4, 13, 9, 16], past = [], left = 0; // past: the days of each round that chance drew. left: how many rounds are still to come
  const mean = (d) => d.reduce((s, v) => s + v, 0) / d.length, middle = () => past.filter((d) => mean(d) >= 7 && mean(d) <= 13).length;
  /** Every whole minute from 0 to 20 has the same chance. */
  const round4 = () => { days = days.map(() => Math.floor(random() * (LONGEST + 1))); past.push(days); };

  const svg = stage.svg(W, H, 'The waits of four days as upright bars, a line at their average, and beside it a heap of averages');
  for (let v = 0; v <= LONGEST; v += 5) {
    svg.add('line', { x1: 26, x2: 352, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' });
    svg.add('text', { x: 20, y: Y(v) + 4, class: 'end' }, v);
  }
  svg.add('text', { x: 4, y: 14 }, 'minutes');
  svg.add('text', { x: 312, y: 14, class: 'e strong middle' }, 'averages');
  days.forEach((_, i) => svg.add('text', { x: X(i), y: FLOOR + 20, class: 'middle' }, `day ${i + 1}`));
  const before = svg.add('path', { class: 'a', style: 'stroke-width:3.4;stroke-opacity:.34' }), heap = svg.add('path', { class: 'e', style: 'stroke-width:4' });
  const bars = days.map((_, i) => svg.add('line', { x1: X(i), x2: X(i), y1: FLOOR, class: 'a heavy' }));
  const line = svg.add('line', { x1: 26, class: 'e bold' }), now = svg.add('circle', { r: 5, class: 'e dot' });
  const halos = days.map((_, i) => svg.add('circle', { cx: X(i), r: 14, class: 'a halo' })), grips = days.map((_, i) => svg.add('circle', { cx: X(i), r: 8, class: 'a grip' }));

  function draw() {
    const rows = {}, m = mean(days);
    // Averages of four whole numbers go by quarters: two of them share a row of the heap.
    const dots = past.map((d) => { const r = Math.floor(mean(d) * 2) / 2, k = rows[r] = (rows[r] ?? 0) + 1; return `M${round(HEAP + 3.9 * k, 1)} ${round(Y(r + 0.125), 1)}h0`; });
    svg.set(heap, { d: dots.join('') });
    svg.set(before, { d: past.map((d, n) => d.map((v, i) => `M${X(i) - 20 + n * 7 % 41} ${round(Y(v), 1)}h0`).join('')).join('') });
    days.forEach((v, i) => { svg.set(bars[i], { y2: Y(v) }); for (const c of [halos[i], grips[i]]) svg.set(c, { cy: Y(v) }); });
    const end = HEAP + 3.9 * (rows[Math.floor(m * 2) / 2] ?? 0);
    svg.set(line, { x2: HEAP - 2, y1: Y(m), y2: Y(m) });
    svg.set(now, { cx: past.length ? end : HEAP + 4, cy: Y(past.length ? Math.floor(m * 2) / 2 + 0.125 : m) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Average [e:${is(mean(days))} min]${past.length ? ` | from 7 to 13: [e:${middle()}] of ${past.length}` : ''}`);
  days.forEach((_, i) => {
    const set = (v) => { days = days.with ? days.with(i, limit(Math.round(v), 0, LONGEST)) : days.map((d, k) => (k === i ? limit(Math.round(v), 0, LONGEST) : d)); };
    stage.handle({ at: () => [X(i), Y(days[i])], way: 'upright', to: (x, y) => set((FLOOR - y) / (FLOOR - TOP) * LONGEST), axes: [{ label: `Wait on day ${i + 1}`, min: 0, max: LONGEST, step: 1, get: () => days[i], set, say: (v) => `${v} minutes` }] });
  });
  const run = stage.motion((seconds) => {
    for (let k = Math.max(1, Math.round(seconds * 90)); k > 0 && left > 0; k--) { round4(); left--; }
    if (!left) run.rest();
    stage.update();
  }, { go: false });
  const start = (n) => { if (past.length + left + n > ALL) { past = []; left = 0; } left += n; if (stage.calm) { while (left) { round4(); left--; } } else run.go(); };
  stage.buttons([['Chance, once', () => start(1)], [`Chance, ${ALL} times`, () => start(ALL)]]);
  const go = (list) => () => { days = list; stage.update(); };
  return {
    checks: {
      edge: () => !left && mean(days) >= 17,
      cancel: () => !left && Math.abs(mean(days) - 10) <= 0.5 && days.every((v) => v < 6 || v > 14),
      heap: () => past.length >= ALL,
    },
    solve: { edge: go([18, 17, 19, 18]), cancel: go([3, 17, 2, 18]), heap: () => { past = []; for (left = 0; past.length < ALL;) round4(); stage.update(); } },
    film: { heap: async (film) => { await film.press(`Chance, ${ALL} times`, 2.8); } },
  };
});
