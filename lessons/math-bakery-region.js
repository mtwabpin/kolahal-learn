// Several inequalities at once: a bakery with a store of flour, hours of work and orders for cakes. A plan is a point. Two tanks
// show what it uses up, and the plans that all rules allow are a region. One of the rules can be pulled away.
visual('math-bakery-region', (stage) => {
  const RULES = [
    { name: 'flour', color: 'b', use: (x, y) => x + 2 * y, most: 10, unit: 'kg' },
    { name: 'work', color: 'a', use: (x, y) => 3 * x + 2 * y, most: 18, unit: 'h' },
  ];
  let x = 1, y = 2, orders = 5;
  const broken = () => [...RULES.map((r) => r.use(x, y) > r.most), x > orders];

  const svg = stage.svg(360, 306, 'A plane of plans with a region that is allowed, and two tanks that show what a plan uses');
  const plot = stage.plot({ svg, x: [0, 7.4], y: [0, 7.6], box: [22, 26, 259, 269], xStep: 1, yStep: 1 });
  svg.add('text', { x: 22, y: 13 }, 'trays of bread');
  svg.add('text', { x: 259, y: 301, class: 'end' }, 'cakes');
  const { X, Y } = plot, points = (list) => list.map(([a, b]) => `${round(X(a))},${round(Y(b))}`).join(' ');
  const region = svg.add('polygon', { class: 'd area plain' });
  RULES.forEach((r) => plot.curve((v) => (r.most - r.use(v, 0)) / r.use(0, 1), `${r.color} bold`));
  const wall = svg.add('line', { class: 'f heavy', y1: Y(0), y2: Y(7.5) });
  const halt = [svg.add('circle', { cy: Y(7.5), r: 14, class: 'f halo' }), svg.add('circle', { cy: Y(7.5), r: 8, class: 'f grip' })];
  const word = svg.add('text', { y: Y(7.5) + 5, class: 'end' }, 'orders');
  const point = [svg.add('circle', { r: 14 }), svg.add('circle', { r: 8 })];

  // The tanks: full at the line, and what runs over is red.
  const TALL = 150, FOOT = 262, WIDE = 30;
  const tanks = RULES.map((r, i) => {
    const left = 284 + i * 42;
    const fill = svg.add('rect', { x: left, width: WIDE, class: `${r.color} area` }), over = svg.add('rect', { x: left, width: WIDE, class: 'c solid plain' });
    svg.add('path', { d: `M${left} ${FOOT - TALL}V${FOOT}H${left + WIDE}V${FOOT - TALL}`, class: 'f bold' });
    svg.add('path', { d: `M${left - 4} ${FOOT - TALL}h${WIDE + 8}`, class: `${r.color} bold` });
    svg.add('text', { x: left + WIDE / 2, y: FOOT + 19, class: `${r.color} middle` }, r.name);
    return { fill, over };
  });

  /** The corners of the region: the first quadrant cut by one rule after another. */
  function allowed() {
    let list = [[0, 0], [20, 0], [20, 20], [0, 20]];
    for (const over of [...RULES.map((r) => ([a, b]) => r.use(a, b) - r.most), ([a]) => a - orders]) {
      list = list.flatMap((p, i) => {
        const q = list[(i + 1) % list.length], [u, v] = [over(p), over(q)], out = u <= 0 ? [p] : [];
        if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]);
        return out;
      });
    }
    return list;
  }
  stage.drawn(() => {
    svg.set(region, { points: points(allowed()) });
    svg.set(wall, { x1: X(orders), x2: X(orders) });
    for (const c of halt) svg.set(c, { cx: X(orders) });
    svg.set(word, { x: X(orders) - 18 });
    const wrong = broken().some(Boolean);
    point.forEach((c, i) => svg.set(c, { cx: X(x), cy: Y(y), class: `${wrong ? 'c' : 'd'} ${i ? 'grip' : 'halo'}` }));
    RULES.forEach((r, i) => {
      const part = r.use(x, y) / r.most, h = Math.min(part, 1) * TALL, more = Math.max(0, part - 1) * TALL;
      svg.set(tanks[i].fill, { y: FOOT - h, height: h });
      svg.set(tanks[i].over, { y: FOOT - TALL - more, height: more });
    });
  });
  stage.numbers(() => `${x} cake${x === 1 ? '' : 's'} and ${y} tray${y === 1 ? '' : 's'} | ${RULES.map((r) => `[${r.color}:${r.name}] ${r.use(x, y)} of ${r.most} ${r.unit}`).join(' | ')}`);
  const setX = (v) => { x = limit(Math.round(v), 0, 7); }, setY = (v) => { y = limit(Math.round(v), 0, 5); }, pull = (v) => { orders = limit(snap(v, 0.5), 1, 7); };
  stage.handle({ at: () => [X(orders), Y(7.5)], to: (px) => pull(plot.xAt(px)), way: 'sideways', axes: [{ label: 'The most cakes that are ordered', min: 1, max: 7, step: 0.5, get: () => orders, set: pull }] });
  stage.handle({
    at: () => [X(x), Y(y)], to: (px, py) => { setX(plot.xAt(px)); setY(plot.yAt(py)); },
    axes: [{ label: 'Cakes', min: 0, max: 7, step: 1, get: () => x, set: setX }, { label: 'Trays of bread', min: 0, max: 5, step: 1, get: () => y, set: setY }],
  });
  const go = (...to) => () => { [x, y, orders] = to; stage.update(); };
  return {
    checks: {
      full: () => RULES.every((r) => r.use(x, y) === r.most) && x <= orders,
      late: () => String(broken()) === 'false,true,false',
      idle: () => orders >= 6,
    },
    solve: { full: go(4, 3, 5), late: go(5, 2, 5), idle: go(5, 2, 6.5) },
  };
});
