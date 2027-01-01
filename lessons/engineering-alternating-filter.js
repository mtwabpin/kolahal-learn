// A resistor and a capacitor as a filter. The finger drives through the frequencies, and the Bode plot is drawn where it has been. Above, what goes in and what comes out.
visual('engineering-alternating-filter', (stage) => {
  // Ω and F: the corner is at 1000 Hz. A place on the axis is the power of ten of the frequency.
  const C = 1e-7, R = 1 / (TAU * 1000 * C), LOW = 1, HIGH = 5;
  let high = 0, x = 3.5; // past the corner, so that the curve has its bend from the start
  const seen = [[LOW, x], null];
  /** What comes out for 1 V in, as [real, imaginary]: the node equation of the output, with the part in the way and the part to ground. */
  function out(p, kind = high) {
    const w = TAU * 10 ** p, yr = [1 / R, 0], yc = [0, w * C], [way, down] = kind ? [yc, yr] : [yr, yc];
    const s = [way[0] + down[0], way[1] + down[1]], l = s[0] ** 2 + s[1] ** 2;
    return [(way[0] * s[0] + way[1] * s[1]) / l, (way[1] * s[0] - way[0] * s[1]) / l];
  }
  const gain = (p, k) => Math.hypot(...out(p, k)), db = (p, k) => 20 * Math.log10(gain(p, k)), angle = (p) => Math.atan2(out(p)[1], out(p)[0]);

  const W = 360, H = 322, svg = stage.svg(W, H, 'A filter of a resistor and a capacitor, its input and output waves, and its Bode plot');
  const [X1, X2, Y1, Y2] = [26, 124, 30, 98], hide = 'fill:var(--card)';
  svg.add('path', { d: `M${X1} ${Y1}H156M${X1} ${Y2}H156M${X1} ${Y1}V${Y2}M${X2} ${Y1}V${Y2}`, class: 'f bold' });
  svg.add('circle', { cx: X1, cy: 64, r: 16, class: 'a bold', style: hide });
  svg.add('path', { d: 'M17 64q4.5 -9 9 0t9 0', class: 'a bold' });
  svg.add('text', { x: X1 - 14, y: 45, class: 'a middle' }, '+');
  svg.add('text', { x: X1 - 14, y: 92, class: 'a middle' }, '−');
  for (const y of [Y1, Y2]) svg.add('circle', { cx: 158, cy: y, r: 4, class: 'e bold', style: hide });
  svg.add('text', { x: 158, y: 69, class: 'e middle' }, 'out');
  const parts = [0, 1].map((k) => {
    const g = svg.group(), cap = (d, gap) => { g.add('path', { d: gap, style: 'stroke:var(--card);stroke-width:6' }); g.add('path', { d, class: 'f heavy' }); };
    if (k) cap('M70 17V43M80 17V43', 'M70 30H80'); else cap('M110 59H138M110 69H138', 'M124 59V69');
    g.add('rect', k ? { x: 115, y: 43, width: 18, height: 42, rx: 2, class: 'b bold', style: hide } : { x: 54, y: 21, width: 42, height: 18, rx: 2, class: 'b bold', style: hide });
    g.add('text', { x: k ? 108 : 75, y: k ? 69 : 15, class: `b ${k ? 'end' : 'middle'}` }, 'R');
    g.add('text', { x: k ? 75 : 104, y: k ? 12 : 69, class: k ? 'middle' : 'end' }, 'C');
    return g;
  });
  const scope = stage.plot({ svg, x: [0, 2], y: [-1.1, 1.1], box: [196, 8, 350, 106], xStep: 1, yStep: 5, numbers: false });
  scope.curve((t) => Math.sin(TAU * t), 'a bold');
  const after = scope.curve(() => 0, 'e bold');
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [-44, 6], box: [44, 126, 350, 302], xStep: 1, yStep: 10, numbers: false });
  ['10', '100', '1 k', '10 k', '100 kHz'].forEach((t, k) => svg.add('text', { x: k === 4 ? 354 : plot.X(k + 1), y: 319, class: k === 4 ? 'end' : 'middle' }, t));
  for (const v of [0, -20, -40]) svg.add('text', { x: 39, y: plot.Y(v) + 4, class: 'end' }, v ? say(v) : '0 dB');
  const straight = plot.points([[0, 0]], 'f dashed'), curves = [0, 1].map(() => plot.curve(() => 0, 'e'));
  const corner = svg.add('path', { d: `M${plot.X(3)} ${plot.top}V${plot.bottom}`, class: 'b dashed' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    parts.forEach((g, k) => svg.show(g, k === high));
    after.redo((t) => gain(x) * Math.sin(TAU * t + angle(x)));
    straight.redo(high ? [[LOW, -40], [3, 0], [HIGH, 0]] : [[LOW, 0], [3, 0], [HIGH, -40]]);
    curves.forEach((c, k) => {
      svg.show(c.e, seen[k]);
      svg.set(c.e, { class: k === high ? 'e bold' : 'f' });
      if (seen[k]) c.redo((p) => db(p, k), ...seen[k]);
    });
    for (const g of grip) svg.set(g, { cx: plot.X(x), cy: plot.Y(db(x)) });
  }
  svg.set(corner, {});
  stage.drawn(draw);
  const hertz = () => { const f = 10 ** x, n = f < 995 ? f : f / 1000; return `${say(n, n < 9.95 ? 1 : 0)} ${f < 995 ? 'Hz' : 'kHz'}`; };
  stage.numbers(() => { const a = Math.round(angle(x) * 180 / Math.PI); return `${hertz()} | [e:out] ≈ ${say(gain(x), gain(x) < 0.095 ? 3 : 2)} V peak | ${say(db(x), 1)} dB, ${Math.abs(a)}° ${a < 0 ? 'behind' : 'ahead'}`; });
  const see = () => { const s = seen[high]; seen[high] = s ? [Math.min(s[0], x), Math.max(s[1], x)] : [x, x]; };
  const drive = (p) => { x = snap(limit(p, LOW, HIGH), 0.05); see(); };
  stage.handle({
    at: () => [plot.X(x), plot.Y(db(x))], way: 'sideways', to: (px) => drive(plot.xAt(px)),
    axes: [{ label: 'Frequency', min: LOW, max: HIGH, step: 0.05, get: () => x, set: drive, say: hertz }],
  });
  stage.choice({ label: 'Which part is at the output', options: ['C at the output', 'R at the output'], get: () => high, set: (k) => { high = k; see(); } });
  const solve = (k, p) => () => { high = k; see(); drive(p); stage.update(); };
  return {
    checks: { corner: () => !high && x === 3, tenth: () => !high && x === 4, swapped: () => high === 1 && x === 2 },
    solve: { corner: solve(0, 3), tenth: solve(0, 4), swapped: solve(1, 2) },
  };
});
