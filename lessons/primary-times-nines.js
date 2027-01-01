// The nines: rows of ten with the last bead missing. Beads from the last row fill the gaps above it, and the two digits can be read off.
visual('primary-times-nines', (stage) => {
  const U = 28, V = 27, X = 22, Y = 16, MOST = 10;
  let rows = 4, filled = 0;
  const svg = stage.svg(360, 296, 'Rows with nine beads, each with a gap at its end');
  const x = (c) => X + (c + 0.5) * U, y = (r) => Y + (r + 0.5) * V;
  const threads = [], beads = [], holes = [];
  for (let r = 0; r < MOST; r++) {
    threads.push(svg.add('path', { d: `M${X} ${y(r)}H${X + 10 * U}`, class: 'axis' }));
    for (let c = 0; c < 10; c++) {
      holes.push([r, c, svg.add('circle', { cx: x(c), cy: y(r), r: 10, class: 'f dashed', style: 'fill:var(--card)' })]);
      beads.push([r, c, svg.add('circle', { cx: x(c), cy: y(r), r: 11 })]);
    }
  }
  const counts = threads.map((_, r) => svg.add('text', { x: X + 10 * U + 30, y: y(r) + 6, style: 'font-size:18px' }));
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  /** The row whose gap the point is in: the last one at the start, and one further up for each bead. */
  const at = () => rows - 1 - filled;
  stage.drawn(() => {
    const last = rows - 1, full = (r) => r < last && r >= last - filled;
    const has = (r, c) => r < rows && (r === last ? c < 9 - filled : c < 9 || full(r));
    threads.forEach((t, r) => svg.show(t, r < rows));
    for (const [r, c, hole] of holes) svg.show(hole, r < rows && !has(r, c));
    for (const [r, c, bead] of beads) { svg.show(bead, has(r, c)); svg.set(bead, { class: `${full(r) ? 'a' : r === last ? 'b' : 'f'} solid plain` }); }
    counts.forEach((t, r) => { svg.show(t, r < rows); svg.set(t, { class: `${full(r) ? 'a' : r === last ? 'b' : 'f'} strong middle` }, r === last ? 9 - filled : full(r) ? 10 : 9); });
    svg.set(grip.root, { transform: `translate(${x(9)} ${y(at())})` });
  });
  const setFilled = (v) => { filled = limit(Math.round(v), 0, rows - 1); };
  stage.handle({
    at: () => [x(9), y(at())], to: (px, py) => setFilled(rows - 1 - ((py - Y) / V - 0.5)), way: 'upright',
    axes: [{ label: 'Gaps filled', min: 0, max: MOST - 1, step: 1, get: () => filled, set: setFilled }],
  });
  const done = () => filled === rows - 1;
  stage.numbers(() => (done() ? `[a:${rows - 1}] full ${rows === 2 ? 'ten' : 'tens'} and [b:${10 - rows}] | $${rows} \\times 9 = ${rows === 1 ? 9 : `\\a{${rows - 1}}\\b{${10 - rows}}`}$` : `${rows} rows of 9 | $${rows} \\times 9$`));
  stage.stepper({ label: 'Rows', min: 2, max: MOST, get: () => rows, set: (v) => { rows = v; filled = 0; } });
  const set = (n) => () => { rows = n; filled = n - 1; stage.update(); };
  return {
    checks: { four: () => rows === 4 && done(), seven: () => rows === 7 && done(), one: () => rows === 9 && done() },
    solve: { four: set(4), seven: set(7), one: set(9) },
  };
});
