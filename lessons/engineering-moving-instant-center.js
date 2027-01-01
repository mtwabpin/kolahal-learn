// A railway wheel that rolls. A finger moves a point over it, and the arrow there is its velocity: always at a right angle to the line from where the wheel touches the rail.
visual('engineering-moving-instant-center', (stage) => {
  // The axle goes at 30 m/s. Places are in radii of the wheel from its axle, up is positive. The flange reaches below the rail.
  const AXLE = 30, FLANGE = 1.2;
  let x = 0.7, y = 0.3;
  /** Where the point is, never outside of the flange. */
  const point = () => { const l = Math.hypot(x, y), k = l > FLANGE ? FLANGE / l : 1; return [x * k, y * k]; };
  /** The velocity: forward with the axle, and around it with the same speed at the rim. */
  const velocity = ([a, b]) => [AXLE * (1 + b), -AXLE * a];

  const W = 360, H = 268, R = 82, X = 150, Y = 126, RAIL = Y + R, K = 1.6, svg = stage.svg(W, H, 'A railway wheel on a rail, with the velocity of one of its points');
  svg.add('rect', { x: 6, y: RAIL, width: 348, height: 30, class: 'f area plain' });
  svg.add('path', { d: `M6 ${RAIL}H354`, class: 'f bold' });
  svg.add('text', { x: 12, y: RAIL + 20 }, 'rail');
  svg.add('circle', { cx: X, cy: Y, r: R * FLANGE, class: 'f area' });
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'f bold', style: 'fill:var(--card);fill-opacity:.55' });
  const at = ([a, b]) => [X + a * R, Y - b * R];
  // A few other points, faint, for the whole picture.
  const field = [];
  for (const r of [0.55, 1]) for (let k = 0; k < (r < 1 ? 6 : 10); k++) { const t = k * TAU / (r < 1 ? 6 : 10) + TAU / 4; field.push([r * Math.cos(t), r * Math.sin(t)]); }
  field.push([0, 0]);
  for (const p of field) { const [a, b] = at(p), [u, v] = velocity(p); if (Math.hypot(u, v) > 2) svg.arrow('f').to(a, b, a + u * 0.5, b - v * 0.5, 6); }
  svg.add('circle', { cx: X, cy: Y, r: 5, class: 'f dot' });
  const arm = svg.add('path', { class: 'e bold dashed' }), corner = svg.add('path', { class: 'e' }), arrow = svg.arrow('a heavy');
  svg.add('circle', { cx: X, cy: RAIL, r: 6, class: 'e dot' });
  const speed = svg.add('text', { class: 'a strong middle' });
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];

  function draw() {
    const p = point(), [a, b] = at(p), [u, v] = velocity(p), s = Math.hypot(u, v), far = Math.hypot(a - X, b - RAIL);
    svg.set(arm, { d: `M${X} ${RAIL}L${round(a, 1)} ${round(b, 1)}` });
    const tip = [a + u * K, b - v * K];
    // It begins beside the point, so that a short one can be seen too.
    const from = s > 1 ? [a + u / s * 11, b - v / s * 11] : [a, b];
    for (const k of [0, 1]) tip[k] += from[k] - [a, b][k];
    if (s > 1) arrow.to(...from, ...tip, 13); else arrow.show(false);
    // The small square that says "a right angle".
    svg.show(corner, far > 50 && s > 12);
    if (far > 50) { const e = [(X - a) / far * 20, (RAIL - b) / far * 20], f = [u / (s || 1) * 20, -v / (s || 1) * 20]; svg.set(corner, { d: `M${round(a + e[0], 1)} ${round(b + e[1], 1)}l${round(f[0], 1)} ${round(f[1], 1)}l${round(-e[0], 1)} ${round(-e[1], 1)}` }); }
    const wide = s > 1 ? 30 : 0;
    svg.set(speed, { x: limit(s > 1 ? tip[0] + u / s * wide : a + 46, 30, 328), y: limit(s > 1 ? tip[1] - v / s * 16 + 5 : b - 18, 14, H - 6) }, `${say(s, 0)} m/s`);
    for (const e of grip) svg.set(e, { cx: a, cy: b });
  }
  stage.drawn(draw);
  const far = () => { const [a, b] = point(); return Math.hypot(a, b + 1); };
  stage.numbers(() => `From the contact ${is(far(), 2)} radii | [a:speed] ${is(Math.hypot(...velocity(point())), 0)} m/s${velocity(point())[0] < -0.5 ? ', backward' : ''}`);
  const axis = (label, get, set) => ({ label, min: -FLANGE, max: FLANGE, step: 0.05, get, set, say: (v) => `${say(v)} radii` });
  stage.handle({
    at: () => at(point()), to: (px, py) => { [x, y] = [snap((px - X) / R, 0.05), snap((Y - py) / R, 0.05)]; if (Math.hypot(x, y + 1) < 0.08) [x, y] = [0, -1]; },
    axes: [axis('Sideways from the axle', () => x, (v) => { x = v; }), axis('Above the axle', () => y, (v) => { y = v; })],
  });
  const solve = (a, b) => () => { [x, y] = [a, b]; stage.update(); }, tread = () => Math.hypot(...point()) <= 1.02;
  return {
    checks: { twice: () => tread() && far() > 1.98, still: () => far() < 0.03, back: () => velocity(point())[0] < -3.5 },
    solve: { twice: solve(0, 1), still: solve(0, -1), back: solve(0, -1.2) },
  };
});
