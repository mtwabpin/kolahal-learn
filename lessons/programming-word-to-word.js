// From one word to another: a finger leads a point through a grid. Down takes a letter out, to the right puts one in, and a slanted step keeps or replaces one.
visual('programming-word-to-word', (stage) => {
  const W = 360, STEP = 42, LEFT = 46, TOP = 44, H = TOP + 6 * STEP + 16;
  const PAIRS = [['SPORT', 'PORTS'], ['FLOWER', 'TOWER']];
  let which = 0, path = [[0, 0]], least = false; // path: the crossings the point went over, [letters of the first word, letters of the second]
  const from = () => PAIRS[which][0], to = () => PAIRS[which][1], X = (j) => LEFT + j * STEP, Y = (i) => TOP + i * STEP, here = () => path.at(-1);
  const same = (i, j) => from()[i] === to()[j]; // the letters a slanted step from [i, j] goes past
  const price = ([i, j], [k, l]) => (k > i && l > j && same(i, j) ? 0 : 1);
  const cost = () => path.slice(1).reduce((sum, p, n) => sum + price(path[n], p), 0);
  const ended = () => here()[0] === from().length && here()[1] === to().length;
  /** The fewest changes to each crossing: always the best of the three ways to get there. */
  function table() {
    const t = [];
    for (let i = 0; i <= from().length; i++) {
      t.push([]);
      for (let j = 0; j <= to().length; j++) t[i].push(!i || !j ? i + j : Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + (same(i - 1, j - 1) ? 0 : 1)));
    }
    return t;
  }
  /** Leads the point to a crossing. What lies behind it on the way is taken back. */
  function lead(i, j) {
    const back = path.findIndex(([k, l]) => k === i && l === j);
    if (back >= 0) { path = path.slice(0, back + 1); return; }
    while (here()[0] > i || here()[1] > j) path.pop();
    while (here()[0] < i || here()[1] < j) path.push([Math.min(here()[0] + 1, i), Math.min(here()[1] + 1, j)]);
  }
  const svg = stage.svg(W, H, 'A grid with one word down its side and another along its top, and a path from corner to corner');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const rows = from().length, cols = to().length, t = least ? table() : null;
    for (let i = 0; i <= rows; i++) shapes.add('line', { x1: X(0), x2: X(cols), y1: Y(i), y2: Y(i), class: 'grid' });
    for (let j = 0; j <= cols; j++) shapes.add('line', { x1: X(j), x2: X(j), y1: Y(0), y2: Y(rows), class: 'grid' });
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (same(i, j)) shapes.add('line', { x1: X(j), y1: Y(i), x2: X(j + 1), y2: Y(i + 1), class: 'd dashed bold' });
    const word = 'font-family:var(--mono);font-size:18px;font-weight:600;stroke:none';
    [...from()].forEach((c, i) => shapes.add('text', { x: 18, y: Y(i + 0.5) + 6, class: 'middle a', style: word }, c));
    [...to()].forEach((c, j) => shapes.add('text', { x: X(j + 0.5), y: 20, class: 'middle b', style: word }, c));
    path.slice(1).forEach((p, n) => shapes.add('line', { x1: X(path[n][1]), y1: Y(path[n][0]), x2: X(p[1]), y2: Y(p[0]), class: `${price(path[n], p) ? 'c' : 'd'} heavy` }));
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      if (!t) { shapes.add('circle', { cx: X(j), cy: Y(i), r: 2, class: 'f solid plain' }); continue; }
      shapes.add('circle', { cx: X(j), cy: Y(i), r: 9.5, class: 'plain', style: 'fill:var(--card)' });
      shapes.add('text', { x: X(j), y: Y(i) + 4.5, class: 'middle', style: 'stroke:none;fill:var(--text)' }, t[i][j]);
    }
    shapes.add('circle', { cx: X(cols), cy: Y(rows), r: 12, class: ended() ? 'd bold' : 'f bold dashed' });
    const [i, j] = here();
    shapes.add('circle', { cx: X(j), cy: Y(i), r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(j), cy: Y(i), r: t ? 11 : 8, class: t ? 'e heavy' : 'e grip' }); // with the numbers shown, the one under the point stays readable
    // What the steps do, in words.
    const x = X(5) + 22;
    if (path.length === 1) ['→ letter in', '↓ letter out', '↘ replace,', 'or keep it', 'if it\'s equal'].forEach((s, n) => shapes.add('text', { x, y: TOP + 12 + n * 20 }, s));
    path.slice(1).forEach(([k, l], n) => {
      const [i0, j0] = path[n], p = price(path[n], [k, l]);
      const s = k > i0 && l > j0 ? (p ? `${from()[i0]} → ${to()[j0]}` : `keep ${from()[i0]}`) : k > i0 ? `${from()[i0]} out` : `${to()[j0]} in`;
      shapes.add('text', { x, y: TOP + 6 + n * 20, class: p ? 'c' : 'd' }, `${s}${p ? ', 1' : ''}`);
    });
  }
  stage.drawn(draw);
  const slanted = () => path.slice(1).filter(([i, j], n) => i > path[n][0] && j > path[n][1]).length;
  stage.handle({
    at: () => [X(here()[1]), Y(here()[0])],
    to: (x, y) => {
      const i = limit(Math.round((y - TOP) / STEP), 0, from().length), j = limit(Math.round((x - LEFT) / STEP), 0, to().length);
      // Only near a crossing, so that a slanted pull doesn't catch on the two beside it.
      if (Math.hypot(X(j) - limit(x, X(0), X(to().length)), Y(i) - limit(y, Y(0), Y(from().length))) < STEP * 0.42) lead(i, j);
    },
    axes: [
      { label: 'Letters of the first word that are done', min: 0, max: 6, step: 1, get: () => here()[0], set: (v) => lead(limit(v, 0, from().length), here()[1]) },
      { label: 'Letters of the second word that are done', min: 0, max: 5, step: 1, get: () => here()[1], set: (v) => lead(here()[0], limit(v, 0, to().length)) },
      { label: 'Slanted steps', min: 0, max: 5, step: 1, get: slanted, set: (v) => { if (v < slanted()) path.pop(); else if (v > slanted() && here()[0] < from().length && here()[1] < to().length) path.push([here()[0] + 1, here()[1] + 1]); } },
    ],
  });
  stage.numbers(() => {
    const n = cost(), made = to().slice(0, here()[1]) + from().slice(here()[0]);
    return `The word is now **${made || 'empty'}** | ${n} ${n === 1 ? 'change' : 'changes'}`;
  });
  stage.choice({ label: 'Words', options: PAIRS.map(([a, b]) => `${a} → ${b}`), get: () => which, set: (i) => { if (i !== which) path = [[0, 0]]; which = i; } });
  stage.buttons([[() => (least ? 'Hide numbers' : 'Show numbers'), () => { least = !least; }], ['Start again', () => { path = [[0, 0]]; }]]);
  const slants = (i, j, n) => Array.from({ length: n }, (_, k) => [i + k, j + k]);
  const STRAIGHT = slants(0, 0, 6), TWO = [[0, 0], ...slants(1, 0, 5), [5, 5]], FLOWER = [[0, 0], ...slants(1, 0, 6)];
  const solve = (w, p, numbers = false) => () => { [which, path, least] = [w, p.map((q) => [...q]), numbers]; stage.update(); };
  const filmed = (w, p, numbers) => async (film) => {
    if (which !== w) await film.press(PAIRS[w].join(' → '), 0.2); else if (path.length > 1) await film.press('Start again', 0);
    if (numbers && !least) await film.press('Show numbers', 0.8);
    // A stretch in one direction is one pull.
    const bend = (n) => n === p.length - 1 || [0, 1].some((k) => p[n + 1][k] - p[n][k] !== p[n][k] - p[n - 1][k]);
    for (const [i, j] of p.filter((_, n) => n && bend(n))) { const [a, b] = here(); await film.move([X(b), Y(a)], [X(j), Y(i)], 0.4 + 0.15 * Math.max(i - a, j - b)); }
  };
  return {
    checks: {
      straight: () => which === 0 && ended() && slanted() === 5,
      two: () => which === 0 && ended() && cost() === 2,
      flower: () => which === 1 && least && ended() && cost() === 2,
    },
    solve: { straight: solve(0, STRAIGHT), two: solve(0, TWO), flower: solve(1, FLOWER, true) },
    film: { straight: filmed(0, STRAIGHT), two: filmed(0, TWO), flower: filmed(1, FLOWER, true) },
  };
});
