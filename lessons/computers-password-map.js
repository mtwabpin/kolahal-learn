// A map of guessing: to the right each guess takes longer, upward the password is longer. Lines of equal time run down across it. A finger moves one point to see what each side can do.
visual('computers-password-map', (stage) => {
  const YEAR = 31557600, FAST = -10, SLOW = 1, LOW = 3, HIGH = 16, L10 = Math.log10(26);
  let cost = FAST, letters = 8; // cost: the time for one guess, as a power of ten, in seconds
  const all = (c = cost, n = letters) => 26 ** n * 10 ** c; // seconds for all passwords of this length
  const LEFT = 36, RIGHT = 352, TOP = 24, BOTTOM = 268, X = (c) => LEFT + (c - FAST) / (SLOW - FAST) * (RIGHT - LEFT), Y = (n) => BOTTOM - (n - LOW) / (HIGH - LOW) * (BOTTOM - TOP);
  /** A time in words, with two digits at most. */
  function words(s) {
    if (s < 1) return s < 2e-9 ? `${round(s * 1e9, 1)} ns` : s < 1e-6 ? `${Number((s * 1e9).toPrecision(2))} ns` : s < 1e-3 ? `${Number((s * 1e6).toPrecision(2))} µs` : s < 0.1 ? `${Number((s * 1e3).toPrecision(2))} ms` : `${round(s, 2)} s`;
    if (s >= 1e6 * YEAR) return s >= 1e9 * YEAR ? 'over a billion years' : `${Number((s / YEAR / 1e6).toPrecision(2))} million years`;
    const [size, unit] = [[YEAR, 'year'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']].find(([v]) => s >= v), v = Number((s / size).toPrecision(2));
    return `${String(v).replace(/\B(?=(\d{3})+$)/g, v >= 1e4 ? ' ' : '')} ${unit}${v === 1 ? '' : 's'}`;
  }
  const svg = stage.svg(360, 318, 'A map: to the right one guess takes longer, upward the password is longer, and slanted lines of equal time');
  const clip = svg.add('clipPath', { id: 'password-map-clip' });
  clip.append(svg.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: BOTTOM - TOP }));
  const land = svg.group({ 'clip-path': 'url(#password-map-clip)' });
  // The places where all guesses together take [s] seconds: a straight line here, as both ways are counted in factors.
  const line = (s) => [FAST, SLOW].map((c) => [X(c), Y((Math.log10(s) - c) / L10)]), DAY = line(86400), AGE = line(100 * YEAR);
  const path = (...p) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('');
  land.add('path', { d: `${path(...DAY)}L${RIGHT} 900L${LEFT} 900Z`, class: 'c area plain', style: 'fill-opacity:.28' });
  land.add('path', { d: `${path(...DAY, ...[...AGE].reverse())}Z`, class: 'b area plain', style: 'fill-opacity:.2' });
  land.add('path', { d: `${path(...AGE)}L${RIGHT} -900L${LEFT} -900Z`, class: 'd area plain', style: 'fill-opacity:.25' });
  land.add('path', { d: path(...DAY), class: 'c bold' });
  land.add('path', { d: path(...AGE), class: 'd bold' });
  // Right of one second nobody wants to log in.
  land.add('rect', { x: X(0), y: TOP, width: RIGHT - X(0), height: BOTTOM - TOP, class: 'f area plain', style: 'fill-opacity:.35' });
  svg.add('line', { x1: X(0), x2: X(0), y1: TOP, y2: BOTTOM, class: 'f dashed bold' });
  const tilt = Math.atan2(DAY[1][1] - DAY[0][1], DAY[1][0] - DAY[0][0]) * 360 / TAU;
  const names = [[86400, 17, -2.7, 'less than a day', 'c'], [100 * YEAR, -8, -2.2, 'more than 100 years', 'd']].map(([s, up, right, text, color]) => ({ s, up, right, shape: svg.add('text', { class: `${color} middle`, style: 'stroke:none;font-weight:600' }, text) }));
  /** The name of each line lies along it, in the middle, and moves aside along the line when the point comes near. */
  function along({ s, up, right, shape }) {
    const at = (c) => [X(c), Y((Math.log10(s) - c) / L10) + up], [mx, my] = at(-4.6), dx = X(cost) - mx, dy = Y(letters) - my, a = tilt / 360 * TAU, far = dx * Math.cos(a) + dy * Math.sin(a), off = dy * Math.cos(a) - dx * Math.sin(a);
    const [x, y] = Math.abs(far) < 86 && Math.abs(off) < 27 ? at(far < 0 ? right : -7.6) : [mx, my];
    svg.set(shape, { x, y, transform: `rotate(${round(tilt, 1)} ${round(x, 1)} ${round(y, 1)})` });
  }
  for (const [c, t] of [[-9, '1 ns'], [-6, '1 µs'], [-3, '1 ms'], [0, '1 s']]) {
    svg.add('line', { x1: X(c), x2: X(c), y1: BOTTOM, y2: BOTTOM + 5, class: 'axis' });
    svg.add('text', { x: X(c), y: BOTTOM + 19, class: 'middle' }, t);
  }
  for (const n of [4, 8, 12, 16]) { svg.add('line', { x1: LEFT - 5, x2: LEFT, y1: Y(n), y2: Y(n), class: 'axis' }); svg.add('text', { x: LEFT - 16, y: Y(n) + 4.5, class: 'end' }, n); }
  svg.add('path', { d: `M${LEFT} ${TOP}V${BOTTOM}H${RIGHT}`, class: 'axis' });
  svg.add('text', { x: 4, y: 14 }, 'letters in the password');
  svg.add('text', { x: RIGHT, y: 308, class: 'end' }, 'time for one guess, and for one login →');
  svg.add('text', { x: RIGHT, y: 14, class: 'end' }, 'too slow');
  const cross = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    const x = X(cost), y = Y(letters);
    names.forEach(along);
    svg.set(cross, { d: `M${LEFT} ${round(y, 1)}H${round(x, 1)}V${BOTTOM}` });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  });
  stage.numbers(() => `${letters} letters | one login: **${words(10 ** cost)}** | all guesses: **${words(all())}**`);
  const put = (c, n) => { cost = limit(round(c, 1), FAST, SLOW); letters = limit(Math.round(n), LOW, HIGH); };
  stage.handle({
    at: () => [X(cost), Y(letters)], to: (x, y) => put(FAST + (x - LEFT) / (RIGHT - LEFT) * (SLOW - FAST), LOW + (BOTTOM - y) / (BOTTOM - TOP) * (HIGH - LOW)),
    axes: [{ label: 'Time for one guess', min: FAST, max: SLOW, step: 0.1, get: () => cost, set: (v) => put(v, letters), say: (v) => words(10 ** v) },
      { label: 'Letters in the password', min: LOW, max: HIGH, step: 1, get: () => letters, set: (v) => put(cost, v) }],
  });
  const free = () => !stage.held, go = (c, n) => () => { put(c, n); stage.update(); };
  return {
    checks: {
      site: () => free() && letters === 8 && cost <= 0 && all() > 100 * YEAR,
      short: () => free() && letters === 4 && cost <= 0 && cost >= -0.5,
      you: () => free() && cost === FAST && all() > 100 * YEAR,
    },
    solve: { site: go(-1, 8), short: go(0, 4), you: go(FAST, 15) },
  };
});
