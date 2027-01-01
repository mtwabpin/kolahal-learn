// Somebody was right five times: 32 people have written down what a price will do on five days, and all 32 ways it can go are among them, each once.
// The finger makes the price go up or down, day by day, and whoever was wrong fades. Whatever it does, one is left. Nia's five forecasts also stand large under the days.
visual('economy-shares-forecasts', (stage) => {
  const DAYS = 5, PEOPLE = 2 ** DAYS, LEFT = 22, STEP = 63.5, MID = 66, UNIT = 10, NIA = 13;
  const days = Array(DAYS).fill(0); // 1 up, −1 down, 0 not decided yet
  // Person i has forecast [i] in binary, in an order that looks mixed (11 and 32 have no factor in common, so each comes once).
  const says = Array.from({ length: PEOPLE }, (_, i) => { const k = (i * 11 + 5) % PEOPLE; return Array.from({ length: DAYS }, (_, d) => ((k >> d) & 1 ? 1 : -1)); });
  const wrong = (i, d) => days[d] !== 0 && days[d] !== says[i][d], right = (i) => !days.some((_, d) => wrong(i, d));
  const left = () => says.filter((_, i) => right(i)).length, decided = () => days.filter(Boolean).length;
  const level = (d) => days.slice(0, d).reduce((a, b) => a + b, 0); // after day d
  const X = (d) => LEFT + d * STEP, Y = (v) => MID - v * UNIT;

  const svg = stage.svg(360, 320, 'A price over five days that is pulled up or down, and 32 people with their five forecasts');
  svg.add('line', { x1: 8, x2: 352, y1: MID, y2: MID, class: 'grid' });
  svg.add('text', { x: 4, y: 146 }, 'today');
  for (let d = 1; d <= DAYS; d++) svg.add('text', { x: X(d), y: 146, class: 'middle' }, `day ${d}`);
  const parts = days.map(() => svg.add('line', {}));
  svg.add('circle', { cx: X(0), cy: MID, r: 5, class: 'e dot' });
  const grips = days.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  svg.add('text', { x: 4, y: 166, class: 'e strong' }, 'Nia');
  const hers = says[NIA].map((s, d) => svg.add('path', { d: s > 0 ? `M${X(d + 1) - 6} 167l6 -11 6 11Z` : `M${X(d + 1) - 6} 156l6 11 6 -11Z` }));
  const crowd = says.map((list, i) => {
    const g = svg.group(), x = 32 + (i % 8) * 42.5, y = 178 + Math.floor(i / 8) * 36;
    const body = g.add('path', { d: `M${x - 7} ${y + 17}a7 7 0 0 1 14 0Z` }), head = g.add('circle', { cx: x, cy: y + 4, r: 4.5 });
    const marks = list.map((s, d) => g.add('path', { d: s > 0 ? `M${x - 16 + d * 6.6} ${y + 28}l2.8 -6 2.8 6Z` : `M${x - 16 + d * 6.6} ${y + 22}l2.8 6 2.8 -6Z` }));
    if (i === NIA) g.add('text', { x: x + 10, y: y + 11, class: 'e strong' }, 'Nia');
    return { g, body, head, marks };
  });

  stage.drawn(() => {
    parts.forEach((l, d) => svg.set(l, { x1: X(d), y1: Y(level(d)), x2: X(d + 1), y2: Y(level(d + 1)), class: days[d] > 0 ? 'd heavy' : days[d] < 0 ? 'c heavy' : 'f dashed bold' }));
    grips.forEach((g, d) => g.forEach((c) => svg.set(c, { cx: X(d + 1), cy: Y(level(d + 1)) })));
    hers.forEach((m, d) => svg.set(m, { class: !days[d] ? 'e' : wrong(NIA, d) ? 'c' : 'd solid' }));
    crowd.forEach(({ g, body, head, marks }, i) => {
      const on = right(i);
      svg.set(g.root, { style: on ? '' : 'opacity:.3' });
      for (const p of [body, head]) svg.set(p, { class: on ? (i === NIA ? 'e solid plain' : 'd solid plain') : 'f area' });
      marks.forEach((m, d) => svg.set(m, { class: wrong(i, d) ? 'c solid plain' : days[d] ? 'd solid plain' : 'f solid plain' }));
    });
  });
  stage.numbers(() => `days decided: ${decided()} | right so far: [d:${left()} of ${PEOPLE}]`);
  days.forEach((_, d) => {
    const set = (v) => { days[d] = v; };
    // The point of a day goes one step up or down from the day before, and everything after it moves along.
    stage.handle({
      at: () => [X(d + 1), Y(level(d + 1))], way: 'upright', to: (x, y) => { const by = (Y(level(d)) - y) / UNIT; set(by > 0.5 ? 1 : by < -0.5 ? -1 : 0); },
      axes: [{ label: `Price on day ${d + 1}`, min: -1, max: 1, step: 1, get: () => days[d], set, say: (v) => (v > 0 ? 'up' : v < 0 ? 'down' : 'not decided') }],
    });
  });
  const put = (list) => () => { list.forEach((v, d) => { days[d] = v; }); stage.update(); };
  return {
    checks: { first: () => !stage.held && days[0] !== 0 && decided() === 1, all: () => !stage.held && decided() === DAYS, nia: () => !stage.held && decided() === DAYS && right(NIA) },
    solve: { first: put([1, 0, 0, 0, 0]), all: put([1, 1, -1, 1, 1]), nia: put(says[NIA]) },
  };
});
