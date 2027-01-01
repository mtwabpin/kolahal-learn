// A walk by chance with two ends: a beetle on a twig of 20 cm goes one centimeter left or right with each step, until it falls into the water or is at the
// leaf. Above the twig, the chance to reach the leaf from every place; below it, thirty walks, time going down. Each step has a fixed number drawn by chance.
visual('statistics-chain-beetle', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 324, N = 20, LEFT = 36, CM = 14.5, ONE = 36, NONE = 110, TWIG = 134, START = 152, END = 318, STEPS = 200, WALKS = 30;
  let place = 6, right = 0.5; // the chance that a step goes to the right
  const random = draws(8), luck = Array.from({ length: WALKS }, () => Float32Array.from({ length: STEPS }, () => random()));
  /** The chance to be at the leaf before the water, and the mean number of steps to either end (the gambler's ruin). */
  const even = () => Math.abs(right - 0.5) < 1e-9, q = () => (1 - right) / right;
  const reach = (k) => (even() ? k / N : (1 - q() ** k) / (1 - q() ** N)), time = (k) => (even() ? k * (N - k) : (k - N * reach(k)) / (1 - 2 * right));

  const svg = stage.svg(W, H, 'A beetle on a twig between water and a leaf, above it a line with its chance to reach the leaf, and below thirty of its walks');
  const X = (v) => LEFT + v * CM, Y = (share) => NONE - share * (NONE - ONE);
  for (const v of [0, 0.5, 1]) { svg.add('line', { x1: X(0), x2: X(N), y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: X(0) - 6, y: Y(v) + 4, class: 'end', style: 'font-size:11px' }, `${v * 100}%`); }
  svg.add('text', { x: X(0), y: 14, class: 'd strong' }, 'chance to reach the leaf');
  const curve = svg.add('path', { class: 'd heavy' });
  // Below: where the walks end, water on one side and leaf on the other.
  svg.add('rect', { x: 4, y: TWIG + 8, width: X(0) - 4, height: H - TWIG - 8, rx: 6, class: 'a area plain' });
  svg.add('path', { d: `M4 ${TWIG + 9}q8 -7 16 0t16 0`, class: 'a bold' });
  svg.add('rect', { x: X(N), y: TWIG + 8, width: W - 4 - X(N), height: H - TWIG - 8, rx: 6, class: 'd area plain' });
  svg.add('path', { d: `M${X(N)} ${TWIG}c4 -18 18 -24 30 -22c0 14 -10 26 -30 22Z`, class: 'd area bold' });
  const walks = ['a', 'd', 'f'].map((c) => svg.add('path', { class: c, style: 'stroke-width:1;stroke-opacity:.6' })), stops = ['a', 'd'].map((c) => svg.add('path', { class: c, style: 'stroke-width:6' }));
  const mean = svg.add('line', { x1: X(0), x2: X(N), class: 'b bold dashed' }), word = svg.add('text', { x: X(N) - 4, class: 'b strong end' });
  svg.add('line', { x1: X(0), x2: X(N), y1: TWIG, y2: TWIG, class: 'f', style: 'stroke-width:6' });
  const stem = svg.add('line', { class: 'e dashed', y2: TWIG }), point = svg.add('circle', { r: 6, class: 'd dot' }), value = svg.add('text', { class: 'd strong' });
  const beetle = svg.group(), halo = svg.add('circle', { cy: TWIG - 1, r: 14, class: 'e halo' });
  beetle.add('path', { d: 'M-5 4l-4 5M0 4v6M5 4l4 5M8 -3l6 -5M8 0l7 -2', class: 'e', style: 'stroke-width:1.5' });
  beetle.add('ellipse', { rx: 9.5, ry: 7, class: 'e solid', style: 'stroke:var(--card);stroke-width:1.5' });
  beetle.add('path', { d: 'M-9 0H5M5 -5.500v11', class: 'e', style: 'stroke:var(--card);stroke-width:1.3' });

  function draw() {
    svg.set(curve, { d: Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${round(X(k / 2), 1)} ${round(Y(reach(k / 2)), 1)}`).join('') });
    const d = ['', '', ''], stop = ['', ''];
    for (const list of luck) {
      let v = place, s = 0, path = `M${round(X(v), 1)} ${START}`;
      while (v > 0 && v < N && s < STEPS) { v += list[s] < right ? 1 : -1; s++; path += `L${round(X(v), 1)} ${round(START + s * (END - START) / STEPS, 1)}`; }
      const end = v <= 0 ? 0 : v >= N ? 1 : 2;
      d[end] += path;
      if (end < 2) stop[end] += `M${round(X(v), 1)} ${round(START + s * (END - START) / STEPS, 1)}h0`;
    }
    d.forEach((p, i) => svg.set(walks[i], { d: p || null }));
    stop.forEach((p, i) => svg.set(stops[i], { d: p || null }));
    const y = START + time(place) * (END - START) / STEPS, x = X(place), share = reach(place);
    svg.set(mean, { y1: y, y2: y });
    svg.set(word, { y: y + 17 }, `${say(time(place), 0)} steps on average`);
    svg.set(stem, { x1: x, x2: x, y1: Y(share) });
    svg.set(point, { cx: x, cy: Y(share) });
    // Over the point and to its left, as the line rises. Close to the water the numbers of the axis stand there, and with wind it is high enough for the other side.
    const other = place <= 3 && share > 0.18;
    svg.set(value, { x: x + (other ? 9 : -9), y: Y(share) + (other ? 16 : -7), class: `d strong${other ? '' : ' end'}` }, `${say(share * 100, 0)}%`);
    svg.set(beetle.root, { transform: `translate(${round(x, 1)} ${TWIG - 6}) scale(1.25)` });
    svg.set(halo, { cx: x });
  }
  stage.drawn(draw);
  const set = (v) => { place = limit(Math.round(v), 1, N - 1); };
  stage.handle({ at: () => [X(place), TWIG - 1], way: 'sideways', to: (x) => set((x - LEFT) / CM), axes: [{ label: 'The beetle, centimeters from the water', min: 1, max: N - 1, step: 1, get: () => place, set, say: (v) => `${v} cm` }] });
  stage.numbers(() => `to the [a:water]: ${place} cm | to the [d:leaf]: ${N - place} cm`);
  stage.slider({ label: 'steps that go to the right', color: 'e', min: 0.4, max: 0.6, step: 0.01, get: () => right, set: (v) => { right = snap(v, 0.01); }, say: (v) => `${round(v * 100)}%` });
  const go = (k, p) => () => { [place, right] = [k, p]; stage.update(); };
  return {
    checks: { three: () => !stage.held && even() && place === 15, long: () => !stage.held && even() && place === 10, wind: () => !stage.held && place === 10 && right < 0.455 },
    solve: { three: go(15, 0.5), long: go(10, 0.5), wind: go(10, 0.45) },
  };
});
