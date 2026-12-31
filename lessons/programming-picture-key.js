// A picture and a key as large as the picture, on two sheets of cells. Where they lie on each other, equal cells become empty and different ones full (XOR).
visual('programming-picture-key', (stage) => {
  const W = 360, H = 312, N = 13, C = 14, X0 = 6, Y0 = 124, FAR = [12, -8];
  const HOUSE = ['.............', '.............', '.............', '.............', '.............', '....#........', '..##.##......', '##.....##....', '#########....', '#.##.##.#....', '#.##.##.#....', '#....##.#....', '#########....'];
  const FACE = ['........###..', '.......#...#.', '......#.#.#.#', '......#.....#', '......#.###.#', '.......#...#.', '........###..', '.............', '.............', '.............', '.............', '.............', '.............'];
  const bits = (rows) => rows.flatMap((r) => [...r].map((c) => (c === '#' ? 1 : 0)));
  // A key without a pattern, the same each time so that the drawing is.
  let seed = 20270;
  const key = Array.from({ length: N * N }, () => { seed = (seed * 48271) % 2147483647; return seed > 1073741823 ? 1 : 0; });
  const xor = (p, q) => p.map((v, i) => v ^ q[i]), locked = xor(bits(HOUSE), key), other = xor(bits(FACE), key);
  const MODES = [
    { fixed: bits(HOUSE), loose: key, names: ['picture', 'key'] },
    { fixed: locked, loose: key, names: ['locked picture', 'key'] },
    { fixed: locked, loose: other, names: ['locked picture 1', 'locked picture 2'] },
  ];
  let mode = 0, off = [...FAR]; // off: how many cells the loose sheet is away from the other
  const fits = () => off[0] === 0 && off[1] === 0;
  const svg = stage.svg(W, H, 'Two sheets of small cells. One can be pulled over the other');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const { fixed, loose, names } = MODES[mode], [dx, dy] = off;
    const sheet = (x, y, c) => shapes.add('rect', { x: x - 2, y: y - 2, width: N * C + 4, height: N * C + 4, rx: 4, class: `${c} bold`, style: `fill:color-mix(in srgb, var(--${c === 'a' ? 'info' : 'warn'}) 10%, var(--card))` });
    // What is where: the words are under the sheets.
    [['a', names[0], 236], ['b', names[1], 258]].forEach(([c, t, y]) => { shapes.add('rect', { x: 212, y: y - 11, width: 12, height: 12, rx: 2, class: `${c} solid plain` }); shapes.add('text', { x: 230, y, class: c }, t); });
    shapes.add('text', { x: 212, y: 284 }, 'same: empty');
    shapes.add('text', { x: 212, y: 303 }, 'different: full');
    sheet(X0, Y0, 'a');
    sheet(X0 + dx * C, Y0 + dy * C, 'b');
    if (dx < N && -dy < N && !fits()) shapes.add('rect', { x: X0 + dx * C, y: Y0, width: (N - dx) * C, height: (N + dy) * C, class: 'plain', style: 'fill:var(--card)' });
    if (fits()) shapes.add('rect', { x: X0 - 2, y: Y0 - 2, width: N * C + 4, height: N * C + 4, rx: 4, class: 'e heavy', style: 'fill:var(--card)' });
    const cell = (x, y, c) => shapes.add('rect', { x: X0 + x * C + 1.5, y: Y0 + y * C + 1.5, width: C - 3, height: C - 3, rx: 2.5, class: `${c} solid plain` });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const [lx, ly] = [x - dx, y - dy], over = lx >= 0 && lx < N && ly >= 0 && ly < N, v = fixed[y * N + x];
      if (over) { if (v ^ loose[ly * N + lx]) cell(x, y, 'e'); } else if (v) cell(x, y, 'a');
      const [fx, fy] = [x + dx, y + dy];
      if (loose[y * N + x] && !(fx >= 0 && fx < N && fy >= 0 && fy < N)) cell(fx, fy, 'b');
    }
    const [gx, gy] = grip();
    shapes.add('circle', { cx: gx, cy: gy, r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
    shapes.add('circle', { cx: gx, cy: gy, r: 8, class: 'e grip' });
  }
  const grip = () => [X0 + off[0] * C + (N - 1) * C, Y0 + off[1] * C + (N - 1) * C];
  stage.drawn(draw);
  stage.numbers(() => (fits() ? ['Picture and key give the [e:locked picture]', 'Locked picture and key give the [e:picture]', 'The key is gone: both pictures show'][mode] : 'Pull the sheets onto each other'));
  const put = (x, y) => { off = [limit(Math.round(x), 0, 12), limit(Math.round(y), -8, 0)]; };
  stage.handle({ at: grip, to: (x, y) => put((x - X0) / C - N + 1, (y - Y0) / C - N + 1),
    axes: [{ label: 'Cells to the right', min: 0, max: 12, step: 1, get: () => off[0], set: (v) => put(v, off[1]) }, { label: 'Cells upward', min: 0, max: 8, step: 1, get: () => -off[1], set: (v) => put(off[0], -v) }] });
  stage.choice({ label: 'What lies there', options: ['Lock', 'Unlock', 'One key twice'], get: () => mode, set: (i) => { if (i !== mode) { mode = i; off = [...FAR]; } } });
  const set = (m) => () => { [mode, off] = [m, [0, 0]]; stage.update(); }, done = (m) => () => mode === m && fits() && !stage.held;
  return { checks: { lock: done(0), unlock: done(1), reuse: done(2) }, solve: { lock: set(0), unlock: set(1), reuse: set(2) } };
});
