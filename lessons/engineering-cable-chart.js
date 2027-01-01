// The round chart (Smith chart): every load is a point in a circle, and its distance from the middle is its echo. A finger pulls the load, and a slider goes along the cable: the point goes around the middle.
visual('engineering-cable-chart', (stage) => {
  const Z = 50, FAR = 20; // Ω; loads up to 20 times as much
  let r = 3, x = 0, along = 0.05; // the load in parts of Z, and the way along the cable in wavelengths
  /** The reflection for a load, and the load for a reflection: [real, imaginary]. */
  const echo = (a, b) => { const n = (a + 1) ** 2 + b * b; return [(a * a + b * b - 1) / n, 2 * b / n]; };
  const back = (u, v) => { const n = Math.max(1e-6, (1 - u) ** 2 + v * v); return [limit((1 - u * u - v * v) / n, 0, FAR), limit(2 * v / n, -FAR, FAR)]; };
  const turned = ([u, v], l) => { const c = Math.cos(2 * TAU * l), s = -Math.sin(2 * TAU * l); return [u * c - v * s, u * s + v * c]; };
  const seen = () => turned(echo(r, x), along), sees = () => back(...seen());

  const W = 360, H = 318, CX = 180, CY = 160, R = 130, svg = stage.svg(W, H, 'A round chart of all loads, with the point of the load and the point that is seen from further along the cable');
  const px = ([u, v]) => [CX + u * R, CY - v * R];
  // Equal resistance: circles. Equal reactance: arcs, cut off at the edge.
  for (const q of [0.5, 1, 2]) svg.add('circle', { cx: CX + R * q / (1 + q), cy: CY, r: R / (1 + q), class: q === 1 ? 'd' : 'f', style: `fill:none;stroke-width:1.2;stroke-opacity:${q === 1 ? 1 : 0.5}` });
  const arc = (q) => Array.from({ length: 41 }, (_, i) => px(echo(FAR * 5 * (1 - i / 40) ** 4, q)).map((v) => round(v, 1)).join(' ')).join('L');
  for (const q of [0.5, 1, 2]) for (const s of [q, -q]) svg.add('path', { d: `M${arc(s)}`, class: 'f', style: 'fill:none;stroke-width:1.2;stroke-opacity:.5' });
  svg.add('path', { d: `M${CX - R} ${CY}H${CX + R}`, class: 'axis' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'axis', style: 'fill:none' });
  const words = [];
  for (const q of [0.5, 1, 2]) { const [a] = px(echo(q, 0)); words.push([svg.add('text', { x: a - 4, y: CY + 16, class: `end${q === 1 ? ' d strong' : ''}` }, q * Z), a - 12, CY + 11]); }
  for (const q of [0.5, 1, 2]) for (const s of [q, -q]) { const [u, v] = echo(0, s), a = CX + u * (R + 9), b = CY - v * (R + 9) + 5; svg.add('text', { x: a, y: b + (Math.abs(u) < 0.1 ? -v * 4 : 0), class: Math.abs(u) < 0.1 ? 'middle' : u > 0 ? '' : 'end' }, `${s > 0 ? '+' : '−'}j${q * Z}`); }
  svg.add('text', { x: CX - R - 8, y: CY + 5, class: 'end' }, '0');
  svg.add('text', { x: CX + R + 8, y: CY + 5 }, '∞');
  const ring = svg.add('circle', { cx: CX, cy: CY, class: 'e dashed', style: 'fill:none' }), ray = svg.add('path', { class: 'e' }), way = svg.add('path', { class: 'a heavy', style: 'fill:none' });
  const dot = svg.add('circle', { r: 9, class: 'a solid' }), dotName = svg.add('text', { class: 'on middle strong' }, 'S');
  const halo = svg.add('circle', { r: 15, class: 'b halo' }), grip = svg.add('circle', { r: 10, class: 'b grip' }), name = svg.add('text', { class: 'on middle strong' }, 'L');
  stage.drawn(() => {
    const g = echo(r, x), [a, b] = px(g), [c, d] = px(seen()), n = Math.hypot(...g) * R, apart = Math.hypot(a - c, b - d) > 22;
    svg.set(ring, { r: n });
    svg.set(ray, { d: `M${CX} ${CY}L${round(a, 1)} ${round(b, 1)}` });
    svg.set(way, { d: along ? `M${Array.from({ length: 49 }, (_, i) => px(turned(g, along * i / 48)).map((v) => round(v, 1)).join(' ')).join('L')}` : '' });
    svg.set(dot, { cx: c, cy: d });
    svg.set(dotName, { x: c, y: d + 5 });
    svg.show(dotName, apart);
    for (const e of [halo, grip]) svg.set(e, { cx: a, cy: b });
    svg.set(name, { x: a, y: b + 5 });
    // A number of the chart makes room for a point.
    for (const [t, p, q] of words) svg.show(t, [[a, b], [c, d]].every(([u, v]) => Math.abs(u - p) > 24 || Math.abs(v - q) > 21));
  });
  const ohms = (a, b) => `${say(a * Z, 0)}${Math.abs(b * Z) < 0.5 ? '' : ` ${b > 0 ? '+' : '−'} j${say(Math.abs(b) * Z, 0)}`} Ω`;
  stage.numbers(() => `[b:load] ${ohms(r, x)} | [a:seen] ${ohms(...sees())} | [e:echo] ${say(Math.hypot(...echo(r, x)) * 100, 0)}%`);
  const MARKS = [0, 0.5, 1, 2], near = MARKS.flatMap((a) => [...MARKS, -0.5, -1, -2].map((b) => [a, b]));
  function pull(u, v) {
    const n = Math.max(1, Math.hypot(u, v));
    [r, x] = back(u / n, v / n);
    // Close to a crossing of the chart's lines the point goes there.
    const [a, b] = px([u / n, v / n]);
    let best = 9;
    for (const m of near) { const [c, d] = px(echo(...m)), l = Math.hypot(a - c, b - d); if (l < best) { best = l; [r, x] = m; } }
  }
  const part = (label, get, set, min) => ({ label, min, max: FAR * Z, step: 5, get: () => get() * Z, set: (v) => set(v / Z), say: (v) => `${say(v, 0)} Ω` });
  stage.handle({ at: () => px(echo(r, x)), to: (a, b) => pull((a - CX) / R, (CY - b) / R), axes: [part('Resistance of the load', () => r, (v) => { r = v; }, 0), part('Reactance of the load', () => x, (v) => { x = v; }, -FAR * Z)] });
  stage.slider({ label: 'Along the cable', color: 'a', min: 0, max: 0.5, step: 0.005, get: () => along, set: (v) => { along = v; }, say: (v) => `${say(v, 3)} of a wave` });
  // The slider counts when it is let go, not while it passes a value.
  let sliding = false;
  const input = stage.controls.querySelector('.slider input');
  input.addEventListener('input', () => { sliding = true; }, true);
  input.addEventListener('change', () => { sliding = false; stage.update(); });
  const is_ = (a, b) => Math.abs(r - a) < 0.03 && Math.abs(x - b) < 0.03, free = () => !stage.held && !sliding, solve = (a, b, l) => () => { [r, x, along] = [a, b, l]; stage.update(); };
  return {
    checks: { middle: () => free() && is_(1, 0), quarter: () => free() && is_(2, 0) && Math.abs(along - 0.25) < 0.011, mirror: () => free() && is_(1, 1) && Math.abs(along - 0.176) < 0.008 },
    solve: { middle: () => solve(1, 0, along)(), quarter: solve(2, 0, 0.25), mirror: solve(1, 1, 0.175) },
  };
});
