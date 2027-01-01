// A line that winds around dots and comes back to its start. How many such lines there are is counted by following them. A tap on a crossing makes the lines turn back there.
visual('pictures-pattern-loop', (stage) => {
  const W = 360, H = 284, S = 66, U = S / 2, COLORS = ['a', 'b', 'c', 'd', 'e', 'f'];
  let rows = 2, cols = 4, walls = new Set(), at = [2, 1]; // places are counted in half steps: a dot has two odd numbers, a crossing one even and one odd
  const X = (x) => W / 2 + (x - cols) * U, Y = (y) => H / 2 + (y - rows) * U, key = (x, y) => `${x},${y}`;
  const crossings = () => { const out = []; for (let y = 1; y < 2 * rows; y++) for (let x = 1; x < 2 * cols; x++) if ((x + y) % 2) out.push([x, y]); return out; };
  /** What a line does at a place: at the border and at a wall it turns back, upright ones change left and right. */
  function turned([x, y], [dx, dy]) {
    if (x === 0 || x === 2 * cols) return [-dx, dy];
    if (y === 0 || y === 2 * rows) return [dx, -dy];
    if (walls.has(key(x, y))) return y % 2 ? [-dx, dy] : [dx, -dy];
    return [dx, dy];
  }
  /** All lines, each followed until it is back where it began: lists of [place, way in, way out]. */
  function follow() {
    const seen = new Set(), out = [], piece = ([x, y], [dx, dy]) => (dx > 0 ? `${x},${y},${dy}` : `${x + dx},${y + dy},${-dy}`);
    for (let y = 0; y <= 2 * rows; y++) for (let x = 0; x <= 2 * cols; x++) if ((x + y) % 2) for (const d of [[1, 1], [1, -1]]) {
      const to = [x + d[0], y + d[1]];
      if (to[0] > 2 * cols || to[1] < 0 || to[1] > 2 * rows || seen.has(piece([x, y], d))) continue;
      const line = [];
      let p = [x, y], way = d;
      do {
        seen.add(piece(p, way));
        const q = [p[0] + way[0], p[1] + way[1]], next = turned(q, way);
        line.push([q, way, next]);
        [p, way] = [q, next];
      } while (p[0] !== x || p[1] !== y || way[0] !== d[0] || way[1] !== d[1]);
      out.push(line);
    }
    return out;
  }
  const svg = stage.svg(W, H, 'Dots in rows, with lines that wind around them');
  const low = svg.group(), high = svg.group(), dots = svg.group(), cursor = svg.add('circle', { r: 17, class: 'bold', style: 'stroke:var(--text)' });
  const k = 0.36, PEN = 'stroke-width:6';
  const put = (x, y) => `${round(X(x), 1)} ${round(Y(y), 1)}`;
  /** The way a line has at a place: along it where it turns back, straight on where it crosses. */
  const aim = (a, b) => { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, l = Math.hypot(x, y) || 1, s = Math.SQRT2; return [x / l * s, y / l * s]; };
  /** The first part of a curve with four points, up to t. */
  const end = ([a, b, c, d], t) => { const m = (p, q) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [ab, bc, cd] = [m(a, b), m(b, c), m(c, d)], [u, v] = [m(ab, bc), m(bc, cd)]; return [a, ab, u, m(u, v)]; };
  function draw() {
    low.clear(); high.clear(); dots.clear();
    follow().forEach((line, i) => {
      const color = COLORS[i % 6], first = line.at(-1);
      // Each piece is a curve with four points, and it leaves a place in the way the one before came in.
      let [p] = first, way = aim(first[1], first[2]);
      const curves = line.map(([q, a, b]) => { const w = aim(a, b), c = [p, [p[0] + way[0] * k, p[1] + way[1] * k], [q[0] - w[0] * k, q[1] - w[1] * k], q]; [p, way] = [q, w]; return c; });
      const path = (c) => `C${c.slice(1).map((v) => put(...v)).join(' ')}`;
      low.add('path', { d: `M${put(...first[0])}${curves.map(path).join('')}Z`, class: color, style: PEN });
      // Over and under in turns, as in a mat: at each crossing one of the two lies on top.
      line.forEach(([[x, y], a], m) => {
        const inside = x > 0 && y > 0 && x < 2 * cols && y < 2 * rows;
        if (!inside || walls.has(key(x, y)) || (a[0] * a[1] > 0) !== (y % 2 === 1)) return;
        const before = end([...curves[m]].reverse(), 0.27).reverse(), after = end(curves[(m + 1) % curves.length], 0.27), over = `M${put(...before[0])}${path(before)}${path(after)}`;
        high.add('path', { d: over, style: 'stroke:var(--card);stroke-width:12;stroke-linecap:butt' });
        high.add('path', { d: over, class: color, style: `${PEN};stroke-linecap:butt` });
      });
    });
    for (let y = 1; y < 2 * rows; y += 2) for (let x = 1; x < 2 * cols; x += 2) dots.add('circle', { cx: X(x), cy: Y(y), r: 4.5, style: 'fill:var(--text);stroke:none' });
    for (const w of walls) { const [x, y] = w.split(',').map(Number), [a, b] = y % 2 ? [0, 0.5] : [0.5, 0], d = `M${put(x - a, y - b)}L${put(x + a, y + b)}`; dots.add('path', { d, style: 'stroke:var(--card);stroke-width:13;stroke-linecap:butt' }); dots.add('path', { d, style: 'stroke:var(--text);stroke-width:5' }); }
    svg.show(cursor, board.matches(':focus-visible'));
    svg.set(cursor, { cx: X(at[0]), cy: Y(at[1]) });
    board.setAttribute('aria-label', `Crossing ${at[0]}, ${at[1]}${walls.has(key(...at)) ? ', with a wall' : ''}. The arrow keys choose a crossing, Enter puts a wall there or takes it away`);
  }
  const flip = (p) => { const id = key(...p); if (!walls.delete(id)) walls.add(id); at = p; };
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = 'position:absolute;inset:0;cursor:pointer;border-radius:12px';
  stage.box.append(board);
  let from = null;
  board.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  board.addEventListener('pointerup', (e) => {
    if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 12) return;
    from = null;
    const [x, y] = stage.place(e), near = crossings().map((p) => [Math.hypot(X(p[0]) - x, Y(p[1]) - y), p]).sort((p, q) => p[0] - q[0])[0];
    if (near[0] < 27) { flip(near[1]); stage.update(); }
  });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (way) {
      const ahead = crossings().map((p) => [(p[0] - at[0]) * way[0] + (p[1] - at[1]) * way[1], Math.abs((p[0] - at[0]) * way[1]) + Math.abs((p[1] - at[1]) * way[0]), p]).filter((p) => p[0] > 0).sort((p, q) => p[0] + 2 * p[1] - q[0] - 2 * q[1]);
      if (ahead.length) at = ahead[0][2];
    } else if (e.key === 'Enter' || e.key === ' ') flip(at);
    else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => draw());
  stage.drawn(draw);
  const fresh = () => { walls = new Set(); at = [2, 1]; };
  stage.numbers(() => { const n = follow().length; return `${rows} · ${cols} dots | walls: ${walls.size} | **${n === 1 ? 'one line' : `${n} lines`}**`; });
  stage.stepper({ label: 'Rows', min: 2, max: 4, get: () => rows, set: (v) => { rows = v; fresh(); } });
  stage.stepper({ label: 'Columns', min: 2, max: 5, get: () => cols, set: (v) => { cols = v; fresh(); } });
  /** Walls where two lines cross join them, until there is one. */
  function join() {
    for (;;) {
      const lines = follow();
      if (lines.length < 2) return;
      const of = (p) => lines.map((l, i) => (l.some(([q]) => q[0] === p[0] && q[1] === p[1]) ? i : -1)).filter((i) => i >= 0), mid = (p) => Math.hypot(p[0] - cols, p[1] - rows);
      flip(crossings().filter((p) => !walls.has(key(...p)) && of(p).length > 1).sort((p, q) => mid(p) - mid(q))[0]);
    }
  }
  const go = (act) => () => { act(); stage.update(); }, size = (r, c) => { if (rows !== r || cols !== c || walls.size) { rows = r; cols = c; fresh(); } };
  const spots = () => { const before = walls; walls = new Set(); join(); const list = [...walls].map((w) => w.split(',').map(Number)); walls = before; return list; };
  const tap = async (film) => { for (const p of spots()) await film.tap(X(p[0]), Y(p[1])); await film.wait(0.4); };
  return {
    checks: { join: () => rows === 2 && cols === 4 && walls.size > 0 && follow().length === 1, sizes: () => rows === 4 && walls.size === 0 && follow().length === 1, four: () => rows === 4 && cols === 4 && walls.size === 3 && follow().length === 1 },
    solve: { join: go(() => { size(2, 4); join(); }), sizes: go(() => { size(4, 5); }), four: go(() => { size(4, 4); join(); }) },
    film: { join: tap, four: async (film) => { await film.set(1, 4); await tap(film); } },
  };
});
