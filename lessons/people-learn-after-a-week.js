// What is left after a week: the seven values that Ebbinghaus measured on himself, and a curve through two points that a finger pulls. One kind of
// curve loses the same share each day and can't meet them, the other gets slower and slower and nearly does. A mark along time reads it.
visual('people-learn-after-a-week', (stage) => {
  // Ebbinghaus (1885), section 29: minutes since the end of learning, and the work saved when the same list is learned again, in percent.
  const MEASURED = [[20, 58.2], [64, 44.2], [526, 35.8], [1440, 33.7], [2880, 27.8], [8640, 25.4], [44640, 21.1]];
  const W = 360, H = 314, FROM = Math.log10(8), TO = Math.log10(70000), BOX = [36, 66, 350, 270], A = 20, B = 8640;
  // The mark stops at round times, the same distance on the axis from each to the next.
  const STOPS = [[20, '20 min'], [30, '30 min'], [60, '1 hour'], [120, '2 hours'], [240, '4 hours'], [540, '9 hours'], [1440, '1 day'], [2880, '2 days'], [5760, '4 days'], [10080, '1 week'], [20160, '2 weeks'], [44640, '31 days']];
  let kind = 0, left = 75, right = 45, stop = 2;
  const value = (t) => (kind ? left * (t / A) ** (Math.log(right / left) / Math.log(B / A)) : left * Math.exp(Math.log(right / left) * (t - A) / (B - A)));
  const miss = () => Math.max(...MEASURED.map(([t, v]) => Math.abs(value(t) - v)));

  const svg = stage.svg(W, H, 'Seven measured dots that fall quickly and then slowly along time, and a curve to be fitted to them');
  const plot = stage.plot({ svg, x: [FROM, TO], y: [0, 100], box: BOX, yStep: 25, numbers: false, grid: false });
  for (const v of [25, 50, 75, 100]) {
    svg.root.insertBefore(svg.add('line', { x1: BOX[0], x2: BOX[2], y1: plot.Y(v), y2: plot.Y(v), class: 'grid' }), svg.root.firstChild);
    svg.add('text', { x: BOX[0] - 5, y: plot.Y(v) + 4, class: 'end' }, v === 100 ? '%' : v);
  }
  const T = (t) => plot.X(Math.log10(t));
  for (const [t, words] of [[20, '20 min'], [60, '1 h'], [540, '9 h'], [1440, '1 d'], [8640, '6 d'], [44640, '31 d']]) svg.add('text', { x: T(t) + (t === 540 ? -4 : t === 1440 ? 4 : 0), y: 288, class: 'middle' }, words);
  svg.add('text', { x: BOX[2], y: 308, class: 'end' }, 'time since learning');
  svg.add('text', { x: 8, y: 14 }, 'work saved when learning again, in %');
  const gaps = svg.add('path', { class: 'c', style: 'stroke-width:2' }), curve = plot.curve((x) => value(10 ** x), 'e bold');
  const stem = svg.add('line', { y1: 34, y2: BOX[3], class: 'b dashed' }), read = svg.add('circle', { r: 5, class: 'b dot' });
  for (const [t, v] of MEASURED) svg.add('circle', { cx: T(t), cy: plot.Y(v), r: 5, class: 'a dot' });
  const ends = [A, B].map((t) => [t, svg.add('circle', { cx: T(t), r: 14, class: 'e halo' }), svg.add('circle', { cx: T(t), r: 8, class: 'e grip', style: 'fill-opacity:.75' })]);
  const halo = svg.add('circle', { cy: 34, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: 34, r: 8, class: 'b grip' }), word = svg.add('text', { y: 38, class: 'b strong' });
  function draw() {
    curve.redo((x) => value(10 ** x));
    svg.set(gaps, { d: MEASURED.map(([t, v]) => `M${round(T(t), 1)} ${round(plot.Y(v), 1)}V${round(plot.Y(value(t)), 1)}`).join('') });
    for (const [t, a, b] of ends) for (const c of [a, b]) svg.set(c, { cy: plot.Y(t === A ? left : right) });
    const [t, name] = STOPS[stop], x = T(t), side = x > 190;
    svg.set(stem, { x1: x, x2: x });
    svg.set(read, { cx: x, cy: plot.Y(value(t)) });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(word, { x: x + (side ? -20 : 20), class: `b strong${side ? ' end' : ''}` }, `${name}: ${Math.round(value(t))}%`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Largest miss of a [a:dot]: [c:${round(miss(), 1)}] points`);
  const setLeft = (v) => { left = limit(Math.round(v), 40, 80); right = Math.min(right, left - 2); }, setRight = (v) => { right = limit(Math.round(v), 5, Math.min(70, left - 2)); };
  const near = (x) => STOPS.reduce((best, [t], i) => (Math.abs(T(t) - x) < Math.abs(T(STOPS[best][0]) - x) ? i : best), 0);
  stage.handle({ at: () => [T(A), plot.Y(left)], way: 'upright', to: (x, y) => setLeft(plot.yAt(y)), axes: [{ label: 'The curve after 20 minutes', min: 40, max: 80, step: 1, get: () => left, set: setLeft, say: (v) => `${v} percent` }] });
  stage.handle({ at: () => [T(B), plot.Y(right)], way: 'upright', to: (x, y) => setRight(plot.yAt(y)), axes: [{ label: 'The curve after 6 days', min: 5, max: 70, step: 1, get: () => right, set: setRight, say: (v) => `${v} percent` }] });
  stage.handle({ at: () => [T(STOPS[stop][0]), 34], way: 'sideways', to: (x) => { stop = near(x); }, axes: [{ label: 'Time to read the curve at', min: 0, max: STOPS.length - 1, step: 1, get: () => stop, set: (v) => { stop = limit(Math.round(v), 0, STOPS.length - 1); }, say: (v) => STOPS[v][1] }] });
  stage.choice({ label: 'The kind of curve', options: ['Steady share', 'Slowing down'], get: () => kind, set: (v) => { kind = v; } });
  const still = () => !stage.held, go = (k, s) => () => { kind = k; left = k ? 55 : 58; right = k ? 24 : 25; stop = s ?? stop; stage.update(); };
  return {
    checks: { both: () => still() && kind === 0 && Math.abs(left - 58.2) <= 3 && Math.abs(right - 25.4) <= 3, slow: () => still() && kind === 1 && miss() <= 5, week: () => still() && kind === 1 && miss() <= 5 && STOPS[stop][0] === 10080 },
    solve: { both: go(0), slow: go(1), week: go(1, 9) },
  };
});
