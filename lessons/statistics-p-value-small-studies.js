// A study too small to see it: 200 studies of the same question, a dot for each, at the difference it found. The true difference is
// pulled. Only the studies beyond the border call theirs significant, and in small studies these are the ones that say too much.
visual('statistics-p-value-small-studies', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 306, STUDIES = 200, SPREAD = 40, SIZES = [32, 72, 128, 200], SCALE = 3.5, X = (v) => 130 + v * SCALE, FLOOR = 212, DOT = 4.6, PULL = 262, SEED = 815;
  let truth = 0, size = 0;
  const random = draws(SEED), bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  // Each study keeps its luck when something is changed, so that one can compare.
  const luck = Array.from({ length: STUDIES }, bell).sort((a, b) => a - b);
  const error = () => SPREAD * Math.sqrt(2 / SIZES[size]), border = () => 1.96 * error(), found = () => luck.map((z) => truth + z * error()).filter((d) => Math.abs(d) > border());
  const claim = () => { const list = found(); return list.length ? list.reduce((s, v) => s + v, 0) / list.length : NaN; };

  const svg = stage.svg(W, H, 'A heap of 200 studies over an axis of differences, with a border on each side of 0 and a mark at the true difference');
  const beyond = [0, 1].map(() => svg.add('rect', { y: 44, height: FLOOR - 44, class: 'a area plain', style: 'fill-opacity:.1' })), lines = [0, 1].map(() => svg.add('line', { y1: 44, y2: FLOOR, class: 'a dashed' }));
  for (let v = -20; v <= 60; v += 20) svg.add('text', { x: X(v), y: FLOOR + 17, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  svg.add('line', { x1: 6, x2: 354, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const heaps = ['f', 'd', 'c'].map((c, i) => svg.add('path', { class: c, style: `stroke-width:4;stroke-opacity:${i ? 1 : 0.55}` }));
  const stem = svg.add('line', { y1: 44, y2: PULL, class: 'b bold' }), halo = svg.add('circle', { cy: PULL, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: PULL, r: 8, class: 'b grip' });
  const word = svg.add('text', { y: PULL + 32, class: 'b strong middle' }), mark = svg.add('line', { y1: 24, y2: FLOOR, class: 'd bold dashed' }), says = svg.add('text', { y: 16, class: 'd strong middle' });

  function draw() {
    const se = error(), b = border(), at = X(truth), piles = {}, d = ['', '', ''];
    const list = luck.map((z) => { const v = truth + z * se, k = Math.round((X(v) - 2.3) / DOT); return [v, k, piles[k] = (piles[k] ?? 0) + 1]; }), up = Math.min(DOT, (FLOOR - 50) / Math.max(...Object.values(piles)));
    for (const [v, k, n] of list) d[Math.abs(v) <= b ? 0 : truth > 0 && v > 0 ? 1 : 2] += `M${round(k * DOT + 2.3, 1)} ${round(FLOOR - 3 - (n - 1) * up, 1)}h0`;
    heaps.forEach((h, i) => svg.set(h, { d: d[i] }));
    svg.set(beyond[0], { x: 6, width: X(-b) - 6 });
    svg.set(beyond[1], { x: X(b), width: 354 - X(b) });
    lines.forEach((l, i) => svg.set(l, { x1: X(i ? b : -b), x2: X(i ? b : -b) }));
    for (const c of [halo, grip]) svg.set(c, { cx: at });
    svg.set(stem, { x1: at, x2: at });
    svg.set(word, { x: at }, truth ? `truth: +${truth}` : 'truth: no difference');
    const c = claim(), on = truth > 0 && Number.isFinite(c);
    for (const e of [mark, says]) svg.show(e, on);
    if (on) { svg.set(mark, { x1: X(c), x2: X(c) }); svg.set(says, { x: limit(X(c), 100, 250) }, `finds say on average: ${c > 0 ? '+' : ''}${say(c, 1)}`); }
  }
  stage.drawn(draw);
  stage.numbers(() => `Significant: [${truth ? 'd' : 'c'}:${found().length}] of ${STUDIES} studies | border at ± ${say(border(), 1)} min`);
  const set = (v) => { truth = limit(Math.round(v), 0, 30); };
  stage.handle({ at: () => [X(truth), PULL], way: 'sideways', to: (x) => set((x - 130) / SCALE), axes: [{ label: 'True difference', min: 0, max: 30, step: 1, get: () => truth, set, say: (v) => `${v} minutes` }] });
  stage.choice({ label: 'People in each of the two groups', options: SIZES.map((n, i) => (i ? `${n}` : `${n} people`)), get: () => size, set: (v) => { size = v; } });
  const go = (...v) => () => { [truth, size] = v; stage.update(); };
  return {
    checks: { there: () => size === 0 && truth === 15, see: () => truth === 15 && found().length >= 160, boast: () => size === 0 && truth >= 5 && claim() >= 2 * truth },
    solve: { there: go(15, 0), see: go(15, 2), boast: go(9, 0) },
  };
});
