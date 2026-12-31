// The game behind the exact meaning of a limit. The yellow band is given: how far off the height may be. The blue band is the answer: how
// far off x may be. Inside the blue band the curve is green where it keeps to the yellow one, and red where it leaves it.
visual('math-limit-epsilon-band', (stage) => {
  const AT = 2, GOAL = 2, FROM = 1, TO = 3, HIGH = 4.6, LEAST = 0.02, MOST = 0.9, SIZES = [1, 0.5, 0.2];
  const CURVES = [(x) => x * x / 2, (x) => x * x / 2 - (x > AT ? 1.5 : 0)];
  let which = 0, size = 0, d = MOST;
  const f = (x) => CURVES[which](x), e = () => SIZES[size];
  /** Whether every x in the band, except 2 itself, gives a height that is near enough. The curve is worst at the right edge, where it is steepest. */
  const fits = () => which === 0 && f(AT + d) - GOAL <= e() + 1e-9;

  const svg = stage.svg(360, 300, 'A curve with a level band around the height 2 and an upright band around x = 2');
  const back = svg.group();
  const plot = stage.plot({ svg, x: [FROM, TO], y: [0, HIGH], box: [34, 12, 316, 246], xStep: 1, yStep: 1, grid: false, xSay: (v) => (v === AT ? '2' : say(v)) });
  const level = back.add('rect', { class: 'b area plain' }), upright = back.add('rect', { class: 'a area plain' });
  const edges = svg.group(), curve = plot.inside.group(), over = svg.group();

  /** The curve from one x to another, on one side of 2. */
  const piece = (from, to, className) => {
    if (to - from < 1e-6) return;
    const d = Array.from({ length: 25 }, (_, i) => from + (to - from) * i / 24).map((x) => `${plot.X(x).toFixed(1)} ${plot.Y(f(x)).toFixed(1)}`).join('L');
    curve.add('path', { d: `M${d}`, class: className });
  };
  /** Where the curve is at the edge of the yellow band, on the side of 2 that s says, or 2 when it is outside from the start. */
  const edge = (s) => (which === 1 && s > 0 ? AT : Math.sqrt(2 * (GOAL + s * e())));
  function draw() {
    const { X, Y } = plot, l = X(AT - d), r = X(AT + d), top = Y(GOAL + e()), low = Y(GOAL - e()), hair = 1e-6;
    svg.set(level, { x: plot.left, width: plot.right - plot.left, y: top, height: low - top });
    svg.set(upright, { x: l, width: r - l, y: plot.top, height: plot.bottom - plot.top });
    edges.clear();
    curve.clear();
    over.clear();
    for (const y of [top, low]) edges.add('line', { x1: plot.left, x2: plot.right, y1: y, y2: y, class: 'b' });
    for (const x of [l, r]) edges.add('line', { x1: x, x2: x, y1: plot.top, y2: plot.bottom, class: 'a' });
    piece(FROM, AT - d, 'f bold');
    piece(AT + d, TO, 'f bold');
    const a = Math.max(AT - d, edge(-1)), b = Math.min(AT + d, edge(1));
    piece(AT - d, a, 'c heavy');
    piece(a, AT - hair, 'd heavy');
    piece(AT + hair, b, 'd heavy');
    piece(Math.max(b, AT + hair), AT + d, 'c heavy');
    if (which === 1) curve.add('circle', { cx: X(AT), cy: Y(0.5), r: 5, class: 'c bold', style: 'fill:var(--card)' });
    // The point at 2 doesn't count.
    curve.add('circle', { cx: X(AT), cy: Y(GOAL), r: 5, class: 'd bold', style: 'fill:var(--card)' });
    // How far each band reaches from its middle.
    over.add('path', { d: `M326 ${Y(GOAL)}V${top}M322 ${top}h8M322 ${Y(GOAL)}h8`, class: 'b bold' });
    over.add('text', { x: 336, y: (Y(GOAL) + top) / 2 + 5, class: 'b strong' }, 'ε');
    over.add('path', { d: `M${X(AT)} 282H${r}M${X(AT)} 278v8`, class: 'a bold' });
    over.add('text', { x: X(AT) - 22, y: 287, class: 'a strong middle' }, 'δ');
    over.add('circle', { cx: r, cy: 282, r: 14, class: 'a halo' });
    over.add('circle', { cx: r, cy: 282, r: 8, class: 'a grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:ε] = ${say(e())} | [a:δ] = ${say(d)} | ${fits() ? '[d:It fits]' : which && d === LEAST ? '[c:Still outside]' : '[c:Too wide]'}`);
  const pull = (v) => { d = limit(round(v), LEAST, MOST); };
  stage.handle({
    at: () => [plot.X(AT + d), 282], way: 'sideways', to: (x) => pull(plot.xAt(x) - AT),
    axes: [{ label: 'δ, how far x may be off', min: LEAST, max: MOST, step: 0.01, get: () => d, set: pull }],
  });
  stage.choice({ label: 'ε, how far the height may be off', options: SIZES.map((s) => `ε = ${s}`), get: () => size, set: (i) => { size = i; } });
  stage.choice({ label: 'The curve', options: ['Smooth curve', 'Curve with a jump'], get: () => which, set: (i) => { if (i !== which) d = MOST; which = i; } });
  const go = (c, s, v) => () => { [which, size, d] = [c, s, v]; stage.update(); };
  return {
    checks: { one: () => size === 0 && fits() && d >= 0.4, half: () => size === 1 && fits(), fifth: () => size === 2 && fits(), jump: () => which === 1 && size > 0 && d <= 0.05 },
    solve: { one: go(0, 0, 0.42), half: go(0, 1, 0.2), fifth: go(0, 2, 0.08), jump: go(1, 1, LEAST) },
  };
});
