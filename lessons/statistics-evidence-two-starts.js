// Where one starts matters less and less: two people begin with different beliefs about a cap and see the same throws. For each number of throws there is
// the band where each has 90% of their belief. A finger pulls the two beginnings apart, and the line along the throws, and the bands still flow together.
visual('statistics-evidence-two-starts', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const END = 1000, TRUE = 0.6, WEIGHTS = [10, 50, 200], LEFT = 54, RIGHT = 340, TOP = 12, FLOOR = 232, STEPS = 44, GRID = 400, NAMES = [['Ada', 'a'], ['Ben', 'b']];
  const random = draws(99), opened = [0]; // how many of the first n throws landed open
  for (let n = 1; n <= END; n++) opened.push(opened[n - 1] + (random() < TRUE ? 1 : 0));
  let starts = [0.8, 0.2], weight = 0, n = 0;
  // The axis is stretched at the left, where most happens: equal steps multiply n, once it is large.
  const along = (k) => Math.log1p(k / 5) / Math.log1p(END / 5), back = (u) => Math.round(5 * Math.expm1(limit(u, 0, 1) * Math.log1p(END / 5)));
  const X = (k) => LEFT + along(k) * (RIGHT - LEFT), Y = (p) => FLOOR - p * (FLOOR - TOP), BEND = Y(0) + 46;
  const counts = Array.from({ length: STEPS + 1 }, (_, i) => back(i / STEPS));
  /** A start is worth as much as some throws seen before. So the best guess (the average of the belief) is the share among all, those and the real ones. */
  const guess = (i, k = n) => (WEIGHTS[weight] * starts[i] + opened[k]) / (WEIGHTS[weight] + k);
  /** Where 5% and 95% of a beta belief are, by adding it up in small steps. */
  function band(i, k) {
    const a = WEIGHTS[weight] * starts[i] + opened[k] - 1, b = WEIGHTS[weight] * (1 - starts[i]) + k - opened[k] - 1;
    const logs = Array.from({ length: GRID }, (_, j) => a * Math.log((j + 0.5) / GRID) + b * Math.log(1 - (j + 0.5) / GRID)), top = Math.max(...logs), list = logs.map((v) => Math.exp(v - top)), sum = list.reduce((s, v) => s + v, 0);
    const find = (q) => { let s = 0; for (let j = 0; j < GRID; j++) { if (s + list[j] >= q * sum) return (j + (q * sum - s) / list[j]) / GRID; s += list[j]; } return 1; };
    return [find(0.05), find(0.95)];
  }
  const apart = () => Math.abs(guess(0) - guess(1)) * 100;

  const svg = stage.svg(360, 322, 'Two bands of belief over the number of throws. They start apart and flow together');
  for (const v of [0, 0.5, 1]) { svg.add('line', { x1: LEFT, x2: RIGHT, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: LEFT - 18, y: Y(v) + (v === 1 ? 6 : v ? 5 : 2), class: 'end' }, `${v * 100}%`); }
  const bands = NAMES.map(([, c]) => svg.add('path', { class: `${c} area plain`, style: 'fill-opacity:.34' }));
  const seen = svg.add('path', { class: 'f dashed' }), lines = NAMES.map(([, c]) => svg.add('path', { class: `${c} heavy` }));
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: FLOOR, y2: FLOOR, class: 'axis' });
  for (const k of [0, 10, 30, 100, 300, 1000]) { svg.add('line', { x1: X(k), x2: X(k), y1: FLOOR, y2: FLOOR + 5, class: 'axis' }); svg.add('text', { x: X(k), y: FLOOR + 20, class: 'middle' }, k); }
  svg.add('text', { x: 192, y: 318, class: 'middle' }, 'throws seen by both');
  const line = svg.add('line', { y1: TOP, y2: BEND, class: 'e bold' }), lineGrip = [svg.add('circle', { cy: BEND, r: 14, class: 'e halo' }), svg.add('circle', { cy: BEND, r: 8, class: 'e grip' })];
  const marks = NAMES.map(([, c]) => svg.add('circle', { r: 5, class: `${c} dot` }));
  const names = NAMES.map(([name, c]) => svg.add('text', { x: LEFT + 20, class: `${c} strong` }, name)), grips = NAMES.map(([, c]) => [svg.add('circle', { cx: LEFT, r: 14, class: `${c} halo` }), svg.add('circle', { cx: LEFT, r: 8, class: `${c} grip` })]);

  function draw() {
    const path = (list) => list.map(([k, p], i) => `${i ? 'L' : 'M'}${round(X(k), 1)} ${round(Y(p), 1)}`).join('');
    NAMES.forEach((_, i) => {
      const edges = counts.map((k) => band(i, k));
      svg.set(bands[i], { d: `${path(counts.map((k, j) => [k, edges[j][0]]))}${path(counts.map((k, j) => [k, edges[j][1]]).reverse()).replace('M', 'L')}Z` });
      svg.set(lines[i], { d: path(counts.map((k) => [k, guess(i, k)])) });
      svg.set(marks[i], { cx: X(n), cy: Y(guess(i)) });
      for (const e of grips[i]) svg.set(e, { cy: Y(starts[i]) });
      svg.set(names[i], { y: i ? Math.min(Y(starts[i]) + 30, FLOOR - 6) : Math.max(Y(starts[i]) - 16, TOP + 12) });
    });
    svg.set(seen, { d: path(counts.filter((k) => k >= 3).map((k) => [k, opened[k] / k])) });
    svg.set(line, { x1: X(n), x2: X(n) });
    for (const e of lineGrip) svg.set(e, { cx: X(n) });
  }
  stage.drawn(draw);
  stage.numbers(() => `After [e:${n}] throws, ${opened[n]} open: | [a:Ada ${say(guess(0) * 100, 0)}%] | [b:Ben ${say(guess(1) * 100, 0)}%] | apart by ${say(apart(), 1)} points`);
  // Each start stays on its side, so that both can be held.
  const begin = (i, p) => { starts[i] = i ? limit(snap(p, 0.05), 0.1, 0.3) : limit(snap(p, 0.05), 0.65, 0.9); };
  const points = (v) => `${say(v * 100, 0)}%`;
  NAMES.forEach(([name], i) => stage.handle({
    at: () => [LEFT, Y(starts[i])], way: 'upright', to: (x, y) => begin(i, (FLOOR - y) / (FLOOR - TOP)),
    axes: [{ label: `The start of ${name}`, min: i ? 0.1 : 0.65, max: i ? 0.3 : 0.9, step: 0.05, get: () => starts[i], set: (v) => begin(i, v), say: points }],
  }));
  stage.handle({
    at: () => [X(n), BEND], way: 'sideways', to: (x) => { n = back((x - LEFT) / (RIGHT - LEFT)); },
    axes: [{ label: 'Number of throws', min: 0, max: 100, step: 1, get: () => along(n) * 100, set: (v) => { n = back(v / 100); }, say: () => `${n} throws` }],
  });
  stage.choice({ label: 'What each start is worth', options: WEIGHTS.map((w) => `worth ${w}`), get: () => weight, set: (v) => { weight = v; } });
  return {
    checks: { close: () => weight === 0 && n > 0 && apart() < 5, wide: () => weight === 0 && starts[0] === 0.9 && starts[1] === 0.1 && n === END, stubborn: () => weight === 2 && n === END },
    solve: {
      close: () => { weight = 0; n = back(0.72); stage.update(); },
      wide: () => { weight = 0; starts = [0.9, 0.1]; n = END; stage.update(); },
      stubborn: () => { weight = 2; n = END; stage.update(); },
    },
  };
});
