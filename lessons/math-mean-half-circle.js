// The mean of two lengths and the root of their product: a and b end to end are the width of a half circle. Its radius is their mean,
// and the height above the place where they meet is the root of their product. The height can't be more than the radius.
visual('math-mean-half-circle', (stage) => {
  const U = 27, LEFT = 18, BASE = 182, MOST = 12, LEAST = 4;
  let a = 1, sum = 10;
  const X = (x) => LEFT + x * U, height = () => Math.sqrt(a * (sum - a));

  const svg = stage.svg(360, 226, 'A half circle over two lengths a and b, with its radius and the height where they meet');
  const arc = svg.add('path', { class: 'f area' }), sides = svg.add('path', { class: 'f dashed' }), corner = svg.add('path', { class: 'f' });
  const radius = svg.add('line', { y1: BASE, class: 'd heavy' }), high = svg.add('line', { y1: BASE, class: 'c heavy' });
  const lines = ['a', 'b'].map((c) => svg.add('line', { y1: BASE, y2: BASE, class: `${c} heavy` }));
  const names = ['a', 'b'].map((c) => svg.add('text', { y: BASE + 27, class: `${c} strong middle` }));
  const mean = svg.add('text', { class: 'd strong' }), root = svg.add('text', { class: 'c strong' });
  svg.add('circle', { cx: X(0), cy: BASE, r: 4, class: 'a dot' });
  const grip = (color) => [svg.add('circle', { r: 14, class: `${color} halo` }), svg.add('circle', { r: 8, class: `${color} grip` })];
  const end = grip('b'), top = grip('c');

  stage.drawn(() => {
    const m = sum / 2, h = height(), px = X(a), py = BASE - h * U, left = a <= m;
    svg.set(arc, { d: `M${X(0)} ${BASE}A${m * U} ${m * U} 0 0 1 ${X(sum)} ${BASE}Z` });
    svg.set(sides, { d: `M${X(0)} ${BASE}L${px} ${py}L${X(sum)} ${BASE}` });
    // The right angle at the top, between the two dashed lines.
    const way = (x) => { const d = Math.hypot(X(x) - px, BASE - py); return [(X(x) - px) / d * 24, (BASE - py) / d * 24]; }, [p, q] = [way(0), way(sum)];
    svg.set(corner, { d: `M${px + p[0]} ${py + p[1]}l${q[0]} ${q[1]}L${px + q[0]} ${py + q[1]}` });
    svg.set(radius, { x1: X(m), x2: X(m), y2: BASE - m * U });
    svg.set(high, { x1: px, x2: px, y2: py });
    svg.set(lines[0], { x1: X(0), x2: px });
    svg.set(lines[1], { x1: px, x2: X(sum) });
    svg.set(names[0], { x: (X(0) + px) / 2 }, `a = ${a}`);
    svg.set(names[1], { x: (px + X(sum)) / 2 }, `b = ${sum - a}`);
    // Each value on the side of its line where the other line isn't.
    svg.set(mean, { x: X(m) + (left ? 8 : -8), y: BASE - 22, class: `d strong${left ? '' : ' end'}` }, say(m));
    const inner = Math.abs(a - m) >= 1.6; // room between the two lines
    svg.set(root, { x: px + (left === inner ? 8 : -8), y: BASE - (inner ? 14 : 22), class: `c strong${left === inner ? '' : ' end'}` }, `${exact(h, 1) ? '' : '≈ '}${say(h, 1)}`);
    for (const e of end) svg.set(e, { cx: X(sum), cy: BASE });
    for (const e of top) svg.set(e, { cx: px, cy: py });
  });
  stage.numbers(() => `[d:mean] $\\frac{\\a{${a}} + \\b{${sum - a}}}{2} = ${sum / 2}$ | [c:root] $\\sqrt{\\a{${a}} \\cdot \\b{${sum - a}}}$ ${is(height())}`);
  const setA = (v) => { a = limit(Math.round(v), 1, sum - 1); }, setSum = (v) => { sum = limit(Math.round(v), Math.max(LEAST, a + 1), MOST); };
  // The finger is over the arc, so its place sideways says how much of the width is a.
  stage.handle({ at: () => [X(a), BASE - height() * U], to: (x) => setA((x - LEFT) / U), axes: [{ label: 'a, with the same sum', min: 1, max: MOST - 1, step: 1, get: () => a, set: setA }] });
  stage.handle({ at: () => [X(sum), BASE], to: (x) => setSum((x - LEFT) / U), way: 'sideways', axes: [{ label: 'a and b together', min: LEAST, max: MOST, step: 1, get: () => sum, set: setSum }] });
  const go = (...v) => () => { [a, sum] = v; stage.update(); };
  return {
    checks: { four: () => sum === 10 && a * (sum - a) === 16, highest: () => sum === 10 && a === 5, small: () => sum === 8 && a === 4 },
    solve: { four: go(2, 10), highest: go(5, 10), small: go(4, 8) },
  };
});
