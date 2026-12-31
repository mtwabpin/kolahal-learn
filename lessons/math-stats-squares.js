// Variance and standard deviation: each value has a square on its distance from the mean. The average of the squares is the
// variance, and the side of that average square is the standard deviation. Two groups can have the same mean and other squares.
visual('math-stats-squares', (stage) => {
  const S = 26, LEFT = 50, LINE = 136, OTHER = 212, NEAR = [4, 6], FIRST = [4, 4, 6, 6]; // NEAR: the two values of line B that stay
  let low = 3, high = 7;
  const second = () => [low, ...NEAR, high];
  const mean = (list) => list.reduce((s, v) => s + v, 0) / list.length, variance = (list) => { const m = mean(list); return mean(list.map((v) => (v - m) ** 2)); };
  const X = (v) => LEFT + v * S;

  const svg = stage.svg(360, 326, 'Two bus lines, B above and A below: four delays each, with a square on the distance of each from the mean, and the average square of each line');
  const squares = svg.group();
  for (const y of [LINE, OTHER]) svg.add('line', { x1: X(0), x2: X(10), y1: y, y2: y, class: 'axis' });
  for (let v = 0; v <= 10; v++) for (const y of [LINE, OTHER]) svg.add('line', { x1: X(v), x2: X(v), y1: y - 3, y2: y + 3, class: 'axis' });
  for (let v = 0; v <= 10; v += 2) svg.add('text', { x: X(v), y: LINE + 22, class: 'middle' }, v);
  svg.add('text', { x: X(10) + 14, y: LINE + 22 }, 'min');
  svg.add('text', { x: 6, y: LINE + 5, class: 'b strong' }, 'B');
  svg.add('text', { x: 6, y: OTHER + 5, class: 'a strong' }, 'A');
  const top = svg.group();
  /** The squares of a group, and its dots. */
  function group(list, y, color) {
    const m = mean(list), seen = {};
    for (const v of [...list].sort((a, b) => Math.abs(b - m) - Math.abs(a - m))) {
      const side = Math.abs(v - m) * S;
      squares.add('rect', { x: Math.min(X(v), X(m)), y: y - side, width: side, height: side, class: `${color} area`, style: 'fill-opacity:.22' });
    }
    top.add('line', { x1: X(m), x2: X(m), y1: y - Math.max(34, Math.max(...list.map((v) => Math.abs(v - m))) * S), y2: y + 7, class: 'bold', style: 'stroke:var(--text)' });
    for (const v of list) { const k = seen[v] = (seen[v] ?? 0) + 1; top.add('circle', { cx: X(v) + (k > 1 ? 5 : 0), cy: y - (k > 1 ? 5 : 0), r: 5.5, class: `${color} dot` }); }
  }
  function draw() {
    squares.clear();
    top.clear();
    group(second(), LINE, 'b');
    group(FIRST, OTHER, 'a');
    for (const v of [low, high]) { top.add('circle', { cx: X(v), cy: LINE, r: 14, class: 'b halo' }); top.add('circle', { cx: X(v), cy: LINE, r: 8, class: 'b grip' }); }
    // The average squares, side by side on the ground.
    [[second(), 'b', 26, 'B'], [FIRST, 'a', 236, 'A']].forEach(([list, c, x, name]) => {
      const v = variance(list), side = Math.sqrt(v) * S;
      squares.add('rect', { x, y: 324 - side, width: side, height: side, class: `${c} area bold`, style: 'fill-opacity:.45' });
      top.add('text', { x: x + side + 8, y: 300, class: `${c} strong` }, `${name}: variance`);
      top.add('text', { x: x + side + 8, y: 319, class: c }, 'side: s');
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `B: mean ${is(mean(second()))} · variance ${is(variance(second()))} · [b:s ${is(Math.sqrt(variance(second())))}] | A: mean = 5 · variance = 1 · [a:s = 1]`);
  const setLow = (v) => { low = limit(snap(v, 0.5), 0, 4); }, setHigh = (v) => { high = limit(snap(v, 0.5), 6, 10); };
  stage.handle({ at: () => [X(low), LINE], way: 'sideways', to: (x) => setLow((x - LEFT) / S), axes: [{ label: 'Shortest delay of B', min: 0, max: 4, step: 0.5, get: () => low, set: setLow }] });
  stage.handle({ at: () => [X(high), LINE], way: 'sideways', to: (x) => setHigh((x - LEFT) / S), axes: [{ label: 'Longest delay of B', min: 6, max: 10, step: 0.5, get: () => high, set: setHigh }] });
  const go = (a, b) => () => { [low, high] = [a, b]; stage.update(); };
  return {
    checks: { wide: () => mean(second()) === 5 && variance(second()) >= 9, one: () => low === 4 && high === 10, small: () => variance(second()) === 1 },
    solve: { wide: go(0.5, 9.5), one: go(4, 10), small: go(4, 6) },
  };
});
