// Two straight lines, x − p and x − q, and the parabola that is their product. The places where the lines cross the axis are
// pulled, and the parabola crosses there too.
visual('math-zeros-and-factors', (stage) => {
  const END = 6, STEM = 44;
  let p = -2, q = 3;
  const svg = stage.svg(360, 306, 'Two rising lines and the parabola that is their product. All cross the x axis at p and q');
  const plot = stage.plot({ svg, x: [-6.7, 6.7], y: [-10, 12], box: [10, 8, 350, 298], xStep: 2, yStep: 5, xName: 'x' });
  const middle = plot.inside.add('line', { y1: plot.top, y2: plot.bottom, class: 'f dashed' });
  const lineP = plot.curve(() => 0, 'a'), lineQ = plot.curve(() => 0, 'b'), curve = plot.curve(() => 0, 'e bold');
  const zero = plot.Y(0);
  // Each point hangs on a stem, one below the axis and one above, so that both can be pulled to the same place.
  const point = (color, letter, way) => {
    const g = svg.group();
    g.add('line', { y1: zero, y2: zero + way * STEM, class: `${color} bold` });
    g.add('circle', { cy: zero, r: 5, class: `${color} dot` });
    g.add('circle', { cy: zero + way * STEM, r: 14, class: `${color} halo` });
    g.add('circle', { cy: zero + way * STEM, r: 8, class: `${color} grip` });
    g.add('text', { y: zero + (way > 0 ? STEM + 31 : -STEM - 20), class: `${color} strong middle` }, letter);
    return g;
  };
  const atP = point('a', 'p', 1), atQ = point('b', 'q', -1);
  stage.drawn(() => {
    lineP.redo((x) => x - p);
    lineQ.redo((x) => x - q);
    curve.redo((x) => (x - p) * (x - q));
    svg.set(middle, { x1: plot.X((p + q) / 2), x2: plot.X((p + q) / 2) });
    svg.set(atP.root, { transform: `translate(${plot.X(p)} 0)` });
    svg.set(atQ.root, { transform: `translate(${plot.X(q)} 0)` });
  });
  const factor = (n, color) => `(x ${n < 0 ? '+' : '-'} \\${color}{${Math.abs(n)}})`;
  const plus = (n, after = '') => (n ? `${n < 0 ? '-' : '+'} ${after && Math.abs(n) === 1 ? '' : Math.abs(n)}${after}` : '');
  stage.numbers(() => `$${factor(p, 'a')}${factor(q, 'b')} = x^2 ${plus(-p - q, 'x')} ${plus(p * q)}$ | Sum ${is(p + q)}, product ${is(p * q)}`);
  const setP = (v) => { p = limit(Math.round(v), -END, END); }, setQ = (v) => { q = limit(Math.round(v), -END, END); };
  const pull = (label, way, get, set) => stage.handle({
    at: () => [plot.X(get()), zero + way * STEM], to: (x) => set(plot.xAt(x)), way: 'sideways',
    axes: [{ label, min: -END, max: END, step: 1, get, set }],
  });
  pull('Zero p', 1, () => p, setP);
  pull('Zero q', -1, () => q, setQ);
  const are = (low, high) => Math.min(p, q) === low && Math.max(p, q) === high;
  const set = (...to) => () => { [p, q] = to; stage.update(); };
  return {
    checks: { eight: () => are(2, 4), mixed: () => are(-3, 1), touch: () => p === q && p * q === 9 },
    solve: { eight: set(2, 4), mixed: set(-3, 1), touch: set(-3, -3) },
  };
});
