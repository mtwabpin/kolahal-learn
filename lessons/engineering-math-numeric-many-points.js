// A curve through measured points: one polynomial through all of them, with the points evenly spaced or closer together toward the ends, or pieces that are
// joined smoothly. The middle point can be pulled up and down, to see how far a change of one value reaches.
visual('engineering-math-numeric-many-points', (stage) => {
  const W = 360, H = 304, KINDS = ['Even', 'Dense ends', 'Pieces'];
  const now = { half: 2, kind: 0, pull: 0 }; // 2 · half + 1 points

  // ---- The numbers ----
  const truth = (x) => 1 / (1 + 25 * x * x);
  const count = () => 2 * now.half + 1;
  const places = () => Array.from({ length: count() }, (_, i) => (i === now.half ? 0 : now.kind === 1 ? -Math.cos((2 * i + 1) * Math.PI / 2 / count()) : -1 + i / now.half));
  const values = (xs) => xs.map((x, i) => truth(x) + (i === now.half ? now.pull : 0));
  /** The one polynomial of the lowest degree through all points, in Lagrange's form with weights. */
  function polynomial(xs, ys) {
    const w = xs.map((x, i) => 1 / xs.reduce((p, z, j) => (i === j ? p : p * (x - z)), 1));
    return (x) => { let a = 0, b = 0; for (let i = 0; i < xs.length; i++) { const d = x - xs[i]; if (Math.abs(d) < 1e-12) return ys[i]; a += w[i] / d * ys[i]; b += w[i] / d; } return a / b; };
  }
  /** A cubic between each two neighbors, joined with the same slope and the same bend, and without a bend at both ends: a natural spline. Even spacing. */
  function pieces(xs, ys) {
    const n = xs.length - 1, h = xs[1] - xs[0], c = [0], d = [0], m = Array(n + 1).fill(0);
    for (let i = 1; i < n; i++) { const q = 4 - c[i - 1]; c[i] = 1 / q; d[i] = (6 * (ys[i + 1] - 2 * ys[i] + ys[i - 1]) / h / h - d[i - 1]) / q; }
    for (let i = n - 1; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1];
    return (x) => { const i = limit(Math.floor((x - xs[0]) / h), 0, n - 1), a = (xs[i + 1] - x) / h, b = 1 - a; return a * ys[i] + b * ys[i + 1] + ((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h * h / 6; };
  }
  const fitted = () => { const xs = places(); return (now.kind === 2 ? pieces : polynomial)(xs, values(xs)); };
  /** The largest distance from the true curve between the ends. */
  const off = () => { const f = fitted(); let most = 0; for (let i = 0; i <= 1000; i++) { const x = -1 + i / 500; most = Math.max(most, Math.abs(f(x) - truth(x))); } return most; };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A smooth hump, points on it, and the calculated curve through the points');
  const plot = stage.plot({ svg, x: [-1.06, 1.06], y: [-1.1, 2.1], box: [34, 8, 350, 296], xStep: 0.5, yStep: 1, numbers: false });
  for (const v of [-1, 1, 2]) svg.add('text', { x: 26, y: plot.Y(v) + 5, class: 'end' }, say(v));
  svg.add('text', { x: 26, y: plot.Y(0) + 5, class: 'end' }, '0');
  plot.curve(truth, 'd heavy dashed', -1, 1);
  const curve = plot.curve(truth, 'a bold', -1, 1);
  const dots = Array.from({ length: 15 }, () => svg.add('circle', { r: 5, class: 'b dot' }));
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  function draw() {
    const xs = places(), ys = values(xs);
    curve.redo(fitted(), -1, 1);
    dots.forEach((d, i) => { svg.show(d, i < xs.length && i !== now.half); if (i < xs.length) svg.set(d, { cx: plot.X(xs[i]), cy: plot.Y(ys[i]) }); });
    for (const c of [halo, grip]) svg.set(c, { cx: plot.X(0), cy: plot.Y(1 + now.pull) });
  }
  stage.drawn(draw);
  stage.numbers(() => `${count()} points | ${now.kind === 2 ? `${count() - 1} pieces` : `degree ${count() - 1}`} | ${now.pull ? `middle moved by ${say(now.pull, 1)}` : `[a:off by] up to ${say(off(), off() < 0.1 ? 3 : 2)}`}`);
  stage.handle({
    at: () => [plot.X(0), plot.Y(1 + now.pull)], way: 'upright', to: (x, y) => { now.pull = limit(round(plot.yAt(y) - 1, 1), -0.8, 0.8); },
    axes: [{ label: 'The middle point', min: -0.8, max: 0.8, step: 0.1, get: () => now.pull, set: (v) => { now.pull = round(v, 1); }, say: (v) => `moved by ${say(v, 1)}` }],
  });
  stage.stepper({ label: 'Points', color: 'b', min: 1, max: 7, step: 1, get: () => now.half, set: (v) => { now.half = v; now.pull = 0; }, say: (v) => String(2 * v + 1) });
  stage.choice({ label: 'Where the points are, and what joins them', options: KINDS, get: () => now.kind, set: (k) => { now.kind = k; now.pull = 0; } });
  const go = (half, kind, pull) => () => { Object.assign(now, { half, kind, pull }); stage.update(); };
  return {
    checks: {
      wild: () => !stage.held && now.kind === 0 && !now.pull && off() > 1.5,
      dense: () => !stage.held && now.kind === 1 && !now.pull && now.half >= 5,
      push: () => !stage.held && now.kind === 0 && now.half >= 5 && Math.abs(now.pull) >= 0.1,
      local: () => !stage.held && now.kind === 2 && now.half >= 5 && Math.abs(now.pull) >= 0.3,
    },
    solve: { wild: go(5, 0, 0), dense: go(5, 1, 0), push: go(5, 0, 0.2), local: go(5, 2, 0.4) },
  };
});
