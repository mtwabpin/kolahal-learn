// A population that grows: a finger pulls time on, month by month, and another point sets how many the island can feed.
visual('biology-population-growth', (stage) => {
  const MOST = 24, FIRST = 10;
  let food = 400; // how many it can feed from now on
  const before = [400, 400, 400]; // and in each month that has passed
  /** One month: nearly twice as many while there is room, none more when the island is full, and fewer when it is too full. */
  const month = (n, can) => 2 * n / (1 + n / can);
  const history = () => before.reduce((list, can) => [...list, month(list.at(-1), can)], [FIRST]);
  const go = (m) => { m = limit(Math.round(m), 0, MOST); while (before.length < m) before.push(food); before.length = m; };
  const setFood = (v) => { food = snap(limit(v, 60, 480), 10); };
  const now = () => history().at(-1), added = () => { const h = history(); return h.length < 2 ? 0 : h.at(-1) - h.at(-2); };

  const svg = stage.svg(360, 306, 'How many rabbits live on an island, month by month, and how many it can feed');
  const plot = stage.plot({ svg, x: [-0.6, MOST + 0.6], y: [0, 500], box: [36, 10, 318, 246], xStep: 4, yStep: 100, yName: 'Rabbits' });
  plot.curve((m) => FIRST * 2 ** m, 'b dashed bold', 0, 5.7);
  svg.add('text', { x: plot.X(5.7) + 6, y: 40, class: 'b' }, 'always doubling');
  const bars = plot.inside, over = svg.group(), W = 8.6;
  function draw() {
    bars.root.querySelectorAll('.bar').forEach((e) => e.remove());
    over.clear();
    const h = history(), m = before.length;
    h.forEach((n, i) => {
      const x = plot.X(i) - W / 2, y = plot.Y(n), old = i ? Math.min(h[i - 1], n) : n;
      // What was added in this month is darker.
      bars.add('rect', { x, y: plot.Y(old), width: W, height: plot.bottom - plot.Y(old), class: 'bar a area plain', style: 'fill-opacity:.45' });
      if (n > old) bars.add('rect', { x, y, width: W, height: plot.Y(old) - y, class: 'bar a solid plain' });
    });
    // What the island can feed: as it was, and from now on.
    const line = before.map((can, i) => `${i ? 'L' : 'M'}${plot.X(i - 0.5)} ${plot.Y(can)}H${plot.X(i + 0.5)}`).join('');
    if (line) over.add('path', { d: line, class: 'd dashed bold' });
    const y = plot.Y(food), x = plot.X(m);
    over.add('path', { d: `M${plot.X(m - 0.5)} ${y}H338`, class: 'd heavy' });
    if (m < 19) over.add('text', { x: 318, y: y - 9, class: 'd end' }, 'food');
    over.add('circle', { cx: 338, cy: y, r: 14, class: 'd halo' });
    over.add('circle', { cx: 338, cy: y, r: 8, class: 'd grip' });
    over.add('path', { d: `M${plot.X(0)} 288H${plot.X(MOST)}`, class: 'grid', style: 'stroke-width:4' });
    over.add('path', { d: `M${plot.X(0)} 288H${x}`, class: 'e heavy' });
    over.add('circle', { cx: x, cy: 288, r: 14, class: 'e halo' });
    over.add('circle', { cx: x, cy: 288, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = Math.round(now()), a = n - Math.round(now() - added());
    return `Month **${before.length}** | [a:${n} rabbits] | ${a < 0 ? `${-a} fewer` : `${a} more`} | [d:food for ${food}]`;
  });
  stage.handle({
    at: () => [plot.X(before.length), 288], to: (x) => go(plot.xAt(x)), way: 'sideways',
    axes: [{ label: 'Month', min: 0, max: MOST, step: 1, get: () => before.length, set: go }],
  });
  stage.handle({
    at: () => [338, plot.Y(food)], to: (_, y) => setFood(plot.yAt(y)), way: 'upright',
    axes: [{ label: 'How many rabbits the island can feed', min: 60, max: 480, step: 20, get: () => food, set: setFood }],
  });
  return {
    checks: {
      fast: () => now() > 200, full: () => now() > 0.95 * food && food >= 200 && Math.abs(added()) < 10,
      less: () => !stage.held && food <= 200 && Math.max(...history()) > 1.2 * food && now() < 1.1 * food,
    },
    solve: {
      fast: () => { go(6); stage.update(); }, full: () => { food = 400; go(12); stage.update(); },
      less: () => { go(12); food = 150; go(19); stage.update(); },
    },
    film: { less: async (film) => { await film.set(1, 150); await film.set(0, 19); } },
  };
});
