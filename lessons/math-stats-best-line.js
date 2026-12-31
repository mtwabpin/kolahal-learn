// A line of best fit, pulled by hand at its two ends. Each day has a square on its distance from the line, upright, and the best
// line has the smallest sum of squares. One day can be pulled away, and the correlation follows.
visual('math-stats-best-line', (stage) => {
  const COOL = [[12, 1], [20, 2], [27, 1], [36, 3]], HOT = [[55, 4], [62, 6], [82, 7], [89, 9]], ENDS = [4, 97];
  let own = [73, 7], line = [5, 5]; // the day that can be pulled, and how high the line is at its two ends
  const START = own[1];
  const days = () => [...COOL, ...HOT, own];
  const at = (x) => line[0] + (line[1] - line[0]) * (x - ENDS[0]) / (ENDS[1] - ENDS[0]);
  const total = () => days().reduce((s, [x, y]) => s + (y - at(x)) ** 2, 0);
  /** What the least squares are, and the correlation r. */
  function best() {
    const d = days(), n = d.length, mx = d.reduce((s, p) => s + p[0], 0) / n, my = d.reduce((s, p) => s + p[1], 0) / n;
    const sum = (f) => d.reduce((s, [x, y]) => s + f(x - mx, y - my), 0), xx = sum((u) => u * u), yy = sum((_, v) => v * v), xy = sum((u, v) => u * v);
    const slope = xy / xx;
    return { r: xy / Math.sqrt(xx * yy), least: yy - xy * xy / xx, ends: ENDS.map((x) => my + slope * (x - mx)) };
  }

  const svg = stage.svg(360, 312, 'Nine days as points: ice creams sold and swimmers rescued. A line goes through them, with a square on the distance of each point');
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 10], box: [28, 26, 350, 270], xStep: 20, yStep: 2 });
  svg.add('text', { x: 350, y: 306, class: 'end' }, 'ice creams sold');
  svg.add('text', { x: 4, y: 13 }, 'swimmers rescued');
  svg.add('circle', { cx: 196, cy: 9, r: 5.5, class: 'a dot' });
  svg.add('text', { x: 206, y: 13 }, 'cool day');
  svg.add('path', { d: 'M286 3l6 6l-6 6l-6 -6Z', class: 'c dot' });
  svg.add('text', { x: 297, y: 13 }, 'hot day');
  const squares = plot.inside.group(), drawn = plot.inside.add('line', { class: 'd heavy' }), points = svg.group();
  function draw() {
    squares.clear();
    points.clear();
    for (const [x, y] of days()) {
      const px = plot.X(x), a = plot.Y(y), b = plot.Y(at(x)), side = Math.abs(a - b);
      // On the side away from the line, unless there is no room for it.
      const free = (y > at(x)) === (line[1] >= line[0]), left = (free && px - side >= plot.left) || px + side > plot.right;
      squares.add('rect', { x: left ? px - side : px, y: Math.min(a, b), width: side, height: side, class: 'b area', style: 'fill-opacity:.25' });
    }
    svg.set(drawn, { x1: plot.X(0), y1: plot.Y(at(0)), x2: plot.X(100), y2: plot.Y(at(100)) });
    for (const [x, y] of COOL) points.add('circle', { cx: plot.X(x), cy: plot.Y(y), r: 5.5, class: 'a dot' });
    for (const [x, y] of [...HOT, own]) points.add('path', { d: `M${plot.X(x)} ${plot.Y(y) - 7}l7 7l-7 7l-7 -7Z`, class: 'c dot' });
    points.add('circle', { cx: plot.X(own[0]), cy: plot.Y(own[1]), r: 14, class: 'c halo' });
    ENDS.forEach((x, i) => {
      points.add('circle', { cx: plot.X(x), cy: plot.Y(line[i]), r: 14, class: 'd halo' });
      points.add('circle', { cx: plot.X(x), cy: plot.Y(line[i]), r: 8, class: 'd grip' });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Squares together] ≈ ${say(total(), 1)} | correlation r ≈ ${say(best().r)}`);
  ENDS.forEach((x, i) => {
    const set = (v) => { line[i] = limit(snap(v, 0.1), 0, 10); };
    stage.handle({ at: () => [plot.X(x), plot.Y(line[i])], way: 'upright', to: (_x, y) => set(plot.yAt(y)), axes: [{ label: i ? 'Right end of the line' : 'Left end of the line', min: 0, max: 10, step: 0.1, get: () => line[i], set }] });
  });
  const pull = (v) => { own = [own[0], limit(Math.round(v), 0, 10)]; };
  stage.handle({ at: () => [plot.X(own[0]), plot.Y(own[1])], way: 'upright', to: (_x, y) => pull(plot.yAt(y)), axes: [{ label: 'Swimmers rescued on the marked day', min: 0, max: 10, step: 1, get: () => own[1], set: pull }] });
  const fits = () => total() <= best().least + 1.2, fit = () => { line = best().ends.map((v) => limit(snap(v, 0.1), 0, 10)); stage.update(); };
  return {
    checks: { fit: () => own[1] === START && fits(), away: () => own[1] === 0, again: () => own[1] === 0 && fits() },
    solve: { fit, away: () => { own = [own[0], 0]; stage.update(); }, again: fit },
  };
});
