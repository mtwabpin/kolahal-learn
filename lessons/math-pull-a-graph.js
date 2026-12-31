// The graph of a root, pulled by hand: at its start it moves, at its second point it is stretched. Arrows show what each number of the formula did.
visual('math-pull-a-graph', (stage) => {
  const AT = 4; // the second point is 4 to the right of the start, where f is 2
  const f = (x) => (x < 0 ? NaN : Math.sqrt(x));
  let up = 2, right = -3, times = 1;
  const g = (x) => times * f(x - right) + up;

  const svg = stage.svg(360, 302, 'The graph of a root, and a copy of it that was moved and stretched');
  const plot = stage.plot({ svg, x: [-6, 8], y: [-6, 6], box: [14, 8, 346, 293], xStep: 2, yStep: 2, xName: 'x', yName: 'y' }), { X, Y } = plot;
  for (const v of [-5, -3, -1, 1, 3, 5, 7]) plot.inside.add('line', { x1: X(v), x2: X(v), y1: Y(-6), y2: Y(6), class: 'grid' });
  for (const v of [-5, -3, -1, 1, 3, 5]) plot.inside.add('line', { x1: X(-6), x2: X(8), y1: Y(v), y2: Y(v), class: 'grid' });
  plot.curve(f, 'f heavy dashed', 0, 8);
  svg.add('text', { x: X(7.6), y: Y(3.3), class: 'strong middle' }, 'f');
  const level = svg.add('line', { class: 'd dashed' }), stem = svg.add('path', { class: 'd bold' });
  const side = svg.add('path', { class: 'a bold' }), lift = svg.add('path', { class: 'c bold' });
  const line = plot.curve(g, 'e heavy', right, 8);
  const grips = ['e', 'd'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  /** An arrow along one of the two directions, or nothing when it has no length. */
  const arrow = (x1, y1, x2, y2) => {
    const [dx, dy] = [Math.sign(x2 - x1), Math.sign(y2 - y1)], h = 7;
    if (!dx && !dy) return '';
    return `M${x1} ${y1}L${x2} ${y2}M${x2 - h * (dx + dy)} ${y2 - h * (dy + dx)}L${x2} ${y2}L${x2 - h * (dx - dy)} ${y2 - h * (dy - dx)}`;
  };
  stage.drawn(() => {
    line.redo(g, right, 8);
    // They end at the edge of the grip, so that their heads are seen.
    const short = (from, to) => to - Math.sign(to - from) * (Math.abs(to - from) > 12 ? 10 : 0);
    svg.set(side, { d: arrow(X(0), Y(0), up ? X(right) : short(X(0), X(right)), Y(0)) });
    svg.set(lift, { d: arrow(X(right), Y(0), X(right), short(Y(0), Y(up))) });
    const tip = up + times * f(AT), sx = X(right + AT);
    svg.set(level, { x1: X(right), x2: sx, y1: Y(up), y2: Y(up) });
    svg.set(stem, { d: arrow(sx, Y(up), sx, short(Y(up), Y(tip))) });
    [[right, up], [right + AT, tip]].forEach(([x, y], i) => { for (const c of grips[i]) svg.set(c, { cx: X(x), cy: Y(y) }); });
  });
  const part = (n, color) => (n === 0 ? '' : `${n < 0 ? '-' : '+'} \\${color}{${Math.abs(n)}}`);
  const factor = () => (times === 1 ? '' : times === -1 ? '\\d{-}' : `\\d{${times}} \\cdot `);
  stage.numbers(() => `$y = ${factor()}f(x ${part(-right, 'a')}) ${part(up, 'c')}$ | $= ${factor()}\\sqrt{x ${part(-right, 'a')}} ${part(up, 'c')}$`);
  const setUp = (v) => { up = limit(Math.round(v), -3, 3); }, setRight = (v) => { right = limit(Math.round(v), -5, 3); }, setTimes = (v) => { times = limit(snap(v, 0.5), -1.5, 1.5); };
  stage.handle({
    at: () => [X(right), Y(up)], to: (px, py) => { setRight(plot.xAt(px)); setUp(plot.yAt(py)); },
    axes: [{ label: 'The start, sideways', min: -5, max: 3, step: 1, get: () => right, set: setRight }, { label: 'The start, up and down', min: -3, max: 3, step: 1, get: () => up, set: setUp }],
  });
  stage.handle({
    at: () => [X(right + AT), Y(up + times * f(AT))], to: (_, py) => setTimes((plot.yAt(py) - up) / f(AT)), way: 'upright',
    axes: [{ label: 'Times', min: -1.5, max: 1.5, step: 0.5, get: () => times, set: setTimes }],
  });
  const is3 = (r, u, t) => right === r && up === u && times === t;
  const set = (r, u, t) => () => { [right, up, times] = [r, u, t]; stage.update(); };
  return {
    checks: { right: () => is3(3, 0, 1), formula: () => is3(-4, -2, 1), flip: () => is3(0, 0, -0.5) },
    solve: { right: set(3, 0, 1), formula: set(-4, -2, 1), flip: set(0, 0, -0.5) },
  };
});
