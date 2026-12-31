// Saving the same amount each year, from one year to another: a column for each payment shows what it has grown to at the end of 40 years.
visual('math-money-early', (stage) => {
  const YEARS = 40, EACH = 1200, RATE = 0.05, LEAST = 7, X0 = 24, STEP = 7.8, BASE = 246, HIGH = 146 / 8500, BAR = 312 / 156000;
  let from = 20, until = 40; // a payment at the start of each year from `from` on, the last at the start of year until − 1
  const grown = (k) => EACH * (1 + RATE) ** (YEARS - k);
  const total = (a = from, b = until) => { let s = 0; for (let k = a; k < b; k++) s += grown(k); return s; };
  const paid = () => (until - from) * EACH, EARLY = total(0, 10);
  const X = (k) => X0 + k * STEP, big = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ' ');

  const svg = stage.svg(360, 296, 'Forty years. A column for each payment, as high as what it has grown to at the end, and a bar for all of them together');
  const words = svg.add('text', { x: X0, y: 16, class: 'strong' });
  const own = svg.add('rect', { x: X0, y: 25, height: 22, class: 'a solid plain' }), extra = svg.add('rect', { y: 25, height: 22, class: 'b solid plain' });
  svg.add('rect', { x: X0, y: 25, width: 312, height: 22, rx: 2, class: 'f' });
  const mark = X0 + EARLY * BAR;
  svg.add('line', { x1: mark, x2: mark, y1: 20, y2: 56, class: 'e bold' });
  svg.add('text', { x: mark, y: 70, class: 'e middle' }, 'the first ten years alone');
  const bars = svg.group(), band = svg.add('line', { y1: BASE + 24, y2: BASE + 24, class: 'e heavy' });
  svg.add('line', { x1: X0, x2: X(YEARS), y1: BASE, y2: BASE, class: 'axis' });
  svg.add('line', { x1: X0, x2: X(YEARS), y1: BASE + 24, y2: BASE + 24, class: 'f' });
  const grips = [0, 1].map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return g; });
  svg.root.append(band, ...grips.map((g) => g.root));
  stage.drawn(() => {
    bars.clear();
    for (let k = 0; k < YEARS; k++) {
      const on = k >= from && k < until, h = grown(k) * HIGH, low = EACH * HIGH, box = { x: X(k) + 0.8, width: STEP - 1.6 };
      if (on) bars.add('rect', { ...box, y: BASE - low, height: low, class: 'a solid plain' });
      if (on) bars.add('rect', { ...box, y: BASE - h, height: h - low, class: 'b solid plain' });
      else bars.add('rect', { ...box, y: BASE - h, height: h, class: 'f', style: 'stroke-width:1;stroke-opacity:.35' });
    }
    svg.set(words, {}, `at the end ≈ ${big(total())}`);
    svg.set(own, { width: paid() * BAR });
    svg.set(extra, { x: X0 + paid() * BAR, width: (total() - paid()) * BAR });
    svg.set(band, { x1: X(from), x2: X(until) });
    grips.forEach((g, i) => svg.set(g.root, { transform: `translate(${X(i ? until : from)} ${BASE + 24})` }));
  });
  stage.numbers(() => `year ${from} to ${until}: ${until - from} payments | [a:paid in ${big(paid())}] | [b:interest ${big(total() - paid())}]`);
  const setFrom = (v) => { from = limit(Math.round(v), 0, until - LEAST); }, setUntil = (v) => { until = limit(Math.round(v), from + LEAST, YEARS); };
  for (const [label, get, set] of [['Start saving in year', () => from, setFrom], ['Stop saving in year', () => until, setUntil]]) {
    stage.handle({ at: () => [X(get()), BASE + 24], to: (x) => set((x - X0) / STEP), way: 'sideways', axes: [{ label, min: 0, max: YEARS, step: 1, get, set }] });
  }
  const go = (a, b) => () => { [from, until] = [a, b]; stage.update(); }, done = (a, b) => () => from === a && until === b;
  return { checks: { early: done(0, 10), late: done(13, 40), all: done(0, 40) }, solve: { early: go(0, 10), late: go(13, 40), all: go(0, 40) } };
});
