// Lists whose nodes never change. A finger pulls a new number in front of a list or onto one of its numbers: a new list comes about, and uses all old nodes that it can.
visual('programming-fn-shared-tail', (stage) => {
  const W = 360, H = 284, X = (c) => 92 + c * 57, Y = (r) => 28 + r * 58, HOME = [34, 258], NAMES = ['a', 'b', 'c', 'd'], COLORS = ['a', 'd', 'b', 'e'], NEW = [9, 8, 7];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  // A list: its own nodes { v, col }, and next, the old node [list, place] that its last one leads to. how: what it was made by, from: of which, at: at which place.
  let lists, pull = null, line;
  const start = () => { lists = [{ own: [4, 3, 2, 1].map((v, i) => ({ v, col: i + 1 })), next: null }]; pull = null; line = 'pull it in front of a, or onto a number'; };
  start();
  /** All nodes of list r, as [list, place]. */
  function nodes(r) {
    const out = lists[r].own.map((_, i) => [r, i]), { next } = lists[r];
    return next ? [...out, ...nodes(next[0]).slice(nodes(next[0]).findIndex(([a, b]) => a === next[0] && b === next[1]))] : out;
  }
  const node = ([r, i]) => lists[r].own[i], place = ([r, i]) => [X(node([r, i]).col), Y(r)];
  /** A new list with the next number: in front of list r, or in the place k of it. */
  function build(r, k) {
    if (lists.length > 3) return;
    const all = nodes(r), v = NEW[lists.length - 1], name = NAMES[lists.length];
    if (k < 0) { lists.push({ own: [{ v, col: Math.max(0, node(all[0]).col - 1) }], next: all[0], how: 'put', from: r }); line = `${name} = put(${v}, ${NAMES[r]})`; return; }
    lists.push({ own: all.slice(0, k + 1).map((p, i) => ({ v: i === k ? v : node(p).v, col: node(p).col })), next: all[k + 1] ?? null, how: 'change', from: r, at: k });
    line = `${name} = change(${NAMES[r]}, ${k}, ${v})`;
  }
  /** What a finger at x, y is over: [list, place], with -1 for the name of the list. */
  function over(x, y) {
    for (let r = 0; r < lists.length; r++) {
      if (Math.abs(y - Y(r)) > 27) continue;
      if (x < 62) return [r, -1];
      const i = lists[r].own.findIndex((n) => Math.abs(X(n.col) - x) < 27);
      if (i >= 0) return [r, i];
    }
    return null;
  }
  const svg = stage.svg(W, H, 'Lists by the names a to d, each a chain of numbers, with arrows to the numbers they share'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const t = over(...pull); pull = null; if (t) build(...t); }
    shapes.clear();
    const aim = pull && over(...pull), full = lists.length > 3;
    // The arrows first, so that the nodes lie on them.
    lists.forEach(({ own, next }, r) => {
      const c = COLORS[r];
      shapes.arrow(`${c} bold`).to(44, Y(r), X(own[0].col) - 21, Y(r));
      own.forEach((n, i) => {
        const x = X(n.col), after = own[i + 1];
        if (after) shapes.arrow(`${c} bold`).to(x + 19, Y(r), X(after.col) - 21, Y(r));
        else if (next) {
          const [tx, ty] = place(next), between = tx <= x && lists.some((l, k) => k > next[0] && k < r && l.own.some((m) => m.col === n.col));
          // Straight up it would run behind another list's node: so around it on the left.
          if (between) { const side = x - 27; shapes.add('path', { d: `M${x - 10} ${Y(r) - 17}L${side} ${Y(r) - 27}V${ty + 30}`, class: `${c} bold` }); shapes.arrow(`${c} bold`).to(side, ty + 30, tx - 9, ty + 19); }
          else shapes.arrow(`${c} bold`).to(tx > x ? x + 14 : x, Y(r) - 16, tx > x ? tx - 8 : tx, ty + 19);
        }
        else shapes.add('path', { d: `M${x + 19} ${Y(r)}H${x + 29}M${x + 29} ${Y(r) - 9}V${Y(r) + 9}`, class: `${c} bold` });
      });
    });
    lists.forEach(({ own }, r) => {
      const c = COLORS[r];
      shapes.add('rect', { x: 6, y: Y(r) - 19, width: 38, height: 38, rx: 10, class: aim?.[0] === r && aim[1] < 0 ? 'e heavy' : c, style: 'fill:color-mix(in srgb, var(--c) 18%, var(--card))' });
      shapes.add('text', { x: 25, y: Y(r) + 6, class: 'middle', style: `${MONO};font-size:17px;font-weight:700` }, NAMES[r]);
      own.forEach((n, i) => {
        shapes.add('rect', { x: X(n.col) - 19, y: Y(r) - 17, width: 38, height: 34, rx: 6, class: aim?.[0] === r && aim[1] === i ? 'e heavy' : c, style: 'fill:color-mix(in srgb, var(--c) 34%, var(--card))' });
        shapes.add('text', { x: X(n.col), y: Y(r) + 6, class: 'middle', style: `${MONO};font-size:17px;font-weight:600` }, n.v);
      });
    });
    shapes.add('text', { x: 212, y: HOME[1] + 5, class: 'middle', style: /=/.test(line) ? `${MONO};font-size:15px` : null }, line);
    if (full) shapes.add('text', { x: 212, y: HOME[1] + 24, class: 'middle' }, 'no room for more: start again');
    if (!full) {
      const [x, y] = pull ?? HOME;
      shapes.add('rect', { x: x - 21, y: y - 19, width: 42, height: 38, rx: 6, class: `${COLORS[lists.length]} heavy`, style: 'fill:color-mix(in srgb, var(--c) 40%, var(--card))' });
      shapes.add('text', { x, y: y + 6, class: 'middle', style: `${MONO};font-size:18px;font-weight:700` }, NEW[lists.length - 1]);
    }
  });
  const grip = stage.handle({
    at: () => pull ?? HOME, to: (x, y) => { if (lists.length < 4) pull = [limit(x, 22, W - 22), limit(y, 20, H - 20)]; },
    axes: [{ label: 'The new number: 1 in front of a, 2 to 5 onto the numbers of a', min: 0, max: 5, step: 1, get: () => 0, set: (v) => { if (v) build(0, Math.round(v) - 2); } }],
  });
  stage.again.push(() => grip.show(lists.length < 4 || !!pull));
  stage.numbers(() => `numbers in all lists: ${lists.reduce((s, _, r) => s + nodes(r).length, 0)} | nodes: [d:${lists.reduce((s, l) => s + l.own.length, 0)}]`);
  stage.buttons([['Start again', start]]);
  const puts = () => lists.filter((l) => l.how === 'put' && l.from === 0).length, go = (...steps) => () => { start(); for (const s of steps) build(...s); stage.update(); };
  const fresh = async (film) => { if (lists.length > 3) await film.press('Start again'); }, drag = async (film, to) => { await fresh(film); await film.move(HOME, to, 1.2); await film.wait(0.4); };
  return {
    checks: { front: () => !stage.held && puts() > 0, two: () => !stage.held && puts() > 1, middle: () => !stage.held && lists.some((l) => l.how === 'change' && l.from === 0 && l.at === 1) },
    solve: { front: go([0, -1]), two: go([0, -1], [0, -1]), middle: go([0, -1], [0, -1], [0, 1]) },
    film: {
      front: (film) => drag(film, [25, Y(0)]),
      two: async (film) => { if (!puts()) await drag(film, [25, Y(0)]); await drag(film, [25, Y(0)]); },
      middle: (film) => drag(film, [X(2), Y(0)]),
    },
  };
});
