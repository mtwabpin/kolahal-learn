// The fewest changes: a grid with the old lines down its side and the new ones along its top. A slider says how many changes are allowed, and the crossings that can be
// reached with them fill up like a wave. A ring is pulled to any of them and shows a cheapest way there (after E. W. Myers, 1986).
visual('programming-diff-wave', (stage) => {
  const W = 360, LEFT = 62, TOP = 32, STEP = 38, N = 7, H = TOP + N * STEP + 16;
  const PAIRS = [['ABCDEFG', 'BCAEFDG'], ['ABCDEFG', 'ABDEXFG']];
  let which = 0, allowed = 1, ring = [0, 0]; // ring: [old lines passed, new lines passed]
  /** The fewest changes to each crossing. Down and right are a change each, and a slant over two equal lines is free. */
  function table([a, b]) {
    const t = [];
    for (let i = 0; i <= a.length; i++) { t.push([]); for (let j = 0; j <= b.length; j++) t[i].push(!i || !j ? i + j : Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : Infinity)); }
    return t;
  }
  const TABLES = PAIRS.map(table), cost = (i, j) => TABLES[which][i][j], same = (i, j) => PAIRS[which][0][i] === PAIRS[which][1][j];
  /** A cheapest way to a crossing, read backward: free slants first, then whatever costs one less. */
  function way([i, j]) {
    const out = [[i, j]];
    while (i || j) {
      if (i && j && same(i - 1, j - 1) && cost(i - 1, j - 1) === cost(i, j)) { i--; j--; } else if (i && cost(i - 1, j) === cost(i, j) - 1) i--; else j--;
      out.unshift([i, j]);
    }
    return out;
  }
  const all = Array.from({ length: (N + 1) ** 2 }, (_, k) => [Math.floor(k / (N + 1)), k % (N + 1)]), reached = () => all.filter(([i, j]) => cost(i, j) <= allowed);
  const X = (j) => LEFT + j * STEP, Y = (i) => TOP + i * STEP;
  /** The reached crossing that is nearest to a place, in steps of the grid. */
  const nearest = (i, j) => reached().reduce((best, p) => (Math.hypot(p[0] - i, p[1] - j) < Math.hypot(best[0] - i, best[1] - j) - 1e-9 ? p : best));
  const svg = stage.svg(W, H, 'A grid with the lines of the old file down its side and those of the new one along its top, and the crossings that can be reached'), g = svg.group();
  stage.drawn(() => {
    if (cost(...ring) > allowed) ring = nearest(...ring);
    g.clear();
    const path = way(ring), word = 'font-family:var(--mono);font-size:16px;font-weight:600;stroke:none';
    for (let k = 0; k <= N; k++) { g.add('line', { x1: X(0), x2: X(N), y1: Y(k), y2: Y(k), class: 'grid' }); g.add('line', { x1: X(k), x2: X(k), y1: Y(0), y2: Y(N), class: 'grid' }); }
    for (const [i, j] of reached()) g.add('circle', { cx: X(j), cy: Y(i), r: 11, class: 'b area plain' });
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (same(i, j)) g.add('line', { x1: X(j), y1: Y(i), x2: X(j + 1), y2: Y(i + 1), class: 'a dashed bold' });
    path.slice(1).forEach(([i, j], n) => {
      const [k, l] = path[n], color = i > k && j > l ? 'a' : i > k ? 'c' : 'd';
      g.add('line', { x1: X(l), y1: Y(k), x2: X(j), y2: Y(i), class: `${color} heavy`, style: 'stroke-width:5' });
    });
    const out = new Set(), put = new Set();
    path.slice(1).forEach(([i, j], n) => { const [k, l] = path[n]; if (j === l) out.add(k); else if (i === k) put.add(l); });
    [...PAIRS[which][0]].forEach((c, i) => g.add('text', { x: 40, y: Y(i + 0.5) + 6, class: `${out.has(i) ? 'c' : ''} middle`, style: out.has(i) ? word : `${word};fill:var(--text)` }, out.has(i) ? `−${c}` : c));
    [...PAIRS[which][1]].forEach((c, j) => g.add('text', { x: X(j + 0.5), y: 20, class: `${put.has(j) ? 'd' : ''} middle`, style: put.has(j) ? word : `${word};fill:var(--text)` }, put.has(j) ? `+${c}` : c));
    g.add('text', { x: 14, y: Y(N / 2), class: 'middle', transform: `rotate(-90 14 ${Y(N / 2)})` }, 'old lines');
    for (const [i, j] of all) {
      const on = cost(i, j) <= allowed;
      if (on) g.add('text', { x: X(j), y: Y(i) + 4.5, class: 'middle', style: `fill:var(--text);font-weight:600` }, cost(i, j));
      else g.add('circle', { cx: X(j), cy: Y(i), r: 2, class: 'f solid plain' });
    }
    if (cost(N, N) > allowed) g.add('circle', { cx: X(N), cy: Y(N), r: 11, class: 'e bold dashed' });
    g.add('circle', { cx: X(ring[1]), cy: Y(ring[0]), r: 14, class: 'e heavy' });
  });
  const move = (i, j) => { ring = nearest(limit(i, 0, N), limit(j, 0, N)); };
  stage.handle({
    at: () => [X(ring[1]), Y(ring[0])], to: (x, y) => move((y - TOP) / STEP, (x - LEFT) / STEP),
    axes: [{ label: 'New lines passed', min: 0, max: N, step: 1, get: () => ring[1], set: (v) => move(ring[0], v) }, { label: 'Old lines passed', min: 0, max: N, step: 1, get: () => ring[0], set: (v) => move(v, ring[1]) }],
  });
  stage.numbers(() => `to the ring: ${cost(...ring)} ${cost(...ring) === 1 ? 'change' : 'changes'} | [b:${reached().length} of ${all.length} crossings reached]`);
  stage.slider({ label: 'Changes allowed', color: 'b', min: 0, max: 6, step: 1, get: () => allowed, set: (v) => { allowed = v; } });
  stage.choice({ label: 'The two files', options: ['Much moved', 'Little changed'], get: () => which, set: (v) => { if (v !== which) { which = v; allowed = 0; ring = [0, 0]; } } });
  const far = () => { const top = Math.max(...reached().map(([i, j]) => i + j)); return ring[0] + ring[1] === top; };
  const atGoal = () => ring[0] === N && ring[1] === N;
  const set = (w, n, p) => () => { [which, allowed, ring] = [w, n, p]; stage.update(); };
  return {
    checks: {
      one: () => !stage.held && which === 0 && allowed === 1 && far(),
      corner: () => !stage.held && which === 0 && atGoal() && allowed === cost(N, N),
      little: () => !stage.held && which === 1 && atGoal() && allowed === cost(N, N),
    },
    solve: { one: set(0, 1, [3, 2]), corner: set(0, 4, [N, N]), little: set(1, 2, [N, N]) },
    film: {
      one: async (film) => { await film.move([X(0), Y(0)], [X(2), Y(3)], 1.4); await film.wait(0.5); },
      corner: async (film) => { await film.set(1, 4); await film.move([X(ring[1]), Y(ring[0])], [X(N), Y(N)], 1.4); await film.wait(0.5); },
      little: async (film) => { await film.press('Little changed', 0.4); await film.set(1, 2); await film.move([X(ring[1]), Y(ring[0])], [X(N), Y(N)], 1.4); await film.wait(0.5); },
    },
  };
});
