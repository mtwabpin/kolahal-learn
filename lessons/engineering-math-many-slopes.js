// A surface z = f(x, y) seen from above at a slant. A finger moves a point on it: two cuts go through it, one along x and one along y, and the
// plane that touches it there lies on both slopes.
visual('engineering-math-many-slopes', (stage) => {
  const W = 360, H = 300, PX = 68, PS = 22, PY = 50, PZ = 48, CX = 180, CY = 112, X0 = -1.3, X1 = 1.5, Y0 = -1, Y1 = 1.25; // beyond these the plane would leave the drawing
  let x = -0.1, y = -0.85;

  // ---- The numbers: a summit at (1, 0) and a pass at (-1, 0) ----
  const f = (a, b) => 0.4 * (3 * a - a ** 3) - 0.4 * b * b;
  const fx = (a) => 1.2 * (1 - a * a), fy = (b) => -0.8 * b;
  /** How far back the surface can be seen: behind this y it hides itself. */
  const back = (a) => limit((3050 - PS * PZ * fx(a)) / (0.8 * PX * PZ), 0, Y1);
  const put = (a, b, near) => {
    for (const s of [-1, 1]) if (Math.abs(a - s) < near) a = s;
    if (Math.abs(b) < near) b = 0;
    a = limit(a, X0, X1);
    [x, y] = [a, limit(b, Y0, back(a))];
  };

  // ---- The drawing ----
  const at = (a, b, z = f(a, b)) => [CX + a * PX + b * PS, CY - b * PY - z * PZ];
  const path = (list) => `M${list.map((p) => at(...p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'A curved surface seen at a slant, with a point on it, two cuts through the point and the plane that touches it there');
  // The surface from back to front: each strip hides what is behind it, and is darker where it goes down toward the viewer.
  const NX = 20, NY = 10;
  for (let j = NY - 1; j >= 0; j--) for (let i = 0; i < NX; i++) {
    const a = (k) => -2 + 4 * k / NX, b = (k) => -1.4 + 2.8 * k / NY, mid = a(i + 0.5), n = Math.hypot(fx(mid), fy(b(j + 0.5)), 1);
    const light = limit((0.55 * fx(mid) + 0.5 * fy(b(j + 0.5)) + 0.75) / n, 0, 1);
    svg.add('path', { d: `${path([[a(i), b(j)], [a(i + 1), b(j)], [a(i + 1), b(j + 1)], [a(i), b(j + 1)]])}Z`, class: 'f', style: `fill:color-mix(in srgb, var(--muted) ${Math.round(42 - 32 * light)}%, var(--card));stroke-width:.6;stroke-opacity:.5` });
  }
  const cuts = ['a', 'b'].map((c) => svg.add('path', { class: c, style: 'stroke-width:2;stroke-opacity:.9' }));
  const plane = svg.add('path', { class: 'd area', style: 'fill-opacity:.38' });
  const slopes = ['a', 'b'].map((c) => svg.add('path', { class: `${c} heavy`, style: 'stroke-width:5' }));
  const names = [['a', 'x'], ['b', 'y']].map(([c, t]) => svg.add('text', { class: `${c} strong middle` }, t));
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
  const along = (from, to, g) => Array.from({ length: 31 }, (_, k) => g(from + (to - from) * k / 30));
  function draw() {
    svg.set(cuts[0], { d: path(along(-2, 2, (a) => [a, y])) });
    svg.set(cuts[1], { d: path(along(-1.4, 1.4, (b) => [x, b])) });
    const z = f(x, y), [p, q] = [fx(x), fy(y)], flat = (dx, dy) => [x + dx, y + dy, z + p * dx + q * dy], DX = 0.62, DY = 0.62;
    svg.set(plane, { d: `${path([flat(-DX, -DY), flat(DX, -DY), flat(DX, DY), flat(-DX, DY)])}Z` });
    svg.set(slopes[0], { d: path([flat(-DX, 0), flat(DX, 0)]) });
    svg.set(slopes[1], { d: path([flat(0, -DY), flat(0, DY)]) });
    const [ax, ay] = at(...flat(DX + 0.15, 0)), [bx, by] = at(...flat(0, DY + 0.24));
    svg.set(names[0], { x: Math.min(ax + 2, W - 8), y: ay + 5 });
    svg.set(names[1], { x: bx + 2, y: by + 5 });
    const [gx, gy] = at(x, y);
    for (const e of [grip, halo]) svg.set(e, { cx: gx, cy: gy });
  }
  stage.drawn(draw);
  const word = (s) => (s ? `${is(s, 1).replace(/([=≈]) (?=\d)/, '$1 +')}` : '= 0');
  stage.numbers(() => `[a:Slope along x] ${word(round(fx(x), 3))} | [b:along y] ${word(round(fy(y), 3))}`);
  stage.handle({
    at: () => at(x, y),
    // From the finger back to x and y: the place of the surface that is drawn closest to it, on a coarse grid and then ever finer.
    to: (px, py) => {
      let best = [Infinity, 0, 0];
      const attempt = (a, b) => { const c = limit(a, X0, X1), d = limit(b, Y0, back(c)), [u, v] = at(c, d), far = Math.hypot(px - u, py - v); if (far < best[0] - 1e-9) best = [far, c, d]; };
      for (let i = -6; i <= 6; i++) for (let j = -5; j <= 5; j++) attempt(i * 0.3, j * 0.25);
      for (let step = 0.3; step > 0.002;) {
        const [far, a, b] = best;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) attempt(a + i * step, b + j * step);
        if (best[0] >= far - 1e-9) step /= 2;
      }
      put(best[1], best[2], 0.09);
    },
    axes: [
      { label: 'The point, along x', min: X0, max: X1, step: 0.1, get: () => x, set: (v) => put(v, y, 0.04), say: () => `slope ${say(fx(x), 1)}` },
      { label: 'The point, along y', min: Y0, max: Y1, step: 0.05, get: () => y, set: (v) => put(x, v, 0.02), say: () => `slope ${say(fy(y), 1)}` },
    ],
  });
  const go = (a, b) => () => { [x, y] = [a, b]; stage.update(); };
  return {
    checks: {
      one: () => !stage.held && Math.abs(x) === 1 && Math.abs(y) > 0.35,
      summit: () => !stage.held && x === 1 && y === 0,
      pass: () => !stage.held && x === -1 && y === 0,
    },
    solve: { one: go(1, -0.85), summit: go(1, 0), pass: go(-1, 0) },
  };
});
