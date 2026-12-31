// x², x and 1 as tiles, laid into a rectangle that is pulled at its corner. Tiles that the rectangle doesn't need stay at the
// side, and places for which there is no tile are dashed.
visual('math-factoring-tiles', (stage) => {
  const U = 20, L = 84, X = 34, Y = 34, SIDE = 266, MOST = 6;
  const SETS = [{ x: 5, ones: 6 }, { x: 7, ones: 12 }, { x: 8, ones: 12 }];
  let set = 0, p = 1, q = 1; // the rectangle is x + p wide and x + q high
  const fits = () => p + q === SETS[set].x && p * q === SETS[set].ones;

  const svg = stage.svg(360, 270, 'A large square tile, long tiles and small square tiles laid into a rectangle, with those left over beside it');
  const tiles = svg.group(), frame = svg.add('rect', { x: X, y: Y, class: 'e bold' });
  const word = (color) => svg.add('text', { class: `${color} strong middle` });
  const names = [word('a'), word('d'), word('a'), word('d')];
  const rest = svg.add('text', { x: SIDE, y: 22 });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });

  stage.drawn(() => {
    const have = SETS[set], wide = L + p * U, high = L + q * U;
    let long = 0, small = 0;
    tiles.clear();
    const tile = (x, y, w, h, color, there = true) => tiles.add('rect', { x: x + 1, y: y + 1, width: w - 2, height: h - 2, rx: 2, class: there ? `${color} area` : 'c dashed' });
    tile(X, Y, L, L, 'a');
    tiles.add('text', { x: X + L / 2, y: Y + L / 2 + 5, class: 'a strong middle' }, 'x²');
    for (let i = 0; i < p; i++) tile(X + L + i * U, Y, U, L, 'd', long++ < have.x);
    for (let i = 0; i < q; i++) tile(X, Y + L + i * U, L, U, 'd', long++ < have.x);
    for (let r = 0; r < q; r++) for (let c = 0; c < p; c++) tile(X + L + c * U, Y + L + r * U, U, U, 'b', small++ < have.ones);
    // What is left over.
    const left = Math.max(have.x - long, 0), ones = Math.max(have.ones - small, 0), below = Y + left * U + (left ? 10 : 0);
    for (let i = 0; i < left; i++) tile(SIDE, Y + i * U, L, U, 'd');
    for (let i = 0; i < ones; i++) tile(SIDE + i % 4 * U, below + Math.floor(i / 4) * U, U, U, 'b');
    svg.set(rest, { class: fits() ? 'd strong' : '' }, fits() ? 'It fits' : left || ones ? 'Left over' : '');
    svg.set(frame, { width: wide, height: high });
    svg.set(names[0], { x: X + L / 2, y: 24 }, 'x');
    svg.set(names[1], { x: X + L + p * U / 2, y: 24 }, p || '');
    svg.set(names[2], { x: 20, y: Y + L / 2 + 5 }, 'x');
    svg.set(names[3], { x: 20, y: Y + L + q * U / 2 + 5 }, q || '');
    svg.set(grip.root, { transform: `translate(${X + wide} ${Y + high})` });
  });
  const factor = (n) => (n ? `(x + \\d{${n}})` : 'x');
  const count = (n, of) => (n > of ? `${n}, but there ${of === 1 ? 'is' : 'are'} ${of}` : `${n} of ${of}`);
  stage.numbers(() => `$${factor(p)} \\cdot ${factor(q)}$ | [d:x tiles:] ${count(p + q, SETS[set].x)} | [b:Ones:] ${count(p * q, SETS[set].ones)}`);
  const setP = (v) => { p = limit(Math.round(v), 0, MOST); }, setQ = (v) => { q = limit(Math.round(v), 0, MOST); };
  stage.handle({
    at: () => [X + L + p * U, Y + L + q * U], to: (x, y) => { setP((x - X - L) / U); setQ((y - Y - L) / U); },
    axes: [{ label: 'Columns beside x²', min: 0, max: MOST, step: 1, get: () => p, set: setP }, { label: 'Rows below x²', min: 0, max: MOST, step: 1, get: () => q, set: setQ }],
  });
  stage.choice({ label: 'Tiles to lay', options: SETS.map((s) => `$x^2 + ${s.x}x + ${s.ones}$`), get: () => set, set: (v) => { set = v; } });
  const done = (n) => () => set === n && fits(), lay = (...to) => () => { [set, p, q] = to; stage.update(); };
  return {
    checks: { five: done(0), seven: done(1), eight: done(2) },
    solve: { five: lay(0, 3, 2), seven: lay(1, 4, 3), eight: lay(2, 6, 2) },
  };
});
