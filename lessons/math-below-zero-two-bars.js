// A sum of two numbers with signs as two bars, one after the other. Bars of different signs lie back to back and cancel each other as far as both reach.
visual('math-below-zero-two-bars', (stage) => {
  const CX = 180, UNIT = 15.5, MOST = 10, FIRST = 52, SECOND = 122, AXIS = 200, HIGH = 14;
  let p = 5, q = -2;
  const X = (v) => CX + v * UNIT, sum = () => p + q, color = (v) => (v < 0 ? 'c' : 'a');
  const setP = (v) => { p = limit(Math.round(v), Math.max(-MOST, -MOST - q), Math.min(MOST, MOST - q)); };
  const setSum = (v) => { q = limit(Math.round(v), -MOST, MOST) - p; };
  /** How much of both bars cancels. */
  const canceled = () => (p * q < 0 ? Math.min(Math.abs(p), Math.abs(q)) : 0);

  const svg = stage.svg(360, 244, 'Two bars over a number line, one after the other, and below them what they make together');
  svg.add('line', { x1: X(-MOST) - 8, x2: X(MOST) + 8, y1: AXIS, y2: AXIS, class: 'axis' });
  for (let v = -MOST; v <= MOST; v++) {
    svg.add('line', { x1: X(v), x2: X(v), y1: AXIS, y2: AXIS + (v % 5 ? 6 : 11), class: 'axis' });
    if (v % 5 === 0) svg.add('text', { x: X(v), y: AXIS + 28, class: `middle ${v ? '' : 'strong'}` }, say(v));
  }
  svg.add('line', { x1: CX, x2: CX, y1: FIRST - 14, y2: AXIS, class: 'grid' });
  const all = svg.group(), grips = svg.group();
  const bar = (y, from, to, name, className) => {
    if (from !== to) all.add('rect', { x: X(Math.min(from, to)), y: y - HIGH / 2, width: Math.abs(to - from) * UNIT, height: HIGH, rx: 3, class: `${name} ${className}` });
  };
  const grip = (x, y, name) => { grips.add('circle', { cx: x, cy: y, r: 14, class: `${name} halo` }); grips.add('circle', { cx: x, cy: y, r: 8, class: `${name} grip` }); };
  stage.drawn(() => {
    all.clear();
    grips.clear();
    const gone = canceled(), s = Math.sign(p), t = Math.sign(q);
    all.add('line', { x1: X(p), x2: X(p), y1: FIRST, y2: SECOND, class: 'f dashed' });
    all.add('line', { x1: X(sum()), x2: X(sum()), y1: SECOND, y2: AXIS, class: 'f dashed' });
    bar(FIRST, 0, p - s * gone, color(p), 'solid');
    bar(FIRST, p - s * gone, p, color(p), 'dashed');
    bar(SECOND, p, p + t * gone, color(q), 'dashed');
    bar(SECOND, p + t * gone, sum(), color(q), 'solid');
    bar(AXIS - HIGH / 2 - 1, 0, sum(), color(sum()), 'solid');
    // Each value stands clear of the line that comes down beside it.
    all.add('text', { x: X(p / 2), y: FIRST - 22, class: `${color(p)} strong middle` }, say(p));
    all.add('text', { x: X(p) + (t || 1) * Math.max(Math.abs(q) * UNIT / 2, 20), y: SECOND - 22, class: `${color(q)} strong middle` }, q > 0 ? `+${q}` : say(q));
    all.add('text', { x: X(sum()) + (Math.sign(sum()) || 1) * 19, y: AXIS - 14, class: `${color(sum())} strong middle` }, say(sum()));
    grip(X(p), FIRST, color(p));
    grip(X(sum()), SECOND, color(q));
  });
  stage.numbers(() => `[${color(p)}:${say(p)}] [${color(q)}:${q < 0 ? '−' : '+'} ${Math.abs(q)}] = **${say(sum())}**${canceled() ? ` | ${canceled()} of each cancel` : ''}`);
  stage.handle({ at: () => [X(p), FIRST], to: (x) => setP((x - CX) / UNIT), way: 'sideways',
    axes: [{ label: 'The first number', min: -MOST, max: MOST, step: 1, get: () => p, set: setP }] });
  stage.handle({ at: () => [X(sum()), SECOND], to: (x) => setSum((x - CX) / UNIT), way: 'sideways',
    axes: [{ label: 'The end of the second bar', min: -MOST, max: MOST, step: 1, get: sum, set: setSum, say: () => `${say(q)}, together ${say(sum())}` }] });
  const set = (a, b) => () => { [p, q] = [a, b]; stage.update(); };
  return {
    checks: { deeper: () => !stage.held && p === -3 && q === -5, over: () => !stage.held && p === -3 && q === 5, mixed: () => !stage.held && p * q < 0 && sum() === -4 },
    solve: { deeper: set(-3, -5), over: set(-3, 5), mixed: set(-6, 2) },
  };
});
