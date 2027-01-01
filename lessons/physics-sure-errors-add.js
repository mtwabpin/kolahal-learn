// Two rods, each typically measured wrong by so many centimeters, laid end to end or side by side. The standard uncertainty of the sum, and of
// the difference, is the long side of a right triangle whose legs are the two standard uncertainties. A heap of 300 tries shows that it is so.
visual('physics-sure-errors-add', (stage) => {
  const A = 50, B = 40, CM = 3.5, LEFT = 16, U = 42, X0 = 92, Y0 = 274, TRIES = 300, HX = 290, HU = 3.7, FAR = 18, BASE = 164;
  let a = 2, b = 2, side = 0; // the two uncertainties in cm, and 0 for end to end, 1 for side by side
  /** How far off both rods were in each try, in standard uncertainties: independent, from a bell curve, the same ones each time. */
  const tries = (() => {
    let s = 1887;
    const next = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: TRIES }, () => { const r = Math.sqrt(-2 * Math.log(1 - next())), w = TAU * next(); return [r * Math.cos(w), r * Math.sin(w)]; });
  })();
  const off = () => tries.map(([x, y]) => a * x + (side ? -b : b) * y), inBand = () => off().filter((v) => Math.abs(v) <= both()).length;
  const both = () => Math.hypot(a, b), result = () => (side ? A - B : A + B);

  const svg = stage.svg(360, 306, 'Two rods with uncertain ends, a right triangle of their uncertainties, and a heap of 300 tries that shows how far off the result was');
  const X = (cm) => LEFT + cm * CM;
  const rod = (name, length) => {
    const g = svg.group();
    g.add('rect', { width: length * CM, height: 24, rx: 3, class: `${name} area` });
    const text = g.add('text', { x: length * CM / 2 - 8, y: 17, class: 'middle', style: 'fill:var(--text)' }), end = g.add('rect', { y: 0, height: 24, class: `${name} solid plain`, style: 'fill-opacity:.75' });
    return { g, text, end, length };
  };
  const rods = [rod('a', A), rod('b', B)];
  const line = svg.add('path', { class: 'd bold' }), band = svg.add('rect', { height: 16, rx: 2, class: 'd solid plain', style: 'fill-opacity:.75' }), total = svg.add('text', { class: 'd strong' });
  // How far off the result was in each try: one bar for each centimeter.
  const around = svg.add('rect', { y: BASE - 68, height: 68, class: 'd area plain' }), heap = Array.from({ length: 2 * FAR + 1 }, (_, i) => svg.add('rect', { x: HX + (i - FAR - 0.5) * HU + 0.3, width: HU - 0.6, class: 'd solid plain' }));
  svg.add('line', { x1: HX - 68, x2: HX + 68, y1: BASE, y2: BASE, class: 'axis' });
  for (const v of [-10, 0, 10]) svg.add('text', { x: HX + v * HU, y: BASE + 16, class: 'middle' }, say(v));
  svg.add('text', { x: HX, y: BASE + 33, class: 'middle' }, 'off by, in cm');
  // The triangle.
  const inside = svg.add('path', { class: 'd area plain', style: 'fill-opacity:.12' });
  svg.add('path', { d: `M${X0} ${Y0 - 12}h12v12`, class: 'grid', style: 'stroke:var(--muted)' });
  const legA = svg.add('line', { x1: X0, y1: Y0, y2: Y0, class: 'a heavy' }), legB = svg.add('line', { x1: X0, x2: X0, y1: Y0, class: 'b heavy' }), long = svg.add('line', { class: 'd heavy' });
  const sayA = svg.add('text', { y: Y0 + 29, class: 'a strong middle' }), sayB = svg.add('text', { x: X0 - 20, class: 'b strong end' }), sayLong = svg.add('text', { class: 'd strong' });
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    [a, b].forEach((u, i) => {
      const r = rods[i];
      svg.set(r.g.root, { transform: `translate(${X(i && !side ? A : 0)} ${i && side ? 34 : 4})` });
      svg.set(r.end, { x: (r.length - u) * CM, width: 2 * u * CM });
      svg.set(r.text, {}, `${'AB'[i]}: ${r.length} ± ${say(u, 1)} cm`);
    });
    const from = side ? X(B) : X(0), to = X(side ? A : A + B), y = side ? 74 : 48, c = both();
    svg.set(line, { d: `M${from} ${y - 7}v14M${from} ${y}H${to}` });
    svg.set(band, { x: to - c * CM, y: y - 8, width: 2 * c * CM });
    svg.set(total, { x: side ? to + 26 : (from + to) / 2, y: side ? y + 5 : y + 20, class: `d strong${side ? '' : ' middle'}` }, `${side ? 'A − B' : 'A + B'}: ${result()} ± ${say(c, 1)} cm`);
    const counts = {};
    for (const v of off()) counts[Math.round(v)] = (counts[Math.round(v)] ?? 0) + 1;
    heap.forEach((e, i) => { const n = (counts[i - FAR] ?? 0) * 0.78; svg.set(e, { y: BASE - n, height: n }); });
    svg.set(around, { x: HX - c * HU, width: 2 * c * HU });
    const ax = X0 + a * U, by = Y0 - b * U;
    svg.set(inside, { d: `M${X0} ${Y0}H${ax}L${X0} ${by}Z` });
    svg.set(legA, { x2: ax });
    svg.set(legB, { y2: by });
    svg.set(long, { x1: ax, y1: Y0, x2: X0, y2: by });
    svg.set(sayA, { x: (X0 + ax) / 2 }, `${say(a, 1)} cm`);
    svg.set(sayB, { y: (Y0 + by) / 2 + 5 }, `${say(b, 1)} cm`);
    svg.set(sayLong, { x: (X0 + ax) / 2 + b / c * 14, y: (Y0 + by) / 2 - a / c * 14 + 3 }, `${is(c, 1)} cm`);
    for (const e of grips[0]) svg.set(e, { cx: ax, cy: Y0 });
    for (const e of grips[1]) svg.set(e, { cx: X0, cy: by });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:± ${say(both(), 1)} cm] ${is(both() / result() * 100, 0)}% of the result | within this: **${inBand()}** of ${TRIES} tries`);
  const setA = (v) => { a = limit(snap(v, 0.5), 1, 4); }, setB = (v) => { b = limit(snap(v, 0.5), 1, 4); }, cm = (v) => `plus or minus ${say(v, 1)} cm`;
  stage.handle({ at: () => [X0 + a * U, Y0], to: (x) => setA((x - X0) / U), way: 'sideways', axes: [{ label: 'Uncertainty of rod A', min: 1, max: 4, step: 0.5, get: () => a, set: setA, say: cm }] });
  stage.handle({ at: () => [X0, Y0 - b * U], to: (x, y) => setB((Y0 - y) / U), way: 'upright', axes: [{ label: 'Uncertainty of rod B', min: 1, max: 4, step: 0.5, get: () => b, set: setB, say: cm }] });
  stage.choice({ label: 'How the rods lie', options: ['End to end', 'Side by side'], get: () => side, set: (v) => { side = v; } });
  const are = (x, y) => a === x && b === y && !stage.held, go = (x, y, s = side) => () => { [a, b, side] = [x, y, s]; stage.update(); };
  return {
    checks: { five: () => are(3, 4), better: () => are(3, 1), less: () => side === 1 && are(1, 1) },
    solve: { five: go(3, 4, 0), better: go(3, 1, 0), less: go(1, 1, 1) },
  };
});
