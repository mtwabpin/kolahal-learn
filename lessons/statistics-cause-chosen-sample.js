// Selection makes a correlation: 240 invented people apply, and their two results have nothing to do with each other. A gate lets in those with enough
// points together, or enough in one subject, and the line of best fit is drawn through those inside.
visual('statistics-cause-chosen-sample', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(4), N = 240, normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const mean = (l) => l.reduce((s, v) => s + v, 0) / l.length;
  /** Correlation and line of best fit of a list of points. */
  function fit(list) {
    const mx = mean(list.map((p) => p[0])), my = mean(list.map((p) => p[1])), s = (f) => list.reduce((t, [x, y]) => t + f(x - mx, y - my), 0);
    const xx = s((u) => u * u), yy = s((_, v) => v * v), xy = s((u, v) => u * v);
    return { r: xy / Math.sqrt(xx * yy), slope: xy / xx, at: (x) => my + xy / xx * (x - mx), from: Math.min(...list.map((p) => p[0])), to: Math.max(...list.map((p) => p[0])) };
  }
  let people = Array.from({ length: N }, () => [50 + 17 * limit(normal(), -2.8, 2.8), 50 + 17 * limit(normal(), -2.8, 2.8)]);
  { const f = fit(people); people = people.map(([x, y]) => [x, limit(y - f.slope * (x - 50), 2, 98)]); } // what chance left of a correlation is taken out
  let gate = 35, only = 0; // the place of the gate, and whether only math counts
  const inside = ([x, y]) => (only ? x >= gate : x + y >= 2 * gate), chosen = () => people.filter(inside);

  const svg = stage.svg(360, 318, 'People as points by their results in math and in language. A gate cuts the cloud, and those beyond it are let in');
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 100], box: [34, 20, 350, 276], xStep: 20, yStep: 20, grid: false });
  svg.add('text', { x: 350, y: 311, class: 'end' }, 'points in math');
  svg.add('text', { x: 4, y: 11 }, 'points in language');
  const field = plot.inside.add('path', { class: 'd area plain', style: 'fill-opacity:.14' });
  const off = plot.inside.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.45' }), on = plot.inside.add('path', { class: 'a', style: 'stroke-width:7' });
  const wall = plot.inside.add('line', { class: 'd heavy' }), trend = plot.inside.add('line', { class: 'c', style: 'stroke-width:5' });
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const spot = () => [plot.X(gate), plot.Y(only ? 8 : gate)], p = ([x, y]) => `${round(plot.X(x), 1)} ${round(plot.Y(y), 1)}`;

  function draw() {
    const dots = (list) => list.map((q) => `M${p(q)}h0`).join(''), ends = only ? [[gate, 100], [gate, 0]] : [[2 * gate - 100, 100], [2 * gate, 0]];
    svg.set(field, { d: `M${p(ends[0])}L${p(ends[1])}L${p([200, 0])}L${p([200, 100])}Z` });
    svg.set(wall, { x1: plot.X(ends[0][0]), y1: plot.Y(ends[0][1]), x2: plot.X(ends[1][0]), y2: plot.Y(ends[1][1]) });
    svg.set(off, { d: dots(people.filter((q) => !inside(q))) });
    svg.set(on, { d: dots(chosen()) });
    const f = fit(chosen());
    svg.set(trend, { x1: plot.X(f.from), y1: plot.Y(f.at(f.from)), x2: plot.X(f.to), y2: plot.Y(f.at(f.to)) });
    for (const e of [halo, grip]) svg.set(e, { cx: spot()[0], cy: spot()[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => { const r = fit(chosen()).r; return `[a:let in: ${chosen().length}] of ${N} | among them [c:r ${Math.abs(r) < 0.005 ? '= 0' : `≈ ${say(r)}`}]`; });
  const set = (v) => { gate = limit(Math.round(v), 20, 67); };
  stage.handle({ at: spot, to: (x, y) => set(only ? plot.xAt(x) : (plot.xAt(x) + plot.yAt(y)) / 2), axes: [{ label: 'Place of the gate', min: 20, max: 67, step: 1, get: () => gate, set }] });
  stage.choice({ label: 'What counts at the gate', options: ['Both together', 'Only math'], get: () => only, set: (v) => { only = v; } });
  return {
    checks: { strict: () => !only && chosen().length <= N / 4, one: () => only === 1 && chosen().length <= N / 2 },
    solve: { strict: () => { [gate, only] = [60, 0]; stage.update(); }, one: () => { only = 1; stage.update(); } },
  };
});
