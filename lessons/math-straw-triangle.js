// A straw of 12 parts is bent at two places. Its two ends meet over the middle piece, or they don't: when do three lengths make a triangle?
visual('math-straw-triangle', (stage) => {
  const U = 27, X0 = 18, STRAW = 42, FLOOR = 228, ALL = 12, HIGH = 124, rad = (d) => d * Math.PI / 180;
  let first = 2, second = 9; // where it is bent
  const sides = () => [first, second - first, ALL - second], longest = () => Math.max(...sides());
  const closes = () => longest() * 2 < ALL, flat = () => longest() * 2 === ALL;
  const X = (k) => X0 + k * U;
  /** Where the two outer pieces point, in degrees with 0 to the right. Where they can't meet, they lie as close to each other as they can, a little lifted. */
  function turned() {
    const [l, m, r] = sides();
    if (closes()) return [Math.acos((l * l + m * m - r * r) / (2 * l * m)) * 180 / Math.PI, 180 - Math.acos((r * r + m * m - l * l) / (2 * r * m)) * 180 / Math.PI];
    const up = flat() ? 0 : 13;
    return m === longest() ? [up, 180 - up] : l === longest() ? [up * 0.6, up * 2] : [180 - up * 2, 180 - up * 0.6];
  }
  const svg = stage.svg(360, 248, 'Above a straw with two bends, below the shape it makes');
  const COLORS = ['a', 'b', 'c'], pieces = COLORS.map((c) => svg.add('line', { y1: STRAW, y2: STRAW, class: c, style: 'stroke-width:9;stroke-linecap:butt' }));
  for (let k = 1; k < ALL; k++) svg.add('line', { x1: X(k), x2: X(k), y1: STRAW - 4, y2: STRAW + 4, style: 'stroke:var(--card);stroke-width:2' });
  const lengths = COLORS.map((c) => svg.add('text', { y: STRAW - 16, class: `${c} strong middle` }));
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  const arcs = ['a', 'c'].map((c) => svg.add('path', { class: `${c} dashed` })), body = svg.add('path', { class: 'f area plain' });
  const shape = COLORS.map((c) => svg.add('line', { class: c, style: 'stroke-width:6' })), names = COLORS.map((c) => svg.add('text', { class: `${c} strong middle` }));
  stage.drawn(() => {
    const [l, m, r] = sides(), bends = [0, first, second, ALL], [dl, dr] = turned();
    COLORS.forEach((_, i) => {
      svg.set(pieces[i], { x1: X(bends[i]), x2: X(bends[i + 1]) });
      svg.set(lengths[i], { x: X((bends[i] + bends[i + 1]) / 2) }, sides()[i]);
    });
    [first, second].forEach((k, i) => svg.set(grips[i].root, { transform: `translate(${X(k)} ${STRAW})` }));
    // The middle piece lies on the ground, and everything together is in the middle of the drawing.
    const low = Math.min(0, m - (r > m + l ? r : 0)), high = Math.max(m, l > m + r ? l : 0), x = 180 - (low + high) / 2 * U, P = [x, FLOOR], Q = [x + m * U, FLOOR];
    const lift = flat() ? 8 : 0, tip = (p, d, k) => [p[0] + k * U * Math.cos(rad(d)), p[1] - lift - k * U * Math.sin(rad(d))], A = tip(P, dl, l), B = tip(Q, dr, r);
    const line = (e, p, q) => svg.set(e, { x1: p[0], y1: p[1], x2: q[0], y2: q[1] });
    line(shape[1], P, Q);
    line(shape[0], [P[0], P[1] - lift], A);
    line(shape[2], [Q[0], Q[1] - lift], B);
    // The way of each end, as far as there is room for it.
    [[P, l, 0], [Q, r, 180]].forEach(([p, k, start], i) => {
      const room = k * U > HIGH ? Math.asin(HIGH / (k * U)) * 180 / Math.PI : 105, side = i ? -1 : 1, e = k * U;
      const at = (d) => `${round(p[0] + e * Math.cos(rad(d)), 1)} ${round(p[1] - e * Math.sin(rad(d)), 1)}`;
      svg.set(arcs[i], { d: `M${at(start)}A${e} ${e} 0 0 ${i ? 1 : 0} ${at(start + side * room)}` });
    });
    svg.set(body, { d: closes() ? `M${P.join(' ')}L${A.join(' ')}L${Q.join(' ')}Z` : '' });
    // Each length beside its side, outside of the triangle.
    const middle = [(P[0] + Q[0] + A[0]) / 3, (P[1] + Q[1] + A[1]) / 3];
    [[P, A], [P, Q], [Q, A]].forEach(([p, q], i) => {
      const [cx, cy] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      let [nx, ny] = [-(q[1] - p[1]) / len, (q[0] - p[0]) / len];
      if (nx * (cx - middle[0]) + ny * (cy - middle[1]) < 0) [nx, ny] = [-nx, -ny];
      svg.set(names[i], { x: cx + nx * 15, y: cy + ny * 15 + 5 }, sides()[i]);
      svg.show(names[i], closes());
    });
  });
  stage.numbers(() => {
    const s = sides(), i = s.indexOf(longest()), [p, q] = [0, 1, 2].filter((k) => k !== i), t = (k) => `[${COLORS[k]}:${s[k]}]`, both = s[p] + s[q];
    return `${t(p)} + ${t(q)} ${both > s[i] ? '>' : both < s[i] ? '<' : '='} ${t(i)} | ${closes() ? '**a triangle**' : flat() ? 'it lies flat' : 'the ends can\'t meet'}`;
  });
  // The bends stay two parts apart, so that a finger can tell them from each other.
  const setFirst = (k) => { first = limit(Math.round(k), 1, second - 2); }, setSecond = (k) => { second = limit(Math.round(k), first + 2, ALL - 1); };
  stage.handle({ at: () => [X(first), STRAW], to: (x) => setFirst((x - X0) / U), way: 'sideways',
    axes: [{ label: 'The left bend', min: 1, max: 9, step: 1, get: () => first, set: setFirst, say: () => `sides ${sides().join(', ')}` }] });
  stage.handle({ at: () => [X(second), STRAW], to: (x) => setSecond((x - X0) / U), way: 'sideways',
    axes: [{ label: 'The right bend', min: 3, max: 11, step: 1, get: () => second, set: setSecond, say: () => `sides ${sides().join(', ')}` }] });
  const set = (a, b) => () => { [first, second] = [a, b]; stage.update(); };
  return {
    checks: { closes, flat, right: () => [...sides()].sort().join() === '3,4,5' },
    solve: { closes: set(4, 8), flat: set(3, 9), right: set(3, 7) },
  };
});
