// A table of 8 by 8 numbers that a finger walks through. Each row is one line of the cache, and the cache has room for only some of them.
visual('computers-memory-walk', (stage) => {
  const W = 360, H = 292, N = 8, U = 27, LEFT = 14, TOP = 34, RIGHT = 246, INK = 'stroke:none;fill:var(--text)';
  let room = 4, at = [0, 0], cache = [], log = [], seen = new Set(), ran = {}, plan = null, done = 0;

  // ---- What is read ----

  /** Reads one number. cache: the rows that are in it, the one used last at the end. The row that wasn't used for the longest time goes. */
  function read(r, c) {
    const miss = !cache.includes(r);
    cache = [...cache.filter((x) => x !== r), r].slice(-room);
    log.push({ r, c, miss });
    seen.add(r * N + c);
    at = [r, c];
  }
  const trips = () => log.filter((x) => x.miss).length;
  const empty = () => { cache = []; log = []; seen = new Set(); plan = null; done = 0; };
  const begin = () => { empty(); read(0, 0); };
  /** One number after another, until the walker is at (r, c): first along the way that is longer. */
  function walk(r, c) {
    if (plan) { const [y, x] = at; empty(); read(y, x); }
    while (at[0] !== r || at[1] !== c) {
      const dr = r - at[0], dc = c - at[1];
      if (Math.abs(dc) >= Math.abs(dr)) read(at[0], at[1] + Math.sign(dc)); else read(at[0] + Math.sign(dr), at[1]);
    }
  }
  /** The last eight reads, if they went once through one whole row ('r') or one whole column ('c'). */
  const whole = (way) => { const l = log.slice(-N), other = way === 'r' ? 'c' : 'r'; return !plan && l.length === N && l.every((x) => x[way] === l[0][way]) && new Set(l.map((x) => x[other])).size === N; };
  begin();

  // ---- The picture ----

  const X = (c) => LEFT + c * U, Y = (r) => TOP + r * U;
  const svg = stage.svg(W, H, 'A table of eight rows and eight columns, the place that is read now, and the rows that are in the cache'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    g.add('text', { x: LEFT, y: 18, class: 'strong' }, 'Table in the memory');
    for (let r = 0; r < N; r++) {
      const has = cache.includes(r);
      g.add('rect', { x: X(0), y: Y(r) + 1, width: N * U, height: U - 3, rx: 5, class: has ? 'b area bold' : 'f' });
      for (let c = 0; c < N; c++) if (!(r === at[0] && c === at[1])) g.add('circle', { cx: X(c) + U / 2, cy: Y(r) + U / 2, r: seen.has(r * N + c) ? 4 : 2, class: `${seen.has(r * N + c) ? 'a' : 'f'} solid plain` });
    }
    g.add('text', { x: RIGHT, y: 18, class: 'strong' }, 'Cache');
    for (let k = 0; k < room; k++) {
      const row = cache[k], y = TOP + k * 20;
      g.add('rect', { x: RIGHT, y, width: 100, height: 18, rx: 4, class: row === undefined ? 'f dashed' : 'b area' });
      if (row !== undefined) g.add('text', { x: RIGHT + 50, y: y + 14, class: 'middle', style: INK }, `row ${row + 1}`);
    }
    g.add('text', { x: RIGHT, y: 224 }, 'Trips for all 64');
    [['row', 242], ['column', 260]].forEach(([way, y]) => g.add('text', { x: RIGHT, y, class: ran[way] ? 'strong' : '', style: INK }, `by ${way}: ${ran[way] ?? '?'}`));
    g.add('text', { x: LEFT, y: 278, class: 'f' }, 'each row: one line, 64 bytes');
    const [x, y] = [X(at[1]) + U / 2, Y(at[0]) + U / 2];
    g.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
  });

  // ---- What can be moved ----

  const motion = stage.motion((seconds) => {
    done += seconds * 30;
    while (plan && plan.length && log.length < done) read(...plan.shift());
    if (!plan?.length) { finish(); motion.rest(); stage.update(); } else { stage.draw(); stage.again.forEach((f) => f()); }
  }, { go: false, held: false });
  let way = null;
  const finish = () => { if (plan && way) ran[way] = trips(); };
  const run = (name) => {
    empty();
    way = name;
    plan = Array.from({ length: N * N }, (_, k) => (name === 'row' ? [Math.floor(k / N), k % N] : [k % N, Math.floor(k / N)]));
    if (stage.calm) { while (plan.length) read(...plan.shift()); finish(); } else motion.go();
  };
  const go = (r, c) => { if (!plan?.length) walk(limit(Math.round(r), 0, N - 1), limit(Math.round(c), 0, N - 1)); };
  stage.handle({
    at: () => [X(at[1]) + U / 2, Y(at[0]) + U / 2], to: (x, y) => go((y - TOP) / U - 0.5, (x - LEFT) / U - 0.5),
    axes: [
      { label: 'Column that is read', min: 1, max: N, step: 1, get: () => at[1] + 1, set: (v) => go(at[0], v - 1) },
      { label: 'Row that is read', min: 1, max: N, step: 1, get: () => at[0] + 1, set: (v) => go(v - 1, at[1]) },
    ],
  });
  stage.numbers(() => `Reads **${log.length}** | [b:trips to the memory] **${trips()}**`);
  stage.choice({ label: 'Room in the cache', options: ['Cache: 4 rows', 'Cache: 8 rows'], get: () => (room === 8 ? 1 : 0), set: (v) => { if ((v ? 8 : 4) !== room) { room = v ? 8 : 4; ran = {}; motion.rest(); begin(); } } });
  stage.buttons([['By row', () => run('row')], ['By column', () => run('column')], ['Clear', () => { motion.rest(); ran = {}; begin(); }]]);
  const all = (r, name) => { room = r; empty(); way = name; plan = []; for (let k = 0; k < N * N; k++) { const [a, b] = [Math.floor(k / N), k % N]; if (name === 'row') read(a, b); else read(b, a); } finish(); };
  return {
    checks: {
      along: () => whole('r'), down: () => whole('c'),
      table: () => room === 4 && ran.row > 0 && ran.column > 0,
      fits: () => room === 8 && ran.column > 0,
    },
    solve: {
      along: () => { begin(); walk(0, N - 1); stage.update(); },
      down: () => { begin(); walk(N - 1, 0); stage.update(); },
      table: () => { ran = {}; all(4, 'row'); all(4, 'column'); stage.update(); },
      fits: () => { ran = {}; all(8, 'column'); stage.update(); },
    },
    film: {
      along: async (film) => { await film.set(0, N, 1); await film.wait(0.3); },
      down: async (film) => { await film.set(0, N, N); await film.wait(0.3); },
      table: async (film) => { await film.press('By row', 2.4); await film.press('By column', 2.5); },
      fits: async (film) => { await film.press('By column', 2.5); await film.press('Cache: 8 rows', 0.3); await film.press('By column', 2.5); },
    },
  };
});
