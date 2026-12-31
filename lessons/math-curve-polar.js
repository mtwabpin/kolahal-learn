// A curve given by angle and distance: a ray turns about a point, and the rule says how far out the curve is on it. The finger pulls the largest and the smallest distance.
visual('math-curve-polar', (stage) => {
  const W = 360, H = 300, CX = 180, CY = 150, U = 78, R = 128;
  let front = 1, back = 0.5, waves = 1, angle = 60;
  const mean = () => (front + back) / 2, swing = () => (front - back) / 2;
  const far = (deg) => mean() + swing() * Math.cos(waves * deg * TAU / 360);
  const see = (deg, r) => [CX + U * r * Math.cos(deg * TAU / 360), CY - U * r * Math.sin(deg * TAU / 360)];
  const pair = (p) => p.map((v) => v.toFixed(1)).join(' ');

  const svg = stage.svg(W, H, 'A curve around a point, drawn by a turning ray');
  for (const r of [0.5, 1]) svg.add('circle', { cx: CX, cy: CY, r: r * U, class: 'grid' });
  for (let a = 0; a < 180; a += 30) svg.add('path', { d: `M${pair(see(a, R / U))}L${pair(see(a + 180, R / U))}`, class: 'grid' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  for (const [text, x, y] of [['0°', CX + R + 24, CY + 5], ['90°', CX + 26, CY - R - 6], ['180°', CX - R - 27, CY + 5], ['270°', CX + 28, CY + R + 15]]) svg.add('text', { x, y, class: 'middle' }, text);
  const inside = svg.add('path', { class: 'e area plain', style: 'fill-opacity:.16' }), rest = svg.add('path', { class: 'e dashed bold' }), drawn = svg.add('path', { class: 'e heavy' });
  const turn = svg.add('path', { class: 'a bold' }), ray = svg.add('path', { class: 'a' }), reach = svg.add('path', { class: 'b heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'dot' });
  const point = svg.add('circle', { r: 5, class: 'b dot' });
  const grips = ['d', 'c', 'a'].map((color) => [svg.add('circle', { r: 14, class: `${color} halo` }), svg.add('circle', { r: 8, class: `${color} grip` })]);

  /** The curve between two angles, as smooth pieces of 10 degrees. */
  function curve(from, to) {
    const n = Math.max(1, Math.round((to - from) / 10)), h = (to - from) / n;
    const slope = (deg) => { const a = deg * TAU / 360, r = far(deg), s = -swing() * waves * Math.sin(waves * a); return [U * (s * Math.cos(a) - r * Math.sin(a)), -U * (s * Math.sin(a) + r * Math.cos(a))].map((v) => v * h * TAU / 360 / 3); };
    let d = `M${pair(see(from, far(from)))}`;
    for (let k = 0; k < n; k++) {
      const [a, b] = [from + k * h, from + (k + 1) * h], [p, q, u, v] = [see(a, far(a)), see(b, far(b)), slope(a), slope(b)];
      d += `C${pair([p[0] + u[0], p[1] + u[1]])} ${pair([q[0] - v[0], q[1] - v[1]])} ${pair(q)}`;
    }
    return d;
  }
  const places = () => [see(0, front), see(180 / waves, back), see(angle, R / U)];
  function draw() {
    svg.set(inside, { d: `${curve(0, 360)}Z` });
    svg.set(rest, { d: angle < 360 ? curve(angle, 360) : '' });
    svg.set(drawn, { d: angle ? curve(0, angle) : '' });
    const p = see(angle, far(angle)), [ex, ey] = see(angle, 0.28);
    svg.set(turn, { d: angle ? angle === 360 ? `M${pair(see(0, 0.28))}A${U * 0.28} ${U * 0.28} 0 1 0 ${pair(see(180, 0.28))}A${U * 0.28} ${U * 0.28} 0 1 0 ${pair(see(0, 0.28))}` : `M${pair(see(0, 0.28))}A${U * 0.28} ${U * 0.28} 0 ${angle > 180 ? 1 : 0} 0 ${pair([ex, ey])}` : '' });
    svg.set(ray, { d: `M${CX} ${CY}L${pair(see(angle, R / U))}` });
    svg.set(reach, { d: `M${CX} ${CY}L${pair(p)}`, class: `b heavy${far(angle) < 0 ? ' dashed' : ''}` });
    svg.set(point, { cx: p[0], cy: p[1] });
    places().forEach(([cx, cy], i) => { for (const e of grips[i]) svg.set(e, { cx, cy }); });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [m, s] = [round(mean()), round(swing())], wave = `\\cos ${waves === 1 ? '' : waves}\\a{\\theta}`;
    return `$\\b{r} = ${m}${s ? ` ${s < 0 ? '-' : '+'} ${Math.abs(s)} ${wave}` : ''}$ | [a:θ] = ${angle}°, [b:r] ${is(far(angle))}`;
  });
  const setFront = (v) => { front = limit(snap(v, 0.1), 0.8, 1); }, setBack = (v) => { back = limit(snap(v, 0.1), -0.2, 1); };
  const along = (deg, x, y) => ((x - CX) * Math.cos(deg * TAU / 360) - (y - CY) * Math.sin(deg * TAU / 360)) / U;
  stage.handle({ at: () => places()[0], to: (x, y) => setFront(along(0, x, y)), axes: [{ label: 'Distance at 0°', min: 0.8, max: 1, step: 0.1, get: () => front, set: setFront }] });
  stage.handle({ at: () => places()[1], to: (x, y) => setBack(along(180 / waves, x, y)), axes: [{ label: 'The other distance', min: -0.2, max: 1, step: 0.1, get: () => back, set: setBack }] });
  stage.handle({
    at: () => places()[2],
    // Past 0° it stays at the end it is close to, so that the curve isn't lost by one step too far.
    to: (x, y) => { let v = Math.atan2(CY - y, x - CX) * 360 / TAU; if (v < 0) v += 360; if (angle > 270 && v < 90) v = 360; if (angle < 90 && v > 270) v = 0; angle = snap(v, 5); },
    axes: [{ label: 'Angle of the ray', min: 0, max: 360, step: 5, get: () => angle, set: (v) => { angle = v; }, say: (v) => `${v}°` }],
  });
  stage.stepper({ label: 'Waves in one turn', color: 'd', min: 1, max: 4, get: () => waves, set: (v) => { waves = v; } });
  const go = (f, b, k, a) => () => { [front, back, waves, angle] = [f, b, k, a]; stage.update(); };
  return {
    checks: { circle: () => front === back, heart: () => back === 0 && waves === 1, flower: () => back === 0 && waves === 3, loop: () => waves === 1 && back < 0 && far(angle) < -0.01 },
    solve: { circle: go(1, 1, 1, 60), heart: go(1, 0, 1, 60), flower: go(1, 0, 3, 360), loop: go(1, -0.2, 1, 180) },
  };
});
