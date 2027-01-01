// The same problem twice. Left: a line through three points that are pulled up and down. Right: the three heights as one point b in space, and its
// shadow p on the sheet of all heights that lie on a line.
visual('engineering-math-least-line', (stage) => {
  const W = 360, H = 262, TOP = 7;
  let b = [2, 1, 6];

  // ---- The numbers ----
  const fit = () => { const slope = (b[2] - b[0]) / 2, mean = (b[0] + b[1] + b[2]) / 3; return [mean - slope, slope]; };
  const line = () => { const [c, m] = fit(); return [c, c + m, c + 2 * m]; }, left = () => line().map((v, i) => b[i] - v);
  const sum = () => left().reduce((t, v) => t + v * v, 0), isLine = (c, m) => { const f = fit(); return Math.abs(f[0] - c) + Math.abs(f[1] - m) < 1e-9; };

  // ---- Left: the points and the line ----
  const svg = stage.svg(W, H, 'Left three points with a line between them, right the same three numbers as a point over a sheet');
  const plot = stage.plot({ svg, x: [-0.28, 2.3], y: [-1, TOP + 0.5], box: [20, 26, 172, 250], xStep: 9, yStep: 1, numbers: false });
  for (const v of [0, 1, 2]) svg.add('text', { x: plot.X(v) + (v ? 0 : 9), y: plot.Y(0) + 17, class: 'middle' }, v);
  for (const v of [2, 4, 6]) svg.add('text', { x: 13, y: plot.Y(v) + 5, class: 'end' }, v);
  const rod = plot.inside.add('path', { class: 'd heavy' }), sticks = [0, 1, 2].map(() => svg.add('path', { class: 'c heavy' })), feet = [0, 1, 2].map(() => svg.add('circle', { r: 4, class: 'd solid' }));
  const grips = [0, 1, 2].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);

  // ---- Right: the sheet is the floor. across goes along (-1, 0, 1), deep along (1, 1, 1), up along (1, -2, 1) ----
  const OX = 272, OY = 150, U = 16.5, LEAN = 0.34, FLAT = 0.44, TALL = 0.9;
  const see = ([p, q, r]) => { const a = (r - p) / Math.SQRT2, d = (p + q + r) / Math.sqrt(3), n = (p - 2 * q + r) / Math.sqrt(6); return [OX + (a + (d - 6) * LEAN * 0.5) * U, OY - ((d - 6) * FLAT - a * 0.1 + n * TALL) * U]; };
  const path = (list, end = '') => `M${list.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}${end}`;
  const on = (c, m) => [c, c + m, c + 2 * m], box = [[0, 0], [7, 0], [3.5, 3.5], [0, 3.5]];
  // All lines with heights from 0 to 7 at both ends.
  svg.add('path', { d: path([[0, 0, 0], [7, 3.5, 0], [7, 7, 7], [0, 3.5, 7]], 'Z'), class: 'd area', style: 'fill-opacity:.16' });
  const below = svg.add('path', { class: 'c heavy' }), arrows = [svg.arrow('a bold'), svg.arrow('a bold')];
  arrows[0].to(...see([0, 0, 0]), ...see([2, 2, 2]), 9);
  arrows[1].to(...see([0, 0, 0]), ...see([0, 2, 4]), 9);
  const COLUMNS = [[see([2, 2, 2])[0] - 32, see([2, 2, 2])[1] + 10, '(1, 1, 1)'], [see([0, 0, 0])[0] + 16, see([0, 0, 0])[1] + 21, '(0, 1, 2)']];
  for (const [x, y, text] of COLUMNS) svg.add('text', { x, y, class: 'a middle' }, text);
  const FAR = [[26, 5], [-26, 5], [24, -14], [-24, -14], [24, 26], [-24, 26], [0, -24], [0, 34]];
  /** The first place beside a point where no column has its name. half is how wide the name is. */
  const beside = (x, y, half, places, other) => { const all = places.map(([u, v]) => [x + u, y + v]), [nx, ny] = all.find(([u, v]) => v > 32 && v < H - 3 && u + half < W && COLUMNS.every(([p, q]) => Math.abs(p - u) > 29 + half || Math.abs(q - v) > 17) && (!other || Math.abs(other.x - u) > 16 || Math.abs(other.y - v) > 17)) ?? all[0]; return { x: nx, y: ny }; };
  svg.add('circle', { cx: see([0, 0, 0])[0], cy: see([0, 0, 0])[1], r: 3.5, class: 'dot' });
  const square = svg.add('path', { class: 'c' }), shadow = svg.add('circle', { r: 6, class: 'd solid' }), ball = svg.add('circle', { r: 6, class: 'b dot' });
  const names = { p: svg.add('text', { class: 'd strong middle' }, 'p'), b: svg.add('text', { class: 'b strong middle' }, 'b') };
  svg.add('text', { x: 96, y: 14, class: 'middle' }, 'three points');
  svg.add('text', { x: 272, y: 14, class: 'middle' }, 'one point in space');

  function draw() {
    const l = line(), [c, m] = fit(), e = left(), r = sum(), up = b[0] - 2 * b[1] + b[2] >= 0 ? -1 : 1;
    svg.set(rod, { d: `M${plot.X(-0.28)} ${plot.Y(c - 0.28 * m)}L${plot.X(2.3)} ${plot.Y(c + 2.3 * m)}` });
    b.forEach((v, k) => {
      const X = plot.X(k);
      svg.set(sticks[k], { d: `M${X} ${plot.Y(l[k])}L${X} ${plot.Y(v)}` });
      svg.show(sticks[k], Math.abs(e[k]) > 0.01);
      svg.set(feet[k], { cx: X, cy: plot.Y(l[k]) });
      for (const g of grips[k]) svg.set(g, { cx: X, cy: plot.Y(v) });
    });
    const [px, py] = see(l), [bx, by] = see(b);
    svg.set(below, { d: `M${px} ${py}L${bx} ${by}` });
    svg.set(shadow, { cx: px, cy: py });
    svg.set(ball, { cx: bx, cy: by });
    const size = 9 * -up;
    svg.show(square, Math.abs(by - py) > 16);
    svg.set(square, { d: `M${px + 9} ${py - 1}V${py - 1 - size}H${px}` });
    svg.show(names.p, r > 0.01);
    const p = beside(px, py, 6, up < 0 ? [[16, 14], [-16, 14], [-16, -4], [0, 24], [28, 20], ...FAR] : [[16, -5], [-16, -5], [-16, 14], [0, -14], [28, -10], ...FAR]);
    svg.set(names.p, p);
    svg.set(names.b, r > 0.01 ? beside(bx, by, 6, up < 0 ? [[-14, -3], [14, -3], [0, -12], [-16, 14], [16, 14], [0, 23], ...FAR] : [[-14, 12], [14, 12], [14, -2], [0, 22], [-14, -3], [0, -12], ...FAR], p) : beside(bx, by, 20, [[0, -13], [0, 23], [34, 5], [-34, 5]]), r > 0.01 ? 'b' : 'b = p');
  }
  stage.drawn(draw);
  const list = (v) => `(${v.map((n) => say(n, 1)).join(', ')})`;
  stage.numbers(() => `[b:b] = ${list(b)} | [d:p] ${line().every((v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-6) ? '=' : '≈'} ${list(line())} | [d:line] $y$ ${is(fit()[0])} ${fit()[1] < 0 ? '−' : '+'} ${say(Math.abs(fit()[1]))} · $x$ | [c:sum of squares] ${is(sum())}`);
  [0, 1, 2].forEach((k) => {
    const set = (v) => { b = b.map((o, i) => (i === k ? limit(Math.round(v), 0, TOP) : o)); };
    stage.handle({ at: () => [plot.X(k), plot.Y(b[k])], way: 'upright', to: (x, y) => set(plot.yAt(y)), axes: [{ label: `The height at ${k}`, min: 0, max: TOP, step: 1, get: () => b[k], set }] });
  });
  const go = (...v) => () => { b = v; stage.update(); };
  return {
    checks: {
      on: () => !stage.held && sum() < 1e-9,
      other: () => !stage.held && isLine(1, 2) && b[1] > 3,
      level: () => !stage.held && b[0] === b[2] && b[1] !== b[0],
    },
    solve: { on: go(2, 4, 6), other: go(0, 5, 4), level: go(3, 6, 3) },
  };
});
