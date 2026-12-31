// The area between the line y = x + b and the parabola y = x² + c. Both are pulled up and down. Under them the same strips
// stand on a floor of their own: their heights are top minus bottom, so they stay as they are when both curves move together.
visual('math-area-between', (stage) => {
  const UNIT = 20, COUNT = 14, WIDEST = 4;
  let b = 1, c = 0;
  const line = (x) => x + b, bowl = (x) => x * x + c;
  /** Where they meet: x² − x − (b − c) = 0. Null when they don't. */
  function meet() { const d = 1 + 4 * (b - c); return d > 0 ? [(1 - Math.sqrt(d)) / 2, (1 + Math.sqrt(d)) / 2] : null; }
  /** From the integral of top minus bottom: (their distance)³ / 6 for these two. */
  const area = () => { const m = meet(); return m ? (m[1] - m[0]) ** 3 / 6 : 0; };
  const svg = stage.svg(360, 326, 'A line and a parabola with the area between them, and below it the same strips on a level floor');
  const plot = stage.plot({ svg, x: [-3, 3], y: [-4.2, 6], box: [24, 6, 336, 6 + 10.2 * UNIT], xStep: 1, yStep: 2, xName: 'x' });
  const FLOOR = 318;
  const strips = plot.inside.group(), fallen = svg.group();
  plot.inside.root.after(fallen.root);
  const lineShape = plot.curve(line, 'b bold'), bowlShape = plot.curve(bowl, 'a bold');
  svg.add('line', { x1: 24, x2: 336, y1: FLOOR, y2: FLOOR, class: 'axis' });
  svg.add('text', { x: 24, y: FLOOR - 22 }, 'Top minus');
  svg.add('text', { x: 24, y: FLOOR - 7 }, 'bottom');
  const grips = ['b', 'a'].map((k) => [svg.add('circle', { r: 14, class: `${k} halo` }), svg.add('circle', { r: 8, class: `${k} grip` })]);
  const places = [() => [plot.X(-2), plot.Y(line(-2))], () => [plot.X(0), plot.Y(bowl(0))]];

  function draw() {
    lineShape.redo(line);
    bowlShape.redo(bowl);
    strips.clear();
    fallen.clear();
    const m = meet();
    if (m) {
      const w = (m[1] - m[0]) / COUNT;
      for (let i = 0; i < COUNT; i++) {
        const l = m[0] + i * w, r = l + w, X = plot.X, Y = plot.Y;
        strips.add('path', { d: `M${X(l)} ${Y(line(l))}L${X(r)} ${Y(line(r))}L${X(r)} ${Y(bowl(r))}L${X(l)} ${Y(bowl(l))}Z`, class: 'd area', style: 'stroke-width:.8' });
        fallen.add('path', { d: `M${X(l)} ${FLOOR}V${FLOOR - (line(l) - bowl(l)) * UNIT}L${X(r)} ${FLOOR - (line(r) - bowl(r)) * UNIT}V${FLOOR}Z`, class: 'd area', style: 'stroke-width:.8' });
      }
    }
    grips.forEach((two, i) => { const [cx, cy] = places[i](); for (const g of two) svg.set(g, { cx, cy }); });
  }
  const and = (n) => (n === 0 ? '' : ` ${n < 0 ? '-' : '+'} ${Math.abs(n)}`);
  stage.drawn(draw);
  stage.numbers(() => {
    const m = meet();
    return `[b:Line] $y = x${and(b)}$ | [a:Parabola] $y = x^2${and(c)}$ | ${m ? `[d:Area] ${is(area())}${exact(m[0]) && exact(m[1]) ? `, from ${say(m[0])} to ${say(m[1])}` : ''}` : 'Nothing between them'}`;
  });
  const setLine = (v) => { b = limit(snap(v, 0.5), Math.max(-2, c - 1), Math.min(5, c + WIDEST)); };
  const setBowl = (v) => { c = limit(snap(v, 0.5), Math.max(-4, b - WIDEST), Math.min(4, b + 1)); };
  stage.handle({ at: places[0], way: 'upright', to: (x, y) => setLine(plot.yAt(y) + 2), axes: [{ label: 'Height of the line', min: -2, max: 5, step: 0.5, get: () => b, set: setLine }] });
  stage.handle({ at: places[1], way: 'upright', to: (x, y) => setBowl(plot.yAt(y)), axes: [{ label: 'Height of the parabola', min: -4, max: 4, step: 0.5, get: () => c, set: setBowl }] });
  const go = (l, p) => () => { b = l; c = p; stage.update(); };
  return {
    checks: { whole: () => b - c === 2, below: () => c === -2 && b === 0 },
    solve: { whole: go(2, 0), below: go(0, -2) },
  };
});
