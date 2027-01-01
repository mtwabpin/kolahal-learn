// A square sheet gets wider and lower by the same percent. What the new strip at the side can't make up for is a small square: the percent of the percent.
visual('math-percent-same-up-down', (stage) => {
  const SIDE = 156, X = 22, TOP = 36, BASE = TOP + SIDE;
  let p = 30; // percent wider, and percent lower
  const left = () => 100 * (1 + p / 100) * (1 - p / 100), missing = () => 100 - left();

  const svg = stage.svg(360, 226, 'A square that gets wider and lower by the same percent, with the small square that is missing afterward');
  const lost = svg.add('rect', { x: X, y: TOP, width: SIDE, class: 'c dashed' }), made = svg.add('rect', { y: TOP, class: 'd', style: 'fill:var(--good);fill-opacity:.1;stroke:none' });
  const old = svg.add('rect', { x: X, width: SIDE, class: 'a area' }), more = svg.add('rect', { x: X + SIDE, class: 'd area' }), lines = svg.add('path', { class: 'a', style: 'stroke-width:1;stroke-opacity:.45' });
  const gone = svg.add('rect', { y: TOP, class: 'b', style: 'fill:var(--warn);fill-opacity:.75' });
  const frame = svg.add('rect', { x: X, class: 'bold', style: 'stroke:var(--text)' });
  const goneText = svg.add('text', { y: TOP - 11, class: 'b strong middle' }), leftText = svg.add('text', { x: X + SIDE / 2, class: 'strong middle' }), wide = svg.add('text', { y: BASE + 20, class: 'd end' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const d = SIDE * p / 100, y = TOP + d, high = SIDE - d;
    svg.set(lost, { height: d });
    svg.set(made, { x: X, width: high, height: d });
    svg.set(old, { y, height: high });
    svg.set(more, { y, width: d, height: high });
    svg.set(gone, { x: X + high, width: d, height: d });
    svg.set(frame, { y, width: SIDE + d, height: high });
    // A line for each tenth of the old square.
    const step = SIDE / 10;
    svg.set(lines, { d: [...Array.from({ length: 9 }, (_, k) => (high > 1 ? `M${round(X + step * (k + 1), 1)} ${BASE}V${round(y, 1)}` : '')), ...Array.from({ length: 9 }, (_, k) => (step * (k + 1) < high - 1 ? `M${X} ${round(BASE - step * (k + 1), 1)}h${SIDE}` : ''))].join('') });
    for (const e of [lost, made, more, gone, goneText, wide]) svg.show(e, p > 0);
    svg.set(goneText, { x: limit(X + high + d / 2, 60, 300) }, `${say(missing(), 2)} missing`);
    svg.set(leftText, { y: BASE - high / 2 + 5 }, `${say(left(), 2)} left`);
    svg.show(leftText, high > 24);
    svg.set(wide, { x: Math.max(X + SIDE + d, 190) }, `${p}% wider, ${p}% lower`);
    svg.set(grip.root, { transform: `translate(${X + SIDE + d} ${y})` });
  });
  stage.numbers(() => `100 · [d:${say(1 + p / 100, 2)}] · [c:${say(1 - p / 100, 2)}] = **${say(left(), 2)}**`);
  const set = (v) => { p = limit(snap(v, 5), 0, 100); };
  // The corner goes along its slanted way. What counts is how far the finger went along it.
  stage.handle({ at: () => [X + SIDE * (1 + p / 100), TOP + SIDE * p / 100], to: (x, y) => set((x - X - SIDE + y - TOP) / 2 / SIDE * 100), axes: [{ label: 'Wider and lower by', min: 0, max: 100, step: 5, get: () => p, set, say: (v) => `${v}%` }] });
  const is_ = (v) => () => !stage.held && p === v, go = (v) => () => { p = v; stage.update(); };
  return { checks: { ten: is_(10), twenty: is_(20), quarter: is_(50) }, solve: { ten: go(10), twenty: go(20), quarter: go(50) } };
});
