// The nearest point of a line: a circle around b goes through the point that is pulled. What the circle covers of the line is nearer still,
// until it only touches the line: there the way from b stands square on it.
visual('engineering-math-least-nearest', (stage) => {
  const W = 360, H = 292, U = 34, CX = 92, CY = 208, A = [2, 1], GOALS = [{ name: 'b', v: [3, 4] }, { name: 'c', v: [5, 0] }];
  let which = 0, x = 0.5;
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const point = (k = x) => [A[0] * k, A[1] * k], left = () => GOALS[which].v.map((v, i) => v - point()[i]), far = () => Math.hypot(...left());
  const best = () => dot(A, GOALS[which].v) / dot(A, A), isBest = () => Math.abs(x - best()) < 1e-9;

  const see = ([p, q]) => [CX + p * U, CY - q * U], path = (...list) => `M${list.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'A line, a point beside it, and a circle around the point');
  const cut = svg.add('clipPath', { id: 'least-nearest' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const inside = svg.group({ 'clip-path': 'url(#least-nearest)' });
  for (let k = -3; k <= 8; k++) inside.add('path', { d: `M${CX + k * U} 0V${H}`, class: k ? 'grid' : 'axis' });
  for (let k = -3; k <= 6; k++) inside.add('path', { d: `M0 ${CY - k * U}H${W}`, class: k ? 'grid' : 'axis' });
  const ring = inside.add('circle', { class: 'd area', style: 'fill-opacity:.12' });
  inside.add('path', { d: path(point(-3), point(5)), class: 'a bold' });
  const near = svg.add('path', { class: 'd', style: 'stroke-width:8;stroke-opacity:.7' });
  const arrowA = svg.arrow('a heavy'), toGoal = svg.arrow('b heavy'), error = svg.add('path', { class: 'c heavy' }), square = svg.add('path', { class: 'c bold' });
  arrowA.to(CX, CY, ...see(A));
  const nameA = svg.add('text', { class: 'a strong middle' }, 'a');
  // The point that isn't chosen is there too, faint.
  const other = svg.add('circle', { r: 5, class: 'f' }), nameOther = svg.add('text', { class: 'f' });
  const goal = svg.add('circle', { r: 6, class: 'b dot' }), names = { goal: svg.add('text', { class: 'b strong' }), e: svg.add('text', { class: 'c strong middle' }), p: svg.add('text', { class: 'e strong middle' }) };
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const { name, v } = GOALS[which], p = point(), [gx, gy] = see(v), [px, py] = see(p), r = far(), up = which ? -1 : 1;
    svg.set(ring, { cx: gx, cy: gy, r: r * U });
    // From the point to its mirror image on the other side of the nearest one.
    svg.set(near, { d: path(p, point(2 * best() - x)) });
    svg.show(near, !isBest());
    toGoal.to(CX, CY, gx, gy);
    svg.set(goal, { cx: gx, cy: gy });
    const [ox, oy] = see(GOALS[1 - which].v);
    svg.set(other, { cx: ox, cy: oy });
    svg.set(nameOther, { x: ox + 11, y: oy + (which ? 0 : 18) }, GOALS[1 - which].name);
    svg.set(error, { d: path(p, v) });
    const s = 0.36, l = Math.sqrt(5), u = [A[0] / l * s, A[1] / l * s], n = [-u[1] * up, u[0] * up];
    svg.set(square, { d: path([p[0] - u[0], p[1] - u[1]], [p[0] - u[0] + n[0], p[1] - u[1] + n[1]], [p[0] + n[0], p[1] + n[1]]) });
    svg.show(square, isBest());
    svg.set(names.goal, { x: gx + 11, y: gy + (which ? 18 : 0) }, name);
    const [ex, ey] = left();
    const side = !which && Math.abs(x) < 0.3 ? -15 : 15; // Not on the name of a.
    svg.set(names.e, { x: (px + gx) / 2 + Math.abs(ey) / r * side, y: (py + gy) / 2 + (ey * ex > 0 ? 1 : -1) * Math.abs(ex) / r * side + 5 }, 'e');
    svg.set(names.p, { x: px + (which ? -8 : 10), y: py + (which ? -20 : 30) }, 'p');
    // On the other side of the line than the name of p.
    svg.set(nameA, { x: see(A)[0] + (which ? 4 : -6), y: see(A)[1] + (which ? 26 : -14) });
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: py });
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:p] = ${say(x)} · [a:a] = (${point().map((v) => say(v)).join(', ')}) | [c:length of e] ${is(far())} | [c:e] · [a:a] ${is(dot(left(), A))}`);
  const set = (v) => { x = limit(snap(v, 0.05), -1, 3); };
  stage.handle({
    at: () => see(point()), to: (px, py) => { const v = dot([(px - CX) / U, (CY - py) / U], A) / dot(A, A); set(Math.abs(v - best()) < 0.06 ? best() : Math.abs(v - 1.5) < 0.06 ? 1.5 : v); },
    axes: [{ label: 'How much of a', min: -1, max: 3, step: 0.05, get: () => x, set, say: () => `${say(x)}, distance ${say(far())}` }],
  });
  stage.choice({ label: 'The point beside the line', options: ['Point b', 'Point c'], get: () => which, set: (k) => { if (k !== which) { which = k; x = 0.5; } } });
  const go = (k, v) => () => { which = k; x = v; stage.update(); };
  return {
    checks: { below: () => !stage.held && !which && Math.abs(x - 1.5) < 0.01, best: () => !stage.held && !which && isBest() },
    solve: { below: go(0, 1.5), best: go(0, 2) },
  };
});
