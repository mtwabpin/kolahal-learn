// What the database expects and what comes: a bar for each city with its orders. The plan is chosen by the average alone, and a finger pulls one bar far away from it.
visual('programming-query-guess', (stage) => {
  const W = 360, H = 322, ALL = 1000, DAYS = 20, TOP = 18, BASE = 226, X0 = 14, FULL = W - 14, SCALE = (BASE - TOP) / 400, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px';
  let cities = 40, lima = 25;
  const mean = () => ALL / cities, daily = ALL / DAYS;
  /** Which index SQLite took for such a table, with every number of cities tried: that by city from 24 on. Its estimates are coarse logarithms, and the names make the entries of by_city longer, which costs a little more. */
  const byCity = () => cities >= 24;
  const svg = stage.svg(W, H, 'Bars with the orders of each city, a line at their average, and two bars that compare the rows to be read');
  const g = svg.group(), Y = (v) => BASE - v * SCALE;
  const LIMA = X0 + 17;
  stage.drawn(() => {
    g.clear();
    const w = Math.min((FULL - LIMA - 20) / (cities - 1), 22), rest = (ALL - lima) / (cities - 1), use = byCity();
    let d = '';
    for (let i = 0; i < cities - 1; i++) { const x = LIMA + 22 + i * w; d += `M${round(x, 1)} ${BASE}V${round(Y(rest), 1)}h${round(w - 1.5, 1)}V${BASE}Z`; }
    for (const v of [100, 200, 300, 400]) { g.add('line', { x1: X0 - 8, x2: FULL, y1: Y(v), y2: Y(v), class: 'grid' }); if (v > 100) g.add('text', { x: FULL, y: Y(v) + 14, class: 'end' }, v); }
    g.add('path', { d, class: 'f area' });
    g.add('rect', { x: LIMA - 11, y: Y(lima), width: 22, height: BASE - Y(lima), rx: 2, class: 'b area bold' });
    g.add('line', { x1: X0 - 8, x2: FULL, y1: BASE, y2: BASE, class: 'axis' });
    g.add('line', { x1: X0 - 8, x2: FULL, y1: Y(mean()), y2: Y(mean()), class: 'a bold dashed' });
    g.add('text', { x: FULL, y: Y(Math.max(mean(), rest)) - 9, class: 'a end' }, `average of ${cities} cities: ${say(round(mean(), 1))}`);
    g.add('text', { x: X0 - 8, y: BASE + 25, class: 'b' }, 'Lima');
    g.add('text', { x: FULL, y: BASE + 25, class: 'end' }, 'the other cities');
    g.add('text', { x: LIMA + 22, y: limit(Y(lima) + 5, TOP, BASE - 40), class: 'b strong' }, `${lima} orders`);
    g.add('circle', { cx: LIMA, cy: Y(lima), r: 14, class: 'b halo' });
    g.add('circle', { cx: LIMA, cy: Y(lima), r: 8, class: 'b grip' });
    // Below: the plan, and what it costs.
    g.add('text', { x: 6, y: 272 }, 'The plan');
    g.add('text', { x: 6, y: 289, style: MONO }, `SEARCH orders USING INDEX ${use ? 'by_city (city=?)' : 'by_day (day=?)'}`);
    g.add('text', { x: 6, y: 314, class: 'a' }, `expected: ${use ? say(round(mean(), 1)) : daily} rows`);
    g.add('text', { x: FULL, y: 314, class: `${use && lima > daily ? 'c' : 'd'} strong end` }, `rows read: ${use ? lima : daily}`);
  });
  stage.handle({
    at: () => [LIMA, Y(lima)], way: 'upright', to: (x, y) => { lima = limit(Math.round((BASE - y) / SCALE / 5) * 5, 5, 400); },
    axes: [{ label: 'Orders from Lima', min: 5, max: 400, step: 5, get: () => lima, set: (v) => { lima = Math.round(v); } }],
  });
  stage.numbers(() => `By city: **${lima}** rows | by day: **${daily}** rows`);
  stage.slider({ label: 'Different cities', min: 10, max: 40, get: () => cities, set: (v) => { cities = Math.round(v); } });
  const put = (c, l) => () => { [cities, lima] = [c, l]; stage.update(); };
  return {
    checks: { rare: () => !stage.held && byCity() && lima <= 10, fooled: () => !stage.held && byCity() && lima >= 300, other: () => !stage.held && !byCity() && lima >= 300 },
    solve: { rare: put(40, 10), fooled: put(40, 300), other: put(16, 300) },
  };
});
