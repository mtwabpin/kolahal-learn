// What a central bank pulls at: a shock has lifted inflation to 7%. The finger sets the interest rate from years 1, 3 and 5 on, and a small model of the economy works
// out what follows: the rate acts on how much there is to do one year later, and that acts on inflation another year later. The delays are those of Svensson's model of 1997, where HABIT is 1; the numbers are invented.
visual('economy-money-rate', (stage) => {
  const YEARS = 8, GOAL = 2, CALM = 1, SHOCK = 7, PULL = 0.5, PUSH = 0.4, LAST = 0.5, HABIT = [0.9, 0.3];
  const rate = [3, 3, 3];
  let fades = 0;
  /** Year by year: inflation and how much more or less than usual there is to do, both in percent. HABIT: how much of a rise people count on again next year. */
  const run = (r = rate, k = fades) => {
    const w = HABIT[k], price = [GOAL, SHOCK], busy = [0, 0];
    for (let t = 1; t < YEARS; t++) {
      const hoped = w * price[t] + (1 - w) * GOAL; // what people count on for the next year
      busy.push(LAST * busy[t] - PULL * (r[Math.min(2, Math.floor((t - 1) / 2))] - hoped - CALM));
      price.push(hoped + PUSH * busy[t]);
    }
    return { price, busy };
  };

  const svg = stage.svg(360, 320, 'The interest rate in three steps, inflation over eight years, and bars for how much businesses have to do');
  const plot = stage.plot({ svg, x: [0, YEARS + 0.2], y: [-5, 15], box: [34, 20, 296, 206], xStep: 1, yStep: 5, numbers: false }), { X, Y } = plot;
  for (const v of [-5, 0, 5, 10, 15]) svg.add('text', { x: 29, y: Y(v) + 4, class: 'end' }, v ? say(v) : 0);
  svg.add('text', { x: 4, y: 11 }, 'percent a year');
  svg.add('line', { x1: X(0), x2: X(YEARS + 0.2), y1: Y(GOAL), y2: Y(GOAL), class: 'f dashed bold' });
  const names = [['c', 'inflation'], ['e', 'rate'], ['f', 'goal 2']].map(([c, w]) => svg.add('text', { x: 300, class: c }, w));
  const line = plot.points([[0, 0]], 'c heavy'), dots = Array.from({ length: YEARS + 1 }, () => plot.inside.add('circle', { r: 4, class: 'c dot' })), steps = svg.add('path', { class: 'e bold' });
  const MID = 262, TALL = 3.4, bars = Array.from({ length: YEARS + 1 }, (_, t) => svg.add('rect', { x: X(t) - 9, width: 18, rx: 2 }));
  svg.add('line', { x1: X(0) - 10, x2: X(YEARS + 0.2), y1: MID, y2: MID, class: 'axis' });
  svg.add('text', { x: 304, y: MID - 5, class: 'd' }, 'busier');
  svg.add('text', { x: 304, y: MID + 14, class: 'b' }, 'less to do');
  for (let t = 0; t <= YEARS; t += 2) svg.add('text', { x: X(t), y: 316, class: 'middle' }, t ? t : 'year 0');
  const grips = rate.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const place = (i) => [X(2 + 2 * i), Y(rate[i])];

  stage.drawn(() => {
    const { price, busy } = run(), at = (v) => limit(Y(v), 24, 204);
    line.redo(price.map((v, t) => [t, v]));
    dots.forEach((d, t) => svg.set(d, { cx: X(t), cy: Y(price[t]) }));
    svg.set(steps, { d: `M${X(0)} ${Y(3)}H${X(1)}${rate.map((v, i) => `V${Y(v)}H${X(3 + 2 * i)}`).join('')}H${X(YEARS + 0.2)}` });
    bars.forEach((b, t) => {
      const v = limit(busy[t], -10, 10);
      svg.show(b, Math.abs(v) > 0.05);
      svg.set(b, { y: v > 0 ? MID - v * TALL : MID, height: Math.abs(v) * TALL, class: `${v > 0 ? 'd' : 'b'} area`, style: 'fill-opacity:.6' });
    });
    // Names at the right ends of the lines, pushed apart.
    const ends = [[0, at(price[YEARS]) + 4], [1, at(rate[2]) + 4], [2, at(GOAL) + 4]].sort((a, b) => a[1] - b[1]);
    for (let k = 1; k < 3; k++) ends[k][1] = Math.max(ends[k][1], ends[k - 1][1] + 15);
    const down = Math.max(0, ends[2][1] - 212);
    for (const [i, y] of ends) svg.set(names[i], { y: y - down });
    grips.forEach((g, i) => { const [x, y] = place(i); g.forEach((c) => svg.set(c, { cx: x, cy: y })); });
  });
  stage.numbers(() => { const { price, busy } = run(); return `[c:Inflation in year 8 ${is(price[YEARS], 1).replace('= ', '')}%] | [b:deepest slump ${is(Math.min(...busy), 1).replace('= ', '')}%]`; });
  rate.forEach((_, i) => {
    const set = (v) => { rate[i] = limit(Math.round(v), 0, 12); };
    stage.handle({ at: () => place(i), way: 'upright', to: (x, y) => set(plot.yAt(y)), axes: [{ label: `Interest rate from year ${1 + 2 * i} on`, min: 0, max: 12, step: 1, get: () => rate[i], set, say: (v) => `${v}%` }] });
  });
  stage.choice({ label: 'What people count on', options: ['A rise sticks', 'A rise fades'], get: () => fades, set: (i) => { fades = i; } });
  const put = (r, k) => () => { r.forEach((v, i) => { rate[i] = v; }); fades = k; stage.update(); };
  const near = (from, by) => run().price.slice(from).every((v) => Math.abs(v - GOAL) <= by);
  return {
    checks: {
      goal: () => !stage.held && !fades && near(7, 0.75),
      much: () => !stage.held && fades === 1 && Math.min(...run().price) < 1 && Math.min(...run().busy) < -2,
      calm: () => !stage.held && fades === 1 && near(4, 0.75) && run().busy.every((v) => Math.abs(v) < 1.5),
    },
    solve: { goal: put([11, 7, 2], 0), much: put([11, 7, 2], 1), calm: put([4, 3, 3], 1) },
  };
});
