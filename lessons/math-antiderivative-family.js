// Antiderivatives of x, x² and x³: short lines show the slope that is asked for at each place, and one curve that has it
// everywhere is pulled up and down. The others of its family are dashed.
visual('math-antiderivative-family', (stage) => {
  // For each: its power, and the place that the curve has to go through.
  const LIST = [{ n: 1, p: [2, 4] }, { n: 2, p: [-3, -5] }, { n: 3, p: [2, 1] }];
  const SMALL = ['', '', '²', '³', '⁴'];
  let which = 0, C = -2;
  const f = (x) => x ** LIST[which].n, F = (x) => x ** (LIST[which].n + 1) / (LIST[which].n + 1);
  const svg = stage.svg(360, 310, 'Short lines with the slope f(x), and a curve that follows them');
  const plot = stage.plot({ svg, x: [-3.4, 3.4], y: [-6.5, 6.5], box: [12, 8, 348, 302], xStep: 1, yStep: 2, grid: false, xName: 'x' });
  const field = plot.inside.group({ 'stroke-opacity': 0.55 }), family = [-4, -2, 2, 4].map(() => plot.curve(() => 0, 'a dashed'));
  const main = plot.curve(() => 0, 'a bold');
  const goal = svg.add('circle', { r: 7, class: 'b dot' }), name = svg.add('text', { class: 'b strong' }, 'P');
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const ux = plot.X(1) - plot.X(0), uy = plot.Y(0) - plot.Y(1);
  let made = -1;
  const place = () => [plot.X(0), plot.Y(C)];

  /** The short lines change only with f: at one x they all have the same slope. */
  function lines() {
    if (made === which) return;
    made = which;
    field.clear();
    for (let x = -3; x <= 3; x += 0.5) {
      const dx = ux, dy = f(x) * uy, k = 7 / Math.hypot(dx, dy);
      for (let y = -6; y <= 6; y += 1.5) field.add('line', { x1: plot.X(x) - dx * k, y1: plot.Y(y) + dy * k, x2: plot.X(x) + dx * k, y2: plot.Y(y) - dy * k });
    }
  }
  function draw() {
    lines();
    [-4, -2, 2, 4].forEach((d, i) => family[i].redo((x) => F(x) + C + d));
    main.redo((x) => F(x) + C);
    const [px, py] = LIST[which].p, [cx, cy] = place();
    svg.set(goal, { cx: plot.X(px), cy: plot.Y(py) });
    svg.set(name, { x: plot.X(px) + 11, y: plot.Y(py) + 5 });
    for (const c of [halo, grip]) svg.set(c, { cx, cy });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = LIST[which].n, c = C === 0 ? '' : ` ${C < 0 ? '-' : '+'} ${Math.abs(C)}`;
    return `Slope $f(x) = x${n > 1 ? `^${n}` : ''}$ | [a:Curve] $F(x) = \\frac{x^${n + 1}}{${n + 1}}${c}$`;
  });
  const set = (v) => { C = limit(snap(v, 0.5), -6, 6); };
  stage.handle({
    at: place, way: 'upright', to: (x, y) => set(plot.yAt(y)),
    axes: [{ label: 'C, how high the curve is', min: -6, max: 6, step: 0.5, get: () => C, set }],
  });
  stage.choice({ label: 'The slope f(x)', options: LIST.map(({ n }) => `f(x) = x${SMALL[n]}`), get: () => which, set: (i) => { which = i; } });
  const through = (i) => which === i && Math.abs(F(LIST[i].p[0]) + C - LIST[i].p[1]) < 0.01;
  const go = (i, c) => () => { which = i; C = c; stage.update(); };
  return {
    checks: { first: () => through(0), second: () => through(1), third: () => through(2) },
    solve: { first: go(0, 2), second: go(1, 4), third: go(2, -3) },
  };
});
