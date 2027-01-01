// Two tangents from one point: the point is pulled about outside a circle, and both tangents follow it.
visual('math-circle-two-tangents', (stage) => {
  const X = 124, Y = 150, CM = 15, R = 5, NEAR = 6.5, SQUARE = R * Math.SQRT2;
  let far = 11.5, up = 8; // how far P is from the middle in cm, and in which direction in degrees
  const rad = (d) => d * Math.PI / 180;
  /** The distance that is shown: it catches where the numbers are whole. */
  const d = () => [SQUARE, 10, 13].find((t) => Math.abs(far - t) < 0.12) ?? far;
  const tangent = () => Math.sqrt(d() ** 2 - R * R), atP = () => 2 * Math.asin(R / d()) * 180 / Math.PI;
  const at = (a, k) => [X + k * CM * Math.cos(rad(a)), Y - k * CM * Math.sin(rad(a))];
  /** As far out as the drawing has room in this direction. */
  const most = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return Math.min(c > 0 ? (328 - X) / CM / c : 99, c < 0 ? (X - 26) / CM / -c : 99, s ? 122 / CM / Math.abs(s) : 99); };

  const svg = stage.svg(360, 300, 'A circle and a point P outside it, with the two lines from P that touch the circle');
  svg.add('circle', { cx: X, cy: Y, r: R * CM, class: 'f bold' });
  const kite = svg.add('path', { class: 'e area plain' }), middle = svg.add('line', { class: 'f dashed' });
  const wedges = ['b', 'd'].map((c) => svg.add('path', { class: `${c} area` }));
  const radii = [0, 1].map(() => svg.add('line', { class: 'a bold' })), rights = [0, 1].map(() => svg.add('path', { class: 'f' }));
  const lines = [0, 1].map(() => svg.add('line', { class: 'c bold' })), dots = [0, 1].map(() => svg.add('circle', { r: 6, class: 'c dot' }));
  svg.add('circle', { cx: X, cy: Y, r: 4, class: 'a solid' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const names = ['A', 'B', 'P', 'M'].map((t) => svg.add('text', { class: 'strong middle' }, t));
  const angles = ['b', 'd'].map((c) => svg.add('text', { class: `${c} strong middle` })), long = [0, 1].map(() => svg.add('text', { class: 'c strong middle' }));
  const n = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  stage.drawn(() => {
    const half = Math.acos(R / d()) * 180 / Math.PI, P = at(up, d()), T = [at(up + half, R), at(up - half, R)], M = [X, Y];
    svg.set(kite, { d: `M${n(M)}L${n(T[0])}L${n(P)}L${n(T[1])}Z` });
    svg.set(middle, { x1: X, y1: Y, x2: P[0], y2: P[1] });
    const arc = (q, r, from, to) => { const e = (a) => [q[0] + r * Math.cos(rad(a)), q[1] - r * Math.sin(rad(a))]; return `M${n(q)}L${n(e(from))}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${n(e(to))}Z`; };
    svg.set(wedges[0], { d: arc(M, 24, up - half, up + half) });
    svg.set(wedges[1], { d: arc(P, 34, up + 180 - (90 - half), up + 180 + (90 - half)) });
    const near = d() < 9, [w, s] = [at(up, (near ? 31 : 44) / CM), at(up + 180, (near ? 31 : 58) / CM)], m = at(up + 180, 17 / CM);
    svg.set(names[3], { x: m[0], y: m[1] + 5 });
    svg.set(angles[0], { x: w[0], y: w[1] + 5 }, `${say(180 - atP(), 0)}°`);
    svg.set(angles[1], { x: P[0] + s[0] - X, y: P[1] + s[1] - Y + 5 }, `${say(atP(), 0)}°`);
    T.forEach((t, i) => {
      svg.set(radii[i], { x1: X, y1: Y, x2: t[0], y2: t[1] });
      svg.set(lines[i], { x1: P[0], y1: P[1], x2: t[0], y2: t[1] });
      svg.set(dots[i], { cx: t[0], cy: t[1] });
      const [ux, uy] = [(X - t[0]) / (R * CM), (Y - t[1]) / (R * CM)], l = tangent() * CM, [vx, vy] = [(P[0] - t[0]) / l, (P[1] - t[1]) / l], k = 13;
      svg.set(rights[i], { d: `M${n([t[0] + ux * k, t[1] + uy * k])}L${n([t[0] + (ux + vx) * k, t[1] + (uy + vy) * k])}L${n([t[0] + vx * k, t[1] + vy * k])}` });
      svg.set(names[i], { x: limit(t[0] - ux * 20, 10, 350), y: limit(t[1] - uy * 20 + 5, 14, 294) });
      // The length, outside beside the middle of its line.
      svg.set(long[i], { x: limit((P[0] + t[0]) / 2 - ux * 22, 20, 338), y: limit((P[1] + t[1]) / 2 - uy * 22 + 5, 14, 294) }, say(tangent(), 1));
    });
    const out = at(up, d() + 24 / CM);
    svg.set(names[2], { x: out[0], y: out[1] + 5 });
    for (const c of [halo, grip]) svg.set(c, { cx: P[0], cy: P[1] });
  });
  stage.numbers(() => `MP ${is(d(), 1)} cm | [c:PA ${is(tangent(), 1)} cm] | [c:PB ${is(tangent(), 1)} cm] | [d:${say(atP(), 0)}°] + [b:${say(180 - atP(), 0)}°] = 180°`);
  const place = (k, a) => { up = a; far = limit(k, NEAR, Math.max(NEAR, most(a))); };
  stage.handle({
    at: () => at(up, d()), to: (x, y) => place(Math.hypot(x - X, y - Y) / CM, Math.atan2(Y - y, x - X) * 180 / Math.PI),
    axes: [
      { label: 'How far P is from the middle, in cm', min: NEAR, max: 13.8, step: 0.1, get: () => far, set: (v) => place(v, up) },
      { label: 'The direction of P, in degrees', min: -180, max: 180, step: 2, get: () => up, set: (v) => place(far, v) },
    ],
  });
  const set = (k, a) => () => { place(k, a); stage.update(); };
  return {
    checks: { twelve: () => d() === 13, sixty: () => d() === 10, square: () => d() === SQUARE },
    solve: { twelve: set(13, 8), sixty: set(10, 30), square: set(SQUARE, 20) },
  };
});
