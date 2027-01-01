// The label main is pulled to idea. If main stood still it only slides along. If it went on, a commit with two arrows is made.
visual('programming-git-merge', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  /** A commit: a circle with its short name under it, or over it with [up]. link() is the arrow to the one before it. */
  function commit(g, x, y, name, c, seen = 1, up = false) {
    const d = g.group({ style: `opacity:${seen}` });
    d.add('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--card);stroke:none' });
    d.add('circle', { cx: x, cy: y, r: 11, class: `${c} area bold` });
    d.add('text', { x, y: up ? y - 18 : y + 26, class: 'middle', style: MONO }, name.slice(0, 7));
  }
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  /** A label in a pill, with its middle at x, y. */
  function tag(g, x, y, words, c) {
    const w = words.length * 7.3 + 16;
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, class: c === 'e' ? 'e solid' : `${c} area bold` });
    g.add('text', { x, y: y + 4.5, class: c === 'e' ? 'middle on' : 'middle', style: c === 'e' ? 'font-family:var(--mono);font-size:12px' : MONO }, words);
  }
  const X = (k) => 34 + 64 * k, Y = [112, 200];
  //            name, message, column, row, commits before
  const ALL = [['d36b2ad', 'Start', 0, 0, []], ['15c8733', 'Menu', 1, 0, [0]], ['211cf60', 'Timer', 2, 1, [1]], ['196e5af', 'Clock', 3, 1, [2]], ['927e8eb', 'Sound', 2, 0, [1]],
    ['7523a11', 'Merge', 4, 0, [4, 3]], ['2814865', 'Merge', 4, 1, [3, 4]]];
  let on = 0, at, head, pull = null, said; // on: 1 when main went on. at: where each label is. pull: { b, x, y }
  function start() { [at, head, said] = [{ main: on ? 4 : 1, idea: 3 }, 'main', '']; }
  start();
  const way = (i) => [...new Set([i, ...ALL[i][4].flatMap(way)])], spot = (i) => [X(ALL[i][2]), Y[ALL[i][3]]];
  const other = (b) => (b === 'main' ? 'idea' : 'main');
  function merge(b) {
    const own = at[b], its = at[other(b)];
    if (way(own).includes(its)) { said = 'already up to date'; return; }
    head = b;
    if (way(its).includes(own)) { at[b] = its; said = 'fast forward'; } else { at[b] = b === 'main' ? 5 : 6; said = 'merge commit'; }
  }
  const label = (b) => { if (pull?.b === b) return [pull.x, pull.y]; const [x, y] = spot(at[b]); return b === 'main' ? [x, y - (y === Y[0] ? 48 : 42)] : y === Y[0] ? [x + 32, y + 36] : [x, y + 46]; };
  const svg = stage.svg(360, 282, 'Commits on two branches, main and idea, with a label at the end of each'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) {
      const { b, x, y } = pull, [a, c] = spot(at[other(b)]);
      pull = null;
      if (Math.hypot(a - x, c - y) < 62) merge(b);
    }
    g.clear();
    const seen = [...new Set([...way(at.main), ...way(at.idea)])], mine = way(at.main);
    for (const i of seen) ALL[i][4].forEach((p, n) => link(g, spot(i), spot(p), i > 4 ? 'd bold' : 'f bold'));
    for (const i of seen) commit(g, ...spot(i), ALL[i][0], i > 4 ? 'd' : mine.includes(i) ? 'a' : 'b', 1, !ALL[i][3]);
    if (pull) { const [x, y] = label(pull.b), [a, c] = spot(at[other(pull.b)]); g.add('path', { d: `M${x} ${y}L${a} ${c}`, class: 'e dashed' }); }
    for (const b of ['idea', 'main']) {
      const [x, y] = label(b), up = b === 'main', [cx, cy] = spot(at[b]), top = cy === Y[0];
      if (pull?.b !== b) { if (up) g.arrow('a bold').to(x, y + 12, x, cy - (top ? 29 : 13), 7); else if (top) g.arrow('b bold').to(x - 10, y - 12, cx + 9, cy + 10, 7); else g.arrow('b bold').to(x, y - 12, x, cy + 29, 7); }
      g.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: 'e halo' });
      tag(g, x, y, b, up ? 'a' : 'b');
      if (head === b) tag(g, x, y + (up ? -30 : 30), 'HEAD', 'e');
    }
  });
  for (const b of ['main', 'idea']) {
    stage.handle({
      at: () => label(b), to: (x, y) => { pull = { b, x: limit(x, 30, 330), y: limit(y, 44, 250) }; },
      axes: [{ label: `${b}: 1 takes in ${other(b)}`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) merge(b); } }],
    });
  }
  stage.numbers(() => `Commits in main: **${way(at.main).length}** | in idea: **${way(at.idea).length}**${said ? ` | ${said}` : ''}`);
  stage.choice({ label: 'What main did meanwhile', options: ['main stood still', 'main went on'], get: () => on, set: (v) => { on = v; start(); } });
  stage.buttons([['Start again', start]]);
  const go = (v, ...list) => () => { on = v; pull = null; start(); list.forEach(merge); stage.update(); };
  const pullTo = (film, b) => film.move(label(b), spot(at[other(b)]), 1.3);
  return {
    checks: { slide: () => !on && at.main === 3, two: () => on === 1 && at.main === 5, both: () => on === 1 && at.main === 5 && at.idea === 5 },
    solve: { slide: go(0, 'main'), two: go(1, 'main'), both: go(1, 'main', 'idea') },
    film: { slide: (film) => pullTo(film, 'main'), two: async (film) => { await film.press('main went on', 0.3); await pullTo(film, 'main'); }, both: (film) => pullTo(film, 'idea') },
  };
});
