// A binary search tree over a line of numbers. A finger pulls a number along the line, and the way down to it lights up, with what is still possible at each step.
visual('programming-balanced-search', (stage) => {
  const W = 360, H = 286, MOST = 30, LEVELS = 6, LINE = 252, INK = 'stroke:none;fill:var(--text);font-weight:600', START = [16, 8, 23, 4, 12, 27];
  const X = (n) => 20 + (n - 1) * (W - 40) / (MOST - 1), Y = (level) => 24 + level * 37;
  let root, wanted, added, said; // a node: { n, low, high }
  /** The nodes that are looked at for [n], and the one it is in the end, or null. */
  function way(n) {
    const seen = [];
    for (let t = root; t; t = n < t.n ? t.low : t.high) { seen.push(t); if (t.n === n) return { seen, found: t }; }
    return { seen, found: null };
  }
  function put(n) {
    const { seen, found } = way(n);
    if (found) { said = `${n} is in the tree already`; return false; }
    if (seen.length >= LEVELS) { said = 'The drawing has room for 6 levels'; return false; }
    const node = { n, low: null, high: null }, over = seen.at(-1);
    if (!over) root = node; else if (n < over.n) over.low = node; else over.high = node;
    added++;
    said = '';
    return true;
  }
  const begin = () => { root = null; for (const n of START) put(n); [wanted, added, said] = [20, 0, '']; };
  begin();
  const deep = (t = root) => (t ? 1 + Math.max(deep(t.low), deep(t.high)) : 0), size = (t = root) => (t ? 1 + size(t.low) + size(t.high) : 0);
  const svg = stage.svg(W, H, 'A tree of numbers over a number line, and the way down to the number that is looked for');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    const { seen, found } = way(wanted), last = seen.length - (found ? 1 : 0);
    // What is still possible at each step: a band between the two numbers that close it in.
    let [low, high] = [0.4, MOST + 0.6];
    for (let i = 0; i <= last; i++) {
      g.add('rect', { x: X(low), y: Y(i) - 15, width: X(high) - X(low), height: 30, rx: 8, class: 'e area plain', style: 'fill-opacity:.16' });
      if (i < seen.length) { if (wanted < seen[i].n) high = seen[i].n; else if (wanted > seen[i].n) low = seen[i].n; }
    }
    const on = new Set(seen), links = (t, level) => {
      for (const k of [t.low, t.high]) if (k) { g.add('line', { x1: X(t.n), y1: Y(level), x2: X(k.n), y2: Y(level + 1), class: on.has(k) ? 'e heavy' : 'f' }); links(k, level + 1); }
    };
    links(root, 0);
    if (!found && seen.length < LEVELS) g.add('line', { x1: X(seen.at(-1).n), y1: Y(last - 1), x2: X(wanted), y2: Y(last), class: 'e heavy dashed' });
    const bottom = found ? Y(last) : Y(Math.min(last, LEVELS - 1));
    g.add('line', { x1: X(wanted), x2: X(wanted), y1: bottom + 11, y2: LINE - 9, class: 'b dashed' });
    const disc = (n, y, kind) => {
      g.add('circle', { cx: X(n), cy: y, r: 10.5, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: X(n), cy: y, r: 10.5, class: kind });
      g.add('text', { x: X(n), y: y + 4.5, class: 'middle', style: INK }, n);
    };
    const nodes = (t, level) => { if (!t) return; disc(t.n, Y(level), t === found ? 'b area bold' : on.has(t) ? 'e area bold' : 'a area'); nodes(t.low, level + 1); nodes(t.high, level + 1); };
    nodes(root, 0);
    if (!found && seen.length < LEVELS) disc(wanted, Y(last), 'b dashed bold');
    g.add('line', { x1: X(1), x2: X(MOST), y1: LINE, y2: LINE, class: 'axis' });
    for (let n = 1; n <= MOST; n++) g.add('line', { x1: X(n), x2: X(n), y1: LINE - 3, y2: LINE + 3, class: 'axis' });
    for (const n of [1, 5, 10, 15, 20, 25, 30]) g.add('text', { x: X(n), y: LINE + 29, class: 'middle' }, n);
    g.add('circle', { cx: X(wanted), cy: LINE, r: 14, class: 'b halo' });
    g.add('circle', { cx: X(wanted), cy: LINE, r: 8, class: 'b grip' });
  });
  const look = (n) => { wanted = limit(Math.round(n), 1, MOST); said = ''; };
  stage.handle({
    at: () => [X(wanted), LINE], way: 'sideways', to: (x) => look(1 + (x - 20) / (W - 40) * (MOST - 1)),
    axes: [{ label: 'The number to look for', min: 1, max: MOST, step: 1, get: () => wanted, set: look }],
  });
  stage.numbers(() => {
    const { seen, found } = way(wanted);
    return `[b:${wanted}]: ${seen.length} ${seen.length === 1 ? 'look' : 'looks'}, ${found ? 'found' : 'not there'} | ${said || `${size()} numbers on ${deep()} levels`}`;
  });
  stage.buttons([[() => `Put ${wanted} in`, () => put(wanted)], ['Start again', begin]]);
  const fill = (list) => () => { begin(); for (const n of list) { wanted = n; put(n); } stage.update(); };
  const film = (list) => async (film) => { for (const n of list) { await film.set(0, n); await film.press(`Put ${n} in`, 0.4); } };
  return {
    checks: { find: () => !stage.held && wanted === 12, put: () => added > 0, deep: () => deep() >= 5 },
    solve: { find: () => { wanted = 12; stage.update(); }, put: fill([20]), deep: fill([20, 18, 17]) },
    film: { put: film([20]), deep: film([18, 17]) },
  };
});
