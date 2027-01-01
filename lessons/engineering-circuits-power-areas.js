// The power in a resistor is R times I squared, so it is an area: as wide as its ohms, as high as the current squared. The load is pulled wider, and both areas sink.
visual('engineering-circuits-power-areas', (stage) => {
  // A source of 8 V with 4 Ω inside.
  const V = 8, INNER = 4, LOW = 1, HIGH = 20;
  let r = 2, seen = [2, 2];
  const amps = (x) => V / (INNER + x), power = (x) => x * amps(x) ** 2;

  const W = 360, H = 318, BASE = 168, OHM = 13.4, HIGHER = 58, X0 = 18, X1 = X0 + INNER * OHM, svg = stage.svg(W, H, 'Two areas side by side: the power that heats the source inside, and the power that the load gets. Below, the power of the load over its resistance');
  svg.add('path', { d: `M${X0 - 6} ${BASE}H350M${X0} ${BASE + 4}V14`, class: 'axis' });
  svg.add('text', { x: X0 - 5, y: 26, class: 'c end' }, 'I²');
  const areas = [svg.add('rect', { x: X0, width: X1 - X0, class: 'c area bold' }), svg.add('rect', { x: X1, class: 'd area bold' })];
  const watts = [svg.add('text', { x: (X0 + X1) / 2, class: 'c strong middle' }), svg.add('text', { x: X1 + 6, class: 'd strong' })];
  svg.add('text', { x: (X0 + X1) / 2, y: BASE + 28, class: 'b middle' }, '4 Ω');
  const ohms = svg.add('text', { y: BASE + 28, class: 'b middle' });
  // The circuit, where the areas never are.
  const c = svg.group();
  c.add('rect', { x: 206, y: 6, width: 84, height: 88, rx: 10, class: 'f area plain', style: 'fill-opacity:.12' });
  c.add('path', { d: 'M228 24H326V82H228Z', class: 'f bold' });
  c.add('circle', { cx: 228, cy: 53, r: 15, class: 'a bold', style: 'fill:var(--card)' });
  c.add('text', { x: 228, y: 51, class: 'middle a' }, '+');
  c.add('text', { x: 228, y: 65, class: 'middle a' }, '−');
  c.add('text', { x: 249, y: 58, class: 'a' }, '8 V');
  c.add('rect', { x: 250, y: 16, width: 34, height: 16, rx: 2, class: 'b bold', style: 'fill:var(--card)' });
  c.add('rect', { x: 318, y: 36, width: 16, height: 34, rx: 2, class: 'd bold', style: 'fill:var(--card)' });
  c.add('text', { x: 248, y: 110, class: 'middle' }, 'source');
  c.add('text', { x: 326, y: 110, class: 'd middle' }, 'load');
  const flow = svg.arrow('c bold');
  const plot = stage.plot({ svg, x: [0, HIGH], y: [0, 4.6], box: [30, 216, 350, 298], xStep: 4, yStep: 2, xSay: (n) => (n === HIGH ? '20 Ω' : n), ySay: (n) => (n === 4 ? '4 W' : n) });
  const trail = plot.curve(power, 'd bold', ...seen), dot = plot.inside.add('circle', { r: 5, class: 'd dot' });
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });

  function draw() {
    const h = HIGHER * amps(r) ** 2, x = X1 + r * OHM;
    svg.set(areas[0], { y: BASE - h, height: h });
    svg.set(areas[1], { y: BASE - h, height: h, width: r * OHM });
    svg.set(watts[0], { y: BASE - h - 7 }, `${say(INNER * amps(r) ** 2, 1)} W`);
    svg.set(watts[1], { y: BASE - h - 7 }, `${say(power(r), 2)} W`);
    svg.set(ohms, { x: Math.max((X1 + x) / 2, X1 + 14) }, r < 3 ? `${r} Ω` : `load: ${r} Ω`);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: BASE });
    flow.to(304 - amps(r) * 11, 24, 304 + amps(r) * 11, 24, 10);
    trail.redo(power, ...seen);
    svg.set(dot, { cx: plot.X(r), cy: plot.Y(power(r)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:Current] ${is(amps(r), 2)} A | to the [d:load]: ${Math.round(100 * r / (r + INNER))}% of all power`);
  const put = (v) => { r = Math.round(limit(v, LOW, HIGH)); seen = [Math.min(seen[0], r), Math.max(seen[1], r)]; };
  stage.handle({
    at: () => [X1 + r * OHM, BASE], way: 'sideways', to: (x) => put((x - X1) / OHM),
    axes: [{ label: 'Resistance of the load, in ohms', min: LOW, max: HIGH, step: 1, get: () => r, set: put, say: (n) => `${n} Ω` }],
  });
  const solve = (v) => () => { put(v); stage.update(); };
  return { checks: { most: () => r === 4, share: () => r === 16, same: () => r === 1 }, solve: { most: solve(4), share: solve(16), same: solve(1) } };
});
