// An inequality is half a plane: 12 coins for apples and pears. Each dot is a purchase. The line of those that cost exactly 12 is
// pulled at its two ends, which changes the prices, and the dots on one side of it are the ones that can be bought.
visual('math-half-plane-prices', (stage) => {
  const COINS = 12, ENDS = [2, 3, 4, 5, 6, 8], P = [2, 4], Q = [5, 1]; // the ends give prices with few digits
  let a = 4, b = 6, more = false; // how many apples alone, or pears alone, cost all the coins
  const apple = () => COINS / a, pear = () => COINS / b, cost = (x, y) => apple() * x + pear() * y;
  const fits = (x, y) => (more ? cost(x, y) >= COINS - 1e-9 : cost(x, y) <= COINS + 1e-9);

  const svg = stage.svg(360, 312, 'A plane of dots, one for each purchase of apples and pears, cut in two by a line');
  const plot = stage.plot({ svg, x: [-1, 9], y: [-1, 8], box: [16, 6, 346, 303], xStep: 1, yStep: 1, xName: 'apples' });
  svg.add('text', { x: plot.X(0) + 20, y: 17 }, 'pears');
  const { X, Y } = plot;
  const half = plot.inside.add('polygon', { class: 'e area plain' }), line = plot.inside.add('line', { class: 'e bold' });
  const dots = [];
  for (let x = 0; x <= 8; x++) for (let y = 0; y <= 7; y++) dots.push([x, y, svg.add('circle', { cx: X(x), cy: Y(y) })]);
  for (const [name, [x, y]] of [['P', P], ['Q', Q]]) {
    svg.add('circle', { cx: X(x), cy: Y(y), r: 10, class: 'c bold' });
    svg.add('text', { x: X(x) + 14, y: Y(y) - 8, class: 'c strong' }, name);
  }
  const grips = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  /** The part of the picture on the side that fits: its four corners, cut along the line. */
  function side() {
    const all = [[-1, -1], [9, -1], [9, 8], [-1, 8]], out = [], over = ([x, y]) => (cost(x, y) - COINS) * (more ? 1 : -1);
    all.forEach((p, i) => {
      const q = all[(i + 1) % 4], [u, v] = [over(p), over(q)];
      if (u >= 0) out.push(p);
      if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]);
    });
    return out;
  }
  stage.drawn(() => {
    svg.set(half, { points: side().map(([x, y]) => `${round(X(x))},${round(Y(y))}`).join(' ') });
    const at = (x) => b - b / a * x;
    svg.set(line, { x1: X(-2), y1: Y(at(-2)), x2: X(10), y2: Y(at(10)) });
    for (const [x, y, dot] of dots) svg.set(dot, fits(x, y) ? { r: 5.5, class: 'd dot' } : { r: 3, class: 'f dot' });
    for (const c of grips[0]) svg.set(c, { cx: X(a), cy: Y(0) });
    for (const c of grips[1]) svg.set(c, { cx: X(0), cy: Y(b) });
  });
  stage.numbers(() => `[a:Apple] ${say(apple())} | [b:pear] ${say(pear())} | $\\a{${round(apple())}}x + \\b{${round(pear())}}y ${more ? '\\ge' : '\\le'} 12$`);
  const near = (v) => ENDS.reduce((best, n) => (Math.abs(n - v) < Math.abs(best - v) ? n : best));
  const coins = (n) => `${n} for 12 coins, ${say(COINS / n)} each`;
  stage.handle({ at: () => [X(a), Y(0)], to: (x) => { a = near(plot.xAt(x)); }, way: 'sideways', axes: [{ label: 'Apples for all the coins', min: 2, max: 8, step: 1, get: () => a, set: (v) => { a = v === 7 ? (a === 8 ? 6 : 8) : near(v); }, say: coins }] });
  stage.handle({ at: () => [X(0), Y(b)], to: (x, y) => { b = near(plot.yAt(y)); }, way: 'upright', axes: [{ label: 'Pears for all the coins', min: 2, max: 8, step: 1, get: () => b, set: (v) => { b = v === 7 ? (b === 8 ? 6 : 8) : near(v); }, say: coins }] });
  stage.choice({ label: 'Which side', options: ['At most 12 coins', 'At least 12 coins'], get: () => Number(more), set: (i) => { more = i === 1; } });
  const go = (...to) => () => { [a, b, more] = to; stage.update(); };
  return {
    checks: { prices: () => a === 6 && b === 4 && !more, between: () => !more && fits(...P) && !fits(...Q), other: () => more },
    solve: { prices: go(6, 4, false), between: go(4, 8, false), other: go(4, 8, true) },
  };
});
