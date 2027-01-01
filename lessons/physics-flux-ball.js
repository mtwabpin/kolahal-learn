// The field in and around a charged ball. A finger pulls a sphere from the middle outward: the charge in it and its area give the field on it.
visual('physics-flux-ball', (stage) => {
  const R = 10, Q = 10, K = 90, MOST = 30; // cm, nC, and 1 ÷ (4π ε₀) in kV/m · cm² for each nC
  let r = 5, skin = false;

  // ---- The numbers ----
  /** The charge in a sphere of radius x, in nC: all of it from the surface on, and within the ball none, or as much as its volume has. */
  const charge = (x) => (x >= R ? Q : skin ? 0 : Q * (x / R) ** 3);
  /** In kV/m. */
  const field = (x) => (x ? K * charge(x) / x ** 2 : 0);

  // ---- The drawing ----
  const W = 360, H = 318, X0 = 44, S = 8.4, Y0 = 92, HIGH = 88;
  const svg = stage.svg(W, H, 'Half of a charged ball, a sphere around its middle that can be made larger, and under it the curve of the field');
  const clip = `ball${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: X0, y: 2, width: W - X0 - 6, height: HIGH * 2 + 4 }));
  const view = svg.group({ 'clip-path': `url(#${clip})` });
  view.add('circle', { cx: X0, cy: Y0, r: R * S, class: 'f area' }); // S units for each cm, here and on the axis below
  const zone = view.add('circle', { cx: X0, cy: Y0, class: 'e area plain', style: 'fill:var(--c);fill-opacity:.16' }), arrows = Array.from({ length: 9 }, () => view.arrow('d bold'));
  const COUNT = 90, dots = Array.from({ length: COUNT }, (_, i) => ({ u: Math.sqrt((i + 0.5) / COUNT), a: -Math.PI / 2 + Math.PI * ((i * 0.618034) % 1), e: view.add('circle', { r: 2.5 }) }));
  const shell = view.add('circle', { cx: X0, cy: Y0, class: 'e bold dashed' });
  svg.add('path', { d: `M${X0} 4V${Y0 + HIGH}`, class: 'f dashed' });
  const grip = [svg.add('circle', { cy: Y0, r: 8, class: 'e grip' }), svg.add('circle', { cy: Y0, r: 14, class: 'e halo' })];
  const plot = stage.plot({ svg, x: [0, 36], y: [0, 10], box: [X0, 206, X0 + 36 * S, 290], xStep: 10, yStep: 5, xSay: (v) => (v === 30 ? '30 cm' : v) });
  svg.add('text', { x: plot.right, y: plot.top + 10, class: 'd end' }, 'field in kV/m');
  const curve = plot.curve(() => 0, 'd bold'), rim = svg.add('path', { d: `M${plot.X(R)} ${Y0 + 6}V290`, class: 'f dashed' }), fall = svg.add('path', { class: 'e dashed' }), point = svg.add('circle', { r: 6, class: 'd dot' });
  svg.set(rim, { 'stroke-opacity': 0.6 });

  function draw() {
    const x = plot.X(r), e = field(r);
    for (const c of [zone, shell]) svg.set(c, { r: r * S });
    dots.forEach((d, i) => {
      const at = (skin ? 0.97 : d.u * 0.97) * R, a = skin ? -Math.PI / 2 + Math.PI * (i + 0.5) / COUNT : d.a;
      svg.set(d.e, { cx: round(X0 + at * S * Math.cos(a), 1), cy: round(Y0 + at * S * Math.sin(a), 1), class: `${at < r ? 'c' : 'f'} solid plain` });
    });
    arrows.forEach((a, i) => {
      // As many as there is room for, also on a sphere that is taller than the drawing.
      const t = (i - 4) / 4 * Math.min(1.25, Math.asin(Math.min(1, 62 / (r * S)))), l = e * 2.8, [u, v] = [Math.cos(t), Math.sin(t)];
      if (i === 4 || l < 3) a.show(false); // the grip is there
      else a.to(X0 + r * S * u, Y0 + r * S * v, X0 + (r * S + l) * u, Y0 + (r * S + l) * v, 8);
    });
    for (const g of grip) svg.set(g, { cx: x });
    curve.redo(field, 0, 36);
    svg.set(fall, { d: `M${x} ${Y0 + 16}V${plot.Y(e) - 7}` });
    svg.set(point, { cx: x, cy: plot.Y(e) });
  }
  stage.drawn(draw);
  const area = () => 2 * TAU * r * r;
  stage.numbers(() => `[c:Charge] in the sphere ${is(charge(r), 2)} nC | Its area ${is(Math.round(area()), 0).replace('=', '≈')} cm² | [d:Field] on it: **${say(field(r), 2)} kV/m**`);
  const to = (v) => { r = limit(snap(v, 0.5), 1, MOST); };
  stage.handle({ at: () => [plot.X(r), Y0], to: (x) => to(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Radius of the sphere', min: 1, max: MOST, step: 0.5, get: () => r, set: to, say: (v) => `${say(v, 1)} centimeters` }] });
  stage.choice({ label: 'Where the charge is', options: ['All through the ball', 'Only on its surface'], get: () => (skin ? 1 : 0), set: (n) => { skin = !!n; } });
  const set = (v, s) => () => { r = v; skin = s; stage.update(); }, on = (v, s) => () => !stage.held && skin === s && r === v;
  return {
    checks: { top: on(R, false), inner: on(R / 2, false), outer: on(2 * R, false), empty: () => !stage.held && skin && r < R },
    solve: { top: set(R, false), inner: set(R / 2, false), outer: set(2 * R, false), empty: set(7, true) },
  };
});
