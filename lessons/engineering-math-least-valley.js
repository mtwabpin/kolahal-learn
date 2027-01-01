// A map of the sum of squares over the two amounts x1 and x2. With two columns that are nearly the same it is a long valley: quite other amounts fit
// almost as well, and a small change in the measured values sends the best point far along it.
visual('engineering-math-least-valley', (stage) => {
  const W = 360, H = 306;
  const ALL = [
    { name: 'Similar', two: [1, 2, 3], y: [2, 4, 5] },
    { name: 'The same', two: [1, 2, 2], y: [2, 4, 4] },
    { name: 'Different', two: [2, 1, -2], y: [3, 3, 0] },
  ], ONE = [1, 2, 2], LEVELS = [16, 4, 1];
  let which = 0, more = 0, at = [1, 1];

  // ---- The numbers ----
  const dot = (p, q) => p.reduce((t, v, i) => t + v * q[i], 0);
  const y = () => ALL[which].y.map((v, i) => v + (i === 2 ? more : 0)), two = () => ALL[which].two;
  const misses = ([p, q] = at) => y().map((v, i) => v - p * ONE[i] - q * two()[i]), sum = (p) => dot(misses(p), misses(p));
  /** The best amounts. For equal columns there are endlessly many: then the one nearest to (0, 0). */
  function best() {
    const a = dot(ONE, ONE), b = dot(ONE, two()), d = dot(two(), two()), u = dot(ONE, y()), v = dot(two(), y()), det = a * d - b * b;
    return det ? [(d * u - b * v) / det, (a * v - b * u) / det] : [u / a / 2, u / a / 2];
  }
  /** All places where the sum is [level] above the least: an ellipse, from the two directions of the matrix of the squares. */
  function ellipse(level) {
    const a = dot(ONE, ONE), b = dot(ONE, two()), d = dot(two(), two()), half = (a + d) / 2, r = Math.hypot((a - d) / 2, b), t = Math.atan2(2 * b, a - d) / 2, [cx, cy] = best();
    const long = Math.sqrt(level / Math.max(half - r, 1e-4)), short = Math.sqrt(level / (half + r));
    return Array.from({ length: 73 }, (_, k) => { const p = k * TAU / 72, u = short * Math.cos(p), v = long * Math.sin(p); return [cx + u * Math.cos(t) - v * Math.sin(t), cy + u * Math.sin(t) + v * Math.cos(t)]; });
  }

  const svg = stage.svg(W, H, 'A map with the two amounts as its directions, and a valley of small sums of squares');
  const plot = stage.plot({ svg, x: [-4, 6], y: [-3, 5], box: [6, 8, 354, 286.4], xStep: 1, yStep: 1, numbers: false });
  const rings = LEVELS.map((v, k) => plot.inside.add('path', { class: 'd area', style: `fill-opacity:${[0.1, 0.18, 0.35][k]}` }));
  const floor = plot.inside.add('path', { class: 'd heavy' });
  for (const v of [-2, 2, 4]) { plot.over.add('text', { x: plot.X(v), y: plot.Y(0) + 16, class: 'middle' }, say(v)); plot.over.add('text', { x: plot.X(0) - 7, y: plot.Y(v) + 5, class: 'end' }, say(v)); }
  plot.over.add('text', { x: 350, y: plot.Y(0) - 8, class: 'a strong end' }, 'x₁');
  plot.over.add('text', { x: plot.X(0) + 8, y: 22, class: 'b strong' }, 'x₂');
  const ghost = svg.add('circle', { r: 5, class: 'f dashed' });
  const low = svg.add('circle', { r: 5, class: 'd solid' }), ring = svg.add('circle', { r: 11, class: 'd bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const d = (list, end = '') => `M${list.map(([p, q]) => `${plot.X(p).toFixed(1)} ${plot.Y(q).toFixed(1)}`).join('L')}${end}`, c = best(), same = which === 1;
    LEVELS.forEach((v, k) => svg.set(rings[k], { d: d(ellipse(v), 'Z') }));
    svg.show(floor, same);
    if (same) svg.set(floor, { d: d([[c[0] - 9, c[1] + 9], [c[0] + 9, c[1] - 9]]) });
    for (const e of [low, ring]) { svg.show(e, !same); svg.set(e, { cx: plot.X(c[0]), cy: plot.Y(c[1]) }); }
    svg.show(ghost, !same && more !== 0);
    svg.set(ghost, { cx: plot.X(1), cy: plot.Y(1) });
    for (const e of [halo, grip]) svg.set(e, { cx: plot.X(at[0]), cy: plot.Y(at[1]) });
  }
  stage.drawn(draw);
  const list = (v) => `(${v.map((n) => say(n)).join(', ')})`;
  stage.numbers(() => `[a:${say(at[0])}] · ${list(ONE)} ${at[1] < 0 ? '−' : '+'} [b:${say(Math.abs(at[1]))}] · ${list(two())} = ${list(y().map((v, i) => v - misses()[i]))} | measured ${list(y())} | [c:sum of squares] ${is(sum())}`);
  const set = (i) => (v) => { at = at.map((o, k) => (k === i ? limit(snap(v, 0.25), i ? -2.5 : -3.5, i ? 4.5 : 5.5) : o)); };
  stage.handle({
    at: () => [plot.X(at[0]), plot.Y(at[1])], to: (px, py) => { set(0)(plot.xAt(px)); set(1)(plot.yAt(py)); },
    axes: [0, 1].map((i) => ({ label: `The amount x${i + 1}`, min: i ? -2.5 : -3.5, max: i ? 4.5 : 5.5, step: 0.25, get: () => at[i], set: set(i) })),
  });
  stage.choice({ label: 'The second column', options: ALL.map((a) => a.name), get: () => which, set: (k) => { if (k !== which) { which = k; more = 0; at = [1, 1]; } } });
  stage.stepper({ label: 'Third value', color: '', min: -2, max: 2, get: () => more, set: (v) => { more = v; }, say: () => say(y()[2]) });
  const go = (k, n, ...p) => () => { [which, more, at] = [k, n, p]; stage.update(); };
  return {
    checks: {
      far: () => !stage.held && !which && !more && sum() <= 1 + 1e-9 && Math.hypot(at[0] - 1, at[1] - 1) > 1 + 1e-9,
      jump: () => !stage.held && !which && more === 1 && sum() < 1e-9,
      line: () => !stage.held && which === 1 && !more && sum() < 1e-9 && Math.min(...at) < 0,
    },
    solve: { far: go(0, 0, 2, 0), jump: go(0, 1, 0, 2), line: go(1, 0, 3, -1) },
  };
});
