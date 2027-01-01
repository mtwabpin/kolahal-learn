// A brittle rod, held at its left end. A finger pulls, presses and twists its right end. The rod opens across its largest pull, which the circle below gives.
visual('engineering-mohr-chalk', (stage) => {
  // Stresses at the surface in MPa: along the rod (pull is positive), and the shear of the twist (positive: the front side is moved up at the right end).
  let pull = 30, twist = 20;
  const radius = () => Math.hypot(pull / 2, twist), most = () => pull / 2 + radius(), least = () => pull / 2 - radius();
  /** The direction of the largest pull, from the rod's axis, counterclockwise. */
  const way = () => Math.atan2(twist, pull / 2) / 2;

  const W = 360, H = 318, X = 22, END = 244, CY = 88, R = 30, KP = 0.5, KT = 1.25, svg = stage.svg(W, H, 'A rod of chalk that is pulled and twisted, with the line along which it would crack, and below it the circle of its stresses');
  svg.add('path', { d: `M${X} ${CY - 50}V${CY + 50}`, class: 'f heavy' });
  for (let y = CY - 50; y < CY + 50; y += 12) svg.add('path', { d: `M${X} ${y}l-9 9`, class: 'f' });
  const rod = svg.add('path', { class: 'f area' }), face = svg.add('ellipse', { cy: CY, rx: 9, ry: R, class: 'f area' }), lines = svg.add('path', { class: 'f' });
  const crack = svg.add('path', { class: 'c heavy' }), pulls = [0, 1].map(() => svg.arrow('b heavy')), lever = svg.add('path', { class: 'a bold' });
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  const ZX = 180, ZY = 238, K = 1, px = (v) => ZX + v * K, py = (v) => ZY + v * K;
  svg.add('path', { d: `M28 ${ZY}H332`, class: 'axis' });
  svg.add('path', { d: `M${ZX} ${ZY - 74}V${ZY + 74}`, class: 'axis' });
  svg.add('path', { d: `M332 ${ZY}l-7 -3.5v7ZM${ZX} ${ZY + 76}l-3.5 -7h7Z`, class: 'f solid plain' });
  svg.add('text', { x: 346, y: ZY + 5, class: 'b strong middle' }, 'σ');
  svg.add('text', { x: ZX - 8, y: ZY + 74, class: 'f strong end' }, 'τ');
  const ring = svg.add('circle', { cy: ZY, class: 'f bold' }), across = svg.add('path', { class: 'f dashed' }), points = [0, 1].map(() => svg.add('circle', { r: 5, class: 'a dot' }));
  const big = svg.add('path', { class: 'b heavy' }), tip = svg.add('circle', { r: 6, class: 'b dot' });
  const at = () => [286 + pull * KP, CY - twist * KT];
  function draw() {
    const end = END + pull * 0.08, mid = (X + end) / 2 + 2, turn = twist * 0.012;
    svg.set(rod, { d: `M${X + 2} ${CY - R}H${end}A9 ${R} 0 0 1 ${end} ${CY + R}H${X + 2}Z` });
    svg.set(face, { cx: end });
    // Straight lines along the rod before it was twisted. A place on the front is an angle around the axis.
    svg.set(lines, { d: [-0.7, 0, 0.7].map((q) => `M${Array.from({ length: 13 }, (_, k) => `${round(X + 2 + (end - X - 2) * k / 12, 1)} ${round(CY - R * Math.sin(q + turn * k / 12), 1)}`).join('L')}`).join('') });
    const [hx, hy] = at();
    svg.set(lever, { d: `M${end} ${CY}L${hx} ${round(hy, 1)}` });
    for (const e of grip) svg.set(e, { cx: hx, cy: hy });
    // The crack is at right angles to the largest pull. Unrolled it is a straight line, on the round rod a screw line.
    const a = way() + TAU / 4, open = most() > 5, steep = Math.tan(a), list = [];
    for (let k = 0; k <= 40; k++) { const q = (k / 40 - 0.5) * TAU / 2, x = mid + (Math.abs(steep) > 1e6 ? 0 : R * q / steep); if (x > X + 4 && x < end - 2) list.push(`${round(x, 1)} ${round(CY - R * Math.sin(q), 1)}`); }
    svg.show(crack, open);
    svg.set(crack, { d: `M${list.join('L')}`, style: `stroke-opacity:${round(Math.min(1, 0.35 + most() / 60), 2)}` });
    const [c, s] = [Math.cos(way()), Math.sin(way())], l = most() * 0.42;
    pulls.forEach((e, i) => { const g = i ? -1 : 1; if (open) e.to(mid + g * 7 * c, CY - g * 7 * s, mid + g * (9 + l) * c, CY - g * (9 + l) * s, 9); else e.show(false); });
    svg.set(ring, { cx: px(pull / 2), r: radius() * K });
    svg.set(across, { d: `M${px(pull)} ${py(twist)}L${ZX} ${py(-twist)}` });
    svg.set(points[0], { cx: px(pull), cy: py(twist) });
    svg.set(points[1], { cx: ZX, cy: py(-twist) });
    svg.set(big, { d: `M${ZX} ${ZY}H${px(most())}` });
    svg.set(tip, { cx: px(most()), cy: ZY });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${pull < 0 ? 'Pressed' : 'Pulled'}] ${say(Math.abs(pull))} MPa | [a:twisted] ${say(Math.abs(twist))} MPa | [b:largest pull] ${say(most(), 1)} MPa`);
  const load = (p, t) => { pull = limit(snap(p, 10), -100, 100); twist = limit(snap(t, 10), -50, 50); };
  stage.handle({
    at, to: (x, y) => load((x - 286) / KP, (CY - y) / KT),
    axes: [{ label: 'Stress along the rod', min: -100, max: 100, step: 10, get: () => pull, set: (v) => load(v, twist), say: (v) => `${say(v)} MPa` }, { label: 'Shear stress from twisting', min: -50, max: 50, step: 10, get: () => twist, set: (v) => load(pull, v), say: (v) => `${say(v)} MPa` }],
  });
  const solve = (p, t) => () => { load(p, t); stage.update(); };
  return {
    checks: { pull: () => !stage.held && twist === 0 && pull >= 40, twist: () => !stage.held && pull === 0 && Math.abs(twist) === 40, press: () => !stage.held && Math.abs(twist) === 40 && pull === -60 },
    solve: { pull: solve(60, 0), twist: solve(0, 40), press: solve(-60, 40) },
  };
});
