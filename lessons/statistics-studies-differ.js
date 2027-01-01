// Studies that differ: a hill of true differences, as wide as a finger makes it. Each invented study gets a truth of its own from the hill, and its own error.
// Below, the average with its 95% interval (random effects, DerSimonian and Laird), and the range for the truth at a next place (prediction interval).
visual('statistics-studies-differ', (stage) => {
  // The same luck each time, so that only what is pulled changes the picture.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const COUNTS = [8, 40], MEAN = 4, ERRORS = [1, 1.25, 1.5, 2], T = [2.365, 2.023], SEED = 172; // T: 97.5% of Student's t with 7 and 39 degrees of freedom
  const luck = COUNTS.map((k) => {
    const random = draws(SEED), bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
    const z = Array.from({ length: k }, bell), m = z.reduce((a, b) => a + b) / k, s = Math.sqrt(z.reduce((a, b) => a + (b - m) ** 2, 0) / k);
    return z.map((v) => [(v - m) / s, 0]).map(([v]) => [v, bell()]);
  });
  let spread = 1.5, many = 0;
  const studies = () => luck[many].map(([z, e], i) => [MEAN + spread * z + ERRORS[i % 4] * e, ERRORS[i % 4]]);
  function together() {
    const list = studies(), k = list.length, w = list.map(([, e]) => 1 / e ** 2), W = w.reduce((a, b) => a + b), m = list.reduce((s, [v], i) => s + w[i] * v, 0) / W;
    const q = list.reduce((s, [v], i) => s + w[i] * (v - m) ** 2, 0), tau2 = Math.max(0, (q - k + 1) / (W - w.reduce((s, x) => s + x * x, 0) / W));
    const u = list.map(([, e]) => 1 / (e * e + tau2)), U = u.reduce((a, b) => a + b), mean = list.reduce((s, [v], i) => s + u[i] * v, 0) / U, half = T[many] * Math.sqrt(tau2 + 1 / U);
    return { mean, e: 1.96 / Math.sqrt(U), low: mean - half, high: mean + half, share: Math.max(0, 1 - (k - 1) / q) };
  }

  const H = 322, X = (v) => 12 + (v + 8) * 14, FLOOR = 82, FROM = 108, TO = 226, DIAMOND = 250, NEXT = 274, AXIS = 300;
  const svg = stage.svg(360, H, 'A hill of true differences, the studies below it as dots with lines, and at the bottom the average and the range for a next place');
  const hill = svg.add('path', { class: 'd area bold' });
  svg.add('text', { x: 8, y: 16, class: 'd strong' }, 'true effects');
  svg.add('path', { d: `M${X(0)} ${FROM - 10}V${AXIS}`, style: 'stroke:var(--text)' });
  const lines = svg.add('path', { class: 'a', style: 'stroke-opacity:.7' }), dots = svg.add('path', { class: 'a', style: 'stroke-linecap:round' });
  svg.add('path', { d: `M12 ${FLOOR}H348`, class: 'axis' });
  const width = svg.add('path', { class: 'd bold' }), halo = svg.add('circle', { cy: FLOOR, r: 14, class: 'd halo' }), grip = svg.add('circle', { cy: FLOOR, r: 8, class: 'd grip' });
  const diamond = svg.add('path', { class: 'e solid plain' }), next = svg.add('path', { class: 'b heavy' });
  svg.add('text', { x: 8, y: DIAMOND + 5, class: 'e strong' }, 'average');
  svg.add('text', { x: 352, y: NEXT + 18, class: 'b strong end' }, 'next place');
  svg.add('path', { d: `M12 ${AXIS}H348`, class: 'axis' });
  for (const v of [-5, 0, 5, 10, 15]) svg.add('text', { x: X(v), y: H - 5, class: 'middle' }, v > 0 ? `+${v}` : say(v));

  function draw() {
    const list = studies(), t = together(), step = (TO - FROM) / (list.length - 1), tall = Math.min(56, 66 / Math.max(spread, 0.1));
    let d = `M${X(MEAN)} ${FLOOR}V22`;
    if (spread) { d = ''; for (let k = -32; k <= 32; k++) { const z = k / 10; d += `${d ? 'L' : 'M'}${round(X(MEAN + z * spread), 1)} ${round(FLOOR - tall * Math.exp(-z * z / 2), 1)}`; } }
    svg.set(hill, { d });
    svg.set(width, { d: `M${X(MEAN)} ${FLOOR}H${X(MEAN + spread)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(MEAN + spread) });
    svg.set(lines, { d: list.map(([v, e], i) => `M${round(X(v - 1.96 * e), 1)} ${round(FROM + i * step, 1)}H${round(X(v + 1.96 * e), 1)}`).join('') });
    svg.set(dots, { d: list.map(([v], i) => `M${round(X(v), 1)} ${round(FROM + i * step, 1)}h0`).join(''), style: `stroke-linecap:round;stroke-width:${many ? 4 : 8}` });
    svg.set(lines, { style: `stroke-opacity:.7;stroke-width:${many ? 1 : 2.5}` });
    svg.set(diamond, { d: `M${round(X(t.mean - t.e), 1)} ${DIAMOND}L${round(X(t.mean), 1)} ${DIAMOND - 9}L${round(X(t.mean + t.e), 1)} ${DIAMOND}L${round(X(t.mean), 1)} ${DIAMOND + 9}Z` });
    svg.set(next, { d: `M${round(X(t.low), 1)} ${NEXT}H${round(X(t.high), 1)}` });
  }
  stage.drawn(draw);
  const signed = (v) => `${round(v, 1) > 0 ? '+' : ''}${say(v, 1)}`;
  stage.numbers(() => { const t = together(); return `$I^2$ ${is(t.share * 100, 0)}% | average: [e:${signed(t.mean - t.e)} to ${signed(t.mean + t.e)}] | next place: [b:${signed(t.low)} to ${signed(t.high)}]`; });
  const set = (v) => { spread = limit(Math.round(v * 2) / 2, 0, 4); };
  stage.handle({ at: () => [X(MEAN + spread), FLOOR], way: 'sideways', to: (x) => set((x - 12) / 14 - 8 - MEAN), axes: [{ label: 'How much the true differences spread', min: 0, max: 4, step: 0.5, get: () => spread, set, say: (v) => say(v, 1) }] });
  stage.choice({ label: 'Number of studies', options: COUNTS.map((k) => `${k} studies`), get: () => many, set: (i) => { many = i; } });
  const go = (v, i) => () => { [spread, many] = [v, i]; stage.update(); };
  return {
    checks: { none: () => !stage.held && spread === 0, wide: () => !stage.held && together().share > 0.75, many: () => !stage.held && many === 1 && together().share > 0.75 },
    solve: { none: go(0, 0), wide: go(3, 0), many: go(3, 1) },
  };
});
