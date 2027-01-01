// The Ising model in a plane: small magnets that save energy when they point as their neighbors do, and heat that flips them (Metropolis). A finger pulls the temperature.
visual('physics-many-agree', (stage) => {
  const COLS = 80, ROWS = 44, ONE = 4, ALL = COLS * ROWS, EDGE = 2 / Math.log(1 + Math.SQRT2), LOW = 1, HIGH = 4, W = 360, H = 322, L = 20;
  let t = 1.5, sweeps = 0, sum = ALL, seed = 21, due = 0;
  const spins = new Int8Array(ALL).fill(1);
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  /** Each magnet is asked once on average. The edges are joined, left to right and top to bottom. */
  function sweep(count = 1) {
    const costs = [0, 0, 0, 0, 0, 0, 0, 0, 0].map((_, d) => Math.exp(-d / t));
    for (let k = count * ALL; k > 0; k--) {
      const i = chance() * ALL | 0, x = i % COLS, s = spins[i];
      const near = spins[x ? i - 1 : i + COLS - 1] + spins[x < COLS - 1 ? i + 1 : i - COLS + 1] + spins[i >= COLS ? i - COLS : i + ALL - COLS] + spins[i < ALL - COLS ? i + COLS : i + COLS - ALL];
      const cost = 2 * s * near; // what a flip costs, in units of J
      if (cost <= 0 || chance() < costs[cost]) { spins[i] = -s; sum -= 2 * s; }
    }
    sweeps += count;
  }
  /** The part of all pairs of neighbors that point the same way. */
  function agree() { let n = 0; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const s = spins[y * COLS + x]; n += (s === spins[y * COLS + (x + 1) % COLS]) + (s === spins[(y + 1) % ROWS * COLS + x]); } return n / 2 / ALL; }
  const lead = () => Math.abs(sum) / ALL, exact = (v) => v >= EDGE ? 0 : (1 - Math.sinh(2 / v) ** -4) ** (1 / 8);
  sweep(60);

  const svg = stage.svg(W, H, 'A field of small magnets, each up or down, and below it a graph of how much one side leads at each temperature');
  svg.add('rect', { x: L - 2, y: 0, width: COLS * ONE + 4, height: ROWS * ONE + 4, rx: 4, class: 'b area plain', style: 'fill-opacity:.35' });
  const field = svg.add('path', { class: 'a solid plain' });
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [0, 1.8], box: [L, 190, 340, 290], xStep: 1, yStep: 4, grid: false });
  svg.add('text', { x: 340, y: 319, class: 'end' }, 'temperature');
  svg.add('text', { x: plot.X(EDGE) + 8, y: 316, class: 'middle' }, '2.27');
  svg.add('line', { x1: plot.X(EDGE), x2: plot.X(EDGE), y1: 200, y2: 302, class: 'f dashed' });
  const curve = plot.curve(exact, 'f bold dashed', LOW, EDGE - 1e-9), tail = plot.curve(() => 0, 'f bold dashed', EDGE, HIGH);
  const line = svg.add('line', { y1: 196, y2: 290, class: 'c bold' }), dot = svg.add('circle', { r: 6, class: 'd dot' }), halo = svg.add('circle', { cy: 206, r: 14, class: 'c halo' }), grip = svg.add('circle', { cy: 206, r: 8, class: 'c grip' });
  void curve; void tail;
  stage.drawn(() => {
    let d = '';
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (spins[y * COLS + x] > 0) { const from = x; while (x < COLS && spins[y * COLS + x] > 0) x++; d += `M${L + from * ONE} ${2 + y * ONE}h${(x - from) * ONE}v${ONE}h${(from - x) * ONE}z`; }
    svg.set(field, { d, style: 'shape-rendering:crispEdges' });
    const x = plot.X(t);
    svg.set(line, { x1: x, x2: x }); svg.set(dot, { cx: x, cy: plot.Y(lead()) });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
  });
  stage.numbers(() => `[c:temperature] ${t.toFixed(2)} | **${Math.round(agree() * 100)}%** of neighbors agree | [d:lead] ${Math.round(lead() * 100)}%`);
  const set = (v) => { const to = limit(snap(v, 0.05), LOW, HIGH); if (to === t) return; t = to; sweeps = 0; if (stage.calm) sweep(300); };
  stage.handle({ at: () => [plot.X(t), 206], way: 'sideways', to: (x) => set(plot.xAt(x)), axes: [{ label: 'Temperature', min: LOW, max: HIGH, step: 0.05, get: () => t, set, say: (v) => v.toFixed(2) }] });
  stage.motion((s) => { due += s * 90; const n = Math.min(3, Math.floor(due)); due = Math.min(1, due - n); if (n > 0) { sweep(n); stage.update(); } }, { held: false });
  const go = (v) => () => { set(v); if (sweeps < 300) sweep(300); stage.update(); }, still = () => !stage.held;
  return {
    checks: { apart: () => still() && t >= 3 && lead() < 0.2, edge: () => still() && t >= 2.2 && t <= 2.35 && sweeps >= 180, again: () => still() && t <= 1.7 && sweeps >= 30 && agree() >= 0.9 },
    solve: { apart: go(3.5), edge: go(2.3), again: go(1.5) },
  };
});
