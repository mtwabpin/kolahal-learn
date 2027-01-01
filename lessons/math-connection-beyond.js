// Beyond the data: a cup of tea cools. The line through the first ten minutes fits well, and a curtain hides what came later. A finger pulls it aside.
// The temperatures are calculated: 20 + 60 · e^(−t/25), rounded to whole degrees.
visual('math-connection-beyond', (stage) => {
  const tea = (t) => Math.round(20 + 60 * Math.exp(-t / 25)), TIMES = Array.from({ length: 31 }, (_, i) => 2 * i), FIRST = TIMES.slice(0, 6);
  const MY = FIRST.reduce((s, t) => s + tea(t), 0) / 6, SLOPE = FIRST.reduce((s, t) => s + (t - 5) * (tea(t) - MY), 0) / FIRST.reduce((s, t) => s + (t - 5) ** 2, 0);
  const line = (t) => MY + SLOPE * (t - 5);
  let open = 10;
  const svg = stage.svg(360, 316, 'The temperature of a cup of tea over an hour, partly behind a curtain, with a straight line through the first ten minutes');
  const plot = stage.plot({ svg, x: [0, 60], y: [-40, 80], box: [34, 26, 344, 290], xStep: 10, yStep: 20, numbers: false });
  for (const y of [-40, -20, 0, 20, 40, 60, 80]) svg.add('text', { x: 28, y: plot.Y(y) + 4, class: 'end' }, say(y));
  for (const t of [0, 10, 20, 30, 40, 50, 60]) svg.add('text', { x: plot.X(t), y: 308, class: 'middle' }, t);
  svg.add('text', { x: 4, y: 12 }, '°C');
  svg.add('text', { x: 352, y: 12, class: 'end' }, 'minutes along the bottom');
  // The cup, in the corner that neither the tea nor the line reaches.
  svg.add('path', { d: 'M40 240h28v16q0 14 -14 14t-14 -14ZM68 244h3q7 0 7 7t-7 7h-3', class: 'f area bold' });
  const steam = [47, 54, 61].map((x) => svg.add('path', { d: `M${x} 234q-4 -5 0 -10t0 -10`, class: 'f bold' }));
  const dots = TIMES.map((t) => svg.add('circle', { cx: plot.X(t), cy: plot.Y(tea(t)), r: 4.5, class: 'a dot' }));
  const curtain = svg.add('rect', { y: 25, height: 265, style: 'fill:var(--card);stroke:none' }), cloth = svg.add('rect', { y: 25, height: 265, class: 'f area plain' }), folds = svg.add('path', { class: 'f', style: 'stroke-opacity:.35' });
  const rod = svg.add('line', { x1: plot.X(0), y1: plot.Y(line(0)), x2: plot.X(60), y2: plot.Y(line(60)), class: 'd bold' });
  rod.setAttribute('stroke-dasharray', '9 5');
  svg.add('line', { x1: plot.X(0), y1: plot.Y(line(0)), x2: plot.X(10), y2: plot.Y(line(10)), class: 'd heavy' });
  const gap = svg.add('line', { class: 'c heavy' }), edge = svg.add('line', { y1: 25, y2: 290, class: 'e bold' });
  const GRIP = 60, grips = [14, 8].map((r, i) => svg.add('circle', { r, cy: GRIP, class: i ? 'e grip' : 'e halo' }));
  function draw() {
    const x = plot.X(open), wide = 346 - x;
    dots.forEach((d, i) => svg.show(d, TIMES[i] <= open));
    for (const c of [curtain, cloth]) { svg.show(c, open < 60); svg.set(c, { x, width: Math.max(0, wide) }); }
    svg.set(folds, { d: Array.from({ length: 8 }, (_, i) => `M${round(x + wide * (i + 0.5) / 8, 1)} 25V290`).join('') });
    svg.show(folds, open < 60);
    svg.set(edge, { x1: x, x2: x });
    for (const g of grips) svg.set(g, { cx: x });
    svg.set(gap, { x1: x, x2: x, y1: plot.Y(tea(open)), y2: plot.Y(line(open)) });
    for (const s of steam) svg.set(s, { style: `stroke-opacity:${round(limit((tea(open) - 20) / 60, 0, 1), 2)}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `after ${open} minutes: | [a:tea ${tea(open)} °C] | [d:line ≈ ${say(line(open), 0)} °C]`);
  const set = (v) => { open = limit(Math.round(v / 2) * 2, 10, 60); };
  stage.handle({ at: () => [plot.X(open), GRIP], way: 'sideways', to: (x) => set(plot.xAt(x)), axes: [{ label: 'Edge of the curtain', min: 10, max: 60, step: 2, get: () => open, set, say: (v) => `${v} minutes` }] });
  const go = (t) => () => { open = t; stage.update(); };
  return {
    checks: { near: () => !stage.held && open === 14, thirty: () => !stage.held && open === 30, all: () => !stage.held && open === 60 },
    solve: { near: go(14), thirty: go(30), all: go(60) },
  };
});
