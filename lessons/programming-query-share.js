// An index against reading everything: the end of a range is pulled along the sorted index, and each row that is found has to be fetched from the page where it lies.
visual('programming-query-share', (stage) => {
  const W = 360, H = 300, ROWS = 1600, PER = 8, PAGES = ROWS / PER, LEAF = 400, X0 = 10, X1 = 350, ACROSS = 25, CELL = (X1 - X0) / ACROSS, TALL = 13, TOP = 96, STEP = 20;
  let upTo = 60, only = 0; // upTo: how many rows are wanted, those with the lowest price. only: the query asks for nothing but the price
  // The prices 1 to 1600 in no order: where[p] is the row with the price p + 1. A small generator, always the same.
  const where = (() => {
    const list = Array.from({ length: ROWS }, (_, i) => i + 1), out = [];
    let seed = 7;
    const next = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    for (let i = ROWS - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    list.forEach((price, row) => { out[price - 1] = row; });
    return out;
  })();
  const page = (row) => Math.floor(row / PER), leaves = () => Math.ceil(upTo / LEAF);
  /** How many times each page of the table is fetched: once for each row that is found. */
  function fetched() {
    const times = new Uint16Array(PAGES);
    for (let i = 0; i < upTo; i++) times[page(where[i])]++;
    return times;
  }
  const byIndex = () => leaves() + (only ? 0 : upTo);
  const svg = stage.svg(W, H, 'A sorted index as a strip, below it the 200 pages of the table, and two bars with the pages that are read');
  const g = svg.group(), X = (v) => X0 + v / ROWS * (X1 - X0);
  stage.drawn(() => {
    g.clear();
    const times = only ? new Uint16Array(PAGES) : fetched(), n = byIndex();
    g.add('text', { x: X0, y: 16 }, 'The index: prices in order');
    g.add('rect', { x: X0, y: 26, width: X1 - X0, height: 20, rx: 4, class: 'f' });
    g.add('rect', { x: X0, y: 26, width: X(upTo) - X0, height: 20, rx: 4, class: 'a area bold' });
    // From some of the rows found a line to their page.
    if (!only) {
      let d = '';
      for (let i = 0; i < 24; i++) { const k = Math.floor((i + 0.5) / 24 * upTo), p = page(where[k]); d += `M${round(X(k), 1)} 46L${round(X0 + (p % ACROSS + 0.5) * CELL, 1)} ${TOP + Math.floor(p / ACROSS) * TALL + 2}`; }
      g.add('path', { d, class: 'a', style: 'stroke-opacity:.35' });
    }
    g.add('rect', { x: X0 - 2, y: 76, width: 232, height: 16, rx: 4, style: 'stroke:none;fill:var(--card)' });
    g.add('text', { x: X0, y: 88 }, 'The table: 200 pages with 8 rows each');
    const d = Array(6).fill('');
    times.forEach((t, p) => { d[t === 0 ? 0 : Math.min(5, Math.ceil(t / 1.6))] += `M${round(X0 + p % ACROSS * CELL + 1, 1)} ${TOP + Math.floor(p / ACROSS) * TALL + 1}h${round(CELL - 2, 1)}v${TALL - 2}h${round(2 - CELL, 1)}Z`; });
    g.add('path', { d: d[0], class: 'grid' });
    for (let k = 1; k <= 5; k++) if (d[k]) g.add('path', { d: d[k], class: 'a solid plain', style: `stroke:none;fill-opacity:${0.12 + k * 0.17}` });
    // The two ways side by side.
    [['index', n, n > PAGES ? 'c' : 'd', 236], ['all', PAGES, 'f', 276]].forEach(([name, v, c, y]) => {
      g.add('text', { x: X0, y: y - 4 }, name === 'all' ? 'Pages read for the whole table' : 'Pages read through the index');
      g.add('text', { x: X1, y: y - 4, class: `${c} strong end` }, `${v}`);
      g.add('rect', { x: X0, y: y + 2, width: Math.max(2, v / 1610 * (X1 - X0)), height: 12, rx: 3, class: `${c} solid plain` });
    });
    g.add('circle', { cx: X(upTo), cy: 36, r: 14, class: 'a halo' });
    g.add('circle', { cx: X(upTo), cy: 36, r: 8, class: 'a grip' });
  });
  stage.handle({
    at: () => [X(upTo), 36], way: 'sideways', to: (x) => { upTo = limit(Math.round((x - X0) / (X1 - X0) * ROWS / STEP) * STEP, STEP, ROWS); },
    axes: [{ label: 'Rows wanted', min: STEP, max: ROWS, step: STEP, get: () => upTo, set: (v) => { upTo = Math.round(v); } }],
  });
  stage.numbers(() => `\`price <= ${upTo}\` | **${upTo}** of ${ROWS} rows, ${say(round(upTo / ROWS * 100, 1))}%`);
  stage.choice({ label: 'What the query asks for', options: ['SELECT title', 'SELECT price'], get: () => only, set: (i) => { only = i; } });
  const put = (o, v) => () => { [only, upTo] = [o, v]; stage.update(); };
  return {
    checks: { same: () => !stage.held && !only && Math.abs(byIndex() - PAGES) <= 25, all: () => !stage.held && !only && upTo === ROWS, cover: () => !stage.held && only === 1 && upTo === ROWS },
    solve: { same: put(0, 200), all: put(0, ROWS), cover: put(1, ROWS) },
  };
});
