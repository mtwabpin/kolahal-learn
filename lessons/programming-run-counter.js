// Run-length coding: a small picture is painted, and beside each row stands how often each color comes in a row. Dust makes the list longer.
visual('programming-run-counter', (stage) => {
  const W = 360, N = 10, CELL = 20, LEFT = 4, TOP = 4, H = N * CELL + 8, CHIPS = 213;
  const COLORS = ['a', 'b', 'c'], NAMES = ['Sky', 'Wall', 'Roof'], STRONG = [0.22, 0.6, 1];
  const HOUSE = ['aaaaaaaaaa', 'aaaaccaaaa', 'aaaccccaaa', 'aaccccccaa', 'acccccccca', 'aabbbbbbaa', 'aabbaabbaa', 'aabbbbbbaa', 'aabbbbbbaa', 'aaaaaaaaaa'];
  const DUST = [[0, 2], [0, 7], [1, 8], [9, 5]]; // row and column
  const read = (rows) => rows.map((r) => [...r].map((c) => COLORS.indexOf(c))), copy = (p) => p.map((r) => [...r]);
  const clean = read(HOUSE), dusty = copy(clean);
  for (const [r, c] of DUST) dusty[r][c] = 1;
  const fence = Array.from({ length: N }, () => Array.from({ length: N }, (_, c) => (c % 2 ? 1 : 0)));
  const fresh = () => [copy(dusty), copy(fence)];
  let pictures = fresh(), which = 0, brush = 1, at = [4, 4], before = null; // at: the cell of the keyboard. before: the picture as it was before the last stroke
  const cells = () => pictures[which];
  /** The runs of a row: [color, how many]. */
  const runs = (row) => row.reduce((out, c) => { if (out.at(-1)?.[0] === c) out.at(-1)[1]++; else out.push([c, 1]); return out; }, []);
  const bytes = (p) => 2 * p.reduce((sum, row) => sum + runs(row).length, 0);
  const paint = (r, c) => { cells()[r][c] = brush; };

  const svg = stage.svg(W, H, 'A picture of ten by ten cells, and beside each row how many cells of one color follow each other');
  const shapes = svg.group();
  // The board takes the finger, which paints every cell it goes over. With a keyboard, the arrows choose a cell.
  // It lies over the drawing, because a browser doesn't keep a shape of it from scrolling the page.
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = `position:absolute;touch-action:none;cursor:pointer;border-radius:4px;left:${LEFT / W * 100}%;top:${TOP / H * 100}%;width:${N * CELL / W * 100}%;height:${N * CELL / H * 100}%`;
  stage.box.append(board);
  let finger = null, last = null;
  const cellAt = (e) => { const [x, y] = stage.place(e); return [limit(Math.floor((y - TOP) / CELL), 0, N - 1), limit(Math.floor((x - LEFT) / CELL), 0, N - 1)]; };
  function stroke(e) {
    // Outside the picture nothing is painted, also not along its edge.
    const [x, y] = stage.place(e), far = Math.max(LEFT - x, x - LEFT - N * CELL, TOP - y, y - TOP - N * CELL);
    if (far > CELL / 2) { last = null; return; }
    const to = cellAt(e), from = last ?? to, n = Math.max(1, Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    // A quick finger leaves no gaps.
    for (let k = 0; k <= n; k++) paint(Math.round(from[0] + (to[0] - from[0]) * k / n), Math.round(from[1] + (to[1] - from[1]) * k / n));
    last = at = to;
    stage.update();
  }
  board.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.held = true;
    last = null;
    before = copy(cells());
    stroke(e);
  });
  board.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (way) at = at.map((v, i) => limit(v + way[i], 0, N - 1));
    else if (e.key === 'Enter' || e.key === ' ') { before = copy(cells()); paint(...at); }
    else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => draw());

  function draw() {
    shapes.clear();
    board.setAttribute('aria-label', `The picture, row ${at[0] + 1}, cell ${at[1] + 1}: ${NAMES[cells()[at[0]][at[1]]]}. The arrow keys choose a cell, Enter paints it`);
    cells().forEach((row, r) => {
      const y = TOP + r * CELL;
      row.forEach((c, k) => shapes.add('rect', { x: LEFT + k * CELL + 0.5, y: y + 0.5, width: CELL - 1, height: CELL - 1, rx: 3, class: `${COLORS[c]} solid plain`, style: `fill-opacity:${STRONG[c]}` }));
      let x = CHIPS;
      for (const [c, n] of runs(row)) {
        const wide = n > 9 ? 24 : 13.4;
        shapes.add('rect', { x, y: y + 1.5, width: wide, height: CELL - 3, rx: 4, class: `${COLORS[c]} solid plain`, style: `fill-opacity:${STRONG[c]}` });
        shapes.add('text', { x: x + wide / 2, y: y + 14.5, class: 'middle', style: `stroke:none;font-weight:600;fill:var(${c === 2 ? '--card' : '--text'})` }, n);
        x += wide + 1;
      }
    });
    if (board.matches(':focus-visible')) shapes.add('rect', { x: LEFT + at[1] * CELL, y: TOP + at[0] * CELL, width: CELL, height: CELL, rx: 3, class: 'bold', style: 'stroke:var(--text)' });
  }
  stage.drawn(draw);
  stage.numbers(() => `100 cells: 100 bytes | as runs: **${bytes(cells())} bytes**`);
  stage.choice({ label: 'Color to paint with', options: NAMES.map((n, i) => `[${COLORS[i]}:■] ${n}`), get: () => brush, set: (i) => { brush = i; } });
  stage.choice({ label: 'Picture', options: ['House', 'Fence'], get: () => which, set: (i) => { which = i; before = null; } });
  stage.buttons([
    ['Turn it', () => { pictures[which] = cells().map((_, r) => cells().map((row) => row[r])); before = null; }],
    ['Start again', () => { pictures = fresh(); before = null; }],
  ]);
  /** How many cells the last stroke changed. */
  const differ = () => (before ? cells().flat().filter((c, i) => c !== before.flat()[i]).length : 0);
  const spot = ([r, c]) => [LEFT + (c + 0.5) * CELL, TOP + (r + 0.5) * CELL];
  return {
    checks: {
      wipe: () => which === 0 && !stage.held && DUST.every(([r, c]) => cells()[r][c] === 0),
      turn: () => which === 1 && !stage.held && bytes(cells()) === 20 && cells().flat().filter((c) => c === 1).length === 50,
      edge: () => which === 0 && !stage.held && differ() === 1 && bytes(cells()) === bytes(before),
    },
    solve: {
      wipe: () => { which = brush = 0; for (const d of DUST) paint(...d); stage.update(); },
      turn: () => { which = 1; pictures[1] = fence[0].map((c) => Array(N).fill(c)); stage.update(); },
      edge: () => { which = 0; pictures[0] = copy(clean); before = copy(clean); brush = 2; paint(1, 3); stage.update(); },
    },
    film: {
      wipe: async (film) => { await film.press('■ Sky', 0); for (const d of DUST) await film.tap(...spot(d)); },
      turn: async (film) => { await film.press('Fence', 1); await film.press('Turn it', 0.8); },
      edge: async (film) => { await film.press('House', 0.3); await film.press('■ Roof', 0.1); await film.tap(...spot([1, 3])); await film.wait(0.5); },
    },
  };
});
