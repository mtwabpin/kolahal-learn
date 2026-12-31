// Linear programming: all plans with the same profit lie on one line. The line is pushed outward, and the last place where it still
// touches the region of what is allowed is a corner. Another price turns the line, and then it can be another corner.
visual('math-best-corner', (stage) => {
  const CORNERS = [[0, 0], [6, 0], [4, 3], [0, 5]], BREAD = 10;
  let cake = 10, profit = 30;
  const gain = ([x, y]) => cake * x + BREAD * y, best = () => Math.max(...CORNERS.map(gain));
  /** The two ends of what the line and the region share: one place at a corner, none when the line is outside. */
  function shared() {
    const out = [];
    CORNERS.forEach((p, i) => {
      const q = CORNERS[(i + 1) % CORNERS.length], [u, v] = [gain(p) - profit, gain(q) - profit];
      if (u === 0) out.push(p);
      if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]);
    });
    return out;
  }
  const svg = stage.svg(360, 310, 'The region of allowed plans, and a line of plans that all bring the same profit');
  const plot = stage.plot({ svg, x: [0, 7.6], y: [0, 6.2], box: [26, 22, 346, 283], xStep: 1, yStep: 1, xName: 'cakes' });
  svg.add('text', { x: 26, y: 13 }, 'trays of bread');
  const { X, Y } = plot;
  svg.add('polygon', { points: CORNERS.map(([x, y]) => `${round(X(x))},${round(Y(y))}`).join(' '), class: 'd area' });
  const line = plot.inside.add('line', { class: 'e dashed bold' }), part = svg.add('line', { class: 'e heavy' });
  const corners = CORNERS.map(([x, y]) => svg.add('circle', { cx: X(x), cy: Y(y), r: 5, class: 'd dot' }));
  const last = svg.add('circle', { r: 9, class: 'b dot' }), name = svg.add('text', { class: 'b strong' });
  const arrow = svg.arrow('e bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  /** The grip is where the line has as many cakes as trays. */
  const at = () => { const t = profit / (cake + BREAD); return [X(t), Y(t)]; };

  stage.drawn(() => {
    const height = (x) => (profit - cake * x) / BREAD, both = shared();
    svg.set(line, { x1: X(-1), y1: Y(height(-1)), x2: X(9), y2: Y(height(9)) });
    svg.show(part, both.length === 2);
    if (both.length === 2) svg.set(part, { x1: X(both[0][0]), y1: Y(both[0][1]), x2: X(both[1][0]), y2: Y(both[1][1]) });
    const alone = both.length === 1 && profit > 0;
    for (const e of [last, name]) svg.show(e, alone);
    if (alone) {
      const [x, y] = both[0];
      svg.set(last, { cx: X(x), cy: Y(y) });
      svg.set(name, { x: X(x) + 14, y: Y(y) - (y ? 10 : 24) }, `(${say(x)}, ${say(y)})`);
    }
    const [x, y] = at(), l = Math.hypot(cake, BREAD);
    arrow.to(x + 16 * cake / l, y - 16 * BREAD / l, x + 44 * cake / l, y - 44 * BREAD / l);
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  });
  stage.numbers(() => {
    const n = shared().length;
    return `[e:Profit] $${cake}x + 10y = \\e{${profit}}$ | ${profit > best() ? 'no plan brings that much' : profit < best() ? 'there are plans with more' : n === 2 ? 'the most, on a whole side' : 'the most, at one corner'}`;
  });
  const most = () => 5 * (cake + BREAD), push = (v) => { profit = limit(snap(v, 5), 0, most()); };
  stage.handle({
    at, to: (px, py) => push(cake * plot.xAt(px) + BREAD * plot.yAt(py)),
    axes: [{ label: 'Profit in coins', min: 0, max: 150, step: 5, get: () => profit, set: push }],
  });
  stage.stepper({ label: 'A cake brings', color: 'e', min: 5, max: 20, step: 5, get: () => cake, set: (v) => { cake = v; push(profit); }, say: (v) => `${v} coins` });
  const go = (c, p) => () => { cake = c; profit = p; stage.update(); };
  return {
    checks: { most: () => cake === 10 && profit === best(), dear: () => cake === 20 && profit === best(), side: () => profit === best() && shared().length === 2 },
    solve: { most: go(10, 70), dear: go(20, 120), side: go(15, 90) },
  };
});
