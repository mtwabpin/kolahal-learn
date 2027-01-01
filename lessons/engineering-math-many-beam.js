// The highest value under a condition: a beam is sawn out of a round log, its corner on the bark. The contour line of its strength through the
// corner crosses the bark, until it only touches it. There both gradients point the same way (Lagrange).
visual('engineering-math-many-beam', (stage) => {
  const W = 360, H = 330, CX = 150, CY = 190, R = 134, CM = 15; // the log has a radius of 15 cm
  // What is made as large as it can be: w times h to this power, divided by this number.
  const ALL = [{ name: 'Strength', power: 2, by: 6, unit: 'cm³', best: Math.atan(Math.SQRT2) }, { name: 'Stiffness', power: 3, by: 12, unit: 'cm⁴', best: TAU / 6 }];
  let which = 0, turn = 0.42; // where the corner is on the bark, as an angle

  // ---- The numbers, in cm ----
  const width = (a = turn) => 2 * CM * Math.cos(a), height = (a = turn) => 2 * CM * Math.sin(a);
  const worth = (a = turn) => { const { power, by } = ALL[which]; return width(a) * height(a) ** power / by; };
  const put = (a, near) => {
    turn = limit(a, 0.3, 1.27);
    for (const b of [TAU / 8, ALL[which].best]) if (Math.abs(turn - b) < near) turn = b;
  };

  // ---- The drawing ----
  const K = R / CM / 2; // units for each cm of width, from the middle
  const svg = stage.svg(W, H, 'The round end of a log with a beam drawn in it, contour lines and two arrows at its corner');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'b area', style: 'fill-opacity:.16;stroke-width:5' });
  for (const k of [0.25, 0.45, 0.64, 0.82]) svg.add('circle', { cx: CX, cy: CY, r: R * k, class: 'b', style: 'stroke-opacity:.28' });
  const beam = svg.add('rect', { class: 'b area bold', style: 'fill-opacity:.4' });
  const clip = svg.add('clipPath', { id: 'beam' });
  clip.append(svg.add('rect', { x: CX + 12, y: 0, width: W - CX - 12, height: CY - 24 }));
  const lines = svg.group({ 'clip-path': 'url(#beam)' });
  const others = lines.add('path', { class: 'f', style: 'stroke-opacity:.6' }), line = lines.add('path', { class: 'a heavy' });
  const sizes = ['w', 'h'].map((t) => svg.add('text', { class: 'strong middle' }, t));
  const bark = svg.arrow('d bold'), up = svg.arrow('c bold'), names = [['d', '∇g'], ['c', '∇f']].map(([c, t]) => svg.add('text', { class: `${c} strong middle` }, t));
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
  /** The line on which w·h^n has one value, in the upper right quarter. */
  function contour(value) {
    const { power, by } = ALL[which], out = [];
    for (let k = 0; k <= 30; k++) { const w = 3 * (46 / 3) ** (k / 30), h = (value * by / w) ** (1 / power); out.push(`${(CX + w * K).toFixed(1)} ${(CY - h * K).toFixed(1)}`); }
    return `M${out.join('L')}`;
  }
  let shown = -1;
  function draw() {
    const top = worth(ALL[which].best), w = width(), h = height(), x = CX + w * K, y = CY - h * K;
    if (shown !== which) { shown = which; svg.set(others, { d: [0.3, 0.6, 1.4, 1.9].map((k) => contour(top * k)).join('') }); }
    svg.set(line, { d: contour(worth()) });
    svg.set(beam, { x: CX - w * K, y, width: 2 * w * K, height: 2 * h * K });
    svg.set(sizes[0], { x: CX, y: CY + h * K - 8 });
    svg.set(sizes[1], { x: CX - w * K + 14, y: CY + 5 });
    // Both gradients, drawn equally long: only where they point is compared.
    const n = ALL[which].power, l = Math.hypot(h, n * w), long = 46, a = [Math.cos(turn), Math.sin(turn)], b = [h / l, n * w / l], apart = Math.abs(Math.atan2(b[1], b[0]) - turn);
    bark.to(x, y, x + a[0] * long, y - a[1] * long);
    up.to(x, y, x + b[0] * long * (apart < 0.02 ? 0.72 : 1), y - b[1] * long * (apart < 0.02 ? 0.72 : 1));
    const s = Math.atan2(b[1], b[0]) > turn + 0.001 ? 1 : -1, put_ = (e, [ux, uy], k) => svg.set(e, { x: x + ux * 38 - k * uy * 21, y: y - uy * 38 - k * ux * 21 + 5 });
    put_(names[0], a, -s);
    put_(names[1], b, s);
    for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `w ${is(width(), 1)} cm | h ${is(height(), 1)} cm | [a:${ALL[which].name}] ≈ ${say(worth(), 0)} ${ALL[which].unit}`);
  stage.handle({
    at: () => [CX + width() * K, CY - height() * K], to: (x, y) => put(Math.atan2(Math.max(CY - y, 1), Math.max(x - CX, 1)), 0.022),
    axes: [{ label: 'The corner of the beam on the bark', min: 18, max: 72, step: 1, get: () => turn * 360 / TAU, set: (v) => put(v * TAU / 360, 0.009), say: () => `${say(width(), 1)} cm wide, ${say(height(), 1)} cm high, ${ALL[which].name} ${say(worth(), 0)}` }],
  });
  stage.choice({ label: 'What has to be large', options: ['Strength', 'Stiffness'], get: () => which, set: (k) => { which = k; } });
  const go = (k, a) => () => { which = k; turn = a; stage.update(); };
  const at = (k, a) => () => !stage.held && which === k && Math.abs(turn - a) < 0.006;
  return {
    checks: { square: at(0, TAU / 8), strong: at(0, ALL[0].best), stiff: at(1, ALL[1].best) },
    solve: { square: go(0, TAU / 8), strong: go(0, ALL[0].best), stiff: go(1, ALL[1].best) },
  };
});
