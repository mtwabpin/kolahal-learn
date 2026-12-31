// The equilibrium constant: every mixture of two gases is a point. Put down anywhere, it slides to the same curve, and there
// the product squared over the reactant is always the same number. The flask beside it has the color of the mixture.
visual('chemistry-slides-to-k', (stage) => {
  // N₂O₄ ⇌ 2 NO₂ at 100 °C, in mol/L.
  const K = 0.21, MOST = 0.3, NEAR = 0.0015;
  let x = 0.21, y = 0.21, from = null, begun = [0.21, 0.21], rested = null, last = null;
  [x, y] = [0.21, 0.21];
  /** How far the reaction still has to go, in mol/L of N₂O₄: above 0 it falls apart, below 0 it forms. */
  const rest = (a = x, b = y) => { let [low, high] = [-b / 2, a]; for (let i = 0; i < 50; i++) { const m = (low + high) / 2; if ((b + 2 * m) ** 2 > K * (a - m)) high = m; else low = m; } return (low + high) / 2; };
  const still = () => Math.abs(rest()) < NEAR;
  function settle() { const d = rest(); x -= d; y += 2 * d; }
  // The first picture is a mixture at rest.
  settle();
  [begun, last] = [[x, y], [x, y]];
  const put = (a, b) => { x = limit(a, 0, MOST); y = limit(b, 0, MOST); if (x + y < 0.03) x = 0.03 - y; };

  const W = 360, H = 322, svg = stage.svg(W, H, 'A plane with a point for the mixture of two gases, a curve, and a flask with the color of the mixture');
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, MOST], box: [38, 14, 254, 286], xStep: 0.1, yStep: 0.1, xName: '', yName: '' });
  svg.add('text', { x: 146, y: 318, class: 'a middle' }, '[N₂O₄]');
  svg.add('text', { x: 46, y: 26, class: 'b' }, '[NO₂]');
  plot.curve((v) => Math.sqrt(K * v), 'd heavy');
  const way = plot.inside.add('line', { class: 'f dashed' }), arrow = svg.arrow('e bold');
  const start = svg.add('circle', { r: 5, class: 'f' }), halo = svg.add('circle', { r: 15, class: 'e halo' }), dot = svg.add('circle', { r: 9, class: 'e grip' });
  svg.add('text', { x: 312, y: 70, class: 'middle' }, 'the flask');
  const gas = svg.add('circle', { cx: 312, cy: 134, r: 38, class: 'b area plain' });
  svg.add('path', { d: 'M304 82V97A38 38 0 1 0 320 97V82', class: 'axis bold' });
  const said = [0, 1, 2].map((i) => svg.add('text', { x: 312, y: 200 + i * 19, class: 'middle' }));
  let motion = null;
  function draw() {
    if (stage.held) { if (!from) from = true; rested = null; } else if (from) { begun = [x, y]; from = null; }
    if (!stage.held && !still()) { if (stage.calm) settle(); else if (motion && !motion.on) motion.go(); }
    if (!stage.held && still() && !rested) rested = [x, y];
    const d = rest(), [X, Y] = [plot.X, plot.Y];
    for (const e of [dot, halo]) svg.set(e, { cx: X(x), cy: Y(y) });
    svg.set(way, { x1: X(x + 1), y1: Y(y - 2), x2: X(x - 1), y2: Y(y + 2) });
    svg.set(start, { cx: X(begun[0]), cy: Y(begun[1]) });
    svg.show(start, !stage.held && Math.hypot(begun[0] - x, begun[1] - y) > 0.012);
    const far = Math.abs(d) > 0.012;
    if (far) arrow.to(X(x - d * 0.3), Y(y + d * 0.6), X(x - d), Y(y + 2 * d)); else arrow.show(false);
    svg.set(gas, { style: `fill-opacity:${round(0.05 + y / MOST * 0.8, 2)}` });
    const text = still() ? ['at rest:', 'nothing', 'changes'] : d > 0 ? ['too little', 'NO₂: more', 'forms'] : ['too much', 'NO₂: some', 'goes back'];
    text.forEach((t, i) => svg.set(said[i], {}, t));
  }
  motion = stage.motion((s) => {
    const d = rest(), step = d * Math.min(1, s * 2.2);
    x -= step; y += 2 * step;
    if (still()) { settle(); motion.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  const Q = () => y * y / Math.max(x, 1e-4);
  stage.numbers(() => `$\\frac{\\b{[\\text{NO}_2]}^2}{\\a{[\\text{N}_2\\text{O}_4]}}$ ${Q() > 9.99 ? '> 10' : is(Q())} | [d:at rest]: 0.21`);
  // From a keyboard or a film each change is a start of its own.
  const by = (a, b) => { put(a, b); begun = [x, y]; rested = null; };
  stage.handle({
    at: () => [plot.X(x), plot.Y(y)], to: (px, py) => put(plot.xAt(px), plot.yAt(py)),
    axes: [{ label: 'Concentration of N₂O₄', min: 0, max: MOST, step: 0.01, get: () => x, set: (v) => by(v, y) }, { label: 'Concentration of NO₂', min: 0, max: MOST, step: 0.01, get: () => y, set: (v) => by(x, v) }],
  });
  const at = () => !stage.held && !!rested && still(), moved = () => Math.hypot(begun[0] - x, begun[1] - y);
  // A new place counts when it is away from the one where the task began.
  let before = null;
  const quiet = () => {
    if (!before && at()) before = [x, y];
    return at() && moved() < 0.012 && Math.hypot(before[0] - x, before[1] - y) > 0.04;
  };
  const go = (a, b) => () => { by(a, b); stage.update(); if (!still()) { settle(); rested = [x, y]; motion.rest(); stage.update(); } };
  return {
    checks: { clear: () => at() && begun[1] < 0.02 && begun[0] > 0.06, brown: () => at() && begun[0] < 0.02 && begun[1] > 0.06, quiet },
    solve: { clear: go(0.25, 0), brown: go(0, 0.28), quiet: go(0.25, Math.sqrt(K * 0.25)) },
    film: {
      clear: async (film) => { await film.move([plot.X(x), plot.Y(y)], [plot.X(0.25), plot.Y(0)], 1, (px, py) => put(plot.xAt(px), plot.yAt(py))); by(0.25, 0); stage.update(); await film.wait(2.4); },
      quiet: async (film) => { const to = [0.25, Math.sqrt(K * 0.25)]; await film.move([plot.X(x), plot.Y(y)], [plot.X(to[0]), plot.Y(to[1])], 1, (px, py) => put(plot.xAt(px), plot.yAt(py))); by(...to); stage.update(); await film.wait(1); },
      brown: async (film) => { await film.move([plot.X(x), plot.Y(y)], [plot.X(0), plot.Y(0.28)], 1, (px, py) => put(plot.xAt(px), plot.yAt(py))); by(0, 0.28); stage.update(); await film.wait(2.4); },
    },
  };
});
