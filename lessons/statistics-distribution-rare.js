// Rare things in an hour: an hour is cut into slices, and in each slice a call comes or not. A finger pulls the edge of the first slice and makes
// all of them thinner. The chances of 0, 1, 2 … calls in an hour (binomial) move to the rings (Poisson) and stay there.
visual('statistics-distribution-rare', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const CUTS = [6, 10, 12, 15, 20, 30, 60], HOURS = 4, TOP = 32, ROW = 17, LEFT = 14, WIDE = 306, FLOOR = 290, TALL = 400, MOST = 10;
  let cut = 0, mean = 4, seed = 3;
  const n = () => CUTS[cut], p = () => mean / n();
  /** The chance of k calls in an hour of n slices. */
  const slices = (k) => { if (k > n()) return 0; let c = 1; for (let i = 1; i <= k; i++) c = c * (n() - k + i) / i; return c * p() ** k * (1 - p()) ** (n() - k); };
  /** The same for slices without end. */
  const poisson = (k) => { let c = Math.exp(-mean); for (let i = 1; i <= k; i++) c = c * mean / i; return c; };

  const svg = stage.svg(360, 328, 'Four hours cut into slices with calls in some of them, and below the chances of 0, 1, 2 and more calls in an hour');
  const X = (k) => 34 + k * 30, edge = () => LEFT + WIDE / n();
  const hours = svg.group(), bars = Array.from({ length: MOST + 1 }, (_, k) => svg.add('rect', { x: X(k) - 11, width: 22, class: 'a area' }));
  const rings = bars.map((_, k) => svg.add('circle', { cx: X(k), r: 5.5, class: 'b bold' }));
  svg.add('line', { x1: 12, x2: 352, y1: FLOOR, y2: FLOOR, class: 'axis' });
  bars.forEach((_, k) => svg.add('text', { x: X(k), y: FLOOR + 17, class: 'middle' }, k));
  svg.add('text', { x: 180, y: 325, class: 'middle' }, 'calls in an hour');
  const none = svg.add('text', { class: 'b strong middle' });
  const line = svg.add('line', { y1: 14, y2: TOP + HOURS * ROW - 3, class: 'e bold' }), halo = svg.add('circle', { cy: 14, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 14, r: 8, class: 'e grip' });
  const name = svg.add('text', { y: 19, class: 'e strong' });

  function draw() {
    const each = WIDE / n();
    hours.clear();
    for (let h = 0; h < HOURS; h++) {
      const random = draws(seed * 1000 + h * 97 + n()), y = TOP + h * ROW, hits = [];
      for (let i = 0; i < n(); i++) if (random() < p()) hits.push(i);
      hours.add('rect', { x: LEFT, y, width: WIDE, height: ROW - 4, class: 'f area plain', style: 'fill-opacity:.15' });
      hours.add('path', { d: Array.from({ length: n() + 1 }, (_, i) => `M${round(LEFT + i * each, 1)} ${y}v${ROW - 4}`).join(''), class: 'grid' });
      for (const i of hits) hours.add('rect', { x: LEFT + i * each + 0.5, y, width: Math.max(each - 1, 2.5), height: ROW - 4, class: 'a solid plain' });
      hours.add('text', { x: 350, y: y + 11, class: 'a strong end' }, hits.length);
    }
    bars.forEach((b, k) => { const h = slices(k) * TALL; svg.set(b, { y: FLOOR - h, height: Math.max(h, 0.01) }); });
    rings.forEach((r, k) => svg.set(r, { cy: FLOOR - poisson(k) * TALL }));
    svg.set(none, { x: X(0) + 1, y: FLOOR - Math.max(poisson(0), slices(0)) * TALL - 12 }, `${say(poisson(0) * 100, 0)}%`);
    svg.set(line, { x1: edge(), x2: edge() });
    for (const e of [halo, grip]) svg.set(e, { cx: edge() });
    svg.set(name, { x: edge() + 22 }, `a slice: ${60 / n()} ${n() === 60 ? 'minute' : 'minutes'}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Chance in each slice ${is(p(), 3)} | no call in the hour: | [a:${say(slices(0) * 100, 1)}%] bar | [b:${say(poisson(0) * 100, 1)}%] ring`);
  // The finger has the edge itself. The cut nearest to it counts, so that the thin ones can be met as well.
  const nearest = (x) => CUTS.reduce((best, c, i) => (Math.abs(LEFT + WIDE / c - x) < Math.abs(LEFT + WIDE / CUTS[best] - x) ? i : best), 0);
  stage.handle({
    at: () => [edge(), 14], way: 'sideways', to: (x) => { cut = nearest(x); },
    axes: [{ label: 'Number of slices', min: 0, max: CUTS.length - 1, step: 1, get: () => cut, set: (v) => { cut = Math.round(v); }, say: () => `${n()} slices of ${60 / n()} minutes` }],
  });
  stage.slider({ label: 'calls in an hour, on average', color: 'b', min: 1, max: 5, step: 0.5, get: () => mean, set: (v) => { mean = v; } });
  stage.buttons([['Four other hours', () => { seed++; }]]);
  return {
    checks: { thin: () => n() === 60, one: () => mean === 1, twentieth: () => mean === 3 },
    solve: {
      thin: () => { cut = CUTS.length - 1; stage.update(); },
      one: () => { cut = CUTS.length - 1; mean = 1; stage.update(); },
      twentieth: () => { cut = CUTS.length - 1; mean = 3; stage.update(); },
    },
  };
});
