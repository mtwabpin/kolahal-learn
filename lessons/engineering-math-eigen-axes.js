// Principal axes: a crossed pair of axes is turned over a curve of second degree, and the equation is written in the turned coordinates u and v.
// Where the mixed term vanishes, the axes are those of the ellipse, and the two numbers left are the eigenvalues.
visual('engineering-math-eigen-axes', (stage) => {
  const W = 360, H = 324, U = 53, CX = 180, CY = 162, FAR = 138;
  // The symmetric matrix (p q; q s), the right side, and its principal angles in degrees with their eigenvalues.
  const ALL = [
    { m: [5, 2, 2], c: 6, main: Math.atan2(1, 2) * 360 / TAU },
    { m: [1, 2, 1], c: 3, main: 45 },
  ];
  let which = 0, turn = 0;
  const found = new Set(); // the places on the first curve where the mixed number was 0

  // ---- The numbers ----
  /** The three numbers of the equation in coordinates turned by [deg]: of u², uv and v². */
  function turned(deg = turn) {
    const a = deg * TAU / 360, c = Math.cos(a), s = Math.sin(a), [p, q, r] = ALL[which].m;
    return [p * c * c + 2 * q * c * s + r * s * s, 2 * ((r - p) * c * s + q * (c * c - s * s)), p * s * s - 2 * q * c * s + r * c * c].map((v) => round(v, 6));
  }
  const clean = () => Math.abs(turned()[1]) < 1e-4;
  const put = (deg, near) => {
    turn = ((deg % 180) + 180) % 180;
    for (const a of [ALL[which].main, ALL[which].main + 90]) if (Math.abs(turn - a) < near) turn = a;
  };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A curve around the middle, and two axes at a right angle that can be turned');
  const clip = svg.add('clipPath', { id: 'axes' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#axes)' });
  inside.add('path', { d: `M14 ${CY}H${W - 14}M${CX} 10V${H - 10}`, class: 'axis', style: 'stroke-opacity:.5' });
  svg.add('text', { x: W - 12, y: CY + 16, class: 'end' }, 'x');
  svg.add('text', { x: CX - 8, y: 20, class: 'end' }, 'y');
  const curve = inside.add('path', { class: 'e area heavy', style: 'fill-opacity:.15' });
  const way = (deg, r) => [CX + r * Math.cos(deg * TAU / 360), CY - r * Math.sin(deg * TAU / 360)];
  const arms = ['a', 'b'].map((c) => ({ arrow: svg.arrow(`${c} bold`), tail: svg.add('path', { class: `${c} dashed` }), ends: [0, 1].map(() => svg.add('circle', { r: 5, class: `${c} dot` })), name: svg.add('text', { class: `${c} strong middle` }, c === 'a' ? 'u' : 'v') }));
  const corner = svg.add('path', { class: 'f' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' });
  let shown = -1;
  /** The curve: an ellipse, or the two halves of a hyperbola. */
  function shape() {
    const { c, main } = ALL[which], [l1, , l2] = turned(main), a = main * TAU / 360, n = 72;
    const at = (u, v) => `${(CX + U * (u * Math.cos(a) - v * Math.sin(a))).toFixed(1)} ${(CY - U * (u * Math.sin(a) + v * Math.cos(a))).toFixed(1)}`;
    if (l2 > 0) return `M${Array.from({ length: n }, (_, i) => at(Math.sqrt(c / l1) * Math.cos(i / n * TAU), Math.sqrt(c / l2) * Math.sin(i / n * TAU))).join('L')}Z`;
    return [1, -1].map((s) => `M${Array.from({ length: 41 }, (_, i) => { const t = (i - 20) / 9; return at(s * Math.sqrt(c / l1) * Math.cosh(t), Math.sqrt(-c / l2) * Math.sinh(t)); }).join('L')}`).join('');
  }
  function draw() {
    if (shown !== which) { shown = which; svg.set(curve, { d: shape(), class: which ? 'e heavy' : 'e area heavy' }); }
    const k = turned();
    if (!which && clean() && !stage.held) found.add(turn > 90);
    arms.forEach(({ arrow, tail, ends, name }, i) => {
      const deg = turn + i * 90, r = i ? FAR - 8 : FAR, [x, y] = way(deg, r), [tx, ty] = way(deg, -r), [nx, ny] = way(deg - 9, r - 8);
      arrow.to(CX, CY, x, y);
      svg.set(tail, { d: `M${CX} ${CY}L${tx} ${ty}` });
      svg.set(name, { x: nx, y: ny + 5 });
      // Where this axis meets the curve: number · length² = the right side.
      const far = k[i * 2] > 0.02 ? Math.sqrt(ALL[which].c / k[i * 2]) * U : 1e3;
      ends.forEach((e, j) => { const [ex, ey] = way(deg, j ? -far : far); svg.show(e, far < 170); svg.set(e, { cx: ex, cy: ey }); });
    });
    const [ax, ay] = way(turn, 13), [bx, by] = way(turn + 45, 13 * Math.SQRT2), [dx, dy] = way(turn + 90, 13);
    svg.set(corner, { d: `M${ax} ${ay}L${bx} ${by}L${dx} ${dy}`, class: clean() ? 'd heavy' : 'f' });
    const [hx, hy] = way(turn, FAR);
    svg.set(halo, { cx: hx, cy: hy });
  }
  stage.drawn(draw);
  const sign = (v, color, rest, first) => {
    const n = round(Math.abs(v), 1), minus = v < 0 && n > 0;
    return `${minus ? '-' : first ? '' : '+'} \\${color}{${n}}${rest}`;
  };
  stage.numbers(() => { const k = turned(); return `$${sign(k[0], 'a', 'u^2', true)} ${sign(k[1], 'c', 'uv')} ${sign(k[2], 'b', 'v^2')} = ${ALL[which].c}$ | turned by ${say(turn, 0)}°`; });
  stage.handle({
    at: () => way(turn, FAR),
    to: (x, y) => {
      const deg = Math.atan2(CY - y, x - CX) * 360 / TAU;
      // The arrow goes half a turn, from the right over the top to the left. Below the middle it stays at the end it is nearer to.
      put(deg < 0 ? (deg < -90 ? 179.9 : 0) : Math.min(deg, 179.9), 3);
    },
    axes: [{ label: 'How far the axes are turned', min: 0, max: 180, step: 1, get: () => turn, set: (v) => put(Math.min(v, 179.9), 0.6), say: () => `${say(turn, 0)}°, mixed number ${say(turned()[1], 1)}` }],
  });
  stage.choice({ label: 'The curve', options: ['First curve', 'Second curve'], get: () => which, set: (k) => { if (k !== which) { which = k; turn = 90; } } });
  const go = (k, second) => () => { which = k; turn = ALL[k].main + (second ? 90 : 0); stage.update(); };
  return {
    checks: {
      clean: () => !stage.held && !which && clean(),
      other: () => !stage.held && !which && clean() && found.size === 2,
      open: () => !stage.held && which === 1 && clean(),
    },
    solve: { clean: go(0, false), other: () => go(0, !found.has(true))(), open: go(1, true) },
  };
});
