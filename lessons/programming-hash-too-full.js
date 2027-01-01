// How many looks a hash table needs as it fills up, with linear probing: a real table of 1600 places, and the curves of Knuth's formulas. A finger fills it.
visual('programming-hash-too-full', (stage) => {
  const W = 360, H = 318, N = 1600, ACROSS = 80, CELL = 4.3, LEFT = 8, MOST = 92, SEED = 3778;
  let full = 30; // percent
  const miss = (a) => (1 + 1 / (1 - a) ** 2) / 2, hit = (a) => (1 + 1 / (1 - a)) / 2;
  // The table, filled once: where each key landed, in the order they came.
  let s = SEED;
  const random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const came = new Int16Array(N).fill(N); // for each place: the number of the key that took it
  for (let n = 0; n < N * MOST / 100; n++) { let p = Math.floor(random() * N); while (came[p] < N) p = (p + 1) % N; came[p] = n; }
  const keys = () => Math.round(N * full / 100);
  /** For each place: how many looks a search for a missing key takes that begins there. */
  function looks() {
    const n = keys(), out = new Int16Array(N);
    let end = 0, run = 1;
    while (came[end] < n) end++;
    for (let i = 0; i < N; i++) { const p = (end - i + N) % N; run = came[p] < n ? run + 1 : 1; out[p] = run; }
    return out;
  }
  const svg = stage.svg(W, H, 'A table with 1600 places that fills up, and under it two curves: the looks for a key that is missing, and for one that is there');
  const KIND = ['a plain solid', 'b plain solid', 'c plain solid'], cells = KIND.map((c) => svg.add('path', { class: c }));
  svg.add('rect', { x: LEFT - 1, y: 5, width: ACROSS * CELL + 2, height: N / ACROSS * CELL + 2, class: 'f' });
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 80], box: [34, 112, 348, 288], xStep: 20, yStep: 20, xSay: (v) => (v === 100 ? 'full' : `${v}%`), yName: 'looks' });
  plot.curve((v) => (v < 99 ? miss(v / 100) : NaN), 'c bold');
  plot.curve((v) => (v < 99.5 ? hit(v / 100) : NaN), 'd bold');
  svg.add('text', { x: plot.X(81), y: plot.Y(36), class: 'end c', style: 'stroke:none;fill:var(--c)' }, 'the key is missing');
  svg.add('text', { x: plot.X(66), y: plot.Y(14), class: 'end d', style: 'stroke:none;fill:var(--c)' }, 'the key is there');
  const line = svg.add('line', { class: 'e dashed' }), dot = svg.add('circle', { r: 5, class: 'd dot' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const spot = () => [plot.X(full), plot.Y(miss(full / 100))];
  let mean = 1;
  stage.drawn(() => {
    const all = looks(), n = keys(), d = ['', '', ''];
    mean = all.reduce((a, b) => a + b, 0) / N;
    for (let p = 0; p < N; p++) if (came[p] < n) d[all[p] >= 20 ? 2 : all[p] >= 6 ? 1 : 0] += `M${round(LEFT + (p % ACROSS) * CELL, 1)} ${round(6 + Math.floor(p / ACROSS) * CELL, 1)}h3.6v3.6h-3.6z`;
    cells.forEach((c, i) => svg.set(c, { d: d[i] }));
    const [x, y] = spot();
    svg.set(line, { x1: x, x2: x, y1: plot.bottom, y2: y });
    svg.set(dot, { cx: x, cy: plot.Y(hit(full / 100)) });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const fill = (v) => { full = limit(Math.round(v), 5, MOST); };
  stage.handle({ at: spot, way: 'sideways', to: (x) => fill(plot.xAt(x)), axes: [{ label: 'How full the table is', min: 5, max: MOST, step: 1, get: () => full, set: fill, say: (v) => `${v}%` }] });
  stage.numbers(() => `${full}% full | [c:missing: ${say(miss(full / 100), 1)}] | [d:there: ${say(hit(full / 100), 1)}] | [c:missing in this table: ${say(mean, 1)}]`);
  const go = (v) => () => { full = v; stage.update(); };
  return {
    checks: { half: () => !stage.held && full === 50, five: () => !stage.held && Math.abs(miss(full / 100) - 5) <= 0.2, ninety: () => !stage.held && full === 90 },
    solve: { half: go(50), five: go(67), ninety: go(90) },
  };
});
