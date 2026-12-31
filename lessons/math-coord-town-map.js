// Distance and midpoint: two points on the map of a town. The way along the streets is one step sideways and one up or
// down, and the straight way is the long side of that right triangle.
visual('math-coord-town-map', (stage) => {
  const S = 27, LEFT = 28, TOP = 6, W = 360, H = 298, XS = 6, YS = 5; // the map goes from -6 to 6 and from -5 to 5
  const p = { A: [-4, -2], B: [2, 1] }, start = { A: [...p.A], B: [...p.B] };
  const X = (x) => LEFT + (x + XS) * S, Y = (y) => TOP + (YS - y) * S;
  const steps = () => [p.B[0] - p.A[0], p.B[1] - p.A[1]], far = () => Math.hypot(...steps()), middle = () => [0, 1].map((i) => (p.A[i] + p.B[i]) / 2);

  const svg = stage.svg(W, H, 'A town map with streets at whole numbers, two points A and B, and their middle M');
  // Blocks of houses, and the streets between them.
  for (let x = -XS; x < XS; x++) for (let y = -YS; y < YS; y++) svg.add('rect', { x: X(x) + 3, y: Y(y + 1) + 3, width: S - 6, height: S - 6, rx: 3, class: 'f area plain', style: 'fill-opacity:.13' });
  svg.add('path', { d: `M${X(-XS)} ${Y(0)}H${X(XS)}M${X(0)} ${Y(YS)}V${Y(-YS)}`, class: 'axis' });
  for (let x = -XS; x <= XS; x += 2) svg.add('text', { x: X(x), y: H - 5, class: 'middle' }, say(x));
  for (let y = -4; y <= 4; y += 2) svg.add('text', { x: LEFT - 6, y: Y(y) + 4, class: 'end' }, say(y));

  const feet = svg.add('path', { class: 'd dashed' });
  const across = svg.add('line', { class: 'a heavy' }), up = svg.add('line', { class: 'b heavy' }), straight = svg.add('line', { class: 'e bold' });
  const names = [svg.add('text', { class: 'a strong middle' }), svg.add('text', { class: 'b strong' })];
  const dot = svg.add('circle', { r: 6, class: 'd dot' }), m = svg.add('text', { class: 'd strong middle' }, 'M');
  const ends = Object.fromEntries(['A', 'B'].map((k) => [k, [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' }), svg.add('text', { class: 'e strong middle' }, k)]]));

  function draw() {
    const { A, B } = p, [dx, dy] = steps(), d = far(), [mx, my] = middle(), side = dx < 0 ? -1 : 1, rise = dy < 0 ? -1 : 1;
    svg.set(across, { x1: X(A[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(A[1]) });
    svg.set(up, { x1: X(B[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(B[1]) });
    svg.set(straight, { x1: X(A[0]), y1: Y(A[1]), x2: X(B[0]), y2: Y(B[1]) });
    // From M to the middle of each step.
    svg.set(feet, { d: dx && dy ? `M${X(mx)} ${Y(A[1])}V${Y(my)}H${X(B[0])}` : '' });
    svg.set(names[0], { x: X(mx), y: Y(A[1]) + (rise > 0 ? 19 : -9) }, dx && dy ? Math.abs(dx) : '');
    svg.set(names[1], { x: X(B[0]) + side * 9, y: Y(my) + 5, class: `b strong ${side < 0 ? 'end' : ''}` }, dx && dy ? Math.abs(dy) : '');
    svg.set(dot, { cx: X(mx), cy: Y(my) });
    // M is named on the side away from the two steps.
    svg.set(m, { x: X(mx) - side * Math.abs(dy) / d * 19, y: Y(my) - rise * Math.abs(dx) / d * 19 + 5 });
    for (const [k, sign] of [['A', -1], ['B', 1]]) {
      const [halo, grip, name] = ends[k], [x, y] = [X(p[k][0]), Y(p[k][1])];
      for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
      svg.set(name, { x: x + sign * dx / d * 24, y: y - sign * dy / d * 24 + 5 });
    }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [dx, dy] = steps().map(Math.abs), [mx, my] = middle();
    return `Streets: [a:${dx}] + [b:${dy}] = ${dx + dy} | [e:straight] ${is(far())} | [d:M] (${say(mx)}, ${say(my)})`;
  });
  // The two points stay 2 apart, so that a finger can always take either.
  const put = (k, x, y) => {
    const to = [limit(Math.round(x), -5, 5), limit(Math.round(y), -4, 4)], other = p[k === 'A' ? 'B' : 'A'];
    if (Math.hypot(to[0] - other[0], to[1] - other[1]) >= 2) p[k] = to;
  };
  for (const k of ['A', 'B']) {
    stage.handle({
      at: () => [X(p[k][0]), Y(p[k][1])], to: (x, y) => put(k, (x - LEFT) / S - XS, YS - (y - TOP) / S),
      axes: [{ label: `${k}: x`, min: -5, max: 5, step: 1, get: () => p[k][0], set: (v) => put(k, v, p[k][1]) }, { label: `${k}: y`, min: -4, max: 4, step: 1, get: () => p[k][1], set: (v) => put(k, p[k][0], v) }],
    });
  }
  const slanted = () => steps().every((v) => v !== 0), go = (A, B) => () => { Object.assign(p, { A, B }); stage.update(); };
  return {
    checks: {
      five: () => slanted() && far() === 5,
      middle: () => middle()[0] === 2 && middle()[1] === -1,
      ten: () => slanted() && far() === 10,
    },
    solve: { five: go(start.A, [0, 1]), middle: go([-1, 1], [5, -3]), ten: go([-4, -3], [4, 3]) },
  };
});
