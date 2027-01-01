// Cut a hard one into two: a field of dots that comes apart between two rows. A part from a table that is known early is green.
visual('primary-times-cut-in-two', (stage) => {
  const U = 25, X = 38, Y = 38, GAP = 24, KNOWN = [1, 2, 5];
  let rows = 7, wide = 8, cut = 3;
  const svg = stage.svg(360, 292, 'A field of dots, cut into an upper and a lower part');
  const dots = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) dots.push([r, c, svg.add('circle', { cx: X + (c + 0.5) * U, r: 9.5 })]);
  const across = svg.add('text', { y: Y - 14, class: 'strong middle', style: 'font-size:20px' });
  const words = [0, 1].map(() => svg.add('text', { style: 'font-size:17px' }));
  const line = svg.add('line', { x1: 30, class: 'e bold dashed' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  /** The color of a part: green when its table is known early, yellow when both parts are the same, else gray. */
  const colors = () => { const parts = [cut, rows - cut]; return parts.map((n) => (KNOWN.includes(n) ? 'd' : parts[0] === parts[1] ? 'b' : 'f')); };
  const at = () => Y + cut * U + GAP / 2;
  stage.drawn(() => {
    const color = colors();
    for (const [r, c, dot] of dots) {
      svg.show(dot, r < rows && c < wide);
      svg.set(dot, { cy: Y + (r + 0.5) * U + (r < cut ? 0 : GAP), class: `${color[r < cut ? 0 : 1]} solid plain` });
    }
    svg.set(across, { x: X + wide * U / 2 }, wide);
    [[cut, cut / 2 * U], [rows - cut, (cut + rows) / 2 * U + GAP]].forEach(([n, y], i) => svg.set(words[i], { x: X + wide * U + 10, y: Y + y + 6, class: `${color[i]} strong` }, `${n} × ${wide} = ${n * wide}`));
    svg.set(line, { x2: X + wide * U + 8, y1: at(), y2: at() });
    svg.set(grip.root, { transform: `translate(16 ${at()})` });
  });
  const setCut = (v) => { cut = limit(Math.round(v), 1, rows - 1); };
  stage.handle({
    at: () => [16, at()], to: (x, y) => setCut((y - Y - GAP / 2) / U), way: 'upright',
    axes: [{ label: 'Rows above the cut', min: 1, max: 8, step: 1, get: () => cut, set: setCut }],
  });
  stage.numbers(() => { const [p, q] = colors(); return `$${rows} \\times ${wide} = \\${p}{${cut * wide}} + \\${q}{${(rows - cut) * wide}} = ${rows * wide}$`; });
  stage.stepper({ label: 'Rows', min: 3, max: 9, get: () => rows, set: (v) => { rows = v; setCut(cut); } });
  stage.stepper({ label: 'In a row', min: 3, max: 9, get: () => wide, set: (v) => { wide = v; } });
  const set = (...to) => () => { [rows, wide, cut] = to; stage.update(); };
  return {
    checks: { seven: () => rows === 7 && wide === 8 && (cut === 5 || cut === 2), halves: () => rows === 8 && cut === 4, green: () => rows === 6 && wide === 9 && (cut === 5 || cut === 1) },
    solve: { seven: set(7, 8, 5), halves: set(8, 8, 4), green: set(6, 9, 5) },
  };
});
