// The area under y = x² from 0 to 3, held between strips that are too low and strips that are too high. Pull the first strip
// thinner and all follow. What lies between the two sums slides into one column at the right, as wide as one strip.
visual('math-integral-strips', (stage) => {
  const END = 3, MOST = 30, LEAST = 2, COLUMN = 250;
  const f = (x) => x * x;
  const sum = (n, upper) => { let s = 0; for (let i = 0; i < n; i++) s += f((i + (upper ? 1 : 0)) * END / n); return s * END / n; };
  let n = 3;
  const svg = stage.svg(360, 280, 'The curve y = x² from 0 to 3 with strips under it, and the gap between the upper and the lower strips as one column');
  const plot = stage.plot({ svg, x: [0, END], y: [0, 9], box: [34, 28, 226, 254], xStep: 1, yStep: 3 });
  const strips = plot.inside.group(), column = svg.group();
  plot.curve(f, 'e bold');
  svg.add('text', { x: COLUMN, y: 18, class: 'b strong' }, 'Gap');
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    const w = END / n, wide = plot.X(w) - plot.X(0);
    strips.clear();
    column.clear();
    for (let i = 0; i < n; i++) {
      const x = plot.X(i * w), low = plot.Y(f(i * w)), high = plot.Y(f((i + 1) * w)), thin = n > 12 ? 'stroke-width:.7' : '';
      strips.add('rect', { x, y: low, width: wide, height: plot.Y(0) - low, class: 'a area', style: thin });
      strips.add('rect', { x, y: high, width: wide, height: low - high, class: 'b area', style: thin });
      // The same piece again, moved to the side.
      column.add('rect', { x: COLUMN, y: high, width: wide, height: low - high, class: 'b area', style: thin });
      if (n <= 6 && i < n - 1) column.add('line', { x1: x + wide, x2: COLUMN, y1: high, y2: high, class: 'grid dashed' });
    }
    svg.set(grip.root, { transform: `translate(${plot.X(w)} ${plot.Y(0)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Lower] ${is(sum(n, false))} | [b:Upper] ${is(sum(n, true))} | [b:Gap] ${is(f(END) * END / n)}`);
  stage.handle({
    at: () => [plot.X(END / n), plot.Y(0)], way: 'sideways',
    to: (x) => { n = limit(Math.round(END / Math.max(plot.xAt(x), 0.01)), LEAST, MOST); },
    axes: [{ label: 'Number of strips', min: LEAST, max: MOST, step: 1, get: () => n, set: (v) => { n = v; } }],
  });
  stage.stepper({ label: 'Strips', color: 'e', min: LEAST, max: MOST, get: () => n, set: (v) => { n = v; } });
  const set = (v) => () => { n = v; stage.update(); };
  return {
    checks: { six: () => n === 6, narrow: () => n > 18 },
    solve: { six: set(6), narrow: set(20) },
  };
});
