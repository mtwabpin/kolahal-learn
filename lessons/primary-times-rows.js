// Rows and columns: a field of dots whose corner is pulled. At the end of each row stands how many dots there are so far.
visual('primary-times-rows', (stage) => {
  const U = 28, X = 40, Y = 42, WIDE = 10, HIGH = 8;
  let rows = 1, wide = 4;
  const svg = stage.svg(360, 284, 'Rows of dots. At the end of each row stands the number of dots so far');
  const x = (c) => X + (c + 0.5) * U, y = (r) => Y + (r + 0.5) * U;
  const dots = [], places = [];
  for (let r = 0; r < HIGH; r++) for (let c = 0; c < WIDE; c++) {
    places.push([r, c, svg.add('circle', { cx: x(c), cy: y(r), r: 2, class: 'f solid plain', style: 'opacity:.4' })]);
    dots.push([r, c, svg.add('circle', { cx: x(c), cy: y(r), r: 10.5, class: 'e solid plain' })]);
  }
  const frame = svg.add('rect', { x: X, y: Y, rx: 10, class: 'e' });
  const across = svg.add('text', { y: Y - 12, class: 'b strong middle', style: 'font-size:22px' });
  const down = svg.add('text', { x: X - 20, class: 'a strong middle', style: 'font-size:22px' });
  const sums = Array.from({ length: HIGH }, (_, r) => svg.add('text', { y: y(r) + 6, class: 'strong', style: 'font-size:17px' }));
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    for (const [r, c, dot] of dots) svg.show(dot, r < rows && c < wide);
    // No empty place beside a number: it would look like a decimal point.
    for (const [r, c, place] of places) svg.show(place, r >= rows || c < wide || c > wide + 1);
    svg.set(frame, { width: wide * U, height: rows * U });
    svg.set(across, { x: X + wide * U / 2 }, wide);
    svg.set(down, { y: Y + rows * U / 2 + 8 }, rows);
    sums.forEach((t, r) => { svg.show(t, r < rows); svg.set(t, { x: X + wide * U + 17 }, (r + 1) * wide); });
    svg.set(grip.root, { transform: `translate(${X + wide * U} ${Y + rows * U})` });
  });
  const setWide = (v) => { wide = limit(Math.round(v), 1, WIDE); }, setRows = (v) => { rows = limit(Math.round(v), 1, HIGH); };
  stage.handle({
    at: () => [X + wide * U, Y + rows * U], to: (px, py) => { setWide((px - X) / U); setRows((py - Y) / U); },
    axes: [{ label: 'Dots in a row', min: 1, max: WIDE, step: 1, get: () => wide, set: setWide }, { label: 'Rows', min: 1, max: HIGH, step: 1, get: () => rows, set: setRows }],
  });
  stage.numbers(() => `[a:${rows}] ${rows === 1 ? 'row' : 'rows'} of [b:${wide}] | $\\a{${rows}} \\times \\b{${wide}} = ${rows * wide}$`);
  const set = (...to) => () => { [rows, wide] = to; stage.update(); };
  return {
    checks: { three: () => rows === 3, twenty: () => rows === 4 && wide === 5, dozens: () => rows * wide === 24 },
    solve: { three: set(3, 4), twenty: set(4, 5), dozens: set(3, 8) },
  };
});
