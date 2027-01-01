// Where r comes from: five points that go up and down, a cross at their mean point, and for each point the rectangle between it and the cross.
// Rectangles at the upper right and lower left count as plus, the others as minus. r is their sum, made free of the units.
visual('math-connection-strength', (stage) => {
  const HOURS = [2, 4, 6, 8, 10];
  let growth = [3, 2, 6, 5, 9];
  function result() {
    const my = growth.reduce((s, v) => s + v, 0) / 5, parts = HOURS.map((x, i) => (x - 6) * (growth[i] - my));
    const sum = parts.reduce((s, v) => s + v, 0), yy = growth.reduce((s, v) => s + (v - my) ** 2, 0);
    return { my, parts, sum, r: yy > 1e-9 ? sum / Math.sqrt(40 * yy) : null };
  }
  const svg = stage.svg(360, 310, 'Five points for hours of light and growth, each with a rectangle to the cross at their mean');
  const plot = stage.plot({ svg, x: [1, 11], y: [0, 10], box: [26, 24, 352, 268], xStep: 2, yStep: 2, numbers: false, grid: false });
  for (const x of HOURS) svg.add('text', { x: plot.X(x), y: 285, class: 'middle' }, x);
  for (const y of [0, 5, 10]) svg.add('text', { x: 20, y: plot.Y(y) + 4, class: 'end' }, y);
  svg.add('text', { x: 4, y: 12 }, 'growth in a week, cm');
  svg.add('text', { x: 352, y: 304, class: 'end' }, 'hours of light a day');
  const areas = HOURS.map(() => svg.add('rect')), level = svg.add('line', { x1: 26, x2: 352, class: 'dashed bold', style: '--c:var(--text)' });
  svg.add('line', { x1: plot.X(6), x2: plot.X(6), y1: 24, y2: 268, class: 'dashed bold', style: '--c:var(--text)' });
  const signs = HOURS.map(() => svg.add('text', { class: 'middle strong' }));
  const grips = HOURS.map(() => [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })]);
  function draw() {
    const { my, parts } = result(), y0 = plot.Y(my), x0 = plot.X(6);
    svg.set(level, { y1: y0, y2: y0 });
    HOURS.forEach((hour, i) => {
      const x = plot.X(hour), y = plot.Y(growth[i]), c = parts[i] >= 0 ? 'd' : 'c', tall = Math.abs(y - y0);
      svg.set(areas[i], { x: Math.min(x, x0), y: Math.min(y, y0), width: Math.abs(x - x0), height: tall, class: `${c} area` });
      // The sign stands beside the point, clear of its halo and of the nearer point's rectangle edge.
      svg.show(signs[i], tall > 20 && hour !== 6);
      svg.set(signs[i], { x: x + (hour < 6 ? 26 : -26), y: (y + y0) / 2 + 5, class: `${c} middle strong` }, parts[i] >= 0 ? '+' : '−');
      for (const g of grips[i]) svg.set(g, { cx: x, cy: y });
    });
  }
  stage.drawn(draw);
  const part = (sign) => result().parts.reduce((s, v) => s + Math.max(0, v * sign), 0);
  stage.numbers(() => { const { r } = result(); return `[d:plus ${say(part(1), 1)}] | [c:minus ${say(part(-1), 1)}] | ${r === null ? 'no r: all are level' : `r ${is(r)}`}`; });
  HOURS.forEach((hour, i) => {
    const set = (v) => { growth[i] = limit(snap(v, 0.5), 0, 10); };
    stage.handle({ at: () => [plot.X(hour), plot.Y(growth[i])], way: 'upright', to: (_x, y) => set(plot.yAt(y)), axes: [{ label: `Growth at ${hour} hours of light`, min: 0, max: 10, step: 0.5, get: () => growth[i], set, say: (v) => `${say(v)} cm` }] });
  });
  const go = (...list) => () => { growth = list; stage.update(); }, r = () => result().r ?? 9;
  const bent = () => { const [a, b, c, d, e] = growth; return (a - c >= 3 && e - c >= 3 && b <= a && b >= c && d >= c && d <= e) || (c - a >= 3 && c - e >= 3 && b >= a && b <= c && d <= c && d >= e); };
  return {
    checks: { falls: () => !stage.held && r() <= -0.8, one: () => !stage.held && r() >= 0.995 && r() <= 1.001, bowl: () => !stage.held && Math.abs(r()) <= 0.1 && bent() },
    solve: { falls: go(9, 7, 6, 3, 2), one: go(2, 3, 4, 5, 6), bowl: go(8, 4, 2, 4, 8) },
  };
});
