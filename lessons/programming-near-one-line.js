// A field of 16 by 16 boxes, kept in one long line: row by row, or along the letter Z in all sizes. A window on the field shows which pages of the line have to be read.
visual('programming-near-one-line', (stage) => {
  const W = 360, H = 318, N = 16, CELL = 15, X0 = (W - N * CELL) / 2, Y0 = 2, LINE = 278, PAGE = 16, WIDE = 21.5; // WIDE: a page in the line
  const SHAPES = [[4, 4], [8, 2], [2, 8]];
  let order = 0, shape = 0, at = [3, 5]; // at: the box at the upper left of the window
  /** The bits of x and y in turn: a bit of y, a bit of x, and so on. */
  const weave = (x, y) => { let z = 0; for (let k = 0; k < 4; k++) z |= ((x >> k) & 1) << (2 * k) | ((y >> k) & 1) << (2 * k + 1); return z; };
  const place = (x, y) => (order ? weave(x, y) : y * N + x);
  const boxes = () => { const [w, h] = SHAPES[shape]; return Array.from({ length: w * h }, (_, k) => [at[0] + k % w, at[1] + Math.floor(k / w)]); };
  const pages = () => new Set(boxes().map(([x, y]) => Math.floor(place(x, y) / PAGE)));
  const go = (x, y) => { const [w, h] = SHAPES[shape]; at = [limit(Math.round(x), 0, N - w), limit(Math.round(y), 0, N - h)]; };

  const svg = stage.svg(W, H, 'A field of 256 boxes with a line through all of them, a window on it, and the line laid out straight below');
  const X = (x) => X0 + x * CELL, Y = (y) => Y0 + y * CELL, read = svg.group(), way = svg.add('path', { class: 'f', style: 'stroke-width:1.2;stroke-opacity:.75' });
  const window_ = svg.add('rect', { rx: 3, class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), strip = svg.group();
  stage.drawn(() => {
    const cells = Array(N * N), on = pages(), mine = new Set(boxes().map(([x, y]) => place(x, y)));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells[place(x, y)] = [x, y];
    svg.set(way, { d: cells.map(([x, y], k) => `${k ? 'L' : 'M'}${X(x) + CELL / 2} ${Y(y) + CELL / 2}`).join('') });
    read.clear();
    strip.clear();
    for (let p = 0; p < N * N / PAGE; p++) {
      const list = cells.slice(p * PAGE, p * PAGE + PAGE), xs = list.map((c) => c[0]), ys = list.map((c) => c[1]), x = Math.min(...xs), y = Math.min(...ys), yes = on.has(p), left = (W - 16 * WIDE) / 2 + p * WIDE;
      // A page is a row of 16 boxes, or a square of 4 by 4.
      read.add('rect', { x: X(x), y: Y(y), width: (Math.max(...xs) - x + 1) * CELL, height: (Math.max(...ys) - y + 1) * CELL, class: yes ? 'b area' : 'f', style: `stroke-width:1;stroke-opacity:${yes ? 1 : 0.35};fill-opacity:.3` });
      strip.add('rect', { x: left + 1, y: LINE, width: WIDE - 2, height: 24, rx: 2, class: yes ? 'b area' : 'f', style: `stroke-width:1;stroke-opacity:${yes ? 1 : 0.6}` });
      for (let k = 0; k < PAGE; k++) if (mine.has(p * PAGE + k)) strip.add('rect', { x: left + 1.6 + k * (WIDE - 3.2) / PAGE, y: LINE + 2, width: (WIDE - 3.2) / PAGE + 0.15, height: 20, class: 'e solid plain' });
    }
    strip.add('text', { x: 9, y: LINE - 9 }, 'The same boxes, laid out in one line:');
    const [w, h] = SHAPES[shape];
    svg.set(window_, { x: X(at[0]), y: Y(at[1]), width: w * CELL, height: h * CELL });
    for (const e of [halo, grip]) svg.set(e, { cx: X(at[0] + w / 2), cy: Y(at[1] + h / 2) });
  });
  stage.numbers(() => { const list = boxes().map(([x, y]) => place(x, y)), n = pages().size; return `[e:16 boxes in the window] | [b:${n} ${n === 1 ? 'page' : 'pages'} to read] | from place ${Math.min(...list)} to ${Math.max(...list)}`; });
  stage.handle({
    at: () => [X(at[0] + SHAPES[shape][0] / 2), Y(at[1] + SHAPES[shape][1] / 2)],
    to: (x, y) => go((x - X0) / CELL - SHAPES[shape][0] / 2, (y - Y0) / CELL - SHAPES[shape][1] / 2),
    axes: [{ label: 'The window, from left to right', min: 0, max: N - 1, step: 1, get: () => at[0], set: (v) => go(v, at[1]) }, { label: 'The window, from top to bottom', min: 0, max: N - 1, step: 1, get: () => at[1], set: (v) => go(at[0], v) }],
  });
  stage.choice({ label: 'The shape of the window', options: ['Square', 'Flat', 'Tall'], get: () => shape, set: (v) => { shape = v; go(...at); } });
  stage.choice({ label: 'The order of the line', options: ['Row by row', 'In Z shapes'], get: () => order, set: (v) => { order = v; } });
  const put = (o, s, x, y) => () => { [order, shape] = [o, s]; go(x, y); stage.update(); };
  return {
    checks: { rows: () => !stage.held && !order && pages().size === 8, one: () => !stage.held && !!order && shape === 0 && pages().size === 1, four: () => !stage.held && !!order && shape === 0 && pages().size === 4 },
    solve: { rows: put(0, 2, 3, 5), one: put(1, 0, 4, 4), four: put(1, 0, 6, 6) },
  };
});
