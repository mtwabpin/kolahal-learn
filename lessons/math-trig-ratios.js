// The three ratios of a right triangle: one corner pulls its size, the other its angle.
visual('math-trig-ratios', (stage) => {
  const W = 360, H = 302, X = 44, Y = 260, UNIT = 18, TALL = 12.7, MOST = 12.5; // so that 45° fits at every size
  const rad = (d) => d * Math.PI / 180, START = Math.atan(3 / 4);
  // The angle in radians, and the length of the side beside it. The other two follow.
  let angle = START, near = 8;
  const far = () => near * Math.tan(angle), long = () => near / Math.cos(angle);
  const degrees = () => angle * 180 / Math.PI;

  /** Another size: the angle stays, so how large it can be depends on the angle. */
  function size(units) { near = limit(snap(units, 0.5), Math.ceil(6 / Math.tan(angle)) / 2, Math.floor(2 * Math.min(MOST, TALL / Math.tan(angle))) / 2); near = Math.max(near, 6); }
  /** Another angle, in whole degrees: the side beside it stays. */
  function turn(d) { angle = rad(limit(Math.round(d), Math.ceil(Math.atan(3 / near) * 180 / Math.PI), Math.floor(Math.min(64, Math.atan(TALL / near) * 180 / Math.PI)))); }

  const svg = stage.svg(W, H, 'A right triangle with the angle alpha at the left, and the lengths of its three sides');
  const inner = svg.add('path', { class: 'e area plain' });
  const start = svg.add('path', { d: `M${X} ${Y}H${X + 8 * UNIT}V${Y - 6 * UNIT}Z`, class: 'f dashed' });
  const square = svg.add('path', { class: 'f' }), arc = svg.add('path', { class: 'e bold' });
  const sides = { a: svg.add('line', { class: 'a heavy' }), c: svg.add('line', { class: 'c heavy' }), b: svg.add('line', { class: 'b heavy' }) };
  const words = { a: svg.add('text', { class: 'a strong middle' }), c: svg.add('text', { class: 'c strong' }), c2: svg.add('text', { class: 'c strong' }), b: svg.add('text', { class: 'b strong middle' }) };
  const alpha = svg.add('text', { class: 'e strong middle' }, 'α');
  const dots = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const names = ['C', 'B'].map((n) => svg.add('text', { class: 'strong middle' }, n));

  function draw() {
    const x = X + near * UNIT, y = Y - far() * UNIT, mx = (X + x) / 2, my = (Y + y) / 2, d = degrees();
    svg.set(inner, { d: `M${X} ${Y}H${x}V${y}Z` });
    svg.show(start, Math.abs(near - 8) > 0.1 || Math.abs(angle - START) > 0.01);
    svg.set(square, { d: `M${x - 14} ${Y}v-14h14` });
    svg.set(arc, { d: `M${X + 34} ${Y}A34 34 0 0 0 ${X + 34 * Math.cos(angle)} ${Y - 34 * Math.sin(angle)}` });
    svg.set(alpha, { x: X + 48 * Math.cos(angle / 2), y: Y - 48 * Math.sin(angle / 2) + 5 });
    svg.set(sides.a, { x1: X, y1: Y, x2: x, y2: Y });
    svg.set(sides.c, { x1: x, y1: Y, x2: x, y2: y });
    svg.set(sides.b, { x1: X, y1: Y, x2: x, y2: y });
    svg.set(words.a, { x: mx - 6, y: Y + 22 }, `adjacent ${say(near)}`);
    svg.set(words.c, { x: x + 10, y: my }, 'opposite');
    svg.set(words.c2, { x: x + 10, y: my + 18 }, say(far()));
    // Along the side, so that there is room for it at every angle.
    svg.set(words.b, { x: mx, y: my - 10, transform: `rotate(${-d} ${mx} ${my})` }, `hypotenuse ${say(long())}`);
    [[x, Y], [x, y]].forEach(([px, py], i) => dots[i].forEach((c) => svg.set(c, { cx: px, cy: py })));
    svg.set(names[0], { x, y: Y + 30 });
    svg.set(names[1], { x, y: y - 20 });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [o, a, h] = [far(), near, long()], one = (name, p, q) => `${name} α = ${p} / ${q} `;
    return [`**α ${is(degrees(), 0)}°**`,
      one('sin', `[c:${say(o)}]`, `[b:${say(h)}]`) + is(o / h),
      one('cos', `[a:${say(a)}]`, `[b:${say(h)}]`) + is(a / h),
      one('tan', `[c:${say(o)}]`, `[a:${say(a)}]`) + is(o / a)].join(' | ');
  });
  stage.handle({
    at: () => [X + near * UNIT, Y], to: (x) => size((x - X) / UNIT), way: 'sideways',
    axes: [{ label: 'Size: the adjacent side', min: 6, max: MOST, step: 0.5, get: () => near, set: size }],
  });
  stage.handle({
    at: () => [X + near * UNIT, Y - far() * UNIT], to: (x, y) => turn(Math.atan2(Y - y, near * UNIT) * 180 / Math.PI), way: 'upright',
    axes: [{ label: 'The angle alpha', min: 13, max: 64, step: 1, get: degrees, set: turn, say: (v) => `${say(v, 0)}°` }],
  });
  const set = (d, units) => () => { angle = d; near = units; stage.update(); };
  return {
    checks: { larger: () => near >= 12 && Math.abs(degrees() - 37) < 0.6, half: () => Math.abs(far() / long() - 0.5) < 0.001, equal: () => Math.abs(far() / near - 1) < 0.001 },
    solve: { larger: set(START, 12), half: set(rad(30), 12), equal: set(rad(45), 12) },
  };
});
