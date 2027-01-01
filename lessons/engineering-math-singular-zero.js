// A cloud of apples in two numbers each, and the first singular direction of the table of these numbers, as seen from a zero that the finger moves.
// From the middle of the cloud it runs along the cloud, and from far away it only points to where the cloud is.
visual('engineering-math-singular-zero', (stage) => {
  const W = 360, H = 326, LEFT = 50, TOP = 24, U = 28;
  // Sweet and sour, each from 0 to 10. Invented, with the mean at exactly (6, 5).
  const DOTS = [[3.2, 7.4], [3.9, 6.2], [4.3, 7.1], [4.8, 5.6], [5.1, 6.3], [5.6, 4.9], [5.9, 5.7], [6.2, 4.4], [6.6, 5.3], [7.0, 3.9], [7.3, 4.6], [7.7, 3.3], [8.0, 3.2], [8.4, 2.1]];
  const MEAN = [0, 1].map((i) => round(DOTS.reduce((s, d) => s + d[i], 0) / DOTS.length, 6));
  let zero = [0, 0];

  // ---- The numbers ----
  /** The singular values and directions of the table as seen from [o]: from the sums of squares and products of its two columns. */
  function directions(o = zero) {
    let p = 0, q = 0, r = 0;
    for (const [x, y] of DOTS) { const a = x - o[0], b = y - o[1]; p += a * a; q += a * b; r += b * b; }
    const mid = (p + r) / 2, half = Math.hypot((p - r) / 2, q);
    return { s: [Math.sqrt(mid + half), Math.sqrt(Math.max(0, mid - half))], angle: Math.atan2(2 * q, p - r) / 2 };
  }
  const MAIN = directions(MEAN), ALONG = [Math.cos(MAIN.angle), Math.sin(MAIN.angle)];
  const fromMean = (o = zero) => { const d = [o[0] - MEAN[0], o[1] - MEAN[1]]; return { along: d[0] * ALONG[0] + d[1] * ALONG[1], across: d[1] * ALONG[0] - d[0] * ALONG[1] }; };
  /** How far the first direction is from the one of the cloud itself, 0 to 90 degrees. */
  const off = () => { const d = Math.abs((directions().angle - MAIN.angle) * 360 / TAU) % 180; return Math.min(d, 180 - d); };
  function put(x, y, near = 0.35) {
    zero = [limit(x, 0, 10), limit(y, 0, 10)];
    const { along, across } = fromMean();
    if (Math.hypot(along, across) < near * 1.5) zero = [...MEAN];
    else if (Math.abs(across) < near) { const t = [0, 1].map((i) => MEAN[i] + along * ALONG[i]); if (t.every((v) => v >= 0 && v <= 10)) zero = t; }
    else if (Math.abs(along) < near) { const t = [MEAN[0] - across * ALONG[1], MEAN[1] + across * ALONG[0]]; if (t.every((v) => v >= 0 && v <= 10)) zero = t; }
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A cloud of points, a zero that can be moved, and the line through it along the first direction');
  const X = (v) => LEFT + v * U, Y = (v) => TOP + (10 - v) * U;
  for (let k = 0; k <= 10; k += 2) {
    svg.add('path', { d: `M${X(k)} ${Y(0)}V${Y(10)}M${X(0)} ${Y(k)}H${X(10)}`, class: k ? 'grid' : 'axis' });
    if (k) { svg.add('text', { x: X(k), y: Y(0) + 20, class: 'middle' }, k); svg.add('text', { x: X(0) - 14, y: Y(k) + 5, class: 'end' }, k); }
  }
  const cut = svg.add('clipPath', { id: 'singular-zero' });
  cut.append(svg.add('rect', { x: X(0), y: Y(10), width: 10 * U, height: 10 * U }));
  const inside = svg.group({ 'clip-path': 'url(#singular-zero)' });
  const ways = DOTS.map(() => inside.add('path', { class: 'c' })), line = inside.add('path', { class: 'a' });
  const second = svg.arrow('b bold'), first = svg.arrow('a heavy');
  DOTS.forEach(([x, y]) => svg.add('circle', { cx: X(x), cy: Y(y), r: 5, class: 'd dot' }));
  svg.add('text', { x: X(9) - 2, y: Y(0) + 20, class: 'middle' }, 'sweet');
  svg.add('text', { x: X(0) - 14, y: 13 }, 'sour');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const { angle } = directions(), u = [Math.cos(angle), Math.sin(angle)], [ox, oy] = zero;
    // The sign of a singular direction is free: here the arrow points to the cloud's side.
    const side = u[0] * (MEAN[0] - ox) + u[1] * (MEAN[1] - oy) < -1e-9 ? -1 : 1, v = [-u[1], u[0]], up = v[0] * (5 - ox) + v[1] * (5 - oy) < 0 ? -1 : 1;
    svg.set(line, { d: `M${X(ox - u[0] * 15)} ${Y(oy - u[1] * 15)}L${X(ox + u[0] * 15)} ${Y(oy + u[1] * 15)}` });
    DOTS.forEach(([x, y], i) => { const t = (x - ox) * u[0] + (y - oy) * u[1]; svg.set(ways[i], { d: `M${X(x)} ${Y(y)}L${X(ox + t * u[0])} ${Y(oy + t * u[1])}` }); });
    first.to(X(ox), Y(oy), X(ox + side * u[0] * 2.6), Y(oy + side * u[1] * 2.6));
    second.to(X(ox), Y(oy), X(ox + up * v[0] * 1.5), Y(oy + up * v[1] * 1.5));
    for (const c of [halo, grip]) svg.set(c, { cx: X(ox), cy: Y(oy) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const { s } = directions(); return `zero at (${say(zero[0], 1)}, ${say(zero[1], 1)}) | $\\a{\\sigma_1} \\approx ${round(s[0], 1)}$ | $\\b{\\sigma_2} \\approx ${round(s[1], 1)}$`; });
  stage.handle({
    at: () => [X(zero[0]), Y(zero[1])], to: (x, y) => put((x - LEFT) / U, 10 - (y - TOP) / U),
    axes: [
      { label: 'Zero, sweet', min: 0, max: 10, step: 0.5, get: () => zero[0], set: (v) => put(v, zero[1], 0.2), say: (v) => say(v, 1) },
      { label: 'Zero, sour', min: 0, max: 10, step: 0.5, get: () => zero[1], set: (v) => put(zero[0], v, 0.2), say: (v) => say(v, 1) },
    ],
  });
  stage.buttons([['Zero of the table', () => { zero = [0, 0]; }]]);
  const go = (p) => () => { put(...p); stage.update(); };
  const moved = () => fromMean();
  return {
    checks: {
      middle: () => !stage.held && Math.hypot(moved().along, moved().across) < 0.3,
      along: () => !stage.held && off() < 3 && Math.abs(moved().along) > 1.5,
      across: () => !stage.held && off() > 88,
    },
    solve: { middle: go(MEAN), along: go([MEAN[0] - 3 * ALONG[0], MEAN[1] - 3 * ALONG[1]]), across: go([MEAN[0] + 3.5 * ALONG[1], MEAN[1] - 3.5 * ALONG[0]]) },
  };
});
