// Newton's rings: a lens lies on a glass plate, under yellow light. Above the rings as they are seen from above, below a cut through lens and plate.
visual('engineering-physics-interference-rings', (stage) => {
  // The wave in micrometers, the radius of the lens's curve in meters, so that a gap is r²/2R in micrometers with r in millimeters.
  // The rings are yellow in every theme, as the light of a sodium lamp is.
  const WAVE = 0.589, CURVE = 1, SEEN = 3.2;
  let r = 0.9, lift = 0;
  const gap = (x) => x * x / (2 * CURVE) + lift, order = (x) => 2 * gap(x) / WAVE, light = (x) => Math.sin(Math.PI * order(x)) ** 2;

  const W = 360, H = 322, X = W / 2, Y = 104, MM = 30, BIG = SEEN * MM, GLASS = 300, TALL = 12, svg = stage.svg(W, H, 'Dark and bright rings around a dark spot, and below them a lens that lies on a glass plate');
  // As many stops as needed for the finest rings: even in r², because the rings are.
  const STOPS = 190, shade = svg.add('radialGradient', { id: 'newton-rings', gradientUnits: 'userSpaceOnUse', cx: X, cy: Y, r: BIG });
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => { const s = svg.add('stop', { offset: Math.sqrt(i / STOPS).toFixed(4), style: 'stop-color:#ffc53d' }); shade.append(s); return s; });
  for (const fill of ['#000', 'url(#newton-rings)']) svg.add('circle', { cx: X, cy: Y, r: BIG, style: `fill:${fill};stroke:none` });
  svg.add('rect', { x: X - BIG - 20, y: GLASS, width: 2 * BIG + 40, height: 14, rx: 2, class: 'a area' });
  const lens = svg.add('path', { class: 'a area' });
  const air = svg.add('line', { class: 'c heavy' }), line = svg.add('line', { x1: X, y1: Y, y2: Y, class: 'c bold' }), down = svg.add('path', { class: 'c dashed' });
  svg.add('circle', { cx: X, cy: Y, r: 3, class: 'c solid' });
  const grip = [svg.add('circle', { cy: Y, r: 8, class: 'c grip' }), svg.add('circle', { cy: Y, r: 14, class: 'c halo' })];
  svg.add('text', { x: 4, y: 18 }, 'from above');
  svg.add('text', { x: 0, y: 266 }, 'from the side');
  svg.add('text', { x: X, y: 236, class: 'on middle', style: 'fill:var(--text)' }, 'lens');

  function draw() {
    stops.forEach((s, i) => svg.set(s, { 'stop-opacity': round(light(Math.sqrt(i / STOPS) * SEEN), 3) }));
    const low = (x) => GLASS - gap(x) * TALL, x = X + r * MM, side = BIG + 4, edge = low(side / MM);
    // A parabola is one curve with its middle point as far under the edge as the edge is over the lowest place.
    svg.set(lens, { d: `M${X - side} 218H${X + side}V${round(edge, 1)}Q${X} ${round(2 * low(0) - edge, 1)} ${X - side} ${round(edge, 1)}Z` });
    svg.set(line, { x2: x });
    for (const e of grip) svg.set(e, { cx: x });
    svg.set(down, { d: `M${x} ${Y + 16}V${GLASS}` });
    svg.set(air, { x1: x, x2: x, y1: low(r), y2: GLASS });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:r] = ${say(r)} mm | air there ≈ ${Math.round(gap(r) * 1000)} nm | that is ≈ ${say(order(r), 1)} half waves`);
  const reach = (mm) => { r = snap(limit(mm, 0.2, 3.15), 0.01); };
  /** A finger gets the last bit for nothing: the middle of a dark ring is a little sticky. */
  const pull = (mm) => {
    const m = Math.round(order(mm)), at = Math.sqrt(Math.max(0, 2 * CURVE * (m * WAVE / 2 - lift)));
    reach(Math.abs(at - mm) * MM < 1.6 ? at : mm);
  };
  stage.handle({
    at: () => [X + r * MM, Y], way: 'sideways', to: (x) => pull((x - X) / MM),
    axes: [{ label: 'How far from the middle', min: 0.2, max: 3.15, step: 0.01, get: () => r, set: reach, say: (n) => `${say(n)} mm` }],
  });
  stage.slider({ label: 'Lift the lens', letter: 'h', color: 'a', min: 0, max: 300, step: 5, get: () => Math.round(lift * 1000), set: (v) => { lift = v / 1000; }, say: (v) => `${v} nm` });
  const ring = (m, room) => () => !stage.held && !lift && Math.abs(order(r) - m) < room;
  const solve = (m) => () => { lift = 0; reach(Math.sqrt(m * WAVE * CURVE)); stage.update(); };
  return {
    checks: { fourth: ring(4, 0.12), twice: ring(16, 0.35), bright: () => light(0) > 0.97 },
    solve: { fourth: solve(4), twice: solve(16), bright: () => { lift = 0.145; stage.update(); } },
  };
});
