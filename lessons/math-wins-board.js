// Tic-tac-toe, seen from the one who answers: a finger puts the first O on a square, and the rest of the game is filled in as two players without a mistake would play it from there.
visual('math-wins-board', (stage) => {
  const W = 360, H = 262, CELL = 82, LEFT = 57, TOP = 8, OPEN = [0, 4, 1];
  const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let which = 0, at = -1, tried = [new Map(), new Map(), new Map()], pull = null; // at: the square of the first O. tried: which squares were tried for each beginning, and how they ended
  const put = (b, i, who) => b.slice(0, i) + who + b.slice(i + 1), free = (b) => [...b].flatMap((c, i) => (c === '.' ? [i] : []));
  const lines = (b) => ROWS.filter(([p, q, r]) => b[p] !== '.' && b[p] === b[q] && b[p] === b[r]);
  const known = new Map();
  /** What a board is worth for X with [who] next: more than 0 is a win, and the sooner the more. */
  function worth(b, who) {
    const key = b + who;
    if (!known.has(key)) {
      const line = lines(b)[0], open = free(b), all = () => open.map((i) => worth(put(b, i, who), who === 'X' ? 'O' : 'X'));
      known.set(key, line ? (b[line[0]] === 'X' ? 1 : -1) * (1 + open.length) : !open.length ? 0 : who === 'X' ? Math.max(...all()) : Math.min(...all()));
    }
    return known.get(key);
  }
  /** The game from a board on, when both take a best move each time: the squares in order. */
  function rest(b, who) {
    const out = [];
    while (!lines(b).length && free(b).length) {
      const other = who === 'X' ? 'O' : 'X', i = free(b).reduce((p, q) => { const d = worth(put(b, q, who), other) - worth(put(b, p, who), other); return (who === 'X' ? d > 0 : d < 0) ? q : p; });
      b = put(b, i, who);
      out.push(i);
      who = other;
    }
    return { out, board: b };
  }
  const begun = (o) => put(put('.........', OPEN[which], 'X'), o, 'O'), holds = (o) => worth(begun(o), 'X') <= 0;
  const place = (o) => { if (o === OPEN[which] || o < 0) return; at = o; tried[which].set(o, holds(o)); };
  const svg = stage.svg(W, H, 'A board for tic-tac-toe with an X on it, and an O to be put on one of the free squares');
  const shapes = svg.group(), X = (i) => LEFT + (i % 3 + 0.5) * CELL, Y = (i) => TOP + (Math.floor(i / 3) + 0.5) * CELL, HOME = [330, 48];
  const nearest = ([x, y]) => (x > LEFT + 3 * CELL + 4 ? -1 : free(put('.........', OPEN[which], 'X')).sort((a, b) => Math.hypot(X(a) - x, Y(a) - y) - Math.hypot(X(b) - x, Y(b) - y))[0]);
  const sign = (who, x, y, r, style = '') => (who === 'X' ? shapes.add('path', { d: `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, class: 'a', style }) : shapes.add('circle', { cx: x, cy: y, r: r * 1.1, class: 'c', style }));
  stage.drawn(() => {
    if (pull && !stage.held) { const o = nearest(pull); pull = null; place(o); }
    shapes.clear();
    const aim = pull ? nearest(pull) : at, show = !pull && at >= 0, { out, board } = show ? rest(begun(at), 'X') : { out: [], board: '' };
    for (let i = 0; i < 9; i++) {
      const known_ = tried[which].get(i);
      shapes.add('rect', { x: X(i) - CELL / 2 + 3, y: Y(i) - CELL / 2 + 3, width: CELL - 6, height: CELL - 6, rx: 12, class: `${known_ === undefined ? 'f' : known_ ? 'd' : 'c'} area ${pull && aim === i ? 'bold' : 'plain'}`, style: `fill-opacity:${known_ === undefined ? 0.1 : 0.2}` });
    }
    for (const [p, , r] of show ? lines(board) : []) shapes.add('line', { x1: X(p), y1: Y(p), x2: X(r), y2: Y(r), class: 'a', style: 'stroke-width:16;stroke-opacity:.3' });
    sign('X', X(OPEN[which]), Y(OPEN[which]), 20, 'stroke-width:7');
    out.forEach((i, k) => {
      sign(k % 2 ? 'O' : 'X', X(i), Y(i), 12, 'stroke-width:3.5');
      shapes.add('text', { x: X(i) + CELL / 2 - 14, y: Y(i) + CELL / 2 - 11, class: 'middle' }, k + 3);
    });
    const [x, y] = pull ?? (at < 0 ? HOME : [X(at), Y(at)]);
    sign('O', x, y, 20, 'stroke-width:7');
    if (at < 0 && !pull) shapes.add('path', { d: `M${x - 12} ${y + 42}c-6 14 -18 22 -32 24m9 -8l-10 8l10 7`, class: 'c' });
  });
  stage.handle({
    at: () => pull ?? (at < 0 ? HOME : [X(at), Y(at)]),
    to: (x, y) => { pull = [limit(x, LEFT - 20, W - 24), limit(y, 24, H - 16)]; },
    axes: [{ label: 'The square of the first O, 1 to 9', min: 0, max: 9, step: 1, get: () => at + 1, set: (v) => { let o = Math.round(v) - 1; if (o === OPEN[which]) o += o + 1 < at + 1 ? -1 : 1; if (o >= 0) place(o); } }],
  });
  stage.numbers(() => (at < 0 || pull ? 'Put the [c:O] on a square' : holds(at) ? '[d:O holds on]: the game ends in a draw' : `[a:X wins] with its ${rest(begun(at), 'X').board.split('X').length - 1}th mark`.replace('3th', 'third').replace('4th', 'fourth')));
  stage.choice({ label: 'Where X begins', options: ['Corner', 'Middle', 'Edge'], get: () => which, set: (i) => { which = i; at = -1; pull = null; } });
  const both = (i) => [...tried[i].values()], done = (i) => !stage.held && which === i;
  const go = (i, list) => () => { which = i; at = -1; list.forEach(place); stage.update(); };
  const pulls = async (film, list) => { for (const o of list) { await film.move(at < 0 ? HOME : [X(at), Y(at)], [X(o), Y(o)], 0.9); await film.wait(0.7); } };
  return {
    checks: { corner: () => done(0) && at === 4, middle: () => done(1) && both(1).includes(true) && both(1).includes(false), edge: () => done(2) && both(2).filter(Boolean).length >= 2 },
    solve: { corner: go(0, [8, 4]), middle: go(1, [1, 0]), edge: go(2, [4, 7]) },
    film: {
      corner: (film) => pulls(film, [8, 4]),
      middle: async (film) => { await film.press('Middle'); await pulls(film, [1, 0]); },
      edge: async (film) => { await film.press('Edge'); await pulls(film, [4, 7]); },
    },
  };
});
