// Cells that live and die: a field whose edges are joined. A finger turns cells on and off, each cell shows how many of its eight neighbors live, and a ring or a cross says what comes next.
visual('programming-world-life', (stage) => {
  const W = 360, CELL = 36, COLS = 10, ROWS = 8, H = COLS && ROWS * CELL;
  const blank = () => Array(COLS * ROWS).fill(0), put = (list) => { const f = blank(); for (const [c, r] of list) f[r * COLS + c] = 1; return f; };
  // past: the fields since a finger changed something, the last one is now.
  let past = [put([[5, 2], [6, 2], [4, 3], [5, 3], [5, 4]])], at = [4, 4], brush = null, last = null;
  const now = () => past.at(-1), steps = () => past.length - 1;
  const count = (f, c, r) => { let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (x || y) n += f[(r + y + ROWS) % ROWS * COLS + (c + x + COLS) % COLS]; return n; };
  const next = (f) => f.map((v, i) => { const n = count(f, i % COLS, Math.floor(i / COLS)); return +(n === 3 || (v && n === 2)); });
  const same = (a, b) => a.every((v, i) => v === b[i]), living = (f) => f.reduce((a, b) => a + b, 0);
  const moved = (f, x, y) => f.map((_, i) => f[(Math.floor(i / COLS) - y + ROWS) % ROWS * COLS + (i % COLS - x + COLS) % COLS]);
  const step = () => { past.push(next(now())); if (past.length > 400) past.splice(1, 1); };

  const svg = stage.svg(W, H, 'A field of ten by eight cells, some of them alive');
  const shapes = svg.group(), board = make('div');
  // It lies over the drawing, because a browser doesn't keep a shape of it from scrolling the page.
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = 'position:absolute;inset:0;touch-action:none;cursor:pointer;border-radius:8px';
  stage.box.append(board);
  const paint = (c, r) => { const f = [...now()], i = r * COLS + c; brush ??= 1 - f[i]; if (f[i] === brush) return; f[i] = brush; past = [f]; run.rest(); };
  const cellAt = (e) => { const [x, y] = stage.place(e); return [limit(Math.floor(x / CELL), 0, COLS - 1), limit(Math.floor(y / CELL), 0, ROWS - 1)]; };
  let finger = null;
  function stroke(e) {
    const to = cellAt(e), from = last ?? to, n = Math.max(1, Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    for (let k = 0; k <= n; k++) paint(Math.round(from[0] + (to[0] - from[0]) * k / n), Math.round(from[1] + (to[1] - from[1]) * k / n));
    last = at = to;
    stage.update();
  }
  board.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    stage.held = true;
    brush = last = null;
    stroke(e);
  });
  board.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (way) at = [(at[0] + way[0] + COLS) % COLS, (at[1] + way[1] + ROWS) % ROWS];
    else if (e.key === 'Enter' || e.key === ' ') { brush = null; paint(...at); } else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => draw());

  let wait = 0;
  const run = stage.motion((s) => { wait += s; if (wait < 0.4) return; wait = 0; step(); stage.update(); if (steps() && same(now(), past.at(-2))) { run.rest(); stage.update(); } }, { go: false });
  function draw() {
    const f = now(), then = next(f);
    board.setAttribute('aria-label', `Column ${at[0] + 1}, row ${at[1] + 1}: ${f[at[1] * COLS + at[0]] ? 'alive' : 'empty'}, ${count(f, ...at)} living neighbors. The arrow keys choose a cell, Enter changes it`);
    shapes.clear();
    f.forEach((v, i) => {
      const [x, y] = [i % COLS * CELL, Math.floor(i / COLS) * CELL], n = count(f, i % COLS, Math.floor(i / COLS)), mx = x + CELL / 2, my = y + CELL / 2;
      shapes.add('rect', { x: x + 1.5, y: y + 1.5, width: CELL - 3, height: CELL - 3, rx: v ? 11 : 6, class: v ? 'd solid plain' : 'f area plain', style: v ? '' : 'fill-opacity:.1' });
      if (!v && then[i]) shapes.add('rect', { x: x + 4, y: y + 4, width: CELL - 8, height: CELL - 8, rx: 9, class: 'd bold' });
      if (v && !then[i]) shapes.add('path', { d: `M${x + 23} ${y + 6}l7 7m0 -7l-7 7`, style: 'stroke:var(--card);stroke-width:2.5' });
      if (n || v) shapes.add('text', { x: v && !then[i] ? mx - 4 : mx, y: v && !then[i] ? my + 8 : my + 5, class: 'middle', style: v ? 'stroke:none;fill:var(--card);font-weight:700;font-size:14px' : `stroke:none;font-weight:600;fill:var(${n === 3 ? '--good' : '--muted'})` }, n);
    });
    if (board.matches(':focus-visible')) shapes.add('rect', { x: at[0] * CELL + 1, y: at[1] * CELL + 1, width: CELL - 2, height: CELL - 2, rx: 6, class: 'bold', style: 'stroke:var(--text)' });
  }
  stage.drawn(draw);
  stage.numbers(() => `${living(now())} alive | step ${steps()}`);
  stage.buttons([
    ['Step', () => { run.rest(); step(); }],
    [() => (run.on ? 'Stop' : 'Play'), () => { if (run.on) run.rest(); else { wait = 0.3; run.go(); } }],
    ['Clear', () => { run.rest(); past = [blank()]; }],
  ]);
  const glides = () => { const n = past.length; if (n < 5 || !living(now())) return false; const old = past[n - 5]; return living(old) === 5 && same(moved(old, 1, 1), now()); };
  const show = (list, n) => () => { run.rest(); past = [put(list)]; for (let k = 0; k < n; k++) step(); stage.update(); };
  const ROW = [[4, 4], [5, 4], [6, 4]], BLOCK = [[4, 3], [5, 3], [4, 4], [5, 4]], GLIDER = [[3, 3], [4, 3], [5, 3], [5, 2], [4, 1]];
  const spot = ([c, r]) => [(c + 0.5) * CELL, (r + 0.5) * CELL];
  const film = (list, n) => async (f) => { await f.press('Clear', 0.1); for (const p of list) await f.tap(...spot(p)); for (let k = 0; k < n; k++) await f.press('Step', 0.2); };
  return {
    checks: {
      blink: () => steps() >= 2 && living(now()) === 3 && same(now(), past.at(-3)) && !same(now(), past.at(-2)),
      still: () => steps() >= 1 && living(now()) === 4 && same(now(), past.at(-2)),
      glide: glides,
    },
    solve: { blink: show(ROW, 2), still: show(BLOCK, 1), glide: show(GLIDER, 4) },
    film: { blink: async (f) => { await f.press('Clear', 0); await f.move(spot(ROW[0]), spot(ROW[2]), 0.6); await f.press('Step', 0.5); await f.press('Step', 0.5); }, still: film(BLOCK, 1), glide: async (f) => { await f.press('Clear', 0); await f.move(spot([3, 3]), spot([5, 3]), 0.6); await f.tap(...spot([5, 2])); await f.tap(...spot([4, 1])); await f.press('Play', 1.9); } },
    test: { next, count, put, living, same },
  };
});
