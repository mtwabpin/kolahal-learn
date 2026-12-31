// A sum of 1000 that is left alone: each year's column shows the sum itself, the interest on it, and the interest on interest.
visual('math-money-years', (stage) => {
  const START = 1000, MOST = 20, BASE = 262, TOP = 26, X0 = 40, STEP = 14.6, FULL = 5000;
  let year = 6, rate = 5; // percent a year
  const sum = (n) => START * (1 + rate / 100) ** n, plain = (n) => START * rate / 100 * n;
  const X = (n) => X0 + (n + 0.5) * STEP, Y = (v) => BASE - v / FULL * (BASE - TOP);

  const svg = stage.svg(360, 292, 'A column for each year: the sum, the interest on it, and the interest on interest');
  for (let k = 1; k <= 4; k++) {
    svg.add('line', { x1: X0, x2: X0 + (MOST + 1) * STEP, y1: Y(k * START), y2: Y(k * START), class: k === 1 ? 'grid' : k === 3 ? 'grid' : 'e dashed' });
    svg.add('text', { x: X0 - 5, y: Y(k * START) + 4, class: 'end' }, k * START);
  }
  svg.add('text', { x: X0 + 4, y: Y(2000) - 7, class: 'e' }, 'twice as much');
  svg.add('text', { x: X0 + 4, y: Y(4000) - 7, class: 'e' }, '4 times as much');
  const bars = svg.group();
  svg.add('line', { x1: X0, x2: X0 + (MOST + 1) * STEP, y1: BASE, y2: BASE, class: 'axis' });
  for (let n = 0; n <= MOST; n += 5) svg.add('text', { x: X(n), y: BASE + 17, class: 'middle' }, n);
  svg.add('text', { x: X(17.5), y: BASE + 17, class: 'middle' }, 'years');
  const knob = svg.group();
  knob.add('circle', { r: 14, class: 'e halo' });
  knob.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    bars.clear();
    for (let n = 0; n <= year; n++) {
      const parts = [[0, START, 'a'], [START, START + plain(n), 'b'], [START + plain(n), sum(n), 'c']];
      for (const [from, to, color] of parts) if (to - from > 0.01) bars.add('rect', { x: X(n) - STEP / 2 + 1, y: Y(to), width: STEP - 2, height: Y(from) - Y(to), class: `${color} solid plain` });
    }
    svg.set(knob.root, { transform: `translate(${round(X(year), 1)} ${round(Y(sum(year)), 1)})` });
  });
  stage.numbers(() => `year ${year} | [a:1000] + [b:${say(plain(year))}] + [c:${say(sum(year) - START - plain(year), 0)}] ${is(sum(year), 0)}`);
  const go = (v) => { year = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => [X(year), Y(sum(year))], to: (x) => go((x - X0) / STEP - 0.5), way: 'sideways', axes: [{ label: 'Years', min: 0, max: MOST, step: 1, get: () => year, set: go }] });
  stage.stepper({ label: 'Interest each year', min: 1, max: 8, get: () => rate, set: (v) => { rate = v; }, say: (v) => `${v}%` });
  const set = (n, r) => () => { [year, rate] = [n, r]; stage.update(); }, done = (n, r) => () => year === n && rate === r;
  return { checks: { five: done(15, 5), six: done(12, 6), four: done(18, 8) }, solve: { five: set(15, 5), six: set(12, 6), four: set(18, 8) } };
});
