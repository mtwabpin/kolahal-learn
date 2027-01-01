// The slope of a curve that isn't a function: a circle, where x² and y² share 25 between them, and a loop that no formula y = … draws in one piece.
visual('math-rate-implicit', (stage) => {
  const W = 360, H = 318, BAR = [326, 292, 10];
  const rad = (d) => d * Math.PI / 180;
  // Each curve has a point for each angle, its slope there, and the angles where a finger can stop.
  const circle = {
    at: (d) => [5 * Math.cos(rad(d)), 5 * Math.sin(rad(d))], slope: ([x, y]) => (Math.abs(y) < 1e-9 ? Infinity : -x / y),
    stops: Array.from({ length: 73 }, (_, k) => k * 5 - 180), extra: [[3, 4], [4, 3]].flatMap(([a, b]) => [1, -1].flatMap((s) => [1, -1].map((t) => Math.atan2(s * b, t * a) * 180 / Math.PI))),
  };
  const loop = {
    at: (d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)), r = 6 * c * s / (c ** 3 + s ** 3); return [r * c, r * s]; },
    slope: ([x, y], d) => { if (d === 0) return 0; if (d === 90) return Infinity; const below = y * y - 2 * x; return Math.abs(below) < 1e-9 ? Infinity : (2 * y - x * x) / below; },
    stops: Array.from({ length: 47 }, (_, k) => k * 3 - 24), extra: [Math.atan(2 ** (1 / 3)), Math.atan(2 ** (-1 / 3))].map((a) => a * 180 / Math.PI),
  };
  const curves = [circle, loop].map((c) => ({ ...c, stops: [...c.stops, ...c.extra].sort((a, b) => a - b) }));
  let which = 0;
  const near = (list, d) => list.reduce((best, v, i) => (Math.abs(v - d) < Math.abs(list[best] - d) ? i : best), 0);
  const place = [near(curves[0].stops, 20), near(curves[1].stops, 24)];
  const now = () => curves[which], angle = () => now().stops[place[which]], point = () => now().at(angle()), slope = () => now().slope(point(), angle());
  // The x at which the slope was −0.75: the second task asks for the other point over or under it.
  let was = null;

  const svg = stage.svg(W, H, 'A curve with a point on it, and the tangent there');
  const planes = curves.map((c, i) => {
    const g = svg.group(), plot = stage.plot({ svg: g, x: i ? [-3, 4] : [-6, 6], y: i ? [-3, 4] : [-6, 6], box: [8, 8, 308, 308], xStep: i ? 1 : 3, yStep: i ? 1 : 3, xName: 'x', yName: 'y' });
    const from = i ? -40 : 0, to = i ? 130 : 360;
    plot.inside.add('path', { class: 'f heavy', d: Array.from({ length: 121 }, (_, k) => c.at(from + (to - from) * k / 120)).map(([x, y], k) => `${k ? 'L' : 'M'}${plot.X(x).toFixed(1)} ${plot.Y(y).toFixed(1)}`).join('') });
    return { g, plot };
  });
  const way = { x: svg.add('line', { class: 'a bold' }), y: svg.add('line', { class: 'b bold' }) }, tangent = svg.add('line', { class: 'e bold' });
  const names = { x: svg.add('text', { class: 'a strong middle' }, 'x'), y: svg.add('text', { class: 'b strong middle' }, 'y') };
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const shared = svg.group(), full = shared.add('text', { x: BAR[0] + 12, y: BAR[1] - 250 - 10, class: 'strong middle' }, '25');
  const share = { x: shared.add('rect', { x: BAR[0], width: 24, class: 'a area' }), y: shared.add('rect', { x: BAR[0], width: 24, class: 'b area' }) };
  const shareNames = { x: shared.add('text', { x: BAR[0] + 12, class: 'a strong middle', style: 'stroke:none' }, 'x²'), y: shared.add('text', { x: BAR[0] + 12, class: 'b strong middle', style: 'stroke:none' }, 'y²') };

  const where = () => { const [x, y] = point(), p = planes[which].plot; return [p.X(x), p.Y(y)]; };
  function draw() {
    const [x, y] = point(), p = planes[which].plot, [px, py] = where(), m = slope();
    planes.forEach(({ g }, i) => svg.show(g, i === which));
    svg.show(shared, which === 0);
    svg.set(way.x, { x1: p.X(0), x2: px, y1: py, y2: py });
    svg.set(way.y, { x1: px, x2: px, y1: p.Y(0), y2: py });
    const room = (v) => Math.abs(v) > 34;
    svg.show(names.x, room(px - p.X(0)));
    svg.show(names.y, room(py - p.Y(0)));
    svg.set(names.x, { x: (px + p.X(0)) / 2, y: py + (y < 0 && py < 290 ? 18 : -8) });
    svg.set(names.y, { x: px + (x < 0 ? -12 : 12), y: (py + p.Y(0)) / 2 + 5 });
    // The units of both axes are equal, so the slope is the slope in the picture too.
    const tilt = Math.atan(m), [dx, dy] = [74 * Math.cos(tilt), 74 * Math.sin(tilt)];
    svg.set(tangent, { x1: px - dx, y1: py + dy, x2: px + dx, y2: py - dy });
    for (const g of grip) svg.set(g, { cx: px, cy: py });
    if (which === 0) {
      const a = x * x * BAR[2], b = y * y * BAR[2];
      svg.set(share.x, { y: BAR[1] - a, height: a });
      svg.set(share.y, { y: BAR[1] - a - b, height: b });
      svg.set(shareNames.x, { y: BAR[1] - a / 2 + 5 });
      svg.set(shareNames.y, { y: BAR[1] - a - b / 2 + 5 });
      svg.show(shareNames.x, a > 22);
      svg.show(shareNames.y, b > 22);
    }
    if (which === 0 && Math.abs(m + 0.75) < 1e-6) was = x;
  }
  stage.drawn(draw);
  const crossing = () => which === 1 && (angle() === 0 || angle() === 90);
  stage.numbers(() => `[a:x] ${is(point()[0])} | [b:y] ${is(point()[1])} | ${crossing() ? 'two branches cross here' : Number.isFinite(slope()) ? `[e:slope] ${is(round(slope(), 6))}` : '[e:upright, no slope]'}`);
  stage.handle({
    at: where,
    // The stop nearest to the finger.
    to: (px, py) => {
      const p = planes[which].plot, far = (d) => { const [x, y] = now().at(d); return Math.hypot(p.X(x) - px, p.Y(y) - py); };
      place[which] = now().stops.reduce((best, d, i) => (far(d) < far(now().stops[best]) - 1e-9 ? i : best), 0);
    },
    axes: [{ label: 'Place on the curve', min: 0, max: 100, step: 1, get: () => place[which], set: (v) => { place[which] = limit(Math.round(v), 0, now().stops.length - 1); }, say: () => `x ${is(point()[0])}, y ${is(point()[1])}` }],
  });
  stage.choice({ label: 'Curve', options: ['$x^2 + y^2 = 25$', '$x^3 + y^3 = 6xy$'], get: () => which, set: (i) => { which = i; } });
  const go = (i, d) => () => { which = i; place[i] = near(curves[i].stops, d); stage.update(); };
  const has = (m) => which === 0 && Math.abs(slope() - m) < 1e-6;
  return {
    checks: {
      falls: () => has(-0.75),
      other: () => has(0.75) && was !== null && Math.abs(point()[0] - was) < 1e-6,
      level: () => which === 1 && !crossing() && Math.abs(slope()) < 1e-6,
    },
    solve: { falls: go(0, 53.13), other: () => go(0, was < 0 ? 126.87 : -53.13)(), level: go(1, 51.56) },
  };
});
