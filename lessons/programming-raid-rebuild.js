// Rebuilding: a line goes down over five disks and fills the new one, row by row. A block that can't be read, or a second disk that breaks, leaves too little to work with.
visual('programming-raid-rebuild', (stage) => {
  const W = 360, H = 276, N = 5, ROWS = 12, NEW = 2, SECOND = 1, BAD = { disk: 4, row: 3 }, LEFT = 46, STEP = 62, DISK = 56, TOP = 52, TALL = 17, INK = 'stroke:none;fill:var(--text)';
  let parity = 1, done = 0, second = false; // done: how many rows of the new disk are ready. second: another disk broke
  let ready = []; // for each row that was passed: true when it could be worked out
  const start = () => { [done, second, ready] = [0, false, []]; };
  /** How many blocks of a row are missing, with the one that is being worked out. */
  const missing = (r) => 1 + (r === BAD.row) + second, can = (r) => missing(r) <= parity;
  /** Which parity block is on disk d in row r, or ''. It moves on by one disk from row to row. */
  const letter = (d, r) => ['P', 'Q'].slice(0, parity).find((_, i) => (N - 1 - r % N + i) % N === d) ?? '';
  function go(n) {
    n = limit(Math.round(n), 0, ROWS);
    ready.length = Math.min(ready.length, n);
    for (let r = ready.length; r < n; r++) ready[r] = can(r);
    done = n;
  }
  const lost = () => Array.from({ length: ROWS }, (_, r) => (r < done ? ready[r] : !second || can(r))).filter((ok) => !ok).length;
  const holes = () => ready.filter((ok) => !ok).length;
  const X = (d) => LEFT + STEP * d, Y = (r) => TOP + TALL * r;
  const svg = stage.svg(W, H, 'Five disks with twelve rows of blocks. The third disk is new and is filled from the top down');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    g.add('text', { x: 8, y: 14 }, parity > 1 ? 'Each row has two parity blocks, P and Q' : 'Each row has one parity block, P');
    for (let d = 0; d < N; d++) {
      const dead = d === SECOND && second;
      g.add('text', { x: X(d) + DISK / 2, y: TOP - 12, class: 'middle', style: INK }, d === NEW ? 'New' : dead ? 'Broken' : `Disk ${d + 1}`);
      g.add('rect', { x: X(d) - 2, y: TOP - 4, width: DISK + 4, height: TALL * ROWS + 7, rx: 6, class: dead ? 'c dashed' : d === NEW ? 'd' : 'f' });
      for (let r = 0; r < ROWS; r++) {
        const bad = d === BAD.disk && r === BAD.row, name = letter(d, r), hole = d === NEW && r < done && !ready[r];
        const here = d === NEW ? r < done && ready[r] : !bad && !dead;
        g.add('rect', { x: X(d) + 2, y: Y(r), width: DISK - 4, height: TALL - 2, rx: 3, class: here ? `${d === NEW ? 'd' : name ? 'b' : 'a'} area` : `${bad || hole || dead ? 'c' : 'f'} dashed` });
        if (here && name) g.add('text', { x: X(d) + DISK / 2, y: Y(r) + 12.5, class: 'middle', style: INK }, name);
        if (bad || hole) g.add('path', { d: `M${X(d) + 22} ${Y(r) + 2}l12 11m0 -11l-12 11`, class: 'c bold' });
      }
    }
    g.add('path', { d: `M30 ${Y(done) - 1}H${X(N - 1) + DISK + 2}`, class: 'e bold' });
    g.add('circle', { cx: 24, cy: Y(done) - 1, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [24, Y(done) - 1], way: 'upright', to: (x, y) => go((y - TOP) / TALL),
    axes: [{ label: 'Rows of the new disk that are ready', min: 0, max: ROWS, step: 1, get: () => done, set: go }],
  });
  stage.numbers(() => `Ready: **${done - holes()}** of 12 rows | lost: **${lost()}**`);
  stage.choice({ label: 'Parity', options: ['One parity', 'Two parity'], get: () => parity - 1, set: (v) => { parity = v + 1; start(); } });
  stage.buttons([['Break disk 2 too', () => { second = true; }], ['Start again', start]]);
  const to = (p, n, then) => () => { parity = p; start(); go(n); if (then) { second = true; go(then); } stage.update(); };
  return {
    checks: {
      hole: () => parity === 1 && !second && done === ROWS && holes() === 1,
      lost: () => parity === 1 && second && done > 0 && lost() > 1,
      whole: () => parity === 2 && second && done === ROWS && !holes(),
    },
    solve: { hole: to(1, ROWS), lost: to(1, 6, 6), whole: to(2, 6, ROWS) },
    film: {
      hole: (film) => film.set(0, ROWS),
      lost: async (film) => { await film.press('Start again', 0.1); await film.set(0, 6); await film.press('Break disk 2 too', 0.5); },
      whole: async (film) => { await film.press('Two parity', 0.1); await film.set(0, 6); await film.press('Break disk 2 too', 0.2); await film.set(0, ROWS); },
    },
  };
});
