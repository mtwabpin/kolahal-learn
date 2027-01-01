// Height is voltage: a line falls from 6 V to 0 along two resistors. A voltmeter hangs on it and lets a little current through, and so pulls the line down.
visual('physics-measure-share', (stage) => {
  const FULL = 6, ROWS = [['1 kΩ', 2e3], ['1 MΩ', 2e6]], METERS = [['Needle, 200 kΩ', 2e5], ['Digital, 10 MΩ', 1e7]];
  let size = 0, meter = 0, part = 0.8; // part: how much of the resistance lies under the tip
  const true_ = (p = part) => FULL * p;
  /** What is left at the tip with the meter beside the lower part. */
  const shown = (p = part) => FULL * p / (1 + p * (1 - p) * ROWS[size][1] / METERS[meter][1]);
  const L = 44, W = 284, TOP = 26, FOOT = 206, X = (p) => L + (1 - p) * W, Y = (v) => FOOT - v / FULL * (FOOT - TOP), svg = stage.svg(360, 290, 'A line that falls from 6 volts to 0 along two resistors, and a voltmeter that hangs on it');
  for (let v = 0; v <= FULL; v++) { svg.add('line', { x1: L, x2: L + W, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: L - 9, y: Y(v) + 4, class: 'end' }, v === FULL ? '6 V' : v); }
  svg.add('line', { x1: L, x2: L + W, y1: Y(FULL), y2: Y(0), class: 'f dashed bold' });
  svg.add('text', { x: L + W, y: 20, class: 'end' }, 'dashed: without the meter');
  const gap = svg.add('line', { class: 'c heavy' }), line = svg.add('path', { class: 'e heavy' }), lead = svg.add('path', { class: 'a bold' });
  // The two resistors under the line.
  const ROW = 228;
  svg.add('path', { d: `M${L - 20} ${ROW}H${L + W + 20}`, class: 'f heavy' });
  const names = [0, 1].map((k) => { const x = L + 10 + k * W / 2; svg.add('rect', { x, y: ROW - 11, width: W / 2 - 20, height: 22, rx: 4, class: 'b area bold', style: 'fill:color-mix(in srgb, var(--c) 25%, var(--card))' }); return svg.add('text', { x: x + W / 4 - 10, y: ROW + 32, class: 'b strong middle' }); });
  svg.add('text', { x: L - 20, y: ROW + 24, class: 'strong middle' }, '+');
  svg.add('text', { x: L + W + 20, y: ROW + 24, class: 'strong middle' }, '−');
  const touch = svg.add('circle', { cy: ROW, r: 5, class: 'a solid' }), grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  stage.drawn(() => {
    const x = X(part), y = Y(shown());
    svg.set(line, { d: `M${L} ${Y(FULL)}L${round(x, 1)} ${round(y, 1)}L${L + W} ${Y(0)}` });
    svg.set(gap, { x1: x, x2: x, y1: Y(true_()), y2: y });
    svg.show(gap, true_() - shown() > 0.1);
    svg.set(lead, { d: `M${round(x, 1)} ${round(y, 1)}V${ROW}` });
    svg.set(touch, { cx: x });
    names.forEach((t) => svg.set(t, {}, ROWS[size][0]));
    for (const g of grip) svg.set(g, { cx: x, cy: y });
  });
  stage.numbers(() => `The meter shows [a:${say(shown())} V] | Without it: ${say(true_())} V`);
  const put = (p) => { p = snap(limit(p, 0.05, 0.95), 0.01); part = Math.abs(p - 0.5) <= 0.02 ? 0.5 : p; };
  stage.handle({ at: () => [X(part), Y(shown())], way: 'sideways', to: (x) => put(1 - (x - L) / W), axes: [{ label: 'Where the tip is, in percent of the resistance under it', min: 5, max: 95, step: 1, get: () => Math.round(part * 100), set: (v) => { part = limit(v, 5, 95) / 100; } }] });
  stage.choice({ label: 'The two resistors', options: ROWS.map(([n]) => `Two of ${n}`), get: () => size, set: (i) => { size = i; } });
  stage.choice({ label: 'The voltmeter', options: METERS.map(([n]) => n), get: () => meter, set: (i) => { meter = i; } });
  const go = (s, m, p) => () => { [size, meter, part] = [s, m, p]; stage.update(); }, ok = (s, m) => !stage.held && size === s && meter === m;
  return {
    checks: { small: () => ok(0, 0) && part === 0.5, three: () => ok(1, 0) && Math.abs(shown() - 3) <= 0.2, good: () => ok(1, 1) && part === 0.5 },
    solve: { small: go(0, 0, 0.5), three: go(1, 0, 0.91), good: go(1, 1, 0.5) },
  };
});
