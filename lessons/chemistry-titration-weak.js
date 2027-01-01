// A weak acid with a strong base: a finger pulls the middle of the curve up and down, and with it the strength of the acid. The volume at the end stays.
visual('chemistry-titration-weak', (stage) => {
  const ACID = 25, C = 0.1, KW = 1e-14, MOST = 11, HALF = 12.5;
  let pKa = 2.5;
  /** The volume of base (mL) at a pH, from the balance of the charges: H⁺ + Na⁺ = OH⁻ + A⁻. */
  const volume = (p, pk) => { const h = 10 ** -p, k = 10 ** -pk, d = h - KW / h; return ACID * (C * k / (k + h) - d) / (C + d); };
  /** The way back: the pH at a volume. The volume grows with the pH, so halving finds it. */
  function at(v, pk = pKa) {
    let low = 0, high = 13;
    for (let i = 0; i < 44; i++) { const m = (low + high) / 2; if (volume(m, pk) < v) low = m; else high = m; }
    return (low + high) / 2;
  }
  const rise = () => at(25.5) - at(24.5);
  const W = 360, H = 318, svg = stage.svg(W, H, 'Curves of two titrations: a strong acid, and one whose strength can be changed');
  const plot = stage.plot({ svg, x: [0, 50], y: [0, 14], box: [34, 20, 348, 290], xStep: 12.5, yStep: 7, xName: 'mL of base', yName: '', xSay: (v) => say(v, 1) });
  svg.add('text', { x: 40, y: 34, class: 'strong' }, 'pH');
  const list = (pk) => { const a = at(0, pk), b = at(50, pk); return Array.from({ length: 150 }, (_, i) => a + (b - a) * i / 149).map((p) => [volume(p, pk), p]); };
  const half = svg.add('line', { x1: plot.X(HALF), x2: plot.X(HALF), y1: plot.top, y2: plot.bottom, class: 'e dashed' });
  const end = svg.add('line', { x1: plot.X(25), x2: plot.X(25), y1: plot.top, y2: plot.bottom, class: 'd dashed' });
  svg.add('text', { x: plot.X(HALF), y: 13, class: 'e middle' }, 'half');
  svg.add('text', { x: plot.X(25), y: 13, class: 'd middle' }, 'all');
  plot.points(list(-3), 'f bold dashed');
  svg.add('text', { x: plot.X(1), y: plot.Y(0.35), class: '' }, 'strong acid');
  const curve = plot.points([[0, 0]], 'c bold');
  const point = svg.add('circle', { r: 6, class: 'd dot' }), name = svg.add('text', { class: 'd strong' });
  const halo = svg.add('circle', { cx: plot.X(HALF), r: 16, class: 'e halo' }), grip = svg.add('circle', { cx: plot.X(HALF), r: 9, class: 'e grip' }), mid = svg.add('text', { x: plot.X(HALF) + 22, class: 'e strong' });
  function draw() {
    curve.redo(list(pKa));
    const e = at(25), m = at(HALF);
    svg.set(point, { cx: plot.X(25), cy: plot.Y(e) });
    svg.set(name, { x: plot.X(25) + 13, y: plot.Y(e) + (e > 9.6 ? 30 : 5) }, `pH ${say(e, 1)}`);
    for (const g of [halo, grip]) svg.set(g, { cy: plot.Y(m) });
    svg.set(mid, { x: plot.X(HALF) - 22, y: plot.Y(m) - 9, class: 'e strong end' }, say(m, 2));
  }
  stage.drawn(draw);
  stage.numbers(() => `p*K*ₐ = **${say(pKa, 2)}** | from 24.5 to 25.5 mL the pH rises by **${say(rise(), 1)}**`.replace('p*K*ₐ', '$\\text{p}K_a$'));
  const set = (v) => { pKa = round(limit(snap(v, 0.05), 0, MOST), 2); };
  /** The strength that puts the middle of the curve at this pH. For all but the strongest it is the pH itself. */
  function pull(p) {
    let low = 0, high = MOST;
    for (let i = 0; i < 24; i++) { const m = (low + high) / 2; if (at(HALF, m) < p) low = m; else high = m; }
    const k = (low + high) / 2;
    set(Math.abs(k - 4.75) < 0.2 ? 4.75 : k); // a finger finds acetic acid
  }
  stage.handle({
    at: () => [plot.X(HALF), plot.Y(at(HALF))], way: 'upright', to: (x, y) => pull(plot.yAt(y)),
    axes: [{ label: 'pKa of the acid', min: 0, max: MOST, step: 0.05, get: () => pKa, set, say: (v) => say(v, 2) }],
  });
  const put = (v) => () => { pKa = v; stage.update(); };
  return {
    checks: { vinegar: () => !stage.held && pKa >= 4.7 && pKa <= 4.8, gone: () => !stage.held && rise() < 1, back: () => !stage.held && pKa <= 0.5 },
    solve: { vinegar: put(4.75), gone: put(9.3), back: put(0) },
  };
});
