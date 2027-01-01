// Rounding as a ball on hills: each round number is a dip, and the ball belongs to the dip it would roll into.
visual('math-rounding-dips', (stage) => {
  // The same picture for three sizes: n goes from 10 to 50, and stands for n / 10, n or n · 10.
  const SIZES = [0.1, 1, 10], U = 7.5, MIDDLE = 82, HIGH = 19, LINE = 152, BALL = 10;
  let size = 1, n = 23;
  const nearest = (v) => Math.floor(v / 10 + 0.5) * 10, off = () => Math.abs(n - nearest(n));
  const words = (v) => (size ? String(v * SIZES[size]) : (v / 10).toFixed(1));
  const round10 = (v) => String(round(v * SIZES[size], 1)); // a round number, without ".0"
  const X = (v) => 30 + (v - 10) * U, Y = (v) => MIDDLE + HIGH * Math.cos(v / 10 * TAU), slope = (v) => -HIGH * TAU / 10 * Math.sin(v / 10 * TAU) / U;
  /** Where the middle of a ball is that touches the ground at v. */
  const on = (v) => { const s = slope(v), l = Math.hypot(1, s); return [X(v) + BALL * s / l, Y(v) - BALL / l]; };
  /** The ground from a to b as smooth pieces, each a quarter of a hill or less. */
  function ground(a, b) {
    const count = Math.max(1, Math.ceil(Math.abs(b - a) / 2.5)), h = (b - a) / count;
    let d = `M${round(X(a), 1)} ${round(Y(a), 1)}`;
    for (let k = 0; k < count; k++) {
      const p = a + k * h, q = p + h, t = h * U / 3;
      d += `C${[X(p) + t, Y(p) + t * slope(p), X(q) - t, Y(q) - t * slope(q), X(q), Y(q)].map((v) => round(v, 1)).join(' ')}`;
    }
    return d;
  }
  const svg = stage.svg(360, 208, 'A ball on a row of hills over a number line. Each dip is a round number');
  const band = svg.add('path', { class: 'd area plain' });
  svg.add('path', { d: ground(10, 50), class: 'f bold' });
  svg.add('line', { x1: X(10), x2: X(50), y1: LINE, y2: LINE, class: 'axis' });
  for (let v = 10; v <= 50; v++) svg.add('line', { x1: X(v), x2: X(v), y1: LINE, y2: LINE + (v % 10 ? v % 5 ? 4 : 8 : 12), class: 'axis' });
  const names = [10, 20, 30, 40, 50].map((v) => svg.add('text', { x: X(v), y: LINE + 28, class: 'strong middle' }));
  const gap = svg.add('line', { y1: LINE, y2: LINE, class: 'c heavy' }), drop = svg.add('line', { y2: LINE, class: 'a dashed' });
  const home = svg.add('circle', { r: BALL, class: 'd bold dashed' }), way = svg.arrow('d bold');
  const ball = svg.group(), value = svg.add('text', { class: 'a strong middle' }), miss = svg.add('text', { y: LINE + 48, class: 'c middle' });
  ball.add('circle', { r: 15, class: 'a halo' });
  ball.add('circle', { r: BALL, class: 'a grip' });
  stage.drawn(() => {
    const goal = nearest(n), [x, y] = on(n), [low, high] = [limit(goal - 5, 10, 50), limit(goal + 5, 10, 50)], to = on(goal);
    svg.set(band, { d: `${ground(low, high)}L${X(high)} ${LINE}L${X(low)} ${LINE}Z` });
    names.forEach((t, i) => svg.set(t, { class: `${(i + 1) * 10 === goal ? 'd ' : ''}strong middle` }, round10((i + 1) * 10)));
    svg.set(ball.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(value, { x, y: y - 22 }, words(n));
    svg.set(drop, { x1: X(n), x2: X(n), y1: Y(n) });
    svg.set(gap, { x1: X(n), x2: X(goal) });
    svg.show(gap, n !== goal);
    svg.show(home, n !== goal);
    svg.set(home, { cx: to[0], cy: to[1] });
    // From the edge of the ball to the edge of its place in the dip.
    const l = Math.hypot(to[0] - x, to[1] - y), k = l ? (BALL + 5) / l : 0, e = l ? (BALL + 1) / l : 0;
    if (l > 2 * BALL + 8) way.to(x + (to[0] - x) * k, y + (to[1] - y) * k, to[0] - (to[0] - x) * e, to[1] - (to[1] - y) * e, 8);
    else way.show(false);
    svg.set(miss, { x: limit((X(n) + X(goal)) / 2, 40, 320) }, n === goal ? '' : `off by ${round(off() * SIZES[size], 1)}`);
  });
  stage.numbers(() => `[a:${words(n)}] ≈ [d:${round10(nearest(n))}]${n === nearest(n) ? '' : ` | [c:off by ${round(off() * SIZES[size], 1)}]`}`);
  const setN = (v) => { n = limit(Math.round(v), 10, 50); };
  stage.handle({ at: () => on(n), to: (x) => setN(10 + (x - 30) / U), way: 'sideways',
    axes: [{ label: 'The number', min: 10, max: 50, step: 1, get: () => n, set: setN, say: () => `${words(n)}, rounded ${round10(nearest(n))}` }] });
  stage.choice({ label: 'Round to', options: ['Ones', 'Tens', 'Hundreds'], get: () => size, set: (i) => { size = i; } });
  const set = (i, v) => () => { [size, n] = [i, v]; stage.update(); };
  return {
    checks: { lowest: () => size === 1 && n === 35, highest: () => size === 0 && n === 34, worst: () => size === 2 && off() === 5 },
    solve: { lowest: set(1, 35), highest: set(0, 34), worst: set(2, 25) },
  };
});
