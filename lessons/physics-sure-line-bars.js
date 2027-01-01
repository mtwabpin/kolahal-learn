// A spring is pulled, and the true force is surely inside each bar. A line that goes through all the bars is possible, and there are many: the
// steepest and the flattest one say how well the slope is known.
visual('physics-sure-line-bars', (stage) => {
  const POINTS = [[1, 0.8], [2.5, 1.6], [4, 2.1], [6, 3.5], [7.5, 4], [9, 4.8]], HALF = 0.4, STEP = 0.1, NEAR = 0.0401; // stretched by so many cm, with so many newtons; how far a slope may be from the best one
  let left = 1.5, right = 4.2, best = { steep: null, flat: null }; // the height of the line at 0 and at 10 cm
  const slope = (a = left, b = right) => (b - a) / 10, hit = ([x, y]) => Math.abs(left + slope() * x - y) <= HALF + 1e-9, all = () => POINTS.every(hit);
  /** The slopes of the flattest and the steepest line through all the bars, among those the finger can set. */
  const [FLAT, STEEP] = (() => {
    let low = Infinity, high = -Infinity;
    for (let a = -5; a <= 20; a++) for (let b = 30; b <= 64; b++) {
      const k = (b - a) * STEP / 10;
      if (POINTS.every(([x, y]) => Math.abs(a * STEP + k * x - y) <= HALF + 1e-9)) { low = Math.min(low, k); high = Math.max(high, k); }
    }
    return [low, high];
  })();

  const svg = stage.svg(360, 306, 'Six measured forces with bars, and a line that is pulled at both ends');
  const plot = stage.plot({ svg, x: [0, 10], y: [-0.6, 6.4], box: [44, 8, 340, 284], xStep: 2, yStep: 1, yName: 'force in N', numbers: false });
  for (let n = 1; n <= 6; n++) svg.add('text', { x: 12, y: plot.Y(n) + 4, class: 'middle' }, n); // left of the finger's point
  for (let n = 2; n <= 10; n += 2) svg.add('text', { x: plot.X(n), y: plot.Y(0) + 17, class: 'middle' }, n);
  svg.add('text', { x: 346, y: plot.Y(0) + 36, class: 'end' }, 'stretched by, in cm');
  const fan = plot.inside.add('path', { class: 'd area plain', style: 'fill-opacity:.2' }), ghosts = [0, 1].map(() => plot.inside.add('line', { class: 'd dashed', style: 'stroke-width:1.8' }));
  const line = plot.inside.add('line', { class: 'a heavy' });
  const bars = POINTS.map(([x, y]) => svg.add('path', { d: `M${plot.X(x)} ${plot.Y(y - HALF)}V${plot.Y(y + HALF)}M${plot.X(x) - 7} ${plot.Y(y - HALF)}h14M${plot.X(x) - 7} ${plot.Y(y + HALF)}h14` }));
  for (const [x, y] of POINTS) svg.add('circle', { cx: plot.X(x), cy: plot.Y(y), r: 3.5, style: 'fill:var(--text);stroke:none' });
  const grips = [0, 10].map((x) => [svg.add('circle', { cx: plot.X(x), r: 14, class: 'a halo' }), svg.add('circle', { cx: plot.X(x), r: 8, class: 'a grip' })]);

  const steep = () => all() && slope() >= STEEP - NEAR, flat = () => all() && slope() <= FLAT + NEAR;
  // The steepest and the flattest line so far that go through all the bars stay in the picture.
  const note = () => {
    if (stage.held || !all()) return;
    if (!best.steep || slope() > slope(...best.steep) + 1e-9) best = { ...best, steep: [left, right] };
    if (!best.flat || slope() < slope(...best.flat) - 1e-9) best = { ...best, flat: [left, right] };
  };

  function draw() {
    note();
    svg.set(line, { x1: plot.X(0), y1: plot.Y(left), x2: plot.X(10), y2: plot.Y(right) });
    POINTS.forEach((p, i) => svg.set(bars[i], { class: hit(p) ? 'd bold' : 'c bold dashed' }));
    [left, right].forEach((v, i) => { for (const e of grips[i]) svg.set(e, { cy: plot.Y(v) }); });
    const kept = [best.steep, best.flat];
    kept.forEach((l, i) => { svg.show(ghosts[i], !!l); if (l) svg.set(ghosts[i], { x1: plot.X(0), y1: plot.Y(l[0]), x2: plot.X(10), y2: plot.Y(l[1]) }); });
    svg.show(fan, kept.every(Boolean));
    if (kept.every(Boolean)) {
      const edge = (pick) => Array.from({ length: 41 }, (_, i) => { const x = i / 4; return [plot.X(x), plot.Y(pick(...kept.map((l) => l[0] + slope(...l) * x)))]; });
      svg.set(fan, { d: `M${[...edge(Math.max), ...edge(Math.min).reverse()].map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}Z` });
    }
  }
  stage.drawn(draw);
  const count = () => POINTS.filter(hit).length;
  stage.numbers(() => `Through [d:${count()} of 6] bars | [a:slope] = ${slope().toFixed(2)} N/cm${best.steep ? ` | fitting so far: ${slope(...best.flat).toFixed(2)} to ${slope(...best.steep).toFixed(2)}` : ''}`);
  const set = (i) => (v) => { const y = limit(snap(v, STEP), i ? 3 : -0.5, i ? 6.4 : 2); if (i) right = y; else left = y; };
  [0, 1].forEach((i) => stage.handle({
    at: () => [plot.X(i * 10), plot.Y(i ? right : left)], to: (x, y) => set(i)(plot.yAt(y)), way: 'upright',
    axes: [{ label: i ? 'The right end of the line' : 'The left end of the line', min: i ? 3 : -0.5, max: i ? 6.4 : 2, step: STEP, get: () => (i ? right : left), set: set(i), say: (v) => `${say(v)} N` }],
  }));
  const look = (test) => () => !stage.held && test();
  /** The line to go to: of those with the best slope, the one in the middle of the bars. */
  const find = (good) => {
    let found = null;
    for (let a = -5; a <= 20; a++) for (let b = 30; b <= 64; b++) {
      const k = (b - a) * STEP / 10, far = Math.max(...POINTS.map(([x, y]) => Math.abs(a * STEP + k * x - y)));
      if (good(k) && far <= HALF + 1e-9 && (!found || far < found[2])) found = [a * STEP, b * STEP, far];
    }
    return found;
  };
  const go = (good) => () => { const f = find(good); [left, right] = [round(f[0]), round(f[1])]; stage.update(); };
  return {
    checks: { all: look(all), steep: look(steep), flat: look(flat) },
    solve: { all: go((k) => Math.abs(k - (FLAT + STEEP) / 2) < 0.01), steep: go((k) => k >= STEEP - 1e-9), flat: go((k) => k <= FLAT + 1e-9) },
  };
});
