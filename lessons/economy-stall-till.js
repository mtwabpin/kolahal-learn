// Profit and cash: a month of a stall. The finger moves the days on which money is paid. The line of the till changes, the line of the profit doesn't.
visual('economy-stall-till', (stage) => {
  const DAYS = 30, START = 30, SALE = 60, GOODS = 30, WAGE = 10, GIVEN = 6, WAGES = [10, 20], LOAN = 30;
  let school = 8, pay = 4, loan = 0;
  /** What is in the till at the end of a day, and the profit up to then: a sale counts when the goods are handed over, the goods with it, wages when they were worked for. */
  const till = (d) => START + (loan && d >= 1 ? LOAN : 0) + (d >= school ? SALE : 0) - (d >= pay ? GOODS : 0) - WAGE * WAGES.filter((w) => d >= w).length;
  const profit = (d) => (d >= GIVEN ? SALE - GOODS : 0) - WAGE * WAGES.filter((w) => d >= w).length;
  const days = Array.from({ length: DAYS + 1 }, (_, d) => d), low = () => Math.min(...days.map(till));

  const svg = stage.svg(360, 324, 'The coins in a till and the profit over 30 days, and under them the days on which two payments are made');
  const plot = stage.plot({ svg, x: [0, DAYS], y: [-34, 124], box: [34, 8, 312, 196], xStep: 10, yStep: 30, xSay: () => '' }), { X, Y } = plot;
  const over = plot.inside.add('path', { class: 'a area plain' }), under = plot.inside.add('path', { class: 'c area plain', style: 'fill-opacity:.6' });
  const gain = plot.inside.add('path', { class: 'd heavy' }), cash = plot.inside.add('path', { class: 'a heavy' });
  const names = [['a', till, 'till'], ['d', profit, 'profit']].map(([c, f, w]) => [svg.add('text', { x: 318, class: `${c} strong` }, w), f]);
  const steps = (f) => days.map((d) => (d ? `H${X(d)}V${Y(f(d))}` : `M${X(0)} ${Y(f(0))}`)).join('');
  /** The area between a line of steps and zero, over it or under it. */
  const filled = (sign) => `M${X(0)} ${Y(0)}V${Y(sign * Math.max(0, sign * till(0)))}${days.slice(1).map((d) => `H${X(d)}V${Y(sign * Math.max(0, sign * till(d)))}`).join('')}V${Y(0)}Z`;
  const texts = [], rows = [['d', 240, () => school, `the school pays you ${SALE}`], ['b', 300, () => pay, `you pay ${GOODS} for the goods`]].map(([c, y, get, word]) => {
    svg.add('line', { x1: X(0), x2: X(DAYS), y1: y, y2: y, class: 'axis' });
    for (const d of [0, 10, 20, 30]) svg.add('line', { x1: X(d), x2: X(d), y1: y - 4, y2: y + 4, class: 'axis' });
    const guide = svg.add('line', { y1: 196, y2: y, class: `${c} dashed` });
    texts.push([word, y - 20]);
    return { y, get, guide, day: svg.add('text', { x: 318, y: y + 5, class: `${c} strong`, style: 'font-size:13px' }), halo: svg.add('circle', { cy: y, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cy: y, r: 8, class: `${c} grip` }) };
  });

  for (const [t, y] of texts) svg.add('text', { x: 34, y, style: 'paint-order:stroke;stroke:var(--card);stroke-width:5px;stroke-linejoin:round' }, t); // over the lines

  stage.drawn(() => {
    svg.set(over, { d: filled(1) });
    svg.set(under, { d: filled(-1) });
    svg.set(cash, { d: steps(till) });
    svg.set(gain, { d: steps(profit) });
    for (const [t, f] of names) svg.set(t, { y: Y(f(DAYS)) + 5 });
    for (const r of rows) {
      const x = X(r.get());
      svg.set(r.guide, { x1: x, x2: x });
      for (const e of [r.halo, r.grip]) svg.set(e, { cx: x });
      svg.set(r.day, {}, `day ${r.get()}`);
    }
  });
  stage.numbers(() => `[a:till: lowest ${say(low())}, at the end ${say(till(DAYS))}] | [d:profit ${say(profit(DAYS))}]`);
  const moves = [[(v) => { school = limit(Math.round(v), GIVEN, 29); }, 'Day on which the school pays', GIVEN], [(v) => { pay = limit(Math.round(v), 1, 29); }, 'Day on which you pay for the goods', 1]];
  rows.forEach((r, i) => stage.handle({ at: () => [X(r.get()), r.y], way: 'sideways', to: (x) => moves[i][0](plot.xAt(x)), axes: [{ label: moves[i][1], min: moves[i][2], max: 29, step: 1, get: r.get, set: moves[i][0], say: (v) => `day ${v}` }] }));
  stage.choice({ label: 'A loan', options: ['No loan', `Borrow ${LOAN} on day 1`], get: () => loan, set: (i) => { loan = i; } });
  const put = (s, p, l) => () => { school = s; pay = p; loan = l; stage.update(); };
  return {
    checks: { late: () => !stage.held && !loan && school >= 24 && low() < 0, later: () => !stage.held && !loan && school >= 24 && low() >= 0, loan: () => !stage.held && loan === 1 && school >= 24 && pay <= 8 },
    solve: { late: put(25, 4, 0), later: put(25, 26, 0), loan: put(25, 4, 1) },
  };
});
