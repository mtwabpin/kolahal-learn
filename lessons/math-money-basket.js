// What a sum buys: a rectangle as high as the price and as wide as the number of things, so its area is the sum. Pulling through the years moves its corner.
visual('math-money-basket', (stage) => {
  const SUM = 1000, PRICE = 10, MOST = 25, X0 = 44, BASE = 240, WIDE = 2.1, HIGH = 4.9, KINDS = [3, 6]; // units for a thing, and for 1 of the price
  let year = 0, kind = 0, interest = 0; // interest in percent a year
  const inflation = () => KINDS[kind], price = (n = year) => PRICE * (1 + inflation() / 100) ** n;
  const money = (n = year) => SUM * (1 + interest / 100) ** n, buys = (n = year) => money(n) / price(n);
  const place = (n = year) => [X0 + buys(n) * WIDE, BASE - price(n) * HIGH];

  const svg = stage.svg(360, 292, 'A rectangle: its height is the price of one thing, its width is how many things the sum buys');
  for (const v of [10, 20, 30, 40]) {
    svg.add('line', { x1: X0, x2: X0 + 285, y1: BASE - v * HIGH, y2: BASE - v * HIGH, class: 'grid' });
    svg.add('text', { x: X0 - 6, y: BASE - v * HIGH + 4, class: 'end' }, v);
  }
  svg.add('text', { x: X0 - 34, y: 16, class: 'c' }, 'price of one thing');
  const now = svg.add('rect', { x: X0, y: BASE - PRICE * HIGH, width: 100 * WIDE, height: PRICE * HIGH, class: 'f dashed' });
  const way = svg.add('path', { class: 'f dashed' }), marks = svg.group(), box = svg.add('rect', { x: X0, class: 'a area plain' });
  const up = svg.add('line', { x1: X0, x2: X0, y1: BASE, class: 'c heavy' }), across = svg.add('line', { x1: X0, y1: BASE, y2: BASE, class: 'b heavy' });
  const inside = svg.add('text', { class: 'a strong middle' });
  // Each small box stands for 5 things.
  const things = Array.from({ length: 27 }, (_, i) => {
    const x = X0 + i * 5 * WIDE + 1;
    return [svg.add('rect', { x, y: BASE + 9, width: 8.5, height: 12, rx: 2, class: 'b' }), svg.add('rect', { x, y: BASE + 9, width: 8.5, height: 12, rx: 2, class: 'b solid plain' })];
  });
  const count = svg.add('text', { x: X0, y: BASE + 42, class: 'b strong' });
  const knob = svg.group();
  // Not in the accent: in a light theme that is close to the red of the price.
  knob.add('circle', { r: 14, class: 'd halo' });
  knob.add('circle', { r: 8, class: 'd grip' });
  stage.drawn(() => {
    const [x, y] = place(), n = buys(), corner = (k) => place(k).map((v) => round(v, 1)).join(' ');
    svg.set(way, { d: `M${Array.from({ length: MOST + 1 }, (_, k) => corner(k)).join('L')}` });
    marks.clear();
    for (let k = 5; k <= MOST; k += 5) {
      const [mx, my] = place(k);
      marks.add('circle', { cx: mx, cy: my, r: 3, class: 'f solid plain' });
      if (Math.hypot(mx - x, my - y) > (k === 5 ? 62 : 32)) marks.add('text', { x: mx + 9, y: my + 1 }, k === 5 ? 'year 5' : k);
    }
    svg.set(box, { y, width: x - X0, height: BASE - y });
    svg.set(up, { y2: y });
    svg.set(across, { x2: x });
    svg.set(inside, { x: (X0 + x) / 2, y: BASE - 18 }, `sum ${say(money(), 0)}`);
    things.forEach(([line, full], i) => {
      const part = limit((n + 1e-6 - i * 5) / 5, 0, 1);
      svg.show(line, i < 20 || part > 0);
      svg.set(full, { width: 8.5 * part });
      svg.show(full, part > 0.02);
    });
    svg.set(count, {}, `buys ${say(n, 0)} things`);
    svg.set(knob.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.show(now, year > 0);
  });
  stage.numbers(() => `year ${year} | [c:price] ${is(price(), 1)} | [a:sum] ${is(money(), 0)}`);
  const go = (v) => { year = limit(Math.round(v), 0, MOST); };
  /** The year whose corner is nearest to the finger. */
  const nearest = (x, y) => {
    let best = 0, least = Infinity;
    for (let k = 0; k <= MOST; k++) { const [a, b] = place(k), d = Math.hypot(a - x, b - y); if (d < least) [best, least] = [k, d]; }
    return best;
  };
  stage.handle({ at: () => place(), to: (x, y) => go(nearest(x, y)), axes: [{ label: 'Years', min: 0, max: MOST, step: 1, get: () => year, set: go }] });
  const setInterest = (v) => { interest = limit(v, 0, inflation() + 1); };
  stage.choice({ label: 'How fast prices rise', options: ['Prices +3% a year', '+6% a year'], get: () => kind, set: (i) => { kind = i; setInterest(interest); } });
  stage.stepper({ label: 'Interest', color: 'a', min: 0, max: 7, get: () => interest, set: setInterest, say: (v) => `${v}%` });
  const set = (k, n, i) => () => { [kind, year, interest] = [k, n, i]; stage.update(); };
  return {
    checks: { half: () => kind === 0 && interest === 0 && year === 24, faster: () => kind === 1 && interest === 0 && year === 12, keeps: () => kind === 1 && interest === 6 && year >= 12 },
    solve: { half: set(0, 24, 0), faster: set(1, 12, 0), keeps: set(1, 12, 6) },
  };
});
