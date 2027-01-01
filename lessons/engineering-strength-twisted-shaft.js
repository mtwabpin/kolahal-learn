// A steel shaft that is held at its left end and twisted at its right one. Its end face shows how the shear stress grows from the middle to the rim.
visual('engineering-strength-twisted-shaft', (stage) => {
  // 1 m long. Shear modulus of steel in MPa, diameters in mm, torque in N·m, stress in MPa. The twist is drawn 10 times as large as it is.
  const G = 80000, LONG = 1000, LARGER = 10, MOST = 120;
  let thick = 20, bore = 0, torque = 40;
  /** The polar second moment of area in mm⁴: what is missing in the middle counts little. */
  const J = (d = thick, b = bore) => Math.PI * d ** 4 * (1 - b ** 4) / 32;
  const rim = () => torque * 1000 * thick / 2 / J(), twist = () => torque * 1000 * LONG / (G * J()) * 360 / TAU;
  const allowed = () => MOST * J() / (thick / 2) / 1000;

  const W = 360, H = 262, CX = 274, CY = 132, K = 3, L = 16, R = 176, svg = stage.svg(W, H, 'A shaft from the side with a line on it that is twisted, and its end face with the shear stress');
  svg.add('path', { d: `M${L} ${CY - 74}V${CY + 74}`, class: 'f heavy' });
  for (let y = CY - 74; y < CY + 74; y += 12) svg.add('path', { d: `M${L} ${y}l-8 9`, class: 'f' });
  const body = svg.add('path', { class: 'f area' }), end = svg.add('ellipse', { cx: R, cy: CY, class: 'f area' }), hole = svg.add('ellipse', { cx: R, cy: CY, class: 'f', style: 'fill:var(--card)' });
  const before = svg.add('path', { d: `M${L} ${CY}H${R}`, class: 'f dashed' }), line = svg.add('path', { class: 'e bold' });
  const face = svg.add('circle', { cx: CX, cy: CY, class: 'f area' }), bored = svg.add('circle', { cx: CX, cy: CY, class: 'f', style: 'fill:var(--card)' });
  const zero = svg.add('path', { class: 'f dashed' }), lever = svg.add('path', { class: 'e bold' }), rays = svg.add('path', { class: 'b' });
  const arrows = Array.from({ length: 16 }, () => svg.arrow('b'));
  const grip = [svg.add('circle', { r: 8, class: 'a grip' }), svg.add('circle', { r: 14, class: 'a halo' })];
  svg.add('text', { x: (L + R) / 2, y: 20, class: 'middle' }, 'from the side');
  svg.add('text', { x: CX, y: 20, class: 'middle' }, 'its end face');
  const angle = () => twist() * LARGER * TAU / 360, FAR = 72, hold = () => [CX + FAR * Math.cos(angle()), CY - FAR * Math.sin(angle())];

  function draw() {
    const r = thick / 2 * K, a = angle(), inner = r * bore;
    svg.set(body, { d: `M${L} ${CY - r}H${R}A${r * 0.28} ${r} 0 0 1 ${R} ${CY + r}H${L}Z` });
    svg.set(end, { rx: r * 0.28, ry: r });
    svg.set(hole, { rx: inner * 0.28, ry: inner });
    // A straight line on the surface, seen from the side: each part is turned a little more than the one before.
    let d = `M${L} ${CY}`;
    for (let k = 1; k <= 20; k++) d += `L${round(L + (R - L + r * 0.28 * Math.cos(a) * k / 20) * k / 20, 1)} ${round(CY - r * Math.sin(a * k / 20), 1)}`;
    svg.set(line, { d });
    svg.set(face, { r });
    svg.set(bored, { r: inner });
    svg.set(zero, { d: `M${CX + inner} ${CY}H${CX + FAR}` });
    svg.set(lever, { d: `M${round(CX + inner * Math.cos(a), 1)} ${round(CY - inner * Math.sin(a), 1)}L${hold().map((v) => round(v, 1)).join(' ')}` });
    // Four rays of arrows, turned along with the face. Between them and the lever there is room.
    let marks = '';
    for (let q = 0; q < 4; q++) {
      const b = a + TAU / 8 + q * TAU / 4, [c, s] = [Math.cos(b), Math.sin(b)], full = rim() * 0.45, tip = (v) => [CX + v * c - full * v / r * s, CY - v * s - full * v / r * c];
      for (let k = 0; k < 4; k++) { const v = r * (k + 1) / 4, e = arrows[q * 4 + k]; if (v < inner + 1 || full * v / r < 3) e.show(false); else e.to(CX + v * c, CY - v * s, ...tip(v), 7); }
      marks += `M${round(CX + inner * c, 1)} ${round(CY - inner * s, 1)}L${round(CX + r * c, 1)} ${round(CY - r * s, 1)}M${tip(inner).map((v) => round(v, 1)).join(' ')}L${tip(r).map((v) => round(v, 1)).join(' ')}`;
    }
    svg.set(rays, { d: marks });
    for (const e of grip) svg.set(e, { cx: hold()[0], cy: hold()[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Torque] ${say(torque, 0)} N·m | [b:rim] ${say(rim(), 0)} MPa | twist ${say(twist(), 1)}°`);
  const load = (t) => { torque = limit(Math.round(t / 5) * 5, 0, Math.floor(allowed() / 5) * 5); };
  stage.handle({
    at: hold, to: (x, y) => { const a = Math.max(0, Math.atan2(CY - y, x - CX)) / LARGER; load(a * G * J() / LONG / 1000); },
    axes: [{ label: 'Torque', min: 0, max: 1500, step: 5, get: () => torque, set: load, say: (v) => `${v} N·m` }],
  });
  stage.slider({ label: 'Diameter', color: 'e', min: 20, max: 40, step: 1, get: () => thick, set: (v) => { thick = v; load(torque); }, say: (v) => `${v} mm` });
  stage.slider({ label: 'Hole', color: 'e', min: 0, max: 0.9, step: 0.1, get: () => bore, set: (v) => { bore = v; load(torque); }, say: (v) => (v ? `${say(v * thick, 0)} mm, ${Math.round((1 - v * v) * 100)}% of the steel` : 'none') });
  const solve = (d, b, t) => () => { [thick, bore] = [d, b]; load(t); stage.update(); };
  return {
    checks: { rim: () => thick === 20 && bore === 0 && Math.abs(rim() - 80) < 2, double: () => thick === 40 && bore === 0 && torque === 125, hollow: () => thick === 40 && Math.abs(bore - 0.7) < 0.01 && torque === 125 },
    solve: { rim: solve(20, 0, 125), double: solve(40, 0, 125), hollow: solve(40, 0.7, 125) },
  };
});
