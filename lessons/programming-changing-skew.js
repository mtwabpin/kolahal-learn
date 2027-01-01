// Two accounts as a plane: one to the right, one upward. Each withdrawal moves along its own axis and checks the rule for itself. Together they go to a corner that nobody checked.
visual('programming-changing-skew', (stage) => {
  const W = 360, H = 316, A = 60, B = 40, INK = 'stroke:none;fill:var(--text)';
  let w = [30, 30], serial = 0;
  const svg = stage.svg(W, H, 'A plane with account A to the right and account B upward. Below a slanted line the two together are less than zero');
  const plot = stage.plot({ svg, x: [-60, 80], y: [-80, 60], box: [34, 24, 344, 288], xName: 'A', yName: 'B', xStep: 20, yStep: 20, numbers: false }), { X, Y } = plot, g = svg.group();
  const ok = (k) => w[k] <= A + B; // what the program checks: the rule, with the sums that it has read
  /** Where the accounts are at the end: [A, B]. Serializable: 2 is cancelled, begins again, and sees what 1 has left. */
  function end() {
    const a = ok(0) ? w[0] : 0, left = A + B - (serial ? a : 0);
    return [A - a, B - (w[1] <= left ? w[1] : 0)];
  }
  const sum = () => { const [a, b] = end(); return a + b; };
  // The numbers stand at the edges, where no arrow and no point comes over them.
  for (let v = -60; v <= 80; v += 20) svg.add('text', { x: X(v), y: 306, class: 'middle' }, say(v));
  for (let v = -80; v <= 60; v += 20) svg.add('text', { x: 28, y: Y(v) + 5, class: 'end' }, say(v));
  stage.drawn(() => {
    g.clear();
    // The line A + B = 0 goes from (-60, 60) to (80, -80), the corners of the plane.
    g.add('path', { d: `M${X(-60)} ${Y(60)}L${X(80)} ${Y(-80)}L${X(-60)} ${Y(-80)}Z`, class: 'c area plain', style: 'fill-opacity:.16' });
    g.add('line', { x1: X(-60), y1: Y(60), x2: X(80), y2: Y(-80), class: 'c bold' });
    g.add('text', { x: X(-55), y: Y(-62), class: 'c' }, 'together below 0');
    const one = [A - w[0], B], two = [A, B - w[1]], [a, b] = end(), bad = a + b < 0;
    g.add('path', { d: `M${X(one[0])} ${Y(one[1])}V${Y(two[1])}H${X(two[0])}`, class: 'f dashed' });
    const r1 = g.arrow(`${ok(0) ? 'a' : 'f'} bold`), r2 = g.arrow(`${ok(1) ? 'b' : 'f'} bold`);
    r1.to(X(A), Y(B), X(one[0]) + 9, Y(B));
    r2.to(X(A), Y(B), X(A), Y(two[1]) - 9);
    g.add('circle', { cx: X(A), cy: Y(B), r: 5, class: 'dot' });
    g.add('text', { x: X(A) + 10, y: Y(B) - 9, class: 'end', style: INK }, 'start');
    for (const [k, [x, y]] of [one, two].entries()) { g.add('circle', { cx: X(x), cy: Y(y), r: 14, class: `${k ? 'b' : 'a'} halo` }); g.add('circle', { cx: X(x), cy: Y(y), r: 8, class: `${k ? 'b' : 'a'} grip` }); }
    g.add('circle', { cx: X(a), cy: Y(b), r: 7, class: `${bad ? 'c' : 'd'} dot` });
    g.add('circle', { cx: X(a), cy: Y(b), r: 12, class: `${bad ? 'c' : 'd'} bold` });
  });
  const put = (k, v) => { w[k] = limit(Math.round(v / 10) * 10, 30, 110); };
  ['A', 'B'].forEach((name, k) => stage.handle({
    at: () => (k ? [X(A), Y(B - w[1])] : [X(A - w[0]), Y(B)]), way: k ? 'upright' : 'sideways', to: (x, y) => put(k, k ? B - plot.yAt(y) : A - plot.xAt(x)),
    axes: [{ label: `Taken from ${name}`, min: 30, max: 110, step: 10, get: () => w[k], set: (v) => put(k, v), say: (v) => `${say(v)} coins` }],
  }));
  stage.numbers(() => {
    const [a, b] = end(), stop = [0, 1].filter((k) => !ok(k)).map((k) => 'AB'[k]), late = serial && ok(0) && ok(1) && w[0] + w[1] > A + B;
    return `A ${say(a)}, B ${say(b)}: together ${sum() < 0 ? `[c:${say(sum())}]` : `**${say(sum())}**`} | ${stop.length ? `from ${stop.join(' and ')}: refused, too much` : late ? 'from B: refused at the second try' : serial ? 'from B: begun twice' : 'each one was allowed'}`;
  });
  stage.choice({ label: 'The isolation level in PostgreSQL', options: ['Repeatable read', 'Serializable'], get: () => serial, set: (v) => { serial = v; } });
  const go = (a, b, s) => () => { w = [a, b]; serial = s; stage.update(); }, still = () => !stage.held;
  return {
    checks: { wrong: () => still() && !serial && ok(0) && ok(1) && sum() < 0, serial: () => still() && serial === 1 && ok(0) && ok(1) && w[0] + w[1] > A + B, exact: () => still() && serial === 1 && w[0] + w[1] === A + B },
    solve: { wrong: go(80, 70, 0), serial: go(80, 70, 1), exact: go(40, 60, 1) },
  };
});
