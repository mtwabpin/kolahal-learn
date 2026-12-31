// How the work grows: n is pulled along the axis, and four curves show the steps of four kinds of programs.
visual('programming-growth-of-work', (stage) => {
  const W = 360, H = 300, MOST = 20, TOPS = [20, 100];
  /** The four kinds, with where the name stands at each height of the picture: [n, dx, dy, anchor]. */
  const KINDS = [
    { name: 'log₂ n', c: 'a', f: (n) => Math.log2(n), at: [[20, 0, 18, 'end'], [20, 0, -6, 'end']] },
    { name: 'n', c: 'd', f: (n) => n, at: [[16, -4, -8, 'end'], [20, -2, -8, 'end']] },
    { name: 'n²', c: 'b', f: (n) => n * n, at: [[Math.sqrt(19), 12, 6, 'start'], [Math.sqrt(94), 12, 6, 'start']] },
    { name: '2ⁿ', c: 'c', f: (n) => 2 ** n, at: [[Math.log2(18), -8, 2, 'end'], [Math.log2(92), -8, 2, 'end']] },
  ];
  let n = 2, zoom = 0;
  const svg = stage.svg(W, H, 'Four curves over the number n: log n, n, n squared and 2 to the n');
  const line = svg.add('line', { class: 'e dashed' });
  const views = TOPS.map((top, k) => {
    const group = svg.group();
    const plot = stage.plot({ svg: group, x: [0, MOST], y: [0, top], box: [32, 26, W - 12, H - 58], xStep: 5 });
    for (const kind of KINDS) {
      plot.curve(kind.f, `${kind.c} bold`, kind.name === 'log₂ n' ? 1 : 0, MOST);
      const [x, dx, dy, side] = kind.at[k];
      group.add('text', { x: plot.X(x) + dx, y: plot.Y(kind.f(x)) + dy, class: `${kind.c} strong ${side === 'end' ? 'end' : ''}` }, kind.name);
    }
    return { group, plot };
  });
  svg.add('text', { x: 6, y: 11 }, 'steps');
  const over = svg.group(), GRIP = H - 22;
  function draw() {
    const { plot } = views[zoom], x = plot.X(n);
    views.forEach((v, k) => svg.show(v.group, k === zoom));
    over.clear();
    svg.set(line, { x1: x, x2: x, y1: plot.top, y2: GRIP - 14 });
    for (const { c, f } of KINDS) {
      if (f(n) <= TOPS[zoom]) over.add('circle', { cx: x, cy: plot.Y(f(n)), r: 5, class: `${c} dot` });
    }
    over.add('circle', { cx: x, cy: GRIP, r: 14, class: 'e halo' });
    over.add('circle', { cx: x, cy: GRIP, r: 8, class: 'e grip' });
    over.add('text', { x: x + (n > 16 ? -20 : 20), y: GRIP + 5, class: `e strong ${n > 16 ? 'end' : ''}` }, `n = ${n}`);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [views[zoom].plot.X(n), GRIP], way: 'sideways',
    to: (x) => { n = limit(Math.round(views[zoom].plot.xAt(x)), 1, MOST); },
    axes: [{ label: 'n', min: 1, max: MOST, step: 1, get: () => n, set: (v) => { n = v; } }],
  });
  const large = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
  stage.numbers(() => `[a:log₂ n] ${is(Math.log2(n), 1)} | [d:n] = ${n} | [b:n²] = ${n * n} | [c:2ⁿ] = ${large(2 ** n)}`);
  stage.choice({ label: 'Height of the picture', options: TOPS.map((t) => `Up to ${t} steps`), get: () => zoom, set: (i) => { zoom = i; } });
  const set = (v) => () => { n = v; stage.update(); };
  // Only where n is let go: a finger on its way to another place passes these too.
  return { checks: { smaller: () => !stage.held && n === 3, tenfold: () => !stage.held && n === 10, four: () => !stage.held && n === 16 }, solve: { smaller: set(3), tenfold: set(10), four: set(16) } };
});
