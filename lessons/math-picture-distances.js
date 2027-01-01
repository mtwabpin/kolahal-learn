// The three distances from a point to the sides of an equilateral triangle, laid on top of each other beside it: inside, they always reach the height.
visual('math-picture-distances', (stage) => {
  const W = 360, H = 308, LOW = 280, HIGH = 196, SIDE = HIGH * 2 / Math.sqrt(3), LEFT = 22, BAR = 300, OUT = 36; // OUT: how far outside the point may go
  const A = [LEFT, LOW], B = [LEFT + SIDE, LOW], C = [LEFT + SIDE / 2, LOW - HIGH], SIDES = [[A, B, 'a'], [B, C, 'b'], [C, A, 'c']], UNIT = HIGH / 10; // the height is 10
  let p = [LEFT + SIDE * 0.4, LOW - 58], areas = false;
  /** The distance to a side: more than 0 inside, less than 0 on its other side. */
  const from = ([u, v], [x, y] = p) => ((x - u[0]) * (v[1] - u[1]) - (y - u[1]) * (v[0] - u[0])) / SIDE;
  const signed = (q = p) => SIDES.map((s) => { const d = from(s, q); return Math.abs(d) < 1e-6 ? 0 : d; }), inside = () => signed().every((d) => d >= 0);
  const foot = ([u, v], q = p) => { const t = ((q[0] - u[0]) * (v[0] - u[0]) + (q[1] - u[1]) * (v[1] - u[1])) / SIDE ** 2; return [u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])]; };
  function put(x, y) {
    let q = [limit(x, 14, BAR - 34), limit(y, 14, H - 12)];
    // No further out than OUT, and exactly on a side, in a corner or in the middle when it is near.
    for (let n = 0; n < 12; n++) SIDES.forEach(([u, v], i) => { const d = signed(q)[i]; if (d < -OUT) { const k = (-OUT - d) / SIDE; q = [q[0] + (v[1] - u[1]) * k, q[1] - (v[0] - u[0]) * k]; } });
    // Beyond a corner it is outside of two sides: then both together are at most OUT, so that the stack stays in the drawing.
    const mid = [LEFT + SIDE / 2, LOW - HIGH / 3], out = () => signed(q).reduce((s, d) => s - Math.min(d, 0), 0);
    for (let n = 0; n < 60 && out() > OUT + 0.01; n++) q = [0, 1].map((k) => q[k] + (mid[k] - q[k]) * 0.02);
    SIDES.forEach((s, i) => { if (Math.abs(signed(q)[i]) < 5) q = foot(s, q); });
    for (const c of [A, B, C, mid]) if (Math.hypot(q[0] - c[0], q[1] - c[1]) < (c === mid ? 9 : 20)) q = [...c]; // a corner is often overshot
    p = q;
  }
  const svg = stage.svg(W, H, 'A triangle with three equal sides, a point in it, and its three distances to the sides stacked beside it');
  const parts = SIDES.map(([, , c]) => svg.add('path', { class: `${c} area plain` }));
  const longer = SIDES.map(() => svg.add('line', { class: 'f dashed' }));
  svg.add('path', { d: `M${A}L${B}L${C}Z`, class: 'bold', style: 'stroke:var(--text)', 'stroke-linejoin': 'round' });
  const letters = [];
  for (const [x, y, c, t] of [[LEFT + SIDE / 2, LOW + 19, 'a', 'a'], [LEFT + SIDE * 0.75 + 17, LOW - HIGH / 2 - 4, 'b', 'b'], [LEFT + SIDE * 0.25 - 17, LOW - HIGH / 2 - 4, 'c', 'c']]) letters.push([svg.add('text', { x, y, class: `${c} middle strong` }, t), x, y - 5]);
  const ways = SIDES.map(([, , c]) => svg.add('line', { class: `${c} heavy`, 'stroke-linecap': 'round' }));
  svg.add('line', { x1: C[0] + 12, x2: BAR + 40, y1: LOW - HIGH, y2: LOW - HIGH, class: 'dashed', style: 'stroke:var(--text)' });
  svg.add('line', { x1: B[0] + 8, x2: BAR + 40, y1: LOW, y2: LOW, class: 'dashed', style: 'stroke:var(--text)' });
  const stack = SIDES.map(([, , c]) => svg.add('rect', { x: BAR - 14, width: 28, class: `${c} bold`, style: `fill:color-mix(in srgb, var(--${{ a: 'info', b: 'warn', c: 'bad' }[c]}) 50%, var(--card))` })); // not see-through: the line of the height goes behind
  const names = SIDES.map(([, , c]) => svg.add('text', { x: BAR, class: 'middle strong', style: 'stroke:none;fill:var(--text)' }, c));
  svg.add('text', { x: BAR + 32, y: LOW - HIGH / 2, class: 'middle', transform: `rotate(-90 ${BAR + 32} ${LOW - HIGH / 2})` }, 'height');
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const at = (q) => q.map((v) => round(v, 1)).join(' ');
  stage.drawn(() => {
    const d = signed();
    let y = LOW;
    SIDES.forEach((s, i) => {
      const f = foot(s), t = ((f[0] - s[0][0]) * (s[1][0] - s[0][0]) + (f[1] - s[0][1]) * (s[1][1] - s[0][1])) / SIDE ** 2, end = t < 0 ? s[0] : s[1], l = Math.abs(d[i]);
      svg.set(parts[i], { d: areas ? `M${at(p)}L${at(s[0])}L${at(s[1])}Z` : '' });
      svg.set(ways[i], { x1: p[0], y1: p[1], x2: f[0], y2: f[1] });
      svg.show(longer[i], t < 0 || t > 1);
      svg.set(longer[i], { x1: end[0], y1: end[1], x2: f[0], y2: f[1] });
      y -= l;
      svg.set(stack[i], { y, height: l });
      svg.show(stack[i], l > 0.5);
      svg.set(names[i], { y: y + l / 2 + 5 });
      svg.show(names[i], l > 17);
    });
    // A side's letter goes away when the point is out on its side, or something lies on it. The stack still has it.
    const near = ([x1, y1], [x2, y2], x, y) => { const [u, v] = [x2 - x1, y2 - y1], t = limit(((x - x1) * u + (y - y1) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(x - x1 - t * u, y - y1 - t * v); };
    letters.forEach(([e, x, y], i) => svg.show(e, d[i] >= 0 && Math.hypot(x - p[0], y - p[1]) > 24 && SIDES.every((s) => near(p, foot(s), x, y) > 13)));
    svg.set(grip.root, { transform: `translate(${at(p)})` });
  });
  // Rounded to tenths so that the three add up to what stands behind them.
  stage.numbers(() => {
    const d = signed().map((v) => Math.abs(v) / UNIT), sum = d.reduce((s, v) => s + v, 0), r = d.map((v) => Math.floor(v * 10 + 1e-6)), rest = Math.round(sum * 10) - r.reduce((s, v) => s + v, 0);
    if (d.every((v) => Math.abs(v - 10 / 3) < 1e-6)) return '[a:3⅓] + [b:3⅓] + [c:3⅓] = **10** | height: 10';
    d.map((v, i) => [v * 10 - r[i], i]).sort((a, b) => b[0] - a[0]).slice(0, rest).forEach(([, i]) => { r[i]++; });
    return `${r.map((v, i) => `[${'abc'[i]}:${(v / 10).toFixed(1)}]`).join(' + ')} = **${round(sum, 1)}** | height: 10`;
  });
  stage.handle({
    at: () => p, to: put,
    axes: [{ label: 'The point, across', min: 14, max: BAR - 34, step: 6, get: () => p[0], set: (v) => put(v, p[1]) }, { label: 'The point, down', min: 14, max: H - 12, step: 6, get: () => p[1], set: (v) => put(p[0], v) }],
  });
  stage.choice({ label: 'What is shown', options: ['Distances', 'With areas'], get: () => (areas ? 1 : 0), set: (i) => { areas = i === 1; } });
  const corner = () => signed().filter((d) => Math.abs(d) < 1e-6).length === 2;
  return {
    checks: { corner: () => !stage.held && corner(), middle: () => !stage.held && areas && signed().every((d) => Math.abs(d - HIGH / 3) < 1e-6), outside: () => !stage.held && !inside() },
    solve: {
      corner: () => { put(...C); stage.update(); }, middle: () => { areas = true; put(LEFT + SIDE / 2, LOW - HIGH / 3); stage.update(); }, outside: () => { put(70, 110); stage.update(); },
    },
  };
});
