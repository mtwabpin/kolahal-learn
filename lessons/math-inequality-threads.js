// Multiplying an inequality: a thread goes from each x on the upper line to k times x on the lower one. The numbers below the border c
// are marked on the lower line, and each x whose thread ends there is a solution. With a negative k the threads cross.
visual('math-inequality-threads', (stage) => {
  const U = 16, CX = 180, TOP = 48, LOW = 206, STEM = 60, FACTORS = [-2, -1, -0.5, 0, 0.5, 1, 2], HELD = 5, MOST = 8, EDGE = 10.5;
  let k = 1, c = 6;
  const X = (x) => CX + x * U, fits = (x) => k * x < c;

  const svg = stage.svg(360, 292, 'Two number lines with threads from each x on the upper one to k times x on the lower one');
  const clip = svg.add('clipPath', { id: 'threads-clip' });
  clip.append(svg.add('rect', { x: X(-EDGE), y: 0, width: 2 * EDGE * U, height: 292 }));
  const region = svg.add('rect', { x: X(-EDGE), y: LOW - 9, height: 18, class: 'b area plain' });
  const inside = svg.group({ 'clip-path': 'url(#threads-clip)' });
  const xs = Array.from({ length: 17 }, (_, i) => i - 8);
  const threads = xs.map((x) => [x, inside.add('line', { x1: X(x), y1: TOP, y2: LOW })]);
  for (const y of [TOP, LOW]) svg.add('line', { x1: X(-EDGE), x2: X(EDGE), y1: y, y2: y, class: 'axis' });
  const answer = svg.add('line', { y1: TOP, y2: TOP, class: 'd heavy' });
  const dots = xs.map((x) => [x, svg.add('circle', { cx: X(x), cy: TOP })]);
  for (let x = -8; x <= 8; x += 2) {
    svg.add('text', { x: X(x), y: TOP - 17, class: 'middle' }, say(x));
    svg.add('text', { x: X(x), y: LOW + 25, class: 'middle' }, say(x));
  }
  svg.add('text', { x: X(HELD), y: TOP - 17, class: 'a strong middle' }, HELD);
  svg.add('text', { x: 4, y: TOP + 26, class: 'strong' }, 'x');
  const below = svg.add('text', { x: 4, y: LOW - 18, class: 'strong' });
  const ring = svg.add('circle', { cy: TOP, r: 6, class: 'd bold', style: 'fill:var(--card)' });
  const stem = svg.add('line', { y1: LOW - 9, y2: LOW + STEM, class: 'b bold' });
  const grip = (color) => [svg.add('circle', { r: 14, class: `${color} halo` }), svg.add('circle', { r: 8, class: `${color} grip` })];
  const pullK = grip('a'), pullC = grip('b'), name = svg.add('text', { y: LOW + STEM + 5, class: 'b strong' });

  const times = () => (k === 1 ? 'x' : k === -1 ? '−x' : `${say(k)}x`);
  stage.drawn(() => {
    for (const [x, line] of threads) svg.set(line, { x2: X(k * x), class: x === HELD ? 'a bold' : fits(x) ? 'd' : 'f', style: x === HELD || fits(x) ? null : 'stroke-opacity:.45' });
    for (const [x, dot] of dots) svg.set(dot, { r: fits(x) ? 6 : 3.5, class: `${fits(x) ? 'd' : 'f'} dot` });
    svg.set(region, { width: X(c) - X(-EDGE) });
    svg.set(stem, { x1: X(c), x2: X(c) });
    svg.set(below, {}, times());
    // The solutions: a half line from c / k, or all or nothing if k is 0.
    const border = k ? limit(c / k, -EDGE, EDGE) : 0, all = k === 0 && c > 0, some = k !== 0;
    svg.show(answer, some || all);
    svg.set(answer, { x1: X(k > 0 || all ? -EDGE : border), x2: X(k < 0 || all ? EDGE : border) });
    svg.show(ring, some && Math.abs(c / k) <= EDGE);
    svg.set(ring, { cx: X(border) });
    for (const e of pullK) svg.set(e, { cx: X(HELD * k), cy: LOW });
    for (const e of pullC) svg.set(e, { cx: X(c), cy: LOW + STEM });
    svg.set(name, { x: X(c) + (c > 0 ? -21 : 21), class: `b strong${c > 0 ? ' end' : ''}` }, `below ${say(c)}`);
  });
  stage.numbers(() => {
    const left = k === 1 ? 'x' : k === -1 ? '\\a{-}x' : `\\a{${k}}${k ? '' : ' \\cdot '}x`;
    return `$${left} < \\b{${c}}$ | [d:${k ? `x ${k > 0 ? '<' : '>'} ${say(c / k)}` : c > 0 ? 'true for every x' : 'true for no x'}]`;
  });
  const setK = (v) => { k = FACTORS.reduce((best, f) => (Math.abs(f - v) < Math.abs(best - v) ? f : best)); };
  const setC = (v) => { c = limit(Math.round(v), -MOST, MOST); };
  stage.handle({
    at: () => [X(HELD * k), LOW], to: (x) => setK((x - CX) / U / HELD), way: 'sideways',
    axes: [{ label: 'The number before x', min: 0, max: FACTORS.length - 1, step: 1, get: () => FACTORS.indexOf(k), set: (i) => { k = FACTORS[Math.round(i)]; }, say: (i) => say(FACTORS[i]) }],
  });
  stage.handle({ at: () => [X(c), LOW + STEM], to: (x) => setC((x - CX) / U), way: 'sideways', axes: [{ label: 'The border on the lower line', min: -MOST, max: MOST, step: 1, get: () => c, set: setC }] });
  const go = (...v) => () => { [k, c] = v; stage.update(); };
  return {
    checks: { twice: () => k === 2 && c === 4, turned: () => k === -2 && c === 4, above: () => k < 0 && c / k === 3 },
    solve: { twice: go(2, 4), turned: go(-2, 4), above: go(-2, -6) },
  };
});
