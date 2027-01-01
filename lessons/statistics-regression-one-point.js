// The line of best fit as a rod on springs: each point pulls it with a spring that stays upright, twice as far, twice as hard. Where the rod
// rests the energy of the springs is smallest, and so is the sum of squares. One point can be pulled anywhere.
visual('statistics-regression-one-point', (stage) => {
  const NINE = [[0.8, 2.6], [1.3, 1.7], [1.9, 3.3], [2.4, 2.4], [2.9, 4.1], [3.5, 3.5], [4.1, 5], [4.6, 4.1], [5.2, 5.5]];
  let own = [4.4, 6.4];
  /** The best line through a list of points: height at 0, slope, and what the leverage needs. */
  function fit(list) {
    const n = list.length, mx = list.reduce((s, p) => s + p[0], 0) / n, my = list.reduce((s, p) => s + p[1], 0) / n;
    const xx = list.reduce((s, p) => s + (p[0] - mx) ** 2, 0), slope = list.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / xx;
    return { n, mx, xx, slope, at: (x) => my + slope * (x - mx) };
  }
  const WITHOUT = fit(NINE), now = () => fit([...NINE, own]);
  /** Which share of each step of the point up or down the line under it goes along. */
  const leverage = () => { const f = now(); return 1 / f.n + (own[0] - f.mx) ** 2 / f.xx; };

  const svg = stage.svg(360, 306, 'Ten points that pull a rod with springs. The rod is the line of best fit');
  const plot = stage.plot({ svg, x: [0, 10], y: [0, 10], box: [26, 10, 350, 282], xStep: 2, yStep: 2 });
  const before = plot.inside.add('line', { class: 'f bold dashed' });
  const springs = plot.inside.add('path', { class: 'b', style: 'stroke-width:1.8' }), mine = plot.inside.add('path', { class: 'c bold' });
  const rod = plot.inside.add('line', { class: 'd', style: 'stroke-width:6' });
  for (const [x, y] of NINE) svg.add('circle', { cx: plot.X(x), cy: plot.Y(y), r: 6, class: 'a dot' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  svg.set(before, { x1: plot.X(0), y1: plot.Y(WITHOUT.at(0)), x2: plot.X(10), y2: plot.Y(WITHOUT.at(10)) });
  /** A spring from a height y1 to y2: always the same number of turns, so a stretched one looks stretched. */
  function spring(x, y1, y2) {
    const TURNS = 10, wide = Math.min(5, Math.abs(y2 - y1) * 0.45);
    return `M${round(x, 1)} ${round(y1, 1)}${Array.from({ length: TURNS }, (_, i) => `L${round(x + (i % 2 ? -wide : wide), 1)} ${round(y1 + (y2 - y1) * (i + 0.5) / TURNS, 1)}`).join('')}L${round(x, 1)} ${round(y2, 1)}`;
  }
  function draw() {
    const f = now(), one = ([x, y]) => spring(plot.X(x), plot.Y(y), plot.Y(f.at(x)));
    svg.set(springs, { d: NINE.map(one).join('') });
    svg.set(mine, { d: one(own) });
    svg.set(rod, { x1: plot.X(0), y1: plot.Y(f.at(0)), x2: plot.X(10), y2: plot.Y(f.at(10)) });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(own[0]), cy: plot.Y(own[1]) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:slope] ≈ ${say(now().slope)} | without the [c:red point] ≈ ${say(WITHOUT.slope)} | leverage ≈ ${say(leverage() * 100, 0)}%`);
  const set = (i) => (v) => { own = own.map((o, k) => (k === i ? limit(snap(v, 0.1), 0.2, 9.8) : o)); };
  stage.handle({ at: () => [plot.X(own[0]), plot.Y(own[1])], to: (x, y) => { set(0)(plot.xAt(x)); set(1)(plot.yAt(y)); },
    axes: ['Red point, to the side', 'Red point, up'].map((label, i) => ({ label, min: 0.2, max: 9.8, step: 0.1, get: () => own[i], set: set(i) })) });
  const go = (x, y) => () => { own = [x, y]; stage.update(); };
  return {
    checks: {
      middle: () => Math.abs(own[0] - WITHOUT.mx) <= 0.4 && own[1] >= 9,
      edge: () => own[0] >= 8 && now().slope < 0,
      calm: () => own[0] >= 8 && Math.abs(now().slope - WITHOUT.slope) <= 0.05,
    },
    solve: { middle: go(3, 9.6), edge: go(9.4, 0.8), calm: go(9.4, round(WITHOUT.at(9.4), 1)) },
  };
});
