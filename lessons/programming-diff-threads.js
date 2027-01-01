// What stayed the same? Two versions of a file side by side. A finger ties equal lines together with threads, which may not cross. What has no thread is taken out or put in.
visual('programming-diff-threads', (stage) => {
  const W = 360, TOP = 26, ROW = 59, N = 5, H = TOP + N * ROW + 4, KNOB = [140, 220], MONO = 'font-family:var(--mono);font-size:13px;stroke:none;fill:var(--text)';
  const OLD = ['read(file)', 'log("start")', 'sort(names)', 'drop(empty)', 'show(10)'];
  const PAIRS = [[OLD, ['read(file)', 'sort(names)', 'drop(empty)', 'log("start")', 'show(20)']], [OLD, [...OLD].reverse()]];
  let which = 0, ties = [], drag = null; // ties: [line at the left, line at the right], from 0. drag: the thread that a finger holds, { side, row, x, y }
  const Y = (r) => TOP + (r + 0.5) * ROW, equal = (i, j) => PAIRS[which][0][i] === PAIRS[which][1][j];
  const tied = (side, row) => ties.find((t) => t[side] === row);
  /** A tie takes the place of those at the same lines and of all that it would cross. */
  const tie = (i, j) => { ties = [...ties.filter(([a, b]) => (a - i) * (b - j) > 0), [i, j]]; };
  /** The most threads there can be: the longest common subsequence, from a table. */
  function most([a, b]) {
    const t = a.map(() => []), at = (i, j) => (i < 0 || j < 0 ? 0 : t[i][j]);
    a.forEach((x, i) => b.forEach((y, j) => { t[i][j] = x === y ? at(i - 1, j - 1) + 1 : Math.max(at(i - 1, j), at(i, j - 1)); }));
    return at(a.length - 1, b.length - 1);
  }
  /** Where a pulled thread would end: a line of the other side near the finger, or null. */
  function goal() {
    const near = drag.side ? drag.x < 180 : drag.x > 180, row = Math.floor((drag.y - TOP) / ROW);
    return near && row >= 0 && row < N ? row : null;
  }
  const svg = stage.svg(W, H, 'Two versions of a file of five lines side by side, with threads between lines that are the same'), g = svg.group();
  stage.drawn(() => {
    if (drag && !stage.held) {
      const to = goal(), [i, j] = drag.side ? [to, drag.row] : [drag.row, to];
      if (to !== null && equal(i, j)) tie(i, j);
      drag = null;
    }
    g.clear();
    ['before', 'after'].forEach((n, s) => g.add('text', { x: s ? 294 : 66, y: 16, class: 'middle', style: 'font-weight:600' }, n));
    for (const [i, j] of ties) g.add('path', { d: `M${KNOB[0]} ${Y(i)}C180 ${Y(i)} 180 ${Y(j)} ${KNOB[1]} ${Y(j)}`, class: 'a heavy' });
    for (const s of [0, 1]) for (let r = 0; r < N; r++) {
      const on = !!tied(s, r), color = on ? 'a' : s ? 'd' : 'c', x = s ? 234 : 4;
      const aim = drag && drag.side !== s && goal() === r, fits = aim && (s ? equal(drag.row, r) : equal(r, drag.row));
      g.add('rect', { x, y: Y(r) - 20, width: 122, height: 40, rx: 9, class: `${color} area ${fits ? 'heavy' : on ? 'plain' : ''}`, style: on ? 'fill-opacity:.16' : null });
      if (!on) g.add('text', { x: x + 11, y: Y(r) + 5, class: `${color} middle strong` }, s ? '+' : '−');
      g.add('text', { x: x + 20, y: Y(r) + 4.5, style: MONO }, PAIRS[which][s][r]);
      g.add('circle', { cx: KNOB[s], cy: Y(r), r: 8, class: `${on ? 'a' : 'e'} grip` });
    }
    if (drag) {
      g.add('line', { x1: KNOB[drag.side], y1: Y(drag.row), x2: drag.x, y2: drag.y, class: 'e heavy dashed' });
      g.add('circle', { cx: drag.x, cy: drag.y, r: 9, class: 'e grip' });
    }
  });
  for (const side of [0, 1]) for (let row = 0; row < N; row++) {
    const other = () => (side ? [0, 1, 2, 3, 4].find((i) => equal(i, row)) : [0, 1, 2, 3, 4].find((j) => equal(row, j)));
    stage.handle({
      at: () => (drag?.side === side && drag.row === row ? [drag.x, drag.y] : [KNOB[side], Y(row)]),
      to: (x, y) => { if (!drag) ties = ties.filter((t) => t[side] !== row); drag = { side, row, x: limit(x, 10, W - 10), y: limit(y, 10, H - 10) }; },
      axes: [{ label: `Line ${row + 1} ${side ? 'after' : 'before'}: 1 ties it to the same line on the other side`, min: 0, max: 1, step: 1, get: () => (tied(side, row) ? 1 : 0),
        set: (v) => { const o = other(); if (!v) ties = ties.filter((t) => t[side] !== row); else if (o !== undefined) { if (side) tie(o, row); else tie(row, o); } } }],
    });
  }
  const left = () => N - ties.length;
  stage.numbers(() => `[a:${ties.length} ${ties.length === 1 ? 'thread' : 'threads'}] | [c:− ${left()} out] | [d:+ ${left()} in]`);
  stage.choice({ label: 'The two versions', options: ['Small change', 'Turned around'], get: () => which, set: (v) => { if (v !== which) { which = v; ties = []; } } });
  const set = (w, list) => () => { [which, ties, drag] = [w, list, null]; stage.update(); };
  const pull = (film, i, j) => film.move([KNOB[0], Y(i)], [KNOB[1] + 8, Y(j)], 0.9);
  return {
    checks: {
      moved: () => !stage.held && which === 0 && !!tied(0, 1),
      most: () => !stage.held && which === 0 && ties.length === most(PAIRS[0]),
      turned: () => !stage.held && which === 1 && ties.length === most(PAIRS[1]),
    },
    solve: { moved: set(0, [[1, 3]]), most: set(0, [[0, 0], [2, 1], [3, 2]]), turned: set(1, [[2, 2]]) },
    film: {
      moved: (film) => pull(film, 1, 3),
      most: async (film) => { for (const [i, j] of [[0, 0], [2, 1], [3, 2]]) await pull(film, i, j); },
      turned: async (film) => { await film.press('Turned around', 0.4); await pull(film, 2, 2); await pull(film, 0, 4); },
    },
  };
});
