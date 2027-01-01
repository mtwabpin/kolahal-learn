// A turning drum with a heavy spot. A finger puts a weight of the same mass somewhere else on it, until the two bearings are quiet.
visual('engineering-moving-balance', (stage) => {
  // Kilograms and meters: both masses are 50 g and sit 0.2 m from the axle. Places along the axle from its middle, the bearings at ±0.2 m.
  const MASS = 0.05, RADIUS = 0.2, BEARING = 0.2, SPOT = { angle: 120, z: -0.08 };
  let angle = 20, z = 0.1, speed = 50, turn = 0.25 - SPOT.angle / 360;
  const one = () => MASS * RADIUS * speed ** 2, rad = (d) => d * TAU / 360;
  /** What each bearing has to hold, as a vector that turns along: the forces add up to zero, and so do their moments around the other bearing. */
  function bearings() {
    const loads = [SPOT, { angle, z }].map((q) => ({ z: q.z, x: one() * Math.cos(rad(q.angle)), y: one() * Math.sin(rad(q.angle)) }));
    return [-1, 1].map((side) => { const share = (q) => (BEARING + side * q.z) / (2 * BEARING), x = -loads.reduce((s, q) => s + q.x * share(q), 0), y = -loads.reduce((s, q) => s + q.y * share(q), 0); return { x, y, size: Math.hypot(x, y) }; });
  }
  const rest = () => { const a = rad(SPOT.angle), b = rad(angle); return Math.hypot(Math.cos(a) + Math.cos(b), Math.sin(a) + Math.sin(b)); };

  const W = 360, H = 292, X = 84, Y = 128, R = 58, SX = 262, M = 360, D = 50, svg = stage.svg(W, H, 'A drum seen along its axle and from the side, with a heavy spot and a weight, and the forces on its bearings');
  svg.add('text', { x: X, y: 20, class: 'middle' }, 'along the axle');
  svg.add('text', { x: SX, y: 20, class: 'middle' }, 'from the side');
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'f area' });
  svg.add('circle', { cx: X, cy: Y, r: 5, class: 'f dot' });
  const pulls = ['c', 'a'].map((c) => svg.arrow(`${c} bold`)), sum = svg.arrow('e heavy');
  const at = (d, r = R) => [X + r * Math.cos(rad(d)), Y - r * Math.sin(rad(d))];
  const s0 = at(SPOT.angle);
  svg.add('circle', { cx: s0[0], cy: s0[1], r: 8, class: 'c dot' });
  const weight = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  // From the side: the drum, its axle, the two bearings.
  const px = (v) => SX + v * M;
  svg.add('path', { d: `M${px(-0.2) - 12} ${Y}H${px(0.2) + 12}`, class: 'f heavy' });
  svg.add('rect', { x: px(-0.125), y: Y - D, width: 0.25 * M, height: 2 * D, rx: 5, class: 'f area' });
  for (const v of [-0.2, 0.2]) svg.add('path', { d: `M${px(v)} ${Y + 5}l-9 15h18Z`, class: 'f bold' });
  const sides = ['c', 'a'].map((c) => ({ dot: svg.add('circle', { r: 8, class: `${c} dot` }), arrow: svg.arrow(`${c} bold`) }));
  const holds = [0, 1].map(() => svg.arrow('d heavy'));
  const names = [-0.2, 0.2].map((v, i) => svg.add('text', { x: px(v) + (i ? 18 : -18), y: 210, class: `d strong ${i ? 'end' : ''}` }));
  const slide = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })], GROUND = 232, track = svg.add('path', { d: `M${px(-0.1)} ${GROUND}H${px(0.1)}`, class: 'a' }), up = svg.add('path', { class: 'a dashed' });
  const state = svg.add('text', { x: W / 2, y: 282, class: 'strong middle' });

  /** Only what turns. */
  function spin() {
    const b = bearings(), f = (d) => Math.sin(rad(d) + turn * TAU), k = 0.3;
    [SPOT, { angle, z }].forEach((q, i) => {
      const s = f(q.angle), x = px(q.z), y = Y - D * s, l = one() * s * k;
      // What is behind the drum is drawn hollow.
      svg.set(sides[i].dot, { cx: x, cy: y, 'fill-opacity': Math.cos(rad(q.angle) + turn * TAU) < -0.2 ? 0.45 : 1 });
      if (Math.abs(l) > 4) sides[i].arrow.to(x, y - Math.sign(l) * 9, x, y - Math.sign(l) * 9 - l, 9); else sides[i].arrow.show(false);
    });
    b.forEach((q, i) => {
      const y = q.y * Math.cos(turn * TAU) + q.x * Math.sin(turn * TAU), l = y * k * 2, x = px(i ? 0.2 : -0.2);
      if (Math.abs(l) > 4) holds[i].to(x, Y - Math.sign(l) * 4, x, Y - Math.sign(l) * 4 - l, 12); else holds[i].show(false);
    });
  }
  const shakes = () => bearings().some((q) => q.size > 0.5);
  function draw() {
    const w = at(angle), l = one() * 0.3 + 12, out = (d, r) => at(d, R + r), b = bearings();
    pulls[0].to(...out(SPOT.angle, 9), ...out(SPOT.angle, 9 + Math.min(l, 32)), 9);
    pulls[1].to(...out(angle, 15), ...out(angle, 15 + Math.min(l, 32)), 9);
    for (const e of weight) svg.set(e, { cx: w[0], cy: w[1] });
    const a = rad(SPOT.angle), c = rad(angle), v = [Math.cos(a) + Math.cos(c), Math.sin(a) + Math.sin(c)];
    if (rest() > 0.03) sum.to(X, Y, X + v[0] * 24, Y - v[1] * 24, 11); else sum.show(false);
    for (const e of slide) svg.set(e, { cx: px(z), cy: GROUND });
    svg.set(up, { d: `M${px(z)} ${GROUND - 15}V${Y + D}` });
    b.forEach((q, i) => svg.set(names[i], {}, `${say(q.size, 0)} N`));
    svg.set(state, { class: `${shakes() ? 'c' : 'd'} strong middle` }, rest() > 0.03 ? 'One side is heavier' : shakes() ? 'Balanced at rest, but it wobbles' : 'Quiet');
    spin();
  }
  stage.drawn(draw);
  stage.motion((s) => { if (speed) { turn = (turn + s * speed / 90) % 1; spin(); } }, { held: false });
  stage.numbers(() => `[c:Heavy spot] and [a:weight]: ${say(one(), 0)} N each`);
  const go = (d) => { angle = (Math.round(d / 5) * 5 + 360) % 360; }, along = (v) => { z = limit(snap(v, 0.02), -0.1, 0.1); };
  stage.handle({ at: () => at(angle), to: (x, y) => go(Math.atan2(Y - y, x - X) * 360 / TAU), axes: [{ label: 'Angle of the weight', min: 0, max: 355, step: 5, get: () => angle, set: go, say: (v) => `${v}°` }] });
  stage.handle({ at: () => [px(z), GROUND], way: 'sideways', to: (x) => along((x - SX) / M), axes: [{ label: 'Place of the weight along the axle', min: -0.1, max: 0.1, step: 0.02, get: () => z, set: along, say: (v) => `${say(v * 100, 0)} cm` }] });
  stage.slider({ label: 'Angular speed', color: 'f', min: 0, max: 100, step: 10, get: () => speed, set: (v) => { speed = v; }, say: (v) => `${v} per second` });
  const even = () => rest() < 0.03, solve = (d, v, w) => () => { [angle, z, speed] = [d, v, w]; stage.update(); };
  return {
    checks: { still: () => even() && shakes(), faster: () => even() && shakes() && speed === 100, quiet: () => even() && Math.abs(z - SPOT.z) < 0.001 && speed > 0 },
    solve: { still: solve(300, 0.1, 50), faster: solve(300, 0.1, 100), quiet: solve(300, -0.08, 100) },
  };
});
