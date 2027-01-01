// Substitution: above, strips under y = 2x(4 − x²) over the x axis. Below, the same strips over the axis of u = x²: as much wider
// as they are lower, so that they have the same area. Both pictures have the same scale.
visual('math-integral-stretched-axis', (stage) => {
  const W = 360, H = 320, UNIT = 74, TALL = 21, LEFT = 34, TOP = 150, LOW = 296, STEP = 0.2;
  const under = (u) => 4 - u, over = (x) => 2 * x * under(x * x);
  const area = (b) => 4 * b * b - b ** 4 / 2;
  // How many strips there are, up to 10: x goes to 2.
  let n = 5;
  const end = () => round(n * STEP, 1), factor = () => round((2 * n - 1) * STEP, 1);

  const svg = stage.svg(W, H, 'Strips under a curve over the x axis, and the same strips under a straight line over the axis of u');
  const top = stage.plot({ svg, x: [0, 2.1], y: [0, 6.4], box: [LEFT, TOP - 6.4 * TALL, LEFT + 2.1 * UNIT, TOP], xStep: 1, yStep: 2, xName: '' });
  const low = stage.plot({ svg, x: [0, 4.1], y: [0, 4.2], box: [LEFT, LOW - 4.2 * TALL, LEFT + 4.1 * UNIT, LOW], xStep: 1, yStep: 2, xName: '' });
  const links = svg.group(), strips = svg.group();
  top.curve(over, 'e bold', 0, 2);
  low.curve(under, 'e bold', 0, 4);
  svg.add('text', { x: 200, y: 28, class: 'strong' }, 'y = 2x(4 − x²)');
  svg.add('text', { x: 350, y: 198, class: 'strong end' }, 'y = 4 − u');
  svg.add('text', { x: LEFT + 2.1 * UNIT + 8, y: TOP + 5, class: 'strong' }, 'x');
  svg.add('text', { x: LEFT + 4.1 * UNIT + 8, y: LOW + 5, class: 'strong' }, 'u');
  const wide = svg.add('text', { x: 224, y: 62, class: 'b strong' }), high = svg.add('text', { x: 224, y: 84, class: 'b strong' });
  svg.add('text', { x: 224, y: 106, class: 'b strong' }, 'the same area');
  const grip = [svg.add('circle', { cy: TOP, r: 14, class: 'e halo' }), svg.add('circle', { cy: TOP, r: 8, class: 'e grip' })];

  function draw() {
    links.clear();
    strips.clear();
    for (let i = 0; i < n; i++) {
      const a = i * STEP, b = a + STEP, m = (a + b) / 2, last = i === n - 1, color = last ? 'b' : 'a';
      const box = (plot, from, to, h) => strips.add('rect', { x: plot.X(from), y: plot.Y(h), width: plot.X(to) - plot.X(from), height: plot.Y(0) - plot.Y(h), class: `${color} area`, style: last ? 'fill-opacity:.6' : '' });
      // Both strips are as high as needed at the middle x of the strip, so their areas are exactly equal.
      box(top, a, b, over(m));
      box(low, a * a, b * b, under(m * m));
      if (last) for (const x of [a, b]) links.add('line', { x1: top.X(x), y1: TOP, x2: low.X(x * x), y2: low.Y(under(m * m)), class: 'b dashed' });
    }
    svg.set(wide, {}, `width × ${say(factor())}`);
    svg.set(high, {}, `height ÷ ${say(factor())}`);
    for (const g of grip) svg.set(g, { cx: top.X(end()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `x from 0 to ${say(end())} | u from 0 to ${say(end() ** 2)} | [a:area] ${is(area(end()))} in both`);
  const set = (v) => { n = limit(Math.round(v / STEP), 1, 10); };
  stage.handle({ at: () => [top.X(end()), TOP], to: (x) => set(top.xAt(x)), way: 'sideways', axes: [{ label: 'x, where the area ends', min: 0.2, max: 2, step: 0.2, get: end, set }] });
  const go = (k) => () => { n = k; stage.update(); };
  return { checks: { same: () => n === 3, three: () => n === 8, whole: () => n === 10 }, solve: { same: go(3), three: go(8), whole: go(10) } };
});
