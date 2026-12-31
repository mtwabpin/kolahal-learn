// Going downhill: the map of an error with two valleys, and the whole way that a walker takes who only feels the slope under the feet.
visual('programming-ml-downhill', (stage) => {
  const W = 360, H = 320, S = 34, LEFT = 10, TOP = 6, WIDE = 10, TALL = 6.2, STEPS = 40;
  // The error at each place: a wide bowl with a deep hollow and a shallow one.
  const HOLES = [[7.3, 2.3, 4.4, 3.4], [2.5, 4, 2.6, 2.4]]; // x, y, depth, how wide
  const bump = ([x, y], [a, b, d, r]) => d * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / r);
  const error = (p) => 4.7 + 0.05 * ((p[0] - 5) ** 2 + (p[1] - 3) ** 2) - HOLES.reduce((s, h) => s + bump(p, h), 0);
  const slope = (p) => HOLES.reduce((g, h) => { const k = 2 * bump(p, h) / h[3]; return [g[0] + k * (p[0] - h[0]), g[1] + k * (p[1] - h[1])]; }, [0.1 * (p[0] - 5), 0.1 * (p[1] - 3)]);
  let start = [5.3, 5.5], size = 0.05;
  /** The whole way: from each place against the slope, further the steeper it is. */
  function way() {
    const list = [start];
    for (let k = 0; k < STEPS; k++) { const p = list[k], g = slope(p); list.push([limit(p[0] - size * g[0], 0, WIDE), limit(p[1] - size * g[1], 0, TALL)]); }
    return list;
  }
  let path = way();
  const end = () => path[STEPS], calm = () => path.slice(-6).every((p) => Math.hypot(p[0] - end()[0], p[1] - end()[1]) < 0.12);
  const near = (h) => Math.hypot(end()[0] - HOLES[h][0], end()[1] - HOLES[h][1]) < 0.5;

  const svg = stage.svg(W, H, 'A map with lines of equal error around two hollows, a way over it, and below the error after each step');
  const X = (x) => LEFT + x * S, Y = (y) => TOP + y * S;
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE * S, height: TALL * S, rx: 6, class: 'grid' });
  /** All places with the error [v], as one path: where it crosses the edges of small squares. */
  function level(v) {
    const n = 0.2;
    let d = '';
    for (let i = 0; i < WIDE / n - 1e-6; i++) for (let k = 0; k < TALL / n - 1e-6; k++) {
      const c = [[i, k], [i + 1, k], [i + 1, k + 1], [i, k + 1]].map(([a, b]) => [a * n, b * n]), e = c.map(error), cuts = [];
      for (let q = 0; q < 4; q++) { const r = (q + 1) % 4; if (e[q] > v !== e[r] > v) { const t = (v - e[q]) / (e[r] - e[q]); cuts.push([c[q][0] + (c[r][0] - c[q][0]) * t, c[q][1] + (c[r][1] - c[q][1]) * t]); } }
      for (let q = 0; q + 1 < cuts.length; q += 2) d += `M${X(cuts[q][0]).toFixed(1)} ${Y(cuts[q][1]).toFixed(1)}L${X(cuts[q + 1][0]).toFixed(1)} ${Y(cuts[q + 1][1]).toFixed(1)}`;
    }
    return d;
  }
  for (let v = 0.8; v < 6; v += 0.4) svg.add('path', { d: level(v), class: v < 4 ? 'a' : 'f', style: `stroke-opacity:${round(limit(1.05 - v * 0.17, 0.22, 0.95))}` });
  [['deep', HOLES[0]], ['shallow', HOLES[1]]].forEach(([word, h]) => svg.add('text', { x: X(h[0]), y: Y(h[1]) - 20, class: 'a middle strong' }, word));
  const route = svg.add('path', { class: 'b bold' }), dots = svg.add('path', { class: 'b', style: 'stroke-width:6' }), last = svg.add('circle', { r: 7, class: 'b dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // Below: the error after each step.
  const LOW = H - 18, HIGH = TOP + TALL * S + 14, x = (k) => 34 + k * (W - 46) / STEPS, y = (e) => LOW - limit(e, 0, 6.5) / 6.5 * (LOW - HIGH);
  svg.add('path', { d: `M34 ${HIGH}V${LOW}H${W - 10}`, class: 'axis' });
  svg.add('text', { x: 12, y: LOW, transform: `rotate(-90 12 ${LOW})`, style: 'letter-spacing:.3px' }, 'error');
  svg.add('text', { x: W - 10, y: LOW + 15, class: 'end' }, '40 steps');
  const falls = svg.add('path', { class: 'b bold' });
  stage.drawn(() => {
    path = way();
    const all = path.map((p, k) => `${k ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`);
    svg.set(route, { d: all.join('') });
    svg.set(dots, { d: path.slice(1).map((p) => `M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}h.01`).join('') });
    svg.set(last, { cx: X(end()[0]), cy: Y(end()[1]) });
    svg.set(falls, { d: path.map((p, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(error(p)).toFixed(1)}`).join('') });
    for (const c of [halo, grip]) svg.set(c, { cx: X(start[0]), cy: Y(start[1]) });
  });
  const move = (a, b) => { start = [limit(snap(a, 0.1), 0.3, WIDE - 0.3), limit(snap(b, 0.1), 0.3, TALL - 0.3)]; };
  stage.handle({
    at: () => [X(start[0]), Y(start[1])], to: (a, b) => move((a - LEFT) / S, (b - TOP) / S),
    axes: [
      { label: 'Start, sideways', min: 0.3, max: WIDE - 0.3, step: 0.1, get: () => start[0], set: (v) => move(v, start[1]) },
      { label: 'Start, up and down', min: 0.3, max: TALL - 0.3, step: 0.1, get: () => start[1], set: (v) => move(start[0], v) },
    ],
  });
  stage.numbers(() => `Error at the start ${is(error(start), 1)} | after 40 steps ${is(error(end()), 1)}`);
  stage.slider({ label: 'Step size', min: 0.05, max: 1.5, step: 0.05, get: () => size, set: (v) => { size = v; } });
  const set = (a, b, s) => () => { [start, size] = [[a, b], s]; stage.update(); };
  return {
    checks: { deep: () => near(0) && calm(), wild: () => !calm() && size > 0.5 && path.slice(-6).some((p, i, l) => i && error(p) > error(l[i - 1]) + 0.05), shallow: () => near(1) && calm() },
    solve: { deep: set(5.3, 5.5, 0.4), wild: set(5.3, 5.5, 1.5), shallow: set(3.5, 5.5, 0.4) },
  };
});
