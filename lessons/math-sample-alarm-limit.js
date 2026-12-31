// Two kinds of mistakes: the mean weight of a few bags, day by day. For 30 days the machine is fine, then it fills 10 g too little.
// A limit that is pulled up or down trades false alarms for missed days. Only more bags a day make both few.
visual('math-sample-alarm-limit', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 300, DAYS = 30, GOOD = 500, BAD = 490, SPREAD = 10, SIZES = [1, 4, 16];
  let line = 496, size = 1;
  const random = draws(49), bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random());
  // Each day keeps its luck when the number of bags changes, so that the sizes can be compared.
  const luck = Array.from({ length: 2 * DAYS }, bell);
  const mean = (d) => (d < DAYS ? GOOD : BAD) + luck[d] * SPREAD / Math.sqrt(SIZES[size]), alarm = (d) => mean(d) < line, wrong = (d) => alarm(d) === d < DAYS;
  const count = (from) => luck.slice(0, DAYS).filter((_, i) => wrong(from + i)).length, falsely = () => count(0), missed = () => count(DAYS);
  const setLine = (v) => { line = limit(snap(v, 0.5), 470, 520); };

  const svg = stage.svg(W, H, 'The mean weight on each of 60 days, and a limit under which there is an alarm');
  const plot = stage.plot({ svg, x: [0, 2 * DAYS + 7], y: [465, 525], box: [40, 40, 352, 252], xStep: 1000, yStep: 10, xSay: () => '' });
  const X = (d) => plot.X(d + 1 + (d < DAYS ? 0 : 1)), half = plot.X(DAYS + 1);
  const below = plot.inside.add('rect', { x: plot.left, width: plot.right - plot.left, class: 'e area plain', style: 'fill-opacity:.14' });
  svg.add('line', { x1: half, x2: half, y1: 26, y2: 262, class: 'f bold' });
  for (const [from, to, v] of [[plot.left, half, GOOD], [half, plot.X(2 * DAYS + 2), BAD]]) svg.add('line', { x1: from, x2: to, y1: plot.Y(v), y2: plot.Y(v), class: 'f dashed' });
  svg.add('text', { x: 10, y: 34 }, 'g');
  svg.add('text', { x: (plot.left + half) / 2, y: 18, class: 'strong middle' }, 'machine is fine');
  svg.add('text', { x: (half + plot.right) / 2, y: 18, class: 'strong middle' }, '10 g too little');
  const days = luck.map(() => svg.add('circle', {}));
  const word = svg.add('text', { x: plot.left + 6, class: 'e strong' }, 'alarm');
  const mark = svg.add('line', { x1: plot.left, x2: plot.right, class: 'e bold' }), halo = svg.add('circle', { cx: plot.right - 6, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: plot.right - 6, r: 8, class: 'e grip' });
  const counts = ['c', 'b'].map((c, i) => svg.add('text', { x: i ? (half + plot.right) / 2 : (plot.left + half) / 2, y: 282, class: `${c} strong middle` }));

  function draw() {
    const y = plot.Y(line);
    svg.set(below, { y, height: plot.bottom - y });
    svg.set(mark, { y1: y, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    svg.set(word, { y: plot.bottom - 8 });
    days.forEach((c, d) => svg.set(c, { cx: X(d), cy: plot.Y(mean(d)), r: wrong(d) ? 5 : 3, class: wrong(d) ? `${d < DAYS ? 'c' : 'b'} dot` : 'f solid', style: wrong(d) ? 'stroke-width:1' : 'stroke:none' }));
    svg.set(counts[0], {}, `${falsely()} false alarm${falsely() === 1 ? '' : 's'}`);
    svg.set(counts[1], {}, `${missed()} missed`); // of 30 on each side
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:Alarm below ${say(line, 1)} g] | ${DAYS} good days, ${DAYS} bad days`);
  stage.handle({ at: () => [plot.right - 6, plot.Y(line)], way: 'upright', to: (x, y) => setLine(plot.yAt(y)), axes: [{ label: 'The limit, in grams', min: 470, max: 520, step: 0.5, get: () => line, set: setLine, say: (v) => `${say(v, 1)} g` }] });
  stage.choice({ label: 'Bags weighed each day', options: ['1 bag a day', '4 bags', '16 bags'], get: () => size, set: (v) => { size = v; } });
  const go = (n, v) => () => { [size, line] = [n, v]; stage.update(); };
  return {
    checks: { calm: () => size === 1 && falsely() <= 1, sharp: () => size === 1 && missed() <= 1, both: () => falsely() <= 1 && missed() <= 1 },
    solve: { calm: go(1, 493), sharp: go(1, 498), both: go(2, 495) },
  };
});
