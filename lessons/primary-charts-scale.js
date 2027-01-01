// Two bar charts side by side. A finger pulls the 10 at the side of each: the bars stretch and shrink with the numbers, and nobody has read more or less.
visual('primary-charts-scale', (stage) => {
  const BASE = 236, NAMES = ['Mia', 'Tom'], COLORS = ['a', 'b'], LEFT = [36, 218], WIDE = 136, DAYS = ['Mon', 'Tue', 'Wed'], STEP = 5;
  const pages = [[10, 15, 5], [20, 30, 10]];
  const ten = [120, 30], LEAST = 30, MOST = [130, 65]; // how high 10 pages are, in units of the drawing
  const Y = (chart, v) => BASE - v * ten[chart] / 10, bar = (chart, i) => LEFT[chart] + 16 + i * 42;
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const svg = stage.svg(360, 262, 'Two charts with three bars each: the pages that Mia and Tom have read');
  const back = svg.group();
  const bars = NAMES.map((_, c) => DAYS.map(() => svg.add('rect', { width: 30, class: `${COLORS[c]} area bold` })));
  NAMES.forEach((name, c) => {
    svg.add('text', { x: LEFT[c] + WIDE / 2, y: 18, class: `${COLORS[c]} middle`, style: 'font-size:17px;font-weight:600;fill:var(--c)' }, name);
    svg.add('path', { d: `M${LEFT[c]} 28V${BASE}H${LEFT[c] + WIDE}`, class: 'axis bold' });
    DAYS.forEach((day, i) => svg.add('text', { x: bar(c, i) + 15, y: BASE + 18, class: 'middle' }, day));
  });
  const grips = ['e', 'e', 'b'].map((color) => { const g = svg.group(); g.add('circle', { r: 14, class: `${color} halo` }); g.add('circle', { r: 8, class: `${color} grip` }); return g; });
  const places = [() => [LEFT[0], Y(0, 10)], () => [LEFT[1], Y(1, 10)], () => [bar(1, 2) + 15, Y(1, pages[1][2])]];
  stage.drawn(() => {
    back.clear();
    NAMES.forEach((_, c) => {
      for (let v = 0; Y(c, v) >= 30; v += 10) {
        if (v) back.add('path', { d: `M${LEFT[c]} ${Y(c, v)}h${WIDE}`, class: 'grid', style: 'stroke-width:1.5' });
        back.add('text', { x: LEFT[c] - (v === 10 ? 17 : 7), y: Y(c, v) + 5, class: `${v === 10 ? 'e strong' : ''} end` }, v);
      }
      pages[c].forEach((v, i) => svg.set(bars[c][i], { x: bar(c, i), y: Y(c, v), height: BASE - Y(c, v) }));
    });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${places[i]().join(' ')})` }));
  });
  stage.numbers(() => `[a:Mia], three days: **${sum(pages[0])} pages** | [b:Tom], three days: **${sum(pages[1])} pages**`);
  for (const c of [0, 1]) {
    stage.handle({
      at: places[c], way: 'upright', to: (_, y) => { ten[c] = limit(snap(BASE - y, STEP), LEAST, MOST[c]); },
      axes: [{ label: `How high the 10 is in ${NAMES[c]}'s chart`, min: LEAST, max: MOST[c], step: STEP, get: () => ten[c], set: (v) => { ten[c] = v; } }],
    });
  }
  stage.handle({
    at: places[2], way: 'upright', to: (_, y) => { pages[1][2] = limit(snap((BASE - y) / ten[1] * 10, 5), 0, 30); },
    axes: [{ label: 'Tom\'s pages on Wednesday', min: 0, max: 30, step: 5, get: () => pages[1][2], set: (v) => { pages[1][2] = v; } }],
  });
  const top = (c) => Math.max(...pages[c]) * ten[c];
  return {
    checks: { level: () => ten[0] === ten[1], taller: () => top(0) > top(1), wednesday: () => pages[1][2] === 25 },
    solve: {
      level: () => { ten[0] = ten[1]; stage.update(); },
      taller: () => { ten[0] = 110; ten[1] = 30; stage.update(); },
      wednesday: () => { pages[1][2] = 25; stage.update(); },
    },
  };
});
