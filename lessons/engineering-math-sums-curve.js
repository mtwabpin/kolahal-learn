// Blocks of height 1/n^p and the curve 1/x^p. The finger slides the row of blocks by one, from over the curve to under it, and pulls the curve itself.
visual('engineering-math-sums-curve', (stage) => {
  const N = 10;
  let p = 1.5, slid = 0;

  // ---- The numbers ----
  const f = (x) => x ** -p, sum = (n) => { let s = 0; for (let k = n; k; k--) s += f(k); return s; };
  /** The area from 1 on without an end, or Infinity. */
  const area = () => (p > 1 ? 1 / (p - 1) : Infinity);

  const svg = stage.svg(360, 316, 'Ten blocks that get lower, and a falling curve along their tops');
  const plot = stage.plot({ svg, x: [0, 11.2], y: [0, 1.12], box: [30, 8, 354, 244], xStep: 1, yStep: 0.5, grid: false });
  const fill = plot.area(f, 1, 11.2, 'd area plain');
  const blocks = Array.from({ length: N }, () => plot.inside.add('rect', { class: 'b area' })), names = [1, 2, 3].map(() => svg.add('text', { class: 'middle' }));
  const line = plot.curve(f, 'd heavy', 0.9, 11.2);
  const WIDE = plot.X(1) - plot.X(0), BAR = 284, rail = svg.add('path', { class: 'b heavy' }), ticks = svg.add('path', { class: 'b bold' });
  const slide = [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })], pull = [svg.add('circle', { r: 14, class: 'd halo' }), svg.add('circle', { r: 8, class: 'd grip' })];
  const title = svg.add('text', { x: 350, y: 26, class: 'd strong end' });
  const row = () => [plot.X(6.5 + slid), BAR], hold = () => [plot.X(2), plot.Y(f(2))];

  stage.drawn(() => {
    fill.redo(f);
    line.redo(f);
    blocks.forEach((b, i) => svg.set(b, { x: plot.X(i + 1 + slid), y: plot.Y(f(i + 1)), width: WIDE, height: plot.Y(0) - plot.Y(f(i + 1)) }));
    names.forEach((t, i) => { const h = plot.Y(0) - plot.Y(f(i + 1)); svg.show(t, h > 30); svg.set(t, { x: plot.X(i + 1.5 + slid), y: plot.Y(0) - 9 }, i + 1); });
    svg.set(rail, { d: `M${plot.X(1 + slid)} ${BAR}H${plot.X(N + 1 + slid)}` });
    svg.set(ticks, { d: [1, N + 1].map((v) => `M${plot.X(v + slid)} ${BAR - 7}v14`).join('') });
    for (const e of slide) svg.set(e, { cx: row()[0], cy: BAR });
    for (const e of pull) svg.set(e, { cx: hold()[0], cy: hold()[1] });
    svg.set(title, {}, p === 1 ? '1/x' : `1/x to the power ${say(p)}`);
  });
  stage.numbers(() => `[b:10 blocks] ≈ ${say(sum(10))} | [b:1000 blocks] ≈ ${say(sum(1000))} | [d:area] from 1 on ${p > 1 ? is(area()) : 'has no end'}`);
  const bend = (v) => { p = snap(limit(v, 0.5, 3), 0.1); }, move = (v) => { slid = snap(limit(v, -1, 0), 0.1); };
  stage.handle({ at: row, way: 'sideways', to: (x) => move(plot.xAt(x) - 6.5), axes: [{ label: 'The row of blocks', min: -1, max: 0, step: 0.1, get: () => slid, set: move }] });
  stage.handle({ at: hold, way: 'upright', to: (_, y) => bend(-Math.log2(limit(plot.yAt(y), 0.02, 1))), axes: [{ label: 'The power of x', min: 0.5, max: 3, step: 0.1, get: () => p, set: bend }] });
  const go = (a, b) => () => { slid = a; p = b; stage.update(); };
  return {
    checks: { under: () => !stage.held && slid === -1, one: () => !stage.held && p === 2, edge: () => !stage.held && p === 1 },
    solve: { under: () => go(-1, p)(), one: () => go(slid, 2)(), edge: () => go(slid, 1)() },
  };
});
