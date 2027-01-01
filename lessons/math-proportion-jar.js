// Nails in a jar on a scale, beside the line of what the scale shows. With the jar the line starts above zero, and only without it do grams and nails keep one quotient.
visual('math-proportion-jar', (stage) => {
  const NAIL = 5, JAR = 100, MOST = 40, LEFT = 22, RIGHT = 104, FLOOR = 218, HIGH = 4.8;
  let nails = 10, only = 0; // only: 1 when the jar isn't counted
  const grams = (n = nails) => (only ? 0 : JAR) + NAIL * n;
  const setNails = (v) => { nails = limit(Math.round(v / 2) * 2, 0, MOST); };

  const svg = stage.svg(360, 290, 'A jar with nails on a scale, and beside it a graph of the grams shown for each number of nails');
  // Each nail has its place, the same every time.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const heap = Array.from({ length: MOST }, (_, i) => {
    const x = LEFT + 19 + random() * (RIGHT - LEFT - 38), y = FLOOR - 4 - i * HIGH, a = (random() - 0.5) * 1.1, [dx, dy] = [13 * Math.cos(a), i < 3 ? 0 : 7 * Math.sin(a)];
    return svg.add('path', { d: `M${round(x - dx, 1)} ${round(y - dy, 1)}L${round(x + dx, 1)} ${round(y + dy, 1)}`, class: 'f bold' });
  });
  const jar = svg.add('path', { d: `M${LEFT} ${FLOOR - 206}V${FLOOR - 6}q0 6 6 6H${RIGHT - 6}q6 0 6 -6V${FLOOR - 206}`, class: 'b bold' });
  svg.add('path', { d: `M${LEFT - 8} ${FLOOR + 5}H${RIGHT + 8}`, class: 'heavy' });
  svg.add('path', { d: `M${LEFT - 2} ${FLOOR + 10}H${RIGHT + 2}l8 50H${LEFT - 10}Z`, class: 'area' });
  const shown = svg.add('text', { x: (LEFT + RIGHT) / 2, y: FLOOR + 42, class: 'strong middle', style: 'font-size:18px' });
  const level = svg.add('line', { x1: LEFT, x2: RIGHT, class: 'e dashed' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 300], box: [170, 20, 348, 250], xStep: 10, yStep: 100, yName: 'g' });
  svg.add('text', { x: 348, y: 284, class: 'end' }, 'nails');
  const line = plot.curve(() => 0, 'b bold'), ray = plot.points([], 'e dashed'), point = svg.add('circle', { r: 6, class: 'e dot' });
  const hold = () => [RIGHT, FLOOR - 4 - nails * HIGH];
  stage.drawn(() => {
    heap.forEach((n, i) => svg.show(n, i < nails));
    svg.set(shown, null, `${grams()} g`);
    svg.set(jar, { class: only ? 'f' : 'b bold' });
    svg.set(level, { y1: hold()[1], y2: hold()[1] });
    svg.set(grip.root, { transform: `translate(${hold()[0]} ${hold()[1]})` });
    line.redo(grams);
    // From zero through the point: as steep as the grams for each nail.
    ray.redo(nails ? [[0, 0], [MOST, grams() / nails * MOST]] : []);
    svg.set(point, { cx: plot.X(nails), cy: plot.Y(grams()) });
  });
  stage.numbers(() => { const q = nails && grams() / nails; return nails ? `${grams()} g ÷ ${nails} nails ${is(q, 1)} g for each nail` : `No nails, and the scale shows ${grams()} g`; });
  stage.handle({ at: hold, to: (x, y) => setNails((FLOOR - 4 - y) / HIGH), way: 'upright',
    axes: [{ label: 'Nails in the jar', min: 0, max: MOST, step: 2, get: () => nails, set: setNails, say: (v) => `${v} nails, ${grams(v)} grams` }] });
  stage.choice({ label: 'What the scale counts', options: ['Jar and nails', 'Nails only'], get: () => only, set: (i) => { only = i; } });
  const set = (n, o) => () => { [nails, only] = [n, o]; stage.update(); };
  return {
    checks: { twice: () => !stage.held && nails === 20 && !only, forty: () => !stage.held && nails === 40 && !!only, count: () => !stage.held && nails === 28 && !!only },
    solve: { twice: set(20, 0), forty: set(40, 1), count: set(28, 1) },
  };
});
