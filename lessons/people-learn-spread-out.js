// Spread it out: a curve of forgetting that starts again at the top with each of three reviews, and falls more slowly after one that came when some was
// already gone. A finger pulls the reviews along 60 days. A model with chosen values, as the lesson says.
visual('people-learn-spread-out', (stage) => {
  const W = 360, H = 328, DAYS = 60, TEST = 30, HALF = 1, GROWS = 3, LEFT = 34, RIGHT = 350, TOP = 24, LOW = 150, X = (d) => LEFT + d / DAYS * (RIGHT - LEFT), Y = (v) => LOW - v * (LOW - TOP), LANES = [188, 246, 304];
  let days = [1, 2, 3];
  const left = (t, half) => 1 / (1 + t / half); // what is left after t days, if half of it is after `half` days
  /** The stretches between the reviews: { from, half }. A review helps the more, the nearer to one half is left: up to 4 times as long to lose half. */
  function stretches(list = days) {
    const out = [{ from: 0, half: HALF }];
    for (const d of [...list].sort((a, b) => a - b)) { const { from, half } = out.at(-1), r = left(d - from, half); out.push({ from: d, half: half * (1 + GROWS * 4 * r * (1 - r)) }); }
    return out;
  }
  const at = (t) => { const s = stretches().filter((x) => x.from <= t).at(-1); return left(t - s.from, s.half); };
  const svg = stage.svg(W, H, 'A curve of forgetting over 60 days, and three reviews that can be pulled along the time');
  for (const v of [0, 0.5, 1]) {
    svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' });
    svg.add('text', { x: LEFT - 5, y: Y(v) + 4, class: 'end' }, v === 1 ? '%' : v * 100);
  }
  for (const d of [10, 20, 30, 40, 50, 60]) svg.add('text', { x: X(d) - (d === 60 ? 4 : 0), y: LOW + 16, class: 'middle' }, d);
  svg.add('text', { x: LEFT - 5, y: LOW + 16, class: 'end' }, 'day');
  for (const [d, t] of [[TEST, 'test'], [DAYS, 'later']]) { svg.add('line', { x1: X(d), x2: X(d), y1: 18, y2: LOW, class: 'b dashed' }); svg.add('text', { x: X(d) + (d === DAYS ? 2 : 0), y: 13, class: `b strong ${d === DAYS ? 'end' : 'middle'}` }, t); }
  const before = svg.add('path', { class: 'f dashed' }), area = svg.add('path', { class: 'e area plain', style: 'fill-opacity:.16' }), curve = svg.add('path', { class: 'e bold' }), marks = [TEST, DAYS].map((d) => svg.add('circle', { cx: X(d), r: 5, class: 'b dot' }));
  const lanes = LANES.map((y, i) => ({
    track: svg.add('line', { x1: LEFT, x2: X(TEST), y1: y, y2: y, class: 'grid', style: 'stroke-width:3' }), stem: svg.add('line', { y1: LOW, y2: y, class: 'a dashed', style: 'stroke-opacity:.6' }),
    halo: svg.add('circle', { cy: y, r: 14, class: 'a halo' }), grip: svg.add('circle', { cy: y, r: 8, class: 'a grip' }), word: svg.add('text', { x: X(TEST) + 30, y: y + 5, class: 'a strong' }), i,
  }));
  const path = (list, until = DAYS) => list.map((s, i) => {
    const to = list[i + 1]?.from ?? until, n = Math.max(1, Math.ceil((to - s.from) * 1.2));
    return `${i ? 'L' : 'M'}${round(X(s.from), 1)} ${Y(1)}` + (to > s.from ? Array.from({ length: n }, (_, k) => { const t = s.from + (to - s.from) * (k + 1) / n; return `L${round(X(t), 1)} ${round(Y(left(t - s.from, s.half)), 1)}`; }).join('') : '');
  }).join('');
  svg.set(before, { d: path([{ from: 0, half: HALF }]) });
  function draw() {
    const d = path(stretches());
    svg.set(curve, { d });
    svg.set(area, { d: `${d}V${LOW}H${LEFT}Z` });
    marks.forEach((m, i) => svg.set(m, { cy: Y(at([TEST, DAYS][i])) }));
    for (const l of lanes) {
      const x = X(days[l.i]);
      svg.set(l.stem, { x1: x, x2: x });
      for (const c of [l.halo, l.grip]) svg.set(c, { cx: x });
      svg.set(l.word, {}, `review ${l.i + 1}: day ${days[l.i]}`);
    }
  }
  stage.drawn(draw);
  const part = (t) => Math.round(at(t) * 100);
  stage.numbers(() => `Left at the [b:test]: ${part(TEST)}% | on day 60: ${part(DAYS)}%`);
  days.forEach((_, i) => {
    const set = (v) => { days = days.map((d, k) => (k === i ? limit(Math.round(v), 0, TEST - 1) : d)); };
    stage.handle({ at: () => [X(days[i]), LANES[i]], way: 'sideways', to: (x) => set((x - LEFT) / (RIGHT - LEFT) * DAYS), axes: [{ label: `Day of review ${i + 1}`, min: 0, max: TEST - 1, step: 1, get: () => days[i], set, say: (v) => `day ${v}` }] });
  });
  const still = () => !stage.held, go = (list) => () => { days = list; stage.update(); };
  return { checks: { late: () => still() && days.every((d) => d >= 24) && part(TEST) >= 70, spread: () => still() && part(DAYS) >= 50 }, solve: { late: go([27, 28, 29]), spread: go([1, 5, 18]) } };
});
