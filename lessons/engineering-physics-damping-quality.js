// How good an oscillator is: its swings as they die away, and under them the energy that is left after each. The envelope is pulled, and with it goes the quality factor.
visual('engineering-physics-damping-quality', (stage) => {
  const COUNT = 20, GRIP = 10, LOW = 4, HIGH = 200;
  let Q = 27, line = 2;
  /** What is left after n swings, of the amplitude and of the energy. */
  const height = (n, q = Q) => Math.exp(-Math.PI * n / q), energy = (n) => height(n) ** 2;

  const W = 360, H = 316, LEFT = 24, RIGHT = 346, MID = 76, TALL = 60, BASE = 286, HIGHEST = 104, HOLD = 158;
  const X = (n) => LEFT + n / COUNT * (RIGHT - LEFT), Y = (v) => MID - v * TALL;
  const svg = stage.svg(W, H, 'Swings that get smaller, and a bar for the energy after each of them');
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: MID, y2: MID, class: 'axis' });
  const mark = svg.add('line', { y1: 12, y2: BASE, class: 'c bold' });
  const wave = svg.add('path', { class: 'a bold' }), edge = [svg.add('path', { class: 'b bold' }), svg.add('path', { class: 'b dashed' })];
  svg.add('line', { x1: LEFT - 6, x2: RIGHT + 6, y1: BASE, y2: BASE, class: 'axis' });
  const bars = Array.from({ length: COUNT + 1 }, (_, n) => svg.add('rect', { x: X(n) - 5, width: 10, rx: 2 }));
  for (const n of [0, 5, 10, 15, 20]) svg.add('text', { x: X(n), y: BASE + 18, class: 'middle' }, n);
  svg.add('text', { x: RIGHT + 6, y: 20, class: 'a end' }, 'swings');
  svg.add('text', { x: RIGHT + 6, y: 186, class: 'd end' }, 'energy left after each');
  const hold = [svg.add('circle', { cy: HOLD, r: 8, class: 'c grip' }), svg.add('circle', { cy: HOLD, r: 14, class: 'c halo' })];
  const pull = [svg.add('circle', { cx: X(GRIP), r: 8, class: 'b grip' }), svg.add('circle', { cx: X(GRIP), r: 14, class: 'b halo' })];

  /** A smooth path through f from 0 to COUNT in pieces: each keeps the slope of f at both ends. */
  function path(f, pieces) {
    const h = COUNT / pieces, e = 1e-4, slope = (n) => (f(n + e) - f(n - e)) / (2 * e), p = (n, v) => `${round(X(n), 1)} ${round(Y(v), 1)}`;
    let d = `M${p(0, f(0))}`;
    for (let i = 0; i < pieces; i++) { const a = i * h, b = a + h; d += `C${p(a + h / 3, f(a) + slope(a) * h / 3)} ${p(b - h / 3, f(b) - slope(b) * h / 3)} ${p(b, f(b))}`; }
    return d;
  }
  function draw() {
    svg.set(wave, { d: path((n) => height(n) * Math.cos(n * TAU), COUNT * 4) });
    svg.set(edge[0], { d: path((n) => height(n), 10) });
    svg.set(edge[1], { d: path((n) => -height(n), 10) });
    bars.forEach((b, n) => { const h = Math.max(energy(n) * HIGHEST, 0.5); svg.set(b, { y: BASE - h, height: h, class: n === line ? 'd solid' : 'd area' }); });
    svg.set(mark, { x1: X(line), x2: X(line) });
    for (const e of hold) svg.set(e, { cx: X(line) });
    for (const e of pull) svg.set(e, { cy: Y(height(GRIP)) });
  }
  stage.drawn(draw);
  const part = (v) => (v < 0.01 ? 'under 1%' : `≈ ${say(v * 100, 0)}%`);
  stage.numbers(() => `**Q = ${Q}** | after [c:${line} ${line === 1 ? 'swing' : 'swings'}] | amplitude ${part(height(line))} | energy ${part(energy(line))}`);
  const good = (q) => { Q = Math.round(limit(q, LOW, HIGH)); }, look = (n) => { line = Math.round(limit(n, 0, COUNT)); };
  stage.handle({
    at: () => [X(GRIP), Y(height(GRIP))], way: 'upright', to: (x, y) => good(-Math.PI * GRIP / Math.log(limit((MID - y) / TALL, 1e-5, 0.99))),
    axes: [{ label: 'The quality factor', min: LOW, max: HIGH, step: 1, get: () => Q, set: good }],
  });
  stage.handle({
    at: () => [X(line), HOLD], way: 'sideways', to: (x) => look((x - LEFT) / (RIGHT - LEFT) * COUNT),
    axes: [{ label: 'After how many swings', min: 0, max: COUNT, step: 1, get: () => line, set: look }],
  });
  const solve = (q, n) => () => { good(q); look(n); stage.update(); };
  return {
    checks: { quarter: () => Math.abs(energy(line) - 0.25) < 0.03, half: () => Math.abs(energy(GRIP) - 0.5) < 0.03, poor: () => energy(5) < 0.01 },
    solve: { quarter: solve(27, 6), half: solve(91, 10), poor: solve(6, 5) },
  };
});
