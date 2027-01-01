// The Laplace transform as an area: a function times a weight that falls. The finger pulls the weight, and below the area is drawn over s.
visual('engineering-math-laplace-weight', (stage) => {
  // Each function of t, its transform, and from which s on that has a value.
  const A = 0.5, KINDS = [
    { name: '$f = 1$', f: () => 1, F: (s) => 1 / s, from: 0 },
    { name: '$f = t$', f: (t) => t, F: (s) => 1 / (s * s), from: 0 },
    { name: '$f = e^{0.5t}$', f: (t) => Math.exp(A * t), F: (s) => 1 / (s - A), from: A },
  ];
  const LOW = 0.1, HIGH = 2;
  let kind = 0, s = 1.5;
  const seen = KINDS.map(() => null);
  seen[0] = [1.3, s];
  const area = () => (s > KINDS[kind].from + 1e-9 ? KINDS[kind].F(s) : Infinity);

  const svg = stage.svg(360, 326, 'A function, a falling weight, and the area under their product. Below, that area for each s');
  const plot = stage.plot({ svg, x: [0, 8], y: [0, 1.6], box: [28, 8, 352, 168], xStep: 2, yStep: 1, xSay: (v) => (v === 8 ? 't = 8 s' : v) });
  const down = stage.plot({ svg, x: [0, 2], y: [0, 5], box: [28, 206, 352, 302], xStep: 0.5, yStep: 2, xSay: (v) => (v === 2 ? 's = 2' : v || '') });
  const fill = plot.area(() => 0, 0, 8, 'e area'), given = plot.curve(() => 0, 'a bold'), weight = plot.curve(() => 0, 'b bold');
  svg.add('text', { x: 350, y: 22, class: 'end b' }, 'weight');
  const size = svg.add('text', { x: plot.X(2.6), y: plot.Y(1.2), class: 'e strong' });
  const wall = down.inside.add('line', { x1: down.X(A), x2: down.X(A), y1: down.top, y2: down.bottom, class: 'c dashed' });
  const trace = down.curve(() => 0, 'e bold'), dot = down.inside.add('circle', { r: 6, class: 'e dot' });
  svg.add('text', { x: 350, y: 220, class: 'end e' }, 'the area');
  const grip = [svg.add('circle', { r: 8, class: 'b grip' }), svg.add('circle', { r: 14, class: 'b halo' })];
  const place = () => [plot.X(1), plot.Y(Math.exp(-s))];

  stage.drawn(() => {
    const { f, F, from } = KINDS[kind], a = area(), product = (t) => f(t) * Math.exp(-s * t);
    given.redo(f);
    weight.redo((t) => Math.exp(-s * t));
    fill.redo((t) => Math.min(product(t), 1.7), 0, 8);
    svg.set(size, { class: a < Infinity ? 'e strong' : 'c strong' }, a < Infinity ? `area ${is(a)}` : 'no end to the area');
    svg.show(wall, from);
    const now = seen[kind], low = now ? Math.max(now[0], from + 0.05) : 0;
    svg.show(trace.e, now && now[1] > low);
    if (now && now[1] > low) trace.redo(F, low, now[1]);
    svg.show(dot, a <= 5);
    if (a <= 5) svg.set(dot, { cx: down.X(s), cy: down.Y(a) });
    for (const e of grip) svg.set(e, { cx: place()[0], cy: place()[1] });
  });
  stage.numbers(() => `s = ${say(s)} per second | area ${area() < Infinity ? is(area()) : 'without end'}`);
  const see = () => { const b = seen[kind]; seen[kind] = b ? [Math.min(b[0], s), Math.max(b[1], s)] : [s, s]; };
  const set = (v) => { s = snap(limit(v, LOW, HIGH), 0.05); see(); };
  stage.handle({
    at: place, way: 'upright', to: (_, y) => set(-Math.log(Math.max(plot.yAt(y), 0.05))),
    axes: [{ label: 's, how fast the weight falls', min: LOW, max: HIGH, step: 0.05, get: () => s, set, say: (v) => `${say(v)} per second` }],
  });
  stage.choice({ label: 'The function', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { kind = i; see(); } });
  const solve = (k, v) => () => { kind = k; see(); set(v); stage.update(); };
  const near = (v) => Math.abs(s - v) < 0.01;
  return {
    checks: { two: () => kind === 0 && near(0.5), ramp: () => kind === 1 && near(0.5), endless: () => kind === 2 && s <= A + 0.01 },
    solve: { two: solve(0, 0.5), ramp: solve(1, 0.5), endless: solve(2, 0.5) },
  };
});
