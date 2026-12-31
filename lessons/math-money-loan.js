// A loan paid back in equal parts: each payment first covers the month's interest, and only the rest makes the debt smaller. The payment is pulled up or down.
visual('math-money-loan', (stage) => {
  const LOAN = 10000, RATE = 0.01, MONTHS = 120, LEAST = 90, MOST = 400;
  const X0 = 48, STEP = 2.2, DEBT = [20, 118], PAID = [146, 262]; // top and foot of the two pictures
  let payment = 130;
  /** Month by month: the debt before it, its interest, and what is paid back. The last payment may be smaller. */
  function plan() {
    const list = [];
    let debt = LOAN;
    while (debt > 0.005 && list.length < MONTHS) {
      const interest = debt * RATE, paid = Math.min(payment, debt + interest);
      list.push({ debt, interest, back: paid - interest });
      debt -= paid - interest;
    }
    return { list, left: debt > 0.005 ? debt : 0, interest: list.reduce((s, m) => s + m.interest, 0) };
  }
  const X = (m) => X0 + m * STEP, D = (v) => DEBT[1] - v / 12500 * (DEBT[1] - DEBT[0]), P = (v) => PAID[1] - v / MOST * (PAID[1] - PAID[0]);

  const svg = stage.svg(360, 292, 'Above, the debt that is left each month. Below, each payment, split into interest and what is paid back');
  svg.add('text', { x: X0, y: 13 }, 'debt that is left');
  svg.add('line', { x1: X0, x2: X(MONTHS), y1: D(LOAN), y2: D(LOAN), class: 'grid' });
  svg.add('text', { x: X0 - 5, y: D(LOAN) + 4, class: 'end' }, '10 000');
  const debt = svg.add('path', { class: 'a area' });
  svg.add('text', { x: X0, y: 139 }, 'each payment');
  for (const v of [100, 200, 300]) {
    svg.add('line', { x1: X0, x2: X(MONTHS), y1: P(v), y2: P(v), class: 'grid' });
    svg.add('text', { x: X0 - 5, y: P(v) + 4, class: 'end' }, v);
  }
  const back = svg.add('path', { class: 'd solid plain' }), interest = svg.add('path', { class: 'c solid plain' });
  for (const [, foot] of [DEBT, PAID]) svg.add('line', { x1: X0, x2: X(MONTHS), y1: foot, y2: foot, class: 'axis' });
  for (let y = 0; y <= 10; y += 2) svg.add('text', { x: X(y * 12) - (y === 10 ? 7 : 0), y: PAID[1] + 17, class: y === 10 ? '' : 'middle' }, y === 10 ? '10 years' : y);
  const level = svg.add('line', { x1: X0, x2: 332, class: 'b dashed bold' }), knob = svg.group();
  knob.add('circle', { r: 14, class: 'b halo' });
  knob.add('circle', { r: 8, class: 'b grip' });
  stage.drawn(() => {
    const { list, left } = plan(), n = (v) => round(v, 1);
    let one = '', two = '';
    list.forEach((m, k) => {
      one += `M${n(X(k))} ${PAID[1]}V${n(P(m.interest))}h${STEP}V${PAID[1]}Z`;
      if (m.back > 0.01) two += `M${n(X(k))} ${n(P(m.interest))}V${n(P(m.interest + m.back))}h${STEP}V${n(P(m.interest))}Z`;
    });
    svg.set(interest, { d: one });
    svg.set(back, { d: two });
    svg.set(debt, { d: `M${X0} ${DEBT[1]}${list.map((m, k) => `L${n(X(k))} ${n(D(m.debt))}`).join('')}L${n(X(list.length))} ${n(D(left))}V${DEBT[1]}Z` });
    svg.set(level, { y1: P(payment), y2: P(payment) });
    svg.set(knob.root, { transform: `translate(332 ${round(P(payment), 1)})` });
  });
  stage.numbers(() => {
    const { list, left, interest: all } = plan(), first = LOAN * RATE, rest = payment - first;
    return `[b:${payment}] a month | first one: [c:100 interest], [d:${rest > 0 ? `${rest} paid back` : 'nothing paid back'}] | ${left ? `after 10 years ${say(left, 0).replace(/^(\d\d)(\d{3})$/, '$1 $2')} are left` : `${list.length} months, ${say(all, 0)} interest in all`}`;
  });
  const set = (v) => { payment = limit(snap(v, 5), LEAST, MOST); };
  stage.handle({
    at: () => [332, P(payment)], to: (x, y) => set((PAID[1] - y) / (PAID[1] - PAID[0]) * MOST), way: 'upright',
    axes: [{ label: 'Payment each month', min: LEAST, max: MOST, step: 5, get: () => payment, set }],
  });
  // One step is a small move of the finger, so there are buttons for it too.
  stage.stepper({ label: 'Payment', color: 'b', min: LEAST, max: MOST, step: 5, get: () => payment, set });
  const go = (v) => () => { payment = v; stage.update(); }, done = (v) => () => payment === v;
  return { checks: { half: done(200), five: done(225), never: done(100) }, solve: { half: go(200), five: go(225), never: go(100) } };
});
