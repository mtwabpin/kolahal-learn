// A proof that something can't be done: dominoes on a board of 4 by 4 with two holes. With the holes in opposite corners the last two
// squares always stay free. The colors of a chessboard show why, and which other holes are no problem.
visual('math-logic-domino-board', (stage) => {
  const N = 4, CELL = 64, LEFT = 52, TOP = 8;
  let holes = [[0, 0], [3, 0]], laid = [], colors = false; // a domino is a list of its two squares
  const same = (p, q) => p[0] === q[0] && p[1] === q[1], isHole = (p) => holes.some((h) => same(h, p)), dark = ([c, r]) => (c + r) % 2 === 0;
  const over = (p) => laid.find((d) => d.some((q) => same(p, q))), free = (p) => p.every((v) => v >= 0 && v < N) && !isHole(p) && !over(p);
  const squares = Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)]);
  const open = () => squares.filter(free), toCover = (d) => squares.filter((p) => !isHole(p) && dark(p) === d).length;
  const take = (d) => { laid = laid.filter((e) => e !== d); };
  const lay = (p, q) => { if (free(p) && free(q)) laid.push([p, q]); };
  function setHole(i, c, r) {
    const to = [c, r].map((v) => limit(Math.round(v), 0, N - 1));
    if (same(to, holes[1 - i]) || same(to, holes[i])) return;
    if (over(to)) take(over(to));
    holes[i] = to;
  }

  const svg = stage.svg(360, 272, 'A board of four by four squares with two holes, and the dominoes on it');
  const X = (c) => LEFT + c * CELL, Y = (r) => TOP + r * CELL;
  const board = squares.map(([c, r]) => svg.add('rect', { x: X(c), y: Y(r), width: CELL, height: CELL }));
  const pieces = svg.group();
  const marks = holes.map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'c halo' }); g.add('circle', { r: 8, class: 'c grip' }); return g; });
  // A place between each two neighbors, for a keyboard: Enter lays a domino there, or takes it away.
  for (const [c, r] of squares) {
    for (const [u, v] of [[1, 0], [0, 1]].filter(([u, v]) => c + u < N && r + v < N)) {
      const e = svg.add('rect', { x: X(c + u / 2) + 20, y: Y(r + v / 2) + 20, width: 24, height: 24, class: 'plain', tabindex: 0, role: 'button', 'aria-label': `Domino on row ${r + 1}, column ${c + 1} and row ${r + v + 1}, column ${c + u + 1}` });
      e.addEventListener('keydown', (k) => {
        if (k.key !== 'Enter' && k.key !== ' ') return;
        k.preventDefault();
        const [p, q] = [[c, r], [c + u, r + v]], d = over(p);
        if (d && d === over(q)) take(d); else lay(p, q);
        stage.update();
      });
    }
  }
  stage.tap((x, y) => {
    const [a, b] = [(x - LEFT) / CELL, (y - TOP) / CELL], p = [Math.floor(a), Math.floor(b)];
    if (over(p)) take(over(p));
    else if (free(p)) {
      // The free neighbor across the nearest edge.
      const [u, v] = [a - p[0], b - p[1]], ways = [[u, [-1, 0]], [1 - u, [1, 0]], [v, [0, -1]], [1 - v, [0, 1]]].sort((m, n) => m[0] - n[0]);
      const to = ways.map(([, w]) => [p[0] + w[0], p[1] + w[1]]).find(free);
      if (to) lay(p, to);
    }
    stage.update();
  });
  stage.drawn(() => {
    // Mixed with black and white, so that dark is dark in a dark theme too.
    squares.forEach((p, i) => {
      const hole = isHole(p);
      svg.set(board[i], { class: hole ? 'f dashed' : colors ? 'f' : 'f area', style: hole || !colors ? null : `fill:color-mix(in srgb, var(--muted) 45%, ${dark(p) ? 'black' : 'white'})`, 'stroke-opacity': hole ? 0.6 : 1 });
    });
    pieces.clear();
    for (const [p, q] of laid) {
      const [c, r] = [Math.min(p[0], q[0]), Math.min(p[1], q[1])], wide = p[1] === q[1], IN = colors ? 13 : 9;
      pieces.add('rect', { x: X(c) + IN, y: Y(r) + IN, width: CELL * (wide ? 2 : 1) - IN * 2, height: CELL * (wide ? 1 : 2) - IN * 2, rx: 9, class: 'a bold', style: 'fill:color-mix(in srgb, var(--info) 60%, var(--card))' });
      const [mx, my] = wide ? [X(c + 1), Y(r + 0.5)] : [X(c + 0.5), Y(r + 1)];
      pieces.add('path', { d: wide ? `M${mx} ${my - 15}v30` : `M${mx - 15} ${my}h30`, class: 'a' });
      for (const [k, l] of [p, q]) pieces.add('circle', { cx: X(k + 0.5), cy: Y(l + 0.5), r: 4, class: 'a solid' });
    }
    marks.forEach((g, i) => svg.set(g.root, { transform: `translate(${X(holes[i][0] + 0.5)} ${Y(holes[i][1] + 0.5)})` }));
  });
  stage.numbers(() => {
    const left = open(), n = laid.length, first = `[a:${n} ${n === 1 ? 'domino' : 'dominoes'}]`;
    if (colors) return `${first} | to cover: ${toCover(true)} dark, ${toCover(false)} light`;
    return `${first} | ${left.length ? `${left.length} squares free` : 'all covered'}`;
  });
  holes.forEach((_, i) => stage.handle({
    at: () => [X(holes[i][0] + 0.5), Y(holes[i][1] + 0.5)], to: (x, y) => setHole(i, (x - LEFT) / CELL - 0.5, (y - TOP) / CELL - 0.5),
    axes: ['column', 'row'].map((name, n) => ({ label: `Hole ${i + 1}, ${name}`, min: 1, max: N, step: 1, get: () => holes[i][n] + 1, set: (v) => setHole(i, ...holes[i].map((w, k) => (k === n ? v - 1 : w))) })),
  }));
  stage.choice({ label: 'The board', options: ['One color', 'Two colors'], get: () => (colors ? 1 : 0), set: (i) => { colors = i === 1; } });
  stage.buttons([['Take all away', () => { laid = []; }]]);
  const corners = () => holes.every((p) => p.every((v) => v === 0 || v === N - 1)), balanced = () => dark(holes[0]) !== dark(holes[1]);
  const SIDE = [[[1, 0], [2, 0]], [[0, 1], [1, 1]], [[2, 1], [3, 1]], [[0, 2], [1, 2]], [[2, 2], [3, 2]], [[0, 3], [1, 3]], [[2, 3], [3, 3]]];
  const ACROSS = [[[1, 0], [2, 0]], [[3, 0], [3, 1]], [[0, 1], [1, 1]], [[0, 2], [1, 2]], [[2, 2], [3, 2]], [[0, 3], [1, 3]]];
  const put = (list) => { laid = []; for (const [p, q] of list) lay(p, q); stage.update(); };
  const tapAll = async (film, list) => { for (const [p, q] of list) { await film.tap(X((p[0] + q[0]) / 2 + 0.5) - (p[0] === q[0] ? 0 : 6), Y((p[1] + q[1]) / 2 + 0.5) - (p[1] === q[1] ? 0 : 6)); await film.wait(0.2); } };
  return {
    checks: { side: () => corners() && balanced() && !open().length, across: () => corners() && !balanced() && laid.length === 6, colors: () => colors && balanced() },
    solve: {
      side: () => { holes = [[0, 0], [3, 0]]; put(SIDE); }, across: () => { holes = [[0, 0], [3, 3]]; put(ACROSS); },
      colors: () => { colors = true; setHole(1, 2, 3); stage.update(); },
    },
    film: {
      side: async (film) => { await tapAll(film, SIDE); },
      across: async (film) => { await film.press('Take all away'); await film.set(1, [4, 4]); await tapAll(film, ACROSS); },
      colors: async (film) => { await film.press('Two colors'); await film.wait(0.8); await film.set(1, [3, 4]); },
    },
  };
});
