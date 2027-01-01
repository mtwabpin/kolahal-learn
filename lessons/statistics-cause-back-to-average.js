// Regression to the mean: 220 invented people take a test twice, and nothing happens in between. Each result is ability plus luck of the day. A window on
// the first scale picks a group by its first result, and its second one is, on average, nearer to the middle by the share of luck.
visual('statistics-cause-back-to-average', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(3931), N = 220, MEAN = 50, SPREAD = 12, HALF = 5, normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  const dot = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0) / N, rows = [];
  // Ability and the luck of two days: three rows with mean 0 and spread 1 that have nothing to do with each other.
  while (rows.length < 3) {
    let u = Array.from({ length: N }, normal);
    const m = u.reduce((s, x) => s + x, 0) / N;
    u = u.map((x) => x - m);
    for (const v of rows) { const k = dot(u, v); u = u.map((x, i) => x - k * v[i]); }
    const s = Math.sqrt(dot(u, u));
    rows.push(u.map((x) => x / s));
  }
  let at = 50, luck = 0.5; // the middle of the window, and which share of the variance is luck
  const result = (i, day) => MEAN + SPREAD * (Math.sqrt(1 - luck) * rows[0][i] + Math.sqrt(luck) * rows[day][i]);
  function group() {
    const all = Array.from({ length: N }, (_, i) => [result(i, 1), result(i, 2)]), own = all.filter(([a]) => Math.abs(a - at) <= HALF), mean = (d) => own.reduce((s, p) => s + p[d], 0) / own.length;
    return { all, own, first: mean(0), then: mean(1) };
  }

  const svg = stage.svg(360, 326, 'Two upright scales with the results of a first and a second test, and a line for each person from one to the other');
  const L = 92, R = 296, Y = (v) => 300 - (v - 10) * 3.4, V = (y) => 10 + (300 - y) / 3.4;
  svg.add('text', { x: L, y: 12, class: 'middle strong' }, 'first test');
  svg.add('text', { x: R, y: 12, class: 'middle strong' }, 'second test');
  const rest = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.35' });
  const frame = svg.add('rect', { x: L - 62, width: 72, height: 2 * HALF * 3.4, rx: 10, class: 'a area' });
  const own = svg.add('path', { class: 'a', style: 'stroke-width:1.6;stroke-opacity:.8' });
  svg.add('line', { x1: L, x2: R + 8, y1: Y(MEAN), y2: Y(MEAN), class: 'dashed bold', style: '--c:var(--text)' });
  for (const x of [L, R]) svg.add('line', { x1: x, x2: x, y1: Y(88), y2: Y(12), class: 'axis bold' });
  for (let v = 20; v <= 80; v += 10) svg.add('text', { x: R + 12, y: Y(v) + 4 }, v);
  svg.add('text', { x: 356, y: Y(MEAN) - 10, class: 'end', style: '--c:var(--text)' }, 'mean');
  const ends = [0, 1].map(() => svg.add('path', { class: 'a', style: 'stroke-width:5' }));
  const way = svg.arrow('c'), halo = svg.add('circle', { cx: L - 40, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: L - 40, r: 8, class: 'a grip' });
  for (const e of [way.line, way.head]) svg.set(e, { style: 'stroke-width:5' });

  function draw() {
    const g = group(), lines = (list) => list.map(([a, b]) => `M${L} ${round(Y(a), 1)}L${R} ${round(Y(b), 1)}`).join('');
    svg.set(rest, { d: lines(g.all) });
    svg.set(own, { d: lines(g.own) });
    ends.forEach((e, d) => svg.set(e, { d: g.own.map((p) => `M${d ? R : L} ${round(Y(p[d]), 1)}h0`).join('') }));
    way.to(L, Y(g.first), R - 3, Y(g.then), 17);
    svg.set(frame, { y: Y(at + HALF) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(at) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const g = group(); return `[a:${g.own.length} people] | [c:mean] first ≈ ${say(g.first, 0)}, then ≈ ${say(g.then, 0)}`; });
  const set = (v) => { at = limit(Math.round(v), 26, 74); };
  stage.handle({ at: () => [L - 40, Y(at)], way: 'upright', to: (_x, y) => set(V(y)), axes: [{ label: 'First result of the group', min: 26, max: 74, step: 1, get: () => at, set, say: (v) => `${v - HALF} to ${v + HALF} points` }] });
  stage.slider({ label: 'Share of luck in a result', color: 'e', min: 0, max: 1, step: 0.1, get: () => luck, set: (v) => { luck = round(v, 1); }, say: (v) => `${Math.round(v * 100)}%` });
  const usual = () => luck === 0.5;
  return {
    checks: { low: () => at <= 32 && usual(), high: () => at >= 68 && usual(), none: () => luck === 0 && Math.abs(at - MEAN) >= 12 },
    solve: { low: () => { [at, luck] = [31, 0.5]; stage.update(); }, high: () => { [at, luck] = [69, 0.5]; stage.update(); }, none: () => { if (Math.abs(at - MEAN) < 12) at = 69; luck = 0; stage.update(); } },
  };
});
