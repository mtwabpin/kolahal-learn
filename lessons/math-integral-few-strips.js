// An area from a few measurements: a field between a path and a brook. The same widths, joined by flat, slanted or bent tops.
visual('math-integral-few-strips', (stage) => {
  const W = 360, H = 290, LONG = 120;
  const brook = (x) => 32 - 14 * Math.cos(Math.PI * x / 80), TRUE = 32 * LONG + 14 * 80 / Math.PI;
  let n = 2, tops = 0;
  const wide = () => LONG / n, widths = () => Array.from({ length: n + 1 }, (_, i) => brook(i * wide()));
  /** The height of the tops at x, in strip i: at the left measurement, on a straight line, or on the parabola through three of them. */
  function top(x, i) {
    const w = widths(), h = wide();
    if (tops === 0) return w[i];
    if (tops === 1) return w[i] + (w[i + 1] - w[i]) * (x / h - i);
    const k = i - i % 2, t = x / h - k - 1, [a, b, c] = [w[k], w[k + 1], w[k + 2]];
    return b + (c - a) / 2 * t + (a - 2 * b + c) / 2 * t * t;
  }
  function sum() {
    const w = widths(), h = wide(), add = (f) => Array.from({ length: n }, (_, i) => f(i)).reduce((a, b) => a + b, 0) * h;
    if (tops === 0) return add((i) => w[i]);
    if (tops === 1) return add((i) => (w[i] + w[i + 1]) / 2);
    return add((i) => (i % 2 ? w[i] * 4 + w[i + 1] + w[i - 1] : 0) / 3);
  }

  const svg = stage.svg(W, H, 'A field between a straight path and a brook, covered with strips');
  const plot = stage.plot({ svg, x: [0, LONG], y: [0, 52], box: [34, 12, 340, 256], xStep: 20, yStep: 10, grid: false, yName: 'm', numbers: true });
  const strips = plot.inside.group();
  const water = plot.curve(brook, 'a heavy'), rods = svg.group();
  svg.add('text', { x: plot.X(64), y: plot.Y(49), class: 'a strong middle' }, 'brook');
  svg.add('text', { x: 340, y: 286, class: 'strong end' }, 'path');
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    strips.clear();
    rods.clear();
    const h = wide(), { X, Y } = plot, put = (list) => list.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L');
    for (let i = 0; i < n; i++) {
      const xs = Array.from({ length: 13 }, (_, k) => (i + k / 12) * h), own = xs.map((x) => [x, top(x, i)]), real = xs.map((x) => [x, brook(x)]);
      strips.add('path', { class: 'd area', d: `M${X(i * h)} ${Y(0)}L${put(own)}L${X((i + 1) * h)} ${Y(0)}Z` });
      // What is missing, or too much.
      strips.add('path', { class: 'c solid plain', style: 'fill-opacity:.6', d: `M${put(own)}L${put(real.reverse())}Z` });
    }
    widths().forEach((w, i) => {
      rods.add('line', { x1: X(i * h), x2: X(i * h), y1: Y(0), y2: Y(w), class: 'bold', style: 'stroke:var(--text)' });
      rods.add('circle', { cx: X(i * h), cy: Y(w), r: 4, class: 'dot' });
    });
    for (const g of grip) svg.set(g, { cx: X(h), cy: Y(0) });
  }
  water.redo(brook);
  stage.drawn(draw);
  stage.numbers(() => `${n + 1} widths | [d:strips] ≈ ${say(sum(), 0)} m² | [c:off] by ≈ ${say(Math.abs(sum() - TRUE), 0)} m²`);
  const set = (v) => { n = limit(2 * Math.round(v / 2), 2, 12); };
  stage.handle({
    at: () => [plot.X(wide()), plot.Y(0)], to: (x) => set(LONG / Math.max(plot.xAt(x), 1)), way: 'sideways',
    axes: [{ label: 'Number of strips', min: 2, max: 12, step: 2, get: () => n, set }],
  });
  stage.choice({ label: 'Tops of the strips', options: ['Flat', 'Slanted', 'Bent'], get: () => tops, set: (i) => { tops = i; } });
  const off = () => Math.abs(sum() - TRUE), go = (i, v) => () => { tops = i; set(v); stage.update(); };
  return {
    checks: { flat: () => tops === 0 && off() < 100, slanted: () => tops === 1 && n === 4, bent: () => tops === 2 && n === 4 },
    solve: { flat: go(0, 10), slanted: go(1, 4), bent: go(2, 4) },
  };
});
