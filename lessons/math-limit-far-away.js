// What a fraction of polynomials does far away. A finger takes hold of the x axis and pulls it together, again and again, so more and more of the
// curve comes into view. Two bars show which part each term has in the top and the bottom at the right edge: the largest power takes it all.
visual('math-limit-far-away', (stage) => {
  const NEAR = 4, FAR = 1000, W = 360, BOX = [34, 12, 326, 178], REST = 0.75;
  // Each term is [factor, power]. last is the fraction of the largest powers alone.
  const LIST = [
    { top: [[2, 2], [5, 1]], low: [[1, 2], [4, 0]], last: () => 2, say: '\\frac{2x^2 + 5x}{x^2 + 4}' },
    { top: [[10, 1], [8, 0]], low: [[1, 2], [4, 0]], last: (x) => 10 / x, say: '\\frac{10x + 8}{x^2 + 4}' },
    { top: [[1, 3], [-9, 1]], low: [[1, 2], [4, 0]], last: (x) => x, say: '\\frac{x^3 - 9x}{x^2 + 4}', grows: true },
  ];
  const term = ([k, p], x) => k * x ** p, sum = (terms, x) => terms.reduce((s, t) => s + term(t, x), 0);
  let which = 0, wide = NEAR, grip = REST; // the curve, the x at the right edge, and where the finger holds the axis, from 0 in the middle to 1
  const it = () => LIST[which], f = (x) => sum(it().top, x) / sum(it().low, x);
  const name = ([k, p]) => `${Math.abs(k) === 1 && p ? '' : Math.abs(k)}${p ? 'x' : ''}${['', '', '²', '³'][p]}`;

  const svg = stage.svg(W, 290, 'The curve of a fraction, seen from nearer or farther, and bars for the size of each term at the right edge');
  const [L, T, R, B] = BOX, MX = (L + R) / 2;
  const plot = stage.plot({ svg, x: [-1, 1], y: [-0.5, 1], box: BOX, grid: false, numbers: false });
  const last = [-1, 1].map(() => plot.points([[0, 0]], 'b dashed bold')), curve = plot.points([[0, 0]], 'a bold');
  const over = svg.group(), bars = svg.group();
  /** Close together in the middle, where the curve bends, however far out the edges are. */
  const PLACES = Array.from({ length: 301 }, (_, i) => Math.sinh((i / 150 - 1) * 9) / Math.sinh(9));
  /** The numbers on an axis: 1, 2 or 5 with zeros, at most half of the way to its end. */
  const nice = (most) => { const p = 10 ** Math.floor(Math.log10(most)); return [5, 2, 1].map((k) => k * p).find((v) => v <= most + 1e-9); };

  function draw() {
    if (!stage.held) grip = REST;
    // The height stays the same for a curve that settles. One that grows needs a height that grows with it.
    const high = it().grows ? wide * 1.1 : 4.4, y = (v) => v / high;
    const inside = PLACES.filter((u) => u !== 0);
    curve.redo(inside.map((u) => [u, limit(y(f(u * wide)), -3, 3)]));
    // In two halves, as 10/x has none in the middle.
    last.forEach((half, i) => half.redo(inside.filter((u) => (u > 0) === (i > 0)).map((u) => [u, limit(y(it().last(u * wide)), -3, 3)])));
    over.clear();
    bars.clear();
    const tick = nice(wide / 2), up = it().grows ? nice(high * 0.75) : 2, zero = plot.Y(0);
    for (const s of [-1, 1]) {
      over.add('line', { x1: plot.X(s * tick / wide), x2: plot.X(s * tick / wide), y1: zero - 4, y2: zero + 4, class: 'axis' });
      over.add('text', { x: plot.X(s * tick / wide), y: zero + 18, class: 'middle' }, say(s * tick));
    }
    over.add('line', { x1: MX - 4, x2: MX + 4, y1: plot.Y(y(up)), y2: plot.Y(y(up)), class: 'axis' });
    over.add('text', { x: MX - 8, y: plot.Y(y(up)) - 4, class: 'end' }, say(up));
    over.add('circle', { cx: R, cy: plot.Y(y(f(wide))), r: 5, class: 'a dot' });
    const gx = plot.X(grip);
    over.add('circle', { cx: gx, cy: zero, r: 14, class: 'e halo' });
    over.add('circle', { cx: gx, cy: zero, r: 8, class: 'e grip' });
    over.add('path', { d: `M${gx - 18} ${zero}h-12m5 -5l-5 5l5 5`, class: 'e bold' });
    // The shares of the terms at the right edge, by their size without the sign.
    bars.add('text', { x: L, y: 210 }, `Size of the terms at x = ${say(wide, wide < 20 ? 1 : 0)}`);
    [[it().top, 220, 'Top'], [it().low, 254, 'Bottom']].forEach(([terms, by, what]) => {
      const all = terms.reduce((s, t) => s + Math.abs(term(t, wide)), 0), from = 60, full = W - 14 - from;
      let x = from;
      bars.add('text', { x: from - 8, y: by + 18, class: 'end' }, what);
      terms.forEach((t, i) => {
        const w = full * Math.abs(term(t, wide)) / all;
        bars.add('rect', { x, y: by, width: w, height: 26, class: `${i ? 'f' : 'b'} area` });
        if (w > 34) bars.add('text', { x: x + w / 2, y: by + 18, class: `${i ? '' : 'b'} strong middle` }, name(t));
        x += w;
      });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Right edge: $x$ = ${say(wide, wide < 20 ? 1 : 0)} | [a:Height] ${is(f(wide), wide > 300 ? 3 : 2)}`);
  const zoom = (w) => { wide = limit(w, NEAR, FAR); };
  // The axis is held where the finger took it: the same x stays under the finger, so everything else moves in. Let go, and it can be pulled again.
  stage.handle({
    at: () => [plot.X(grip), plot.Y(0)], way: 'sideways',
    to: (px) => { const next = limit((px - MX) / (R - MX), 0.12, 1); zoom(wide * grip / next); grip = next; },
  });
  stage.slider({
    label: 'How far you see', color: 'e', min: Math.log10(NEAR), max: 3, step: 0.01, get: () => Math.log10(wide), set: (v) => zoom(10 ** v),
    say: (v) => `to x = ${say(10 ** v, v < 1.3 ? 1 : 0)}`,
  });
  stage.choice({ label: 'The fraction', options: LIST.map((l) => `$${l.say}$`), get: () => which, set: (i) => { which = i; wide = NEAR; } });
  const go = (i) => () => { which = i; wide = 150; stage.update(); }, far = (i) => () => which === i && wide >= 100 - 1e-6;
  return {
    checks: { level: far(0), zero: far(1), grows: far(2) },
    solve: { level: go(0), zero: go(1), grows: go(2) },
  };
});
