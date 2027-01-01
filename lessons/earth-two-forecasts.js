// A ring of 40 weather stations around the Earth, in the model that Edward Lorenz made in 1996 to study how errors grow: dx/dt = (x[k+1] − x[k−2]) · x[k−1] − x[k] + 8, where 1 is 5 days.
// Two forecasts start from measurements that differ by a little. The finger pulls the day, and sees them part.
visual('earth-two-forecasts', (stage) => {
  const N = 40, DAYS = 20, W = 360, H = 330, CX = 118, CY = 112, STEP = 0.025, EACH = 2; // EACH: pictures in a day
  const slope = (x) => x.map((_, k) => (x[(k + 1) % N] - x[(k + N - 2) % N]) * x[(k + N - 1) % N] - x[k] + 8);
  const plus = (x, d, h) => x.map((v, k) => v + d[k] * h);
  const step = (x) => { const a = slope(x), b = slope(plus(x, a, STEP / 2)), c = slope(plus(x, b, STEP / 2)), d = slope(plus(x, c, STEP)); return x.map((v, k) => v + STEP / 6 * (a[k] + 2 * b[k] + 2 * c[k] + d[k])); };
  // The weather of the first day: the model after it has run for long, rounded. It is a typical case: on average, over 150 other days, the three forecasts part after 3.5, 10.5 and 17 days.
  const first = [1.88, 3.96, 4.84, -3.49, -0.61, -1.09, 6.05, 5.21, -7.02, 2.68, 8.21, 2.72, -5.91, 0.8, -0.72, -2.42, 3.89, 8.11, -4.04, 5.99, 3.2, 0.23, 1, 1.32, 9.01, -2.37, -0.65, 0.73, 7.13, 9.8, -1.76, -2.72, 2.31, 6.15, 4.82, 5.46, 2.35, -2.79, 3.99, 5.67];
  let seed = 24;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const noise = Array.from({ length: N }, () => random() * 2 - 1), size = Math.sqrt(noise.reduce((a, v) => a + v * v, 0) / N);
  const PER = Math.round(0.2 / EACH / STEP); // steps for one picture: a day is 0.2
  const run = (x) => { const list = [x]; for (let k = 0; k < DAYS * EACH; k++) { for (let n = 0; n < PER; n++) x = step(x); list.push(x); } return list; };
  const ERRORS = [1, 0.1, 0.01], real = run(first), runs = ERRORS.map((e) => run(first.map((v, k) => v + noise[k] / size * e)));
  const far = (a, b) => Math.sqrt(a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0) / N), gaps = runs.map((r) => r.map((x, k) => far(x, real[k])));
  const LOST = 2.5; // about half of what two days picked at random differ by
  const good = gaps.map((g) => (g.findIndex((v) => v > LOST)) / EACH);
  let error = 0, day = 0;

  const svg = stage.svg(W, H, 'Two forecasts for 40 stations around the Earth, drawn as two rings, and below how much they differ from day to day');
  const R = (v) => 62 + v * 3.1, spot = (x, k) => { const a = k / N * TAU - TAU / 4, r = R(x[(k % N + N) % N]); return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
  svg.add('circle', { cx: CX, cy: CY, r: 30, class: 'a area plain' });
  svg.add('path', { d: `M${CX - 30} ${CY}a30 30 0 0 1 60 0M${CX} ${CY - 30}V${CY + 30}M${CX - 30} ${CY}H${CX + 30}`, style: 'stroke:var(--muted);stroke-opacity:.6' });
  svg.add('circle', { cx: CX, cy: CY, r: 30, style: 'stroke:var(--text);stroke-width:1.5' });
  svg.add('circle', { cx: CX, cy: CY, r: R(2.3), class: 'grid' });
  const gapShape = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.35', 'fill-rule': 'evenodd' });
  const rings = ['a bold', 'c bold'].map((c) => svg.add('path', { class: c, style: `stroke-linejoin:round${c[0] === 'c' ? ';stroke-dasharray:7 4' : ''}` }));
  const ring = (x) => { // a smooth closed line through the 40 points
    let d = '';
    for (let k = 0; k < N; k++) {
      const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((o) => spot(x, (k + o + N) % N));
      if (!k) d = `M${round(p1[0], 1)} ${round(p1[1], 1)}`;
      d += `C${round(p1[0] + (p2[0] - p0[0]) / 6, 1)} ${round(p1[1] + (p2[1] - p0[1]) / 6, 1)} ${round(p2[0] - (p3[0] - p1[0]) / 6, 1)} ${round(p2[1] - (p3[1] - p1[1]) / 6, 1)} ${round(p2[0], 1)} ${round(p2[1], 1)}`;
    }
    return `${d}Z`;
  };
  const TX = 252;
  const title = svg.add('text', { x: TX, y: 40, class: 'strong', style: 'fill:var(--text);font-size:22px' });
  [['forecast 1', 'a', 72, ''], ['forecast 2', 'c', 96, 'stroke-dasharray:7 4']].forEach(([t, c, y, s]) => { svg.add('path', { d: `M${TX} ${y - 4}h22`, class: `${c} bold`, style: s }); svg.add('text', { x: TX + 28, y, style: 'fill:var(--text)' }, t); });
  const words = [126, 144, 162].map((y) => svg.add('text', { x: TX, y, style: 'fill:var(--text)' }));

  const L = 30, RR = 348, T = 240, B = 308, X = (d) => L + d / DAYS * (RR - L), Y = (v) => B - Math.min(v, 6.5) / 6.5 * (B - T);
  svg.add('rect', { x: L, y: T, width: RR - L, height: Y(LOST) - T, class: 'b area plain', style: 'fill-opacity:.2' });
  svg.add('path', { d: `M${L} ${B}H${RR}M${L} ${T}V${B}`, class: 'axis' });
  for (const d of [0, 5, 10, 15, 20]) svg.add('text', { x: X(d), y: B + 17, class: 'middle', style: 'fill:var(--text)' }, d ? String(d) : 'day 0');
  svg.add('text', { x: L + 6, y: T + 15, style: 'fill:var(--text)' }, 'no use any more');
  const curve = svg.add('path', { class: 'e heavy', style: 'stroke-linejoin:round' }), stem = svg.add('path', { class: 'e', style: 'stroke-dasharray:3 4' }), halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  const now = () => gaps[error][day * EACH];
  function draw() {
    const a = ring(real[day * EACH]), b = ring(runs[error][day * EACH]);
    svg.set(rings[0], { d: a });
    svg.set(rings[1], { d: b });
    svg.set(gapShape, { d: a + b });
    svg.set(title, {}, `Day ${say(day, 1)}`);
    const v = now();
    const text = v > LOST ? ['They show', 'different', 'weather.'] : v > 1 ? ['They begin', 'to part.', ''] : ['Nearly the', 'same.', ''];
    words.forEach((e, k) => svg.set(e, {}, text[k]));
    svg.set(curve, { d: gaps[error].map((g, k) => `${k ? 'L' : 'M'}${round(X(k / EACH), 1)} ${round(Y(g), 1)}`).join('') });
    svg.set(stem, { d: `M${X(day)} ${T}V${B}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(day), cy: Y(v) });
  }
  stage.drawn(draw);
  stage.numbers(() => `They differ by about **${say(now(), now() < 0.1 ? 2 : 1)} °C** | at the start ${say(ERRORS[error])} °C`);
  const setDay = (d) => { day = snap(limit(d, 0, DAYS), 1 / EACH); };
  stage.handle({
    at: () => [X(day), Y(now())], way: 'sideways', to: (x) => setDay((x - L) / (RR - L) * DAYS),
    axes: [{ label: 'The day', min: 0, max: DAYS, step: 1 / EACH, get: () => day, set: setDay, say: (d) => `day ${say(d, 1)}, they differ by ${say(now(), 1)} degrees` }],
  });
  stage.choice({ label: 'How much the measurements differ at the start', options: ['Start: 1 °C', '0.1 °C', '0.01 °C'], get: () => error, set: (k) => { error = k; } });
  const lost = (e) => error === e && day >= good[e] && day <= good[e] + 1, solve = (e) => () => { [error, day] = [e, good[e]]; stage.update(); };
  return {
    checks: { coarse: () => !stage.held && lost(0), fine: () => !stage.held && lost(1), finest: () => !stage.held && lost(2) },
    solve: { coarse: solve(0), fine: solve(1), finest: solve(2) },
  };
});
