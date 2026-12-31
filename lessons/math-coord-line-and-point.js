// A line by the two places where it crosses the axes, its equation ax + by = c, and a point P: what ax + by is there
// tells on which side P is, and, divided by the root of a² + b², how far away.
visual('math-coord-line-and-point', (stage) => {
  const W = 360, H = 302, S = 26, X = (x) => 141 + x * S, Y = (y) => 190 - y * S;
  let p = 6, q = 2, P = [3, 5]; // where the line crosses the x axis and the y axis
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  /** The whole numbers a, b, c of ax + by = c, as small as they can be, with a above 0. */
  const line = () => { const g = gcd(p, q) * (q < 0 ? -1 : 1); return [q / g, p / g, p * q / g]; };
  const value = () => { const [a, b] = line(); return a * P[0] + b * P[1]; };
  const far = () => { const [a, b, c] = line(); return Math.abs(value() - c) / Math.hypot(a, b); };

  const svg = stage.svg(W, H, 'A line through a point on each axis, and a point P with the shortest way to the line');
  const plot = stage.plot({ svg, x: [-5, 8], y: [-4, 7], box: [X(-5), Y(7), X(8), Y(-4)], xStep: 1, yStep: 1, xName: 'x', yName: 'y', xSay: (v) => (v % 2 ? '' : say(v)), ySay: (v) => (v % 2 ? '' : say(v)) });
  const mark = (c, inside = svg) => inside.add('line', { class: c });
  const beside = mark('c dashed', plot.inside), long = mark('a bold', plot.inside), way = mark('c heavy', plot.inside), corner = plot.inside.add('path', { class: 'c' });
  const spots = ['a', 'a', 'c'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]), name = svg.add('text', { class: 'c strong middle' }, 'P');

  function draw() {
    const [a, b, c] = line(), l = Math.hypot(a, b), [nx, ny] = [a / l, b / l], over = (value() - c) / l, foot = [P[0] - nx * over, P[1] - ny * over];
    const through = (e, [x, y]) => svg.set(e, { x1: X(x - ny * 20), y1: Y(y + nx * 20), x2: X(x + ny * 20), y2: Y(y - nx * 20) });
    through(long, [p, 0]);
    through(beside, P);
    svg.set(way, { x1: X(P[0]), y1: Y(P[1]), x2: X(foot[0]), y2: Y(foot[1]) });
    // The small square at the foot, when there is room for one.
    const k = 0.4 * Math.sign(over), at = (u, v) => `${X(foot[0] + nx * u + ny * v)} ${Y(foot[1] + ny * u - nx * v)}`;
    svg.set(corner, { d: Math.abs(over) > 0.9 ? `M${at(k, 0)}L${at(k, 0.4)}L${at(0, 0.4)}` : '' });
    [[p, 0], [0, q], P].forEach(([x, y], i) => { for (const e of spots[i]) svg.set(e, { cx: X(x), cy: Y(y) }); });
    const side = over < 0 ? -1 : 1;
    // On the side away from the line, or beside P where the picture ends.
    const [tx, ty] = [X(P[0]) + side * nx * 23, Y(P[1]) - side * ny * 23], fits = tx > 12 && tx < W - 12 && ty > 10 && ty < H - 10;
    svg.set(name, fits ? { x: tx, y: ty + 5 } : { x: X(P[0]) + (P[0] > 0 ? -23 : 23), y: Y(P[1]) + 5 });
  }
  stage.drawn(draw);
  const factor = (n) => (Math.abs(n) === 1 ? '' : say(Math.abs(n)));
  const left = () => { const [a, b] = line(); return `${factor(a)}x ${b < 0 ? '−' : '+'} ${factor(b)}y`; };
  stage.numbers(() => `[a:Line:] ${left()} = ${say(line()[2])} | at [c:P:] ${left()} = ${say(value())} | [c:distance] ${is(far())}`);
  // The three points stay 2 apart, so that a finger can always take each.
  const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) >= 2;
  const cross = (v, low, high) => { const n = limit(Math.round(v), low, high); return Math.abs(n) < 2 ? (v < 0 ? -2 : 2) : n; };
  const setP = (v) => { const n = cross(v, -4, 7); if (apart([n, 0], P)) p = n; }, setQ = (v) => { const n = cross(v, -3, 6); if (apart([0, n], P)) q = n; };
  const setPoint = (x, y) => { const to = [limit(snap(x, 0.5), -4.5, 7.5), limit(snap(y, 0.5), -3.5, 6.5)]; if (apart(to, [p, 0]) && apart(to, [0, q])) P = to; };
  stage.handle({ at: () => [X(p), Y(0)], to: (x) => setP(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Where the line crosses the x axis', min: -4, max: 7, step: 1, get: () => p, set: setP }] });
  stage.handle({ at: () => [X(0), Y(q)], to: (x, y) => setQ(plot.yAt(y)), way: 'upright', axes: [{ label: 'Where the line crosses the y axis', min: -3, max: 6, step: 1, get: () => q, set: setQ }] });
  stage.handle({
    at: () => [X(P[0]), Y(P[1])], to: (x, y) => setPoint(plot.xAt(x), plot.yAt(y)),
    axes: [{ label: 'P: x', min: -4.5, max: 7.5, step: 0.5, get: () => P[0], set: (v) => setPoint(v, P[1]) }, { label: 'P: y', min: -3.5, max: 6.5, step: 0.5, get: () => P[1], set: (v) => setPoint(P[0], v) }],
  });
  const given = () => p === 4 && q === 3, go = (x, y) => () => { [p, q, P] = [4, 3, [x, y]]; stage.update(); };
  return {
    checks: { given, on: () => given() && far() < 1e-9, two: () => given() && Math.abs(far() - 2) < 1e-9 },
    solve: { given: go(3, 5), on: go(2, 1.5), two: go(2, 4) },
  };
});
