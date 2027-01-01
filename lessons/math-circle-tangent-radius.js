// A tangent stands on the radius: a line through a point P of a circle is turned until it has no second point in common with it.
visual('math-circle-tangent-radius', (stage) => {
  const X = 180, Y = 152, CM = 20, R = 5, ARM = 95, MOST = 95; // the radius is 5 cm. The line is turned by a point ARM away from P
  let p = 300, raw = 22; // where P is, and how far the line is turned away from the radius, in degrees
  const rad = (d) => d * Math.PI / 180;
  /** The angle that is shown: it catches where the line only touches, and where it is 3 cm from the middle. */
  const TARGETS = [-90, 90, Math.asin(0.6) * 180 / Math.PI, -Math.asin(0.6) * 180 / Math.PI];
  const turn = () => TARGETS.find((t) => Math.abs(raw - t) < 1.6) ?? raw;
  const angle = () => { const t = Math.abs(turn()); return t > 90 ? 180 - t : t; }, away = () => R * Math.sin(rad(angle()));
  const touches = () => angle() === 90;
  const P = () => [X + R * CM * Math.cos(rad(p)), Y - R * CM * Math.sin(rad(p))];
  /** The direction of the line from P, as x and y of the drawing. */
  const way = () => { const a = rad(p + 180 + turn()); return [Math.cos(a), -Math.sin(a)]; };
  const on = (k) => { const [q, w] = [P(), way()]; return [q[0] + w[0] * k, q[1] + w[1] * k]; };

  const svg = stage.svg(360, 304, 'A circle with a point P on it, and a line through P that can be turned');
  svg.add('circle', { cx: X, cy: Y, r: R * CM, class: 'f bold' });
  const wedge = svg.add('path', { class: 'b area' }), gap = svg.add('line', { class: 'f dashed' }), second = svg.add('line', { class: 'a' });
  const radius = svg.add('line', { class: 'a bold' }), line = svg.add('line', { class: 'c bold' });
  svg.add('circle', { cx: X, cy: Y, r: 4, class: 'a solid' });
  const other = svg.add('circle', { r: 6, class: 'c dot' });
  const grip = (c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g.root; };
  const ends = [grip('e'), grip('c')];
  const names = ['M', 'P', 'Q'].map((t) => svg.add('text', { class: 'strong middle' }, t)), word = svg.add('text', { class: 'b strong middle' });
  const put = (e, x, y) => svg.set(e, { x: limit(x, 10, 350), y: limit(y, 14, 298) });
  stage.drawn(() => {
    const [px, py] = P(), [wx, wy] = way(), half = R * CM * Math.cos(rad(turn())), F = on(half), Q = on(2 * half), G = on(ARM), one = touches();
    // As far as the drawing goes.
    const [a, b] = [-1, 1].map((s) => on(s * Math.min(...[[px, wx * s, 356], [py, wy * s, 300]].map(([c, w, most]) => (Math.abs(w) < 1e-6 ? 999 : ((w > 0 ? most : 4) - c) / w)))));
    svg.set(line, { x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
    svg.set(radius, { x1: X, y1: Y, x2: px, y2: py });
    svg.set(second, { x1: X, y1: Y, x2: Q[0], y2: Q[1] });
    svg.set(gap, { x1: X, y1: Y, x2: F[0], y2: F[1] });
    for (const e of [second, gap, other]) svg.show(e, !one);
    svg.show(names[2], Math.abs(half) > 12); // nearer to P, its name would lie on the P
    svg.set(other, { cx: Q[0], cy: Q[1] });
    // The angle between the radius and the part of the line that goes into the circle. A right angle gets a square.
    const [rx, ry] = [(X - px) / (R * CM), (Y - py) / (R * CM)], s = half < -1e-9 ? -1 : 1, [lx, ly] = [wx * s, wy * s], k = one ? 16 : 34;
    const sweep = rx * ly - ry * lx > 0 ? 1 : 0, at = (ux, uy, l) => `${round(px + ux * l, 1)} ${round(py + uy * l, 1)}`;
    svg.set(wedge, { d: one ? `M${at(rx, ry, 0)}L${at(rx, ry, k)}L${at(rx + lx, ry + ly, k)}L${at(lx, ly, k)}Z` : `M${at(0, 0, 0)}L${at(rx, ry, k)}A${k} ${k} 0 0 ${sweep} ${at(lx, ly, k)}Z` });
    const [mx, my] = [rx + lx, ry + ly], m = Math.hypot(mx, my) || 1;
    put(word, px + mx / m * 52, py + my / m * 52 + 5);
    svg.set(word, {}, `${say(angle(), 0)}°`);
    const far = Math.hypot(F[0] - X, F[1] - Y), [fx, fy] = far > 1 ? [(F[0] - X) / far, (F[1] - Y) / far] : [wy, -wx];
    put(names[0], X - fx * 18, Y - fy * 18 + 5);
    put(names[1], X + (px - X) * 1.25, Y + (py - Y) * 1.25 + 5);
    put(names[2], X + (Q[0] - X) * 1.2, Y + (Q[1] - Y) * 1.2 + 5);
    [[px, py], G].forEach(([x, y], i) => svg.set(ends[i], { transform: `translate(${round(x, 1)} ${round(y, 1)})` }));
  });
  stage.numbers(() => `[a:radius 5 cm] | line to M: ${say(away(), 1)} cm | [c:${touches() ? '1 point' : '2 points'} in common]`);
  const heading = (x, y, [ox, oy]) => Math.atan2(oy - y, x - ox) * 180 / Math.PI, mod = (d) => ((d % 360) + 360) % 360;
  stage.handle({
    at: P, to: (x, y) => { const d = mod(heading(x, y, [X, Y])); p = Math.abs(d - 90) < 3 ? 90 : Math.round(d); },
    axes: [{ label: 'The point P on the circle, in degrees', min: 0, max: 359, step: 1, get: () => p, set: (v) => { p = v; } }],
  });
  stage.handle({
    at: () => on(ARM), to: (x, y) => { const d = mod(heading(x, y, P()) - p - 180); raw = limit(d > 180 ? d - 360 : d, -MOST, MOST); },
    axes: [{ label: 'The line, turned about P', min: -MOST, max: MOST, step: 1, get: () => raw, set: (v) => { raw = v; }, say: () => `${say(angle(), 0)}° to the radius` }],
  });
  const set = (q, t) => () => { [p, raw] = [q, t]; stage.update(); };
  return {
    checks: { three: () => Math.abs(away() - 3) < 1e-6, touch: touches, top: () => touches() && p === 90 },
    solve: { three: set(300, 37), touch: set(300, 90), top: set(90, 90) },
  };
});
