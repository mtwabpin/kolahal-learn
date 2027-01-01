// Power in a line to a motor. The wave of the current is pulled aside from the voltage, and part of the energy comes back a moment later.
visual('engineering-alternating-to-and-fro', (stage) => {
  // RMS values of a socket: 230 V and 10 A. Time is counted in periods.
  const V = 230, I = 10, S = V * I, SPAN = 1.5, SLOW = 4; // seconds here for one period
  let shift = 30, t = 0.3;
  const rad = () => shift * Math.PI / 180;
  const volt = (s) => Math.sin(TAU * s), amp = (s) => Math.sin(TAU * s - rad());
  /** The power at a moment, as a part of S: twice the product, because S is made of RMS values. */
  const power = (s) => 2 * volt(s) * amp(s);
  /** The energy that has gone over up to a moment. */
  const gone = (s) => Math.cos(rad()) * s - (Math.sin(2 * TAU * s - rad()) + Math.sin(rad())) / (2 * TAU);

  const W = 360, H = 326, svg = stage.svg(W, H, 'A source and a motor with power flowing between them, the triangle of powers, the waves of voltage and current, and the power over time');
  const hide = 'fill:var(--card)';
  svg.add('path', { d: 'M28 20H196V76H28Z', class: 'f bold' });
  svg.add('circle', { cx: 28, cy: 48, r: 17, class: 'a bold', style: hide });
  svg.add('path', { d: 'M19 48q4.5 -9 9 0t9 0', class: 'a bold' });
  svg.add('text', { x: 13, y: 29, class: 'a middle' }, '+');
  svg.add('text', { x: 13, y: 77, class: 'a middle' }, '−');
  svg.add('rect', { x: 172, y: 30, width: 48, height: 36, rx: 8, class: 'f bold', style: hide });
  svg.add('text', { x: 196, y: 53, class: 'middle' }, 'motor');
  const cut = svg.add('clipPath', { id: `way${Stage.count = (Stage.count ?? 0) + 1}` });
  cut.append(svg.add('rect', { x: 50, y: 30, width: 117, height: 36 }));
  const way = svg.group({ 'clip-path': `url(#${cut.id})` }), grains = Array.from({ length: 6 }, () => way.add('circle', { cy: 48, r: 5, class: 'd solid plain' })), flow = svg.arrow('d heavy');
  // The triangle of powers.
  const TX = 250, TY = 82, LONG = 68, tri = { s: svg.arrow('e bold'), p: svg.arrow('d bold'), q: svg.arrow('c bold') };
  const words = { s: svg.add('text', { class: 'e strong end' }, 'S'), p: svg.add('text', { y: TY + 15, class: 'd strong middle' }, 'P'), q: svg.add('text', { class: 'c strong' }, 'Q') };

  const waves = stage.plot({ svg, x: [0, SPAN], y: [-1.1, 1.1], box: [12, 112, 350, 196], xStep: 0.25, yStep: 5, numbers: false });
  waves.curve(volt, 'a heavy');
  const current = waves.curve(amp, 'c bold');
  const plot = stage.plot({ svg, x: [0, SPAN], y: [-1.1, 2.15], box: [12, 210, 350, 318], xStep: 0.25, yStep: 5, numbers: false });
  const to = plot.area(() => 0, 0, SPAN, 'd area plain'), back = plot.area(() => 0, 0, SPAN, 'c area plain'), line = plot.curve(() => 0, 'd bold'), mean = plot.inside.add('path', { class: 'f dashed' });
  const meanText = svg.add('text', { x: 348, class: 'strong end' });
  const now = svg.add('path', { class: 'f' }), dot = plot.inside.add('circle', { r: 5, class: 'd dot' });
  const grip = [svg.add('circle', { r: 14, class: 'c halo' }), svg.add('circle', { r: 8, class: 'c grip' })];

  /** Only what moves. */
  function move() {
    const at = t % SPAN, p = power(at), m = 108, half = p * 24;
    if (Math.abs(half) > 3) flow.to(m - half, 48, m + half, 48, 14); else flow.show(false);
    grains.forEach((g, k) => { const x = (k * 24 + gone(t) * 70) % 144; svg.set(g, { cx: 36 + (x + 144) % 144 }); });
    svg.set(now, { d: `M${plot.X(at)} 112V318` });
    svg.set(dot, { cx: plot.X(at), cy: plot.Y(p) });
  }
  function draw() {
    const c = Math.cos(rad()), s = Math.sin(rad()), P = S * c;
    current.redo(amp);
    to.redo((x) => Math.max(power(x), 0));
    back.redo((x) => Math.min(power(x), 0));
    line.redo(power);
    svg.set(mean, { d: `M12 ${plot.Y(c)}H350` });
    svg.set(meanText, { y: plot.Y(c) - 6 }, `mean: ${say(P, 0)} W`);
    const end = [TX + LONG * c, TY - LONG * s];
    tri.p.to(TX, TY, end[0], TY, 10);
    tri.q.to(end[0], TY, end[0], end[1], 10);
    tri.s.to(TX, TY, ...end, 11);
    svg.show(words.p, c > 0.1); svg.show(words.q, s > 0.1);
    svg.set(words.p, { x: TX + LONG * c / 2 });
    svg.set(words.q, { x: end[0] + 8, y: TY - LONG * s / 2 + 5 });
    svg.set(words.s, { x: TX + LONG * c / 2 - 6 * s - 3, y: TY - LONG * s / 2 - 7 * c });
    for (const g of grip) svg.set(g, { cx: waves.X(0.25 + shift / 360), cy: waves.Y(1) });
    move();
  }
  stage.drawn(draw);
  stage.motion((s) => { t += s / SLOW; move(); }, { held: false });
  stage.numbers(() => `[a:230 V], [c:10 A] RMS, ${shift}° apart | [d:P] ${is(S * Math.cos(rad()), 0)} W | [c:Q] ${is(S * Math.sin(rad()), 0)} var | [e:S] = 2300 VA`);
  const put = (deg) => { shift = Math.round(limit(deg, 0, 90) / 5) * 5; };
  stage.handle({
    at: () => [waves.X(0.25 + shift / 360), waves.Y(1)], way: 'sideways', to: (x) => put((waves.xAt(x) - 0.25) * 360),
    axes: [{ label: 'How far the current is behind the voltage, in degrees', min: 0, max: 90, step: 5, get: () => shift, set: put, say: (n) => `${n}°` }],
  });
  const solve = (deg) => () => { put(deg); stage.update(); }, show = (deg) => async (film) => { await film.set(0, deg); await film.wait(1); };
  return {
    checks: { half: () => shift === 60, none: () => shift === 90, full: () => shift === 0 },
    solve: { half: solve(60), none: solve(90), full: solve(0) },
    film: { half: show(60), none: show(90), full: show(0) },
  };
});
