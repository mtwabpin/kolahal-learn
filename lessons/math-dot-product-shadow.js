// Light falls straight onto the line of b, and the arrow a throws a shadow on it. The dot product is the length of this
// shadow times the length of b. Pull both arrows.
visual('math-dot-product-shadow', (stage) => {
  const U = 28, OX = 166, OY = 156, X0 = -5, X1 = 6, Y0 = -4, Y1 = 5, NEAR = 2;
  let a = [1, 3], b = [4, 2];
  const dot = () => a[0] * b[0] + a[1] * b[1];
  const long = (v) => Math.hypot(...v);
  const shadow = () => dot() / long(b);
  const X = (x) => OX + x * U, Y = (y) => OY - y * U;

  const svg = stage.svg(360, 284, 'Two arrows from one point, and the shadow of the first on the line of the second');
  for (let x = X0; x <= X1; x++) svg.add('line', { x1: X(x), x2: X(x), y1: Y(Y0), y2: Y(Y1), class: 'grid' });
  for (let y = Y0; y <= Y1; y++) svg.add('line', { x1: X(X0), x2: X(X1), y1: Y(y), y2: Y(y), class: 'grid' });
  const g = svg.group();
  function arrow(v, name) {
    const [x2, y2] = [X(v[0]), Y(v[1])], l = long(v), [ux, uy] = [v[0] / l, -v[1] / l], [bx, by] = [x2 - ux * 13, y2 - uy * 13];
    g.add('circle', { cx: x2, cy: y2, r: 14, class: `${name} area`, style: 'stroke-opacity:.5' });
    g.add('line', { x1: OX, y1: OY, x2: bx, y2: by, class: `${name} bold` });
    g.add('path', { d: `M${x2} ${y2}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z`, class: `${name} solid plain` });
  }
  /** How far a line from the middle in a direction can go before it leaves the grid. */
  const reach = (u) => Math.min(...[0, 1].map((i) => (Math.abs(u[i]) < 1e-9 ? Infinity : (u[i] > 0 ? [X1, Y1][i] : [X0, Y0][i]) / u[i])));

  function draw() {
    g.clear();
    const u = b.map((v) => v / long(b)), s = shadow(), foot = u.map((v) => v * s), up = a.map((v, i) => v - foot[i]), high = long(up);
    const far = reach(u), back = reach(u.map((v) => -v)), color = s < 0 ? 'c' : 'd';
    g.add('line', { x1: X(-u[0] * back), y1: Y(-u[1] * back), x2: X(u[0] * far), y2: Y(u[1] * far), class: 'b dashed', style: 'stroke-opacity:.7' });
    // The rays that a stops, down to the line.
    const N = 7;
    if (high > 0.05) for (let i = 1; i <= N; i++) {
      const k = i / N;
      g.add('line', { x1: X(a[0] * k), y1: Y(a[1] * k), x2: X(foot[0] * k), y2: Y(foot[1] * k), class: 'f', style: `stroke-opacity:${i === N ? 1 : 0.45};stroke-width:1.2` });
    }
    if (Math.abs(s) > 0.02) g.add('line', { x1: OX, y1: OY, x2: X(foot[0]), y2: Y(foot[1]), class: color, style: 'stroke-width:13;stroke-opacity:.55;stroke-linecap:butt' });
    if (high > 0.7) {
      // The right angle, on the side of the middle, or of b when there is no shadow.
      const w = up.map((v) => v / high * 0.4), q = u.map((v) => v * 0.4 * (s > 0.02 ? -1 : 1)), p = [[0, 0].map((_, i) => foot[i] + q[i]), foot.map((v, i) => v + q[i] + w[i]), foot.map((v, i) => v + w[i])];
      g.add('path', { d: `M${p.map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}`, class: '' });
    }
    arrow(b, 'b');
    arrow(a, 'a');
    g.add('circle', { cx: OX, cy: OY, r: 4, class: 'dot' });
    for (const [v, name] of [[a, 'a'], [b, 'b']]) {
      // The letter beside the shaft: that of a away from its shadow, that of b away from a.
      const o = name === 'b' ? a : Math.abs(s) > 0.02 ? foot : b, l = long(v), side = v[0] * o[1] - v[1] * o[0] > 0 ? -1 : 1, k = Math.max(0.62, 1 - 0.8 / l);
      g.add('text', { x: X(v[0] * k - v[1] / l * side * 0.58), y: Y(v[1] * k + v[0] / l * side * 0.58) + 5, class: `${name} strong middle` }, name);
    }
  }
  stage.drawn(draw);
  const part = (n) => (n < 0 ? `(${n})` : n);
  stage.numbers(() => `$\\a{\\vec{a}} \\cdot \\b{\\vec{b}} = ${a[0]} \\cdot ${part(b[0])} + ${part(a[1])} \\cdot ${part(b[1])}$ = **${say(dot())}** | [${dot() < 0 ? 'c' : 'd'}:shadow] ${is(shadow())} | [b:length of b] ${is(long(b))}`);
  const put = (p, other) => {
    const v = [limit(Math.round(p[0]), X0, X1), limit(Math.round(p[1]), Y0, Y1)];
    // Never without a direction, and the two points far enough apart for a finger.
    return long(v) >= NEAR && Math.hypot(v[0] - other[0], v[1] - other[1]) >= NEAR ? v : null;
  };
  /** Whether the shadow of v on the line of w ends inside the drawing. */
  const seen = (v, w) => { const y = (v[0] * w[0] + v[1] * w[1]) / long(w) ** 2 * w[1]; return y > Y0 - 0.3 && y < Y1 + 0.3; };
  const setA = (p) => { const v = put(p, b); if (v && seen(v, b)) a = v; }, setB = (p) => { const v = put(p, a); if (v && seen(a, v)) b = v; };
  for (const [name, get, set] of [['a', () => a, setA], ['b', () => b, setB]]) {
    stage.handle({
      at: () => [X(get()[0]), Y(get()[1])], to: (x, y) => set([(x - OX) / U, (OY - y) / U]),
      axes: [
        { label: `${name}, across`, min: X0, max: X1, step: 1, get: () => get()[0], set: (v) => set([v, get()[1]]) },
        { label: `${name}, up`, min: Y0, max: Y1, step: 1, get: () => get()[1], set: (v) => set([get()[0], v]) },
      ],
    });
  }
  const go = (v) => () => { [a, b] = [v, [4, 2]]; stage.update(); };
  return {
    checks: { none: () => dot() === 0, behind: () => dot() < 0, twelve: () => dot() === 12 },
    solve: { none: go([-2, 4]), behind: go([-3, 2]), twelve: go([1, 4]) },
  };
});
