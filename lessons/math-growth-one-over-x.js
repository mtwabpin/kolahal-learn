// 1/x and lines that are never reached: a corner runs along the curve, and the rectangle behind it keeps its area.
visual('math-growth-one-over-x', (stage) => {
  const A = 4, [X0, X1, Y0, Y1] = [-2, 11, -2, 9];
  let p = 0, q = 0, u = 2; // where the two lines cross, and how far right of the crossing the corner is
  const f = (x) => q + A / (x - p), room = () => [A / (Y1 - q), X1 - p - 0.2];
  const along = () => limit(u, ...room()), corner = () => [p + along(), q + A / along()];

  const svg = stage.svg(360, 300, 'The curve of 4 divided by x, two dashed lines, and a rectangle between them and a point of the curve');
  const plot = stage.plot({ svg, x: [X0, X1], y: [Y0, Y1], box: [17, 12, 343, 288], xStep: 2, yStep: 2 });
  const box = plot.inside.add('rect', { class: 'd area' });
  const upright = plot.inside.add('line', { class: 'c bold dashed', y1: plot.top, y2: plot.bottom }), level = plot.inside.add('line', { class: 'a bold dashed', x1: plot.left, x2: plot.right });
  const parts = [0, 1].map(() => plot.curve(() => NaN));
  const cross = svg.group(), point = svg.group();
  for (const g of [cross, point]) { g.add('circle', { r: 14, class: `${g === cross ? 'b' : 'e'} halo` }); g.add('circle', { r: 8, class: `${g === cross ? 'b' : 'e'} grip` }); }
  stage.drawn(() => {
    const [x, y] = corner();
    svg.set(box, { x: plot.X(p), y: plot.Y(y), width: plot.X(x) - plot.X(p), height: plot.Y(q) - plot.Y(y) });
    svg.set(upright, { x1: plot.X(p), x2: plot.X(p) });
    svg.set(level, { y1: plot.Y(q), y2: plot.Y(q) });
    parts[0].redo(f, p + 0.25, X1);
    const other = p - 0.25 > X0 && f(X0) > Y0 + 0.1; // the left part, where some of it is inside
    if (other) parts[1].redo(f, X0, p - 0.25);
    svg.show(parts[1].e, other);
    svg.set(cross.root, { transform: `translate(${plot.X(p)} ${plot.Y(q)})` });
    svg.set(point.root, { transform: `translate(${round(plot.X(x), 1)} ${round(plot.Y(y), 1)})` });
  });
  stage.numbers(() => `$y = \\frac{4}{x${p ? ` ${p < 0 ? '+' : '-'} ${Math.abs(p)}` : ''}}${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q)}` : ''}$ | [c:${say(along())} wide] | [a:${is(A / along()).replace('= ', '')} high] | [d:area 4]`);
  const setP = (v) => { p = limit(Math.round(v), -1, 6); }, setQ = (v) => { q = limit(Math.round(v), -1, 5); }, setU = (v) => { u = limit(v, ...room()); };
  stage.handle({
    at: () => [plot.X(p), plot.Y(q)], to: (x, y) => { setP(plot.xAt(x)); setQ(plot.yAt(y)); },
    axes: [{ label: 'The upright line, x', min: -1, max: 6, step: 1, get: () => p, set: setP }, { label: 'The level line, y', min: -1, max: 5, step: 1, get: () => q, set: setQ }],
  });
  stage.handle({
    at: () => corner().map((v, i) => (i ? plot.Y(v) : plot.X(v))),
    // The place of the curve that is nearest to the finger, so that it can be pulled up as well as to the side.
    to: (x, y) => {
      const [fx, fy] = [plot.xAt(x) - p, plot.yAt(y) - q], [from, end] = room();
      let best = [Infinity, u];
      for (let k = 0; k <= 200; k++) { const v = from * (end / from) ** (k / 200), d = (v - fx) ** 2 + (A / v - fy) ** 2; if (d < best[0]) best = [d, v]; }
      setU(best[1]);
    },
    axes: [{ label: 'The corner on the curve, how far from the upright line', min: 0.4, max: 11, step: 0.05, get: along, set: setU, say: () => `${say(along())} wide, ${say(A / along())} high` }],
  });
  const set = (a, b, v) => () => { [p, q] = [a, b]; setU(v); stage.update(); };
  return {
    checks: { level: () => A / along() < 0.5, upright: () => along() < 0.5, moved: () => p === 3 && q === 2 },
    solve: { level: set(0, 0, 10), upright: set(0, 0, 0.45), moved: set(3, 2, 2) },
  };
});
