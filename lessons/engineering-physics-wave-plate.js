// A plate that holds one part of the light back: the two parts of a swing, each with its wave, and the path they make together. The later wave is
// pulled by its crest, and the direction of the light that comes in by its end.
visual('engineering-physics-wave-plate', (stage) => {
  const W = 360, H = 232, X = 98, Y = 116, R = 78, FROM = 214, LONG = 100, ROWS = [64, 174], HIGH = 36, DEG = Math.PI / 180;
  // By how much of a wave the slow part is later, and the direction of the light that comes in, from the fast axis.
  let late = 0, angle = 30, t = 0.1;
  const fast = (time) => Math.cos(angle * DEG) * Math.cos(TAU * time), slow = (time) => Math.sin(angle * DEG) * Math.cos(TAU * (time - late));
  const svg = stage.svg(W, H, 'Left the path of the swing behind the plate, right its two parts as waves over time, one later than the other');
  svg.add('circle', { cx: X, cy: Y, r: R, class: 'grid' });
  svg.add('line', { x1: X - R - 12, x2: X + R + 12, y1: Y, y2: Y, class: 'a', style: 'stroke-opacity:.5' });
  svg.add('line', { x1: X, x2: X, y1: Y - R - 12, y2: Y + R + 12, class: 'd', style: 'stroke-opacity:.5' });
  svg.add('text', { x: X + R + 14, y: Y + 17, class: 'a end' }, 'fast');
  svg.add('text', { x: X - 6, y: 32, class: 'd end' }, 'slow');
  const into = svg.add('line', { class: 'f dashed bold' }), path = svg.add('path', { class: 'b bold' });
  const parts = [svg.add('line', { class: 'a heavy' }), svg.add('line', { class: 'd heavy' })], dot = svg.add('circle', { r: 7, class: 'b dot' });
  for (const y of ROWS) svg.add('line', { x1: FROM - 12, x2: W - 6, y1: y, y2: y, class: 'grid' });
  const first = svg.add('line', { x1: FROM, x2: FROM, y1: ROWS[0] - HIGH - 6, y2: ROWS[1] + HIGH + 6, class: 'f dashed' });
  const waves = [svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'd bold' })], now = [svg.add('circle', { r: 5, class: 'a dot' }), svg.add('circle', { r: 5, class: 'd dot' })];
  const delay = svg.add('line', { class: 'e heavy', y1: 119, y2: 119 }), text = svg.add('text', { y: 112, class: 'e strong' });
  svg.add('text', { x: W - 6, y: H - 4, class: 'end' }, 'time');
  const crest = [svg.add('circle', { r: 8, class: 'd grip' }), svg.add('circle', { r: 14, class: 'd halo' })], end = [svg.add('circle', { r: 8, class: 'f grip' }), svg.add('circle', { r: 14, class: 'f halo' })];

  const tip = () => [X + R * Math.cos(angle * DEG), Y - R * Math.sin(angle * DEG)], top = () => [FROM + late * LONG, ROWS[1] - HIGH * Math.sin(angle * DEG)];
  let known = '';
  function draw() {
    if (known !== `${late} ${angle}`) {
      known = `${late} ${angle}`;
      let d = '';
      for (let i = 0; i <= 60; i++) d += `${i ? 'L' : 'M'}${round(X + R * fast(i / 60), 1)} ${round(Y - R * slow(i / 60), 1)}`;
      svg.set(path, { d });
      [fast, slow].forEach((f, k) => {
        let w = '';
        for (let x = FROM - 12; x <= W - 6; x += 3) w += `${w ? 'L' : 'M'}${x} ${round(ROWS[k] - HIGH * f((x - FROM) / LONG), 1)}`;
        svg.set(waves[k], { d: w });
      });
      const [x, y] = tip(), [cx, cy] = top();
      svg.set(into, { x1: 2 * X - x, y1: 2 * Y - y, x2: x, y2: y });
      for (const e of end) svg.set(e, { cx: x, cy: y });
      for (const e of crest) svg.set(e, { cx, cy });
      svg.set(delay, { x1: FROM, x2: cx });
      svg.set(text, { x: FROM + 6 }, late ? `${say(late, 2)} wave later` : 'both at once');
    }
    const x = X + R * fast(t), y = Y - R * slow(t);
    svg.set(dot, { cx: x, cy: y });
    svg.set(parts[0], { x1: X, x2: x, y1: Y, y2: Y });
    svg.set(parts[1], { x1: X, x2: X, y1: Y, y2: y });
    [fast, slow].forEach((f, k) => svg.set(now[k], { cx: FROM + t * LONG, cy: ROWS[k] - HIGH * f(t) }));
  }
  svg.show(first, true);
  stage.drawn(draw);
  const is2 = (v, by = 0.015) => Math.abs(late - v) <= by;
  const form = () => {
    if (angle <= 1 || angle >= 89 || late < 0.004 || late > 0.996 || Math.abs(late - 0.5) < 0.004) return 'a line';
    return (is2(0.25) || is2(0.75)) && Math.abs(angle - 45) <= 2 ? 'a circle' : 'an ellipse';
  };
  stage.numbers(() => `Comes in at **${say(angle, 0)}°** | Goes out as **${form()}** | Quartz plate: ${late ? `≈ ${say(late * 0.589 / 0.0091, 0)}` : '0'} μm`);
  stage.motion((s) => { t = (t + s * 0.35) % 1; draw(); });
  const hold = (v) => { late = limit(snap(v, 0.01), 0, 1); }, point = (a) => { angle = limit(Math.round(a), 0, 90); };
  stage.handle({
    at: top, way: 'sideways',
    // The last bit goes by itself, to a quarter of a wave.
    to: (x) => { const v = (x - FROM) / LONG, q = Math.round(v * 4) / 4; hold(Math.abs(v - q) < 0.03 ? q : v); },
    axes: [{ label: 'How much later the slow part is, in waves', min: 0, max: 1, step: 0.01, get: () => late, set: hold }],
  });
  stage.handle({
    at: tip,
    to: (x, y) => { const a = Math.atan2(Math.max(0, Y - y), Math.max(0, x - X)) / DEG; point(Math.abs(a - 45) < 2 ? 45 : a); },
    axes: [{ label: 'The direction of the light that comes in, in degrees from the fast axis', min: 0, max: 90, step: 1, get: () => angle, set: point }],
  });
  const go = (v, a) => () => { hold(v); point(a); stage.update(); };
  return {
    checks: {
      circle: () => !stage.held && form() === 'a circle',
      line: () => !stage.held && is2(0.5, 0.001) && Math.abs(angle - 45) <= 2,
      // From 60° the light goes out 30° on the other side of the slow axis, and that is turned by 60° too.
      turned: () => !stage.held && is2(0.5, 0.001) && (Math.abs(angle - 30) <= 1 || Math.abs(angle - 60) <= 1),
    },
    solve: { circle: go(0.25, 45), line: go(0.5, 45), turned: go(0.5, 30) },
  };
});
