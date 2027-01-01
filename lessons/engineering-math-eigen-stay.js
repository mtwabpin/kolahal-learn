// An arrow v and its image Av. A finger turns v until the image lies on the same line: an eigenvector. The lines that were found stay in the picture.
visual('engineering-math-eigen-stay', (stage) => {
  const W = 360, H = 316, U = 46, CX = 180, CY = 158;
  // Two matrices by rows, each with its two lines that stay: [direction, factor].
  const ALL = [
    { name: 'A', m: [[1.5, 1], [0.5, 1]], stay: [[[2, 1], 2], [[-1, 1], 0.5]] },
    { name: 'B', m: [[0, 2], [1, 1]], stay: [[[1, 1], 2], [[-2, 1], -1]] },
  ];
  let which = 0, v = [0.32, 1.2];
  const found = [new Set(), new Set()];

  // ---- The numbers ----
  const image = ([x, y]) => ALL[which].m.map(([p, q]) => p * x + q * y);
  const angle = ([x, y]) => Math.atan2(y, x) * 360 / TAU;
  /** How far the line of an arrow is from a direction, in degrees: 0 to 90. */
  const off = (a, d) => Math.abs((((angle(a) - angle(d)) % 180) + 270) % 180 - 90);
  /** The line that v lies on, or -1. */
  const on = () => ALL[which].stay.findIndex(([d]) => off(v, d) < 0.01);
  /** Takes an arrow of a length that fits. Close to a line that stays, it is put exactly on it. */
  function put(x, y, near = 4) {
    const l = limit(Math.hypot(x, y) || 1, 0.85, 1.5);
    let a = Math.atan2(y, x);
    for (const [d] of ALL[which].stay) if (off([x, y], d) < near) { a = Math.atan2(d[1], d[0]); if (x * d[0] + y * d[1] < 0) a += TAU / 2; }
    v = [l * Math.cos(a), l * Math.sin(a)];
  }

  // ---- The drawing ----
  const at = ([x, y], k = 1) => [CX + x * U * k, CY - y * U * k];
  const svg = stage.svg(W, H, 'An arrow v and the arrow that a matrix makes of it, both from the middle');
  for (let k = -3; k <= 3; k++) {
    svg.add('path', { d: `M${CX + k * U} 0V${H}M0 ${CY + k * U}H${W}`, class: k ? 'grid' : 'axis' });
  }
  const lines = [0, 1].map(() => ({ line: svg.add('path', { class: 'd dashed bold' }), name: svg.add('text', { class: 'd strong middle' }) }));
  const arc = svg.add('path', { class: 'f bold' });
  const red = svg.arrow('c heavy'), blue = svg.arrow('a heavy');
  const halo = svg.add('circle', { r: 14, class: 'a halo' });
  const names = ['a', 'c'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  function draw() {
    const w = image(v), a = angle(v), b = angle(w), by = ((b - a) % 360 + 540) % 360 - 180, here = on();
    if (!stage.held && here >= 0) found[which].add(here);
    ALL[which].stay.forEach(([d, k], i) => {
      const { line, name } = lines[i], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], far = 210;
      for (const e of [line, name]) svg.show(e, found[which].has(i));
      svg.set(line, { d: `M${CX - u[0] * far} ${CY + u[1] * far}L${CX + u[0] * far} ${CY - u[1] * far}` });
      // At the end that the arrows leave free: to the left and below.
      const s = u[0] > 0 ? -1 : 1, px = CX + s * u[0] * 138, py = CY - s * u[1] * 138;
      svg.set(name, { x: px, y: py + (u[0] * u[1] > 0 ? 24 : -14) }, `λ = ${say(k)}`);
    });
    const [vx, vy] = at(v), [wx, wy] = at(w);
    blue.to(CX, CY, vx, vy);
    // On the same side and the same line, the red arrow would hide under the blue one: it lies beside it, a little.
    const same = here >= 0, l = Math.hypot(...v), shift = same ? 5 : 0, sx = shift * v[1] / l, sy = shift * v[0] / l;
    red.to(CX + sx, CY + sy, wx + sx, wy + sy);
    svg.set(halo, { cx: vx, cy: vy });
    // The angle from one to the other.
    const open = Math.abs(by) > 8 && Math.abs(by) < 179;
    svg.show(arc, open);
    if (open) {
      const r = 26, p = (deg) => [CX + r * Math.cos(deg * TAU / 360), CY - r * Math.sin(deg * TAU / 360)], [x1, y1] = p(a), [x2, y2] = p(b);
      svg.set(arc, { d: `M${x1} ${y1}A${r} ${r} 0 0 ${by > 0 ? 0 : 1} ${x2} ${y2}` });
    }
    // Names beside the tips, on the outer side of each.
    const side = same ? 1 : by > 0 ? -1 : 1;
    const beside = (x, y, [p, q], s) => { const n = Math.hypot(p, q); return { x: limit(x + (p * 6 - s * q * 22) / n, 14, W - 14), y: limit(y - (q * 6 + s * p * 22) / n + 5, 14, H - 6) }; };
    svg.set(names[0], beside(vx, vy, v, side), 'v');
    svg.set(names[1], beside(wx, wy, w, -side), `${ALL[which].name}v`);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const { m, name, stay } = ALL[which], here = on(), w = image(v), by = Math.abs(((angle(w) - angle(v)) % 360 + 540) % 360 - 180);
    const words = here >= 0 ? `[c:${name}v] = ${say(stay[here][1])} · [a:v]` : `turned by ${say(by, 0)}°, ${say(Math.hypot(...w) / Math.hypot(...v), 1)} times as long`;
    return `$${name} = \\matrix{${m[0].join(' & ')} \\\\ ${m[1].join(' & ')}}$ | ${words}`;
  });
  const whole = () => (angle(v) + 360) % 360;
  stage.handle({
    at: () => at(v), to: (x, y) => put((x - CX) / U, (CY - y) / U),
    axes: [
      { label: 'The direction of v', min: 0, max: 360, step: 1, get: whole, set: (d) => { const l = Math.hypot(...v), a = d * TAU / 360; put(l * Math.cos(a), l * Math.sin(a), 0.6); }, say: (d) => `${say(d, 0)}°${on() >= 0 ? ', the image lies on the same line' : ''}` },
      { label: 'The length of v', min: 0.85, max: 1.5, step: 0.05, get: () => Math.hypot(...v), set: (l) => { const k = l / Math.hypot(...v); put(v[0] * k, v[1] * k, 0.6); } },
    ],
  });
  stage.choice({ label: 'The matrix', options: ['Matrix A', 'Matrix B'], get: () => which, set: (k) => { which = k; put(...v, 0); } });
  const go = (k, d) => () => { which = k; put(...d); stage.update(); };
  const is_ = (k, i) => () => !stage.held && which === k && on() === i;
  return {
    checks: { longer: is_(0, 0), shorter: is_(0, 1), back: is_(1, 1) },
    solve: { longer: go(0, [1.1, 0.55]), shorter: go(0, [-0.85, 0.85]), back: go(1, [-1.2, 0.6]) },
  };
});
