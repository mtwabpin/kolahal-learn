// The derivative as a function: a point goes along a curve, and the slope under it is drawn as a height below.
// Both have the same scale, so the yellow step above is as tall as the yellow bar below.
visual('math-slope-draws-a-curve', (stage) => {
  const W = 360, H = 326, END = 3;
  const f = (x) => x ** 3 / 6 - 2 * x, slope = (x) => x * x / 2 - 2;
  let x = -2.6, from = -3, to = -2.6; // the point, and the part it has been over

  const svg = stage.svg(W, H, 'A curve above, and its slope at each place as a second curve below');
  // 24 units for each 1, in both.
  const top = stage.plot({ svg, x: [-3.4, 4.2], y: [-3, 4], box: [28, 8, 346, 176], xStep: 1, yStep: 1, ySay: (v) => (v % 2 ? '' : say(v)) });
  const low = stage.plot({ svg, x: [-3.4, 4.2], y: [-2.3, 2.8], box: [28, 196, 346, 318.4], xStep: 1, yStep: 1, ySay: (v) => (v === 2 ? '2' : '') });
  top.curve(f, 'a bold', -END, END);
  svg.add('text', { x: 346, y: 22, class: 'a strong end' }, 'f(x)');
  svg.add('text', { x: 346, y: 210, class: 'b strong end' }, 'f′(x)');
  const drawn = low.curve(slope, 'b bold', from, to);
  const down = svg.add('line', { class: 'f dashed' });
  const tangent = svg.add('line', { class: 'e bold' }), run = svg.add('line', { class: 'f bold' }), rise = svg.add('line', { class: 'b heavy' });
  const one = svg.add('text', { class: 'middle' }, '1');
  const bar = svg.add('line', { class: 'b heavy' }), tip = svg.add('circle', { r: 6, class: 'b dot' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });

  function draw() {
    const m = slope(x), px = top.X(x), py = top.Y(f(x)), next = top.X(x + 1), after = top.Y(f(x) + m);
    drawn.redo(slope, from, to);
    svg.set(tangent, { x1: top.X(x - 0.6), y1: top.Y(f(x) - 0.6 * m), x2: top.X(x + 1.06), y2: top.Y(f(x) + 1.06 * m) });
    svg.set(run, { x1: px, y1: py, x2: next, y2: py });
    svg.set(rise, { x1: next, y1: py, x2: next, y2: after });
    svg.set(one, { x: (px + next) / 2 + 2, y: py + (m >= 0 ? 16 : -7) });
    // Not on the numbers of the axes.
    const ox = (px + next) / 2 + 2, oy = py + (m >= 0 ? 16 : -7), near = (nx, ny) => Math.abs(ox - nx) < 12 && Math.abs(oy - ny) < 13;
    svg.show(one, ![-2, 2, 4].some((v) => near(top.X(0) - 10, top.Y(v) + 4)) && ![-3, -2, -1, 1, 2, 3, 4].some((v) => near(top.X(v), top.Y(0) + 16)));
    for (const e of [halo, grip]) svg.set(e, { cx: px, cy: py });
    svg.set(down, { x1: px, y1: py, x2: px, y2: low.Y(m) });
    svg.set(bar, { x1: px, y1: low.Y(0), x2: px, y2: low.Y(m) });
    svg.set(tip, { cx: px, cy: low.Y(m) });
  }
  stage.drawn(draw);
  stage.numbers(() => `x ${is(x)} | [a:height] ${is(f(x))} | [b:slope] ${is(slope(x))}`);
  const set = (v) => { x = limit(snap(v, 0.1), -END, END); from = Math.min(from, x); to = Math.max(to, x); };
  stage.handle({
    at: () => [top.X(x), top.Y(f(x))], to: (px) => set(top.xAt(px)), way: 'sideways',
    axes: [{ label: 'Place on the curve, x', min: -END, max: END, step: 0.1, get: () => x, set }],
  });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { whole: () => to >= END, flat: () => Math.abs(slope(x)) < 0.01, steepest: () => x === 0 },
    solve: { whole: go(3), flat: go(2), steepest: go(0) },
  };
});
