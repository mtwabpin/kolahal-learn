// A plate is stretched, and three strain gauges on it are turned together. Their readings change, but the circle that is worked out from them doesn't.
visual('engineering-mohr-rosette', (stage) => {
  // Strains in millionths. The plate is stretched most in the direction WAY, in degrees, and shrinks across it.
  const BIG = 600, SMALL = -200, WAY = 30, MID = (BIG + SMALL) / 2, HALF = (BIG - SMALL) / 2, LARGER = 400;
  let angle = 0;
  const strain = (deg) => MID + HALF * Math.cos(2 * (deg - WAY) * TAU / 360), read = (i) => strain(angle + 45 * i);
  /** The circle from the three readings alone: A and C are two ends of a diameter, and B a quarter of the circle from both. */
  const circle = () => { const [a, b, c] = [0, 1, 2].map(read), m = (a + c) / 2; return { m, r: Math.hypot((a - c) / 2, b - m), a, b, c }; };

  const W = 360, H = 262, CX = 88, CY = 126, R = 58, K = 0.155, ZX = 232, ZY = 124, svg = stage.svg(W, H, 'A round patch on a stretched plate with three strain gauges, and the circle of strain that follows from their readings');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f dashed' });
  const e1 = BIG * LARGER / 1e6, e2 = SMALL * LARGER / 1e6;
  svg.add('ellipse', { cx: CX, cy: CY, rx: R * (1 + e1), ry: R * (1 + e2), class: 'f area', transform: `rotate(${-WAY} ${CX} ${CY})` });
  const COLORS = ['a', 'b', 'd'], NAMES = ['A', 'B', 'C'];
  const gauges = COLORS.map((c) => ({ path: svg.add('path', { class: `${c} bold` }), pad: svg.add('path', { class: `${c}`, style: 'stroke-width:13;stroke-opacity:.3' }), name: svg.add('text', { class: `${c} strong middle` }) }));
  const stem = svg.add('path', { class: 'a dashed' });
  const px = (v) => ZX + v * K, py = (v) => ZY + v * K;
  svg.add('path', { d: `M${px(-290)} ${ZY}H${px(730)}`, class: 'axis' });
  svg.add('path', { d: `M${ZX} ${ZY - 88}V${ZY + 96}`, class: 'axis' });
  svg.add('path', { d: `M${px(730)} ${ZY}l-7 -3.5v7ZM${ZX} ${ZY + 98}l-3.5 -7h7Z`, class: 'f solid plain' });
  svg.add('text', { x: 358, y: ZY + 5, class: 'strong end' }, 'ε');
  svg.add('text', { x: ZX - 8, y: ZY + 98, class: 'strong end' }, 'γ/2');
  for (const v of [-200, 200, 600]) svg.add('path', { d: `M${px(v)} ${ZY - 4}v8`, class: 'axis' });
  const ring = svg.add('circle', { cy: ZY, class: 'e bold' }), heart = svg.add('circle', { cy: ZY, r: 3, class: 'e solid plain' }), across = svg.add('path', { class: 'f dashed' });
  const drops = COLORS.map((c) => svg.add('path', { class: `${c} bold` })), spots = COLORS.map((c) => svg.add('circle', { r: 6, class: `${c} dot` })), names = COLORS.map((c, i) => svg.add('text', { class: `${c} strong middle` }, NAMES[i]));
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })], FAR = 74;
  const knob = () => { const a = angle * TAU / 360; return [CX + FAR * Math.cos(a), CY - FAR * Math.sin(a)]; };
  function draw() {
    const { m, r } = circle();
    gauges.forEach((g, i) => {
      // Each gauge lies from near the middle outward, and is a wire that goes to and fro.
      const a = (angle + 45 * i) * TAU / 360, [c, s] = [Math.cos(a), -Math.sin(a)], p = (u, v) => `${round(CX + u * c - v * s, 1)} ${round(CY + u * s + v * c, 1)}`;
      svg.set(g.pad, { d: `M${p(14, 0)}L${p(44, 0)}` });
      svg.set(g.path, { d: `M${p(16, -4)}L${p(42, -4)}L${p(42, 0)}L${p(16, 0)}L${p(16, 4)}L${p(42, 4)}` });
      svg.show(g.name, i > 0);
      svg.set(g.name, { x: CX + 82 * c, y: CY + 82 * s + 5 }, NAMES[i]);
      const q = m + r * Math.cos(2 * (angle + 45 * i - WAY) * TAU / 360), t = -r * Math.sin(2 * (angle + 45 * i - WAY) * TAU / 360), o = 15 / (r * K);
      svg.set(drops[i], { d: `M${px(q)} ${ZY}V${round(py(t), 1)}` });
      svg.set(spots[i], { cx: px(q), cy: py(t) });
      svg.set(names[i], { x: px(q + (q - m) * o), y: py(t + t * o) + (Math.abs(t) < 60 ? -8 : 5) }); // not on the axis
    });
    const k = knob();
    svg.set(stem, { d: `M${CX + 46 * Math.cos(angle * TAU / 360)} ${CY - 46 * Math.sin(angle * TAU / 360)}L${k[0]} ${k[1]}` });
    svg.set(ring, { cx: px(m), r: r * K });
    svg.set(heart, { cx: px(m) });
    const [x, y] = [px(read(0)), py(-r * Math.sin(2 * (angle - WAY) * TAU / 360))];
    svg.set(across, { d: `M${x} ${round(y, 1)}L${2 * px(m) - x} ${round(2 * ZY - y, 1)}` });
    for (const e of grip) svg.set(e, { cx: k[0], cy: k[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => { const { m, r, a, b, c } = circle(); return `[a:A] ${say(a, 0)} | [b:B] ${say(b, 0)} | [d:C] ${say(c, 0)} | [e:circle] center ${say(m, 0)}, radius ${say(r, 0)}`; });
  const turn = (v) => { angle = Math.round(((v + 180) % 360 + 360) % 360 - 180); for (const k of [-180, -135, -90, -45, 0, 45, 90, 135]) if (Math.abs(angle - WAY - k) < 2) angle = WAY + k; for (const k of [-150, -90, -30, 90]) if (Math.abs(angle - k) < 2) angle = k; };
  stage.handle({ at: knob, to: (x, y) => turn(Math.atan2(CY - y, x - CX) * 360 / TAU), axes: [{ label: 'Direction of gauge A', min: -180, max: 180, step: 1, get: () => angle, set: (v) => { angle = v; }, say: (v) => `${say(v)}°` }] });
  const near = (v, goal) => !stage.held && Math.abs(v - goal) < 0.1, solve = (v) => () => { angle = v; stage.update(); };
  return {
    checks: { most: () => near(read(0), BIG), same: () => near(read(0) - read(2), 0), still: () => near(read(0), 0) },
    solve: { most: solve(WAY), same: solve(WAY + 45), still: solve(WAY + 60) },
  };
});
