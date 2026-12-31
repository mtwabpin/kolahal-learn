// Learned by heart: a curve that may bend more and more goes through every point it was made from, and is further off for new ones.
visual('programming-ml-by-heart', (stage) => {
  const W = 360, H = 290, RING = 4;
  // Liters of water in a week, and kilograms of strawberries. Made up: a smooth hill with chance on top.
  const OLD = [[0.5, 0.9], [1.5, 2.5], [2.3, 2.8], [3.3, 3.2], [4.7, 5.4], [5.4, 4.3], [6.7, 4.7], [7.6, 4], [8.6, 2.4], [9.8, 2.3]];
  const NEW = [[0.6, 0.6], [1.8, 1.9], [2.5, 3.5], [3.5, 4.3], [4.4, 4], [5.3, 3.8], [6.5, 4.9], [7.2, 4.1], [8.3, 3.6], [9.3, 2.6]];
  const AT = OLD[RING][1];
  let degree = 1, fresh = false, pulled = AT; // fresh: whether the new plants are shown. pulled: the height of the point with a ring
  const given = (h = pulled) => OLD.map(([x, y], i) => [x, i === RING ? h : y]);
  /** The powers up to [d], in a form that keeps the sums exact enough (Chebyshev's). */
  function terms(x, d) { const u = x / 5 - 1, t = [1, u]; for (let k = 2; k <= d; k++) t[k] = 2 * u * t[k - 1] - t[k - 2]; return t.slice(0, d + 1); }
  /** The curve of degree [d] with the smallest squares, by solving its equations. */
  function fit(points, d) {
    const n = d + 1, a = Array.from({ length: n }, () => new Array(n + 1).fill(0));
    for (const [x, y] of points) { const t = terms(x, d); for (let i = 0; i < n; i++) { for (let k = 0; k < n; k++) a[i][k] += t[i] * t[k]; a[i][n] += t[i] * y; } }
    for (let i = 0; i < n; i++) {
      let best = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(a[k][i]) > Math.abs(a[best][i])) best = k;
      [a[i], a[best]] = [a[best], a[i]];
      for (let k = 0; k < n; k++) if (k !== i) { const f = a[k][i] / a[i][i]; for (let q = i; q <= n; q++) a[k][q] -= f * a[i][q]; }
    }
    return (x) => terms(x, d).reduce((s, t, i) => s + t * a[i][n] / a[i][i], 0);
  }
  const off = (f, points) => points.reduce((s, [x, y]) => s + Math.abs(f(x) - y), 0) / points.length;
  const oldError = () => off(fit(given(), degree), given()), newError = (d = degree) => off(fit(given(), d), NEW);
  const best = () => Math.min(...Array.from({ length: 9 }, (_, i) => newError(i + 1)));

  const svg = stage.svg(W, H, 'Ten plants as points, how much water they got and how much they bore, and a curve that was made from them');
  const p = stage.plot({ svg, x: [0, 10], y: [0, 7], box: [30, 10, 350, H - 28], xStep: 2, yStep: 2 });
  svg.add('text', { x: 350, y: H - 34, class: 'end' }, 'liters of water in a week');
  svg.add('text', { x: 37, y: 20 }, 'kg of strawberries');
  const ghost = p.curve(() => 0, 'f dashed'), curve = p.curve(() => 0, 'e heavy'), gaps = p.inside.add('path', { class: 'c bold' }), spots = svg.group();
  stage.drawn(() => {
    const f = fit(given(), degree);
    curve.redo(f);
    svg.show(ghost.e, Math.abs(pulled - AT) > 0.05);
    ghost.redo(fit(given(AT), degree));
    svg.set(gaps, { d: (fresh ? NEW : given()).map(([x, y]) => `M${p.X(x)} ${p.Y(y)}V${round(limit(p.Y(f(x)), -40, H + 40), 1)}`).join('') });
    spots.clear();
    given().forEach(([x, y], i) => spots.add('circle', { cx: p.X(x), cy: p.Y(y), r: i === RING ? 8 : 6, class: i === RING ? 'a grip' : 'a dot', style: fresh && i !== RING ? 'opacity:.4' : null }));
    spots.add('circle', { cx: p.X(OLD[RING][0]), cy: p.Y(pulled), r: 14, class: 'a halo' });
    if (fresh) for (const [x, y] of NEW) spots.add('path', { d: `M${p.X(x)} ${p.Y(y) - 8}l8 8l-8 8l-8 -8Z`, class: 'b dot' });
  });
  stage.handle({
    at: () => [p.X(OLD[RING][0]), p.Y(pulled)], way: 'upright', to: (x, y) => { pulled = limit(snap(p.yAt(y), 0.1), 1, 6.4); },
    axes: [{ label: 'The harvest of the fifth plant', min: 1, max: 6.4, step: 0.1, get: () => pulled, set: (v) => { pulled = v; }, say: (v) => `${say(v)} kg` }],
  });
  stage.numbers(() => `Off on average, [a:known plants]: ${is(oldError())} kg${fresh ? ` | [b:new plants]: ${is(newError())} kg` : ''}`);
  stage.stepper({ label: 'Degree', min: 1, max: 9, get: () => degree, set: (v) => { degree = v; } });
  stage.choice({ label: 'Which plants', options: ['Known plants', 'New plants too'], get: () => (fresh ? 1 : 0), set: (i) => { fresh = i === 1; } });
  const set = (d, n, h = AT) => () => { [degree, fresh, pulled] = [d, n, h]; stage.update(); };
  return {
    checks: { all: () => degree === 9, fresh: () => fresh && degree > 1 && newError() < best() + 0.02 && Math.abs(pulled - AT) < 0.35, swing: () => degree === 9 && AT - pulled > 1 },
    solve: { all: set(9, false), fresh: set(2, true), swing: set(9, true, 3.4) },
  };
});
