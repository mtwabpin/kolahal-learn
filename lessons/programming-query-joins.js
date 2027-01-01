// Three ways to find the partner of each row: a grid with a row for each loan and a column for each book. Every cell that was looked at is filled, and how many loans there are is pulled.
visual('programming-query-joins', (stage) => {
  const W = 360, H = 330, X0 = 40, CELL = 10.2, TOP = 58, ROW = 10.2, BOOKS = 30, MOST = 20, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px';
  const WAYS = ['Every pair', 'With an index', 'Build one first'], PLANS = [ // what EXPLAIN QUERY PLAN says for each
    ['SCAN loans', 'SCAN books'], ['SCAN loans', 'SEARCH books', '  USING INDEX by_code (code=?)'],
    ['SCAN loans', 'BLOOM FILTER ON books (code=?)', 'SEARCH books USING AUTOMATIC', '  COVERING INDEX (code=?)'],
  ];
  // The codes of the books in the order of the table, as their place in a sorted list, and which of them each loan has.
  const shelf = Array.from({ length: BOOKS }, (_, i) => i * 11 % BOOKS), loans = Array.from({ length: MOST }, (_, k) => (k * 7 + 4) % BOOKS);
  let way = 0, n = 3;
  /** Searches a sorted list of [size] things for [wanted] by halves, and gives the places that were looked at. */
  function halves(list, wanted) {
    const at = [];
    for (let a = 0, b = list.length - 1; a <= b;) { const m = (a + b) >> 1; at.push(m); if (list[m] === wanted) break; if (list[m] < wanted) a = m + 1; else b = m - 1; }
    return at;
  }
  const sorted = [...shelf].sort((a, b) => a - b), cells = loans.map((v) => halves(sorted, v));
  // To build an index, each book is read once and its place is looked for among those that are in it already.
  const building = (() => { const list = []; let looks = 0; for (const v of shelf) { looks += 1 + halves(list, v).length; list.push(v); list.sort((a, b) => a - b); } return looks; })();
  const looks = (w = way) => (w === 0 ? n * BOOKS : (w === 2 ? building : 0) + cells.slice(0, n).reduce((s, c) => s + c.length, 0));
  let even = 1; // from how many loans on building an index first costs less than looking at every pair
  { const was = n; for (n = 1; looks(2) >= looks(0); n++); even = n; n = was; }
  const svg = stage.svg(W, H, 'A grid with a row for each loan and a column for each book. The cells that were looked at are filled');
  const g = svg.group(), X = (i) => X0 + i * CELL, Y = (k) => TOP + k * ROW;
  const box = (x, y, w = CELL, h = ROW) => `M${round(x + 0.8, 1)} ${round(y + 0.8, 1)}h${round(w - 1.6, 1)}v${round(h - 1.6, 1)}h${round(1.6 - w, 1)}Z`;
  stage.drawn(() => {
    g.clear();
    let free = '', seen = '', hit = '', later = '';
    for (let k = 0; k < MOST; k++) {
      const list = way ? cells[k] : [...Array(BOOKS).keys()], home = (way ? sorted : shelf).indexOf(loans[k]);
      for (let i = 0; i < BOOKS; i++) { const d = box(X(i), Y(k)); if (k >= n) later += d; else if (i === home) hit += d; else if (list.includes(i)) seen += d; else free += d; }
    }
    g.add('text', { x: X0, y: 16 }, way ? '30 books in the index, sorted by code' : '30 books, in the order of the table');
    const row = (way ? sorted : shelf).map((v, i) => [X(i), 40 - v * 0.55, 6 + v * 0.55]);
    g.add('path', { d: row.map(([x, y, h]) => box(x, y, CELL, h + 4)).join(''), class: way === 2 ? 'b solid plain' : 'e solid plain', style: 'stroke:none' });
    g.add('path', { d: later, class: 'grid', style: 'stroke-opacity:.35' });
    g.add('path', { d: free, class: 'grid' });
    g.add('path', { d: seen, class: 'a area plain', style: 'fill-opacity:.5' });
    g.add('path', { d: hit, class: 'd solid plain', style: 'stroke:none' });
    g.add('text', { x: 16, y: TOP + 104, class: 'middle', transform: `rotate(-90 16 ${TOP + 104})` }, 'loans');
    g.add('line', { x1: X0 - 12, x2: W - 12, y1: Y(n), y2: Y(n), class: 'e bold' });
    g.add('circle', { cx: X0 - 12, cy: Y(n), r: 14, class: 'e halo' });
    g.add('circle', { cx: X0 - 12, cy: Y(n), r: 8, class: 'e grip' });
    PLANS[way].forEach((line, i) => g.add('text', { x: line[0] === ' ' ? 64 : 48, y: TOP + MOST * ROW + 20 + i * 14.5, style: MONO }, line.trim()));
  });
  stage.handle({
    at: () => [X0 - 12, Y(n)], way: 'upright', to: (x, y) => { n = limit(Math.round((y - TOP) / ROW), 1, MOST); },
    axes: [{ label: 'Loans', min: 1, max: MOST, step: 1, get: () => n, set: (v) => { n = Math.round(v); } }],
  });
  stage.numbers(() => `Loans: **${n}** | every pair: **${looks(0)}** looks | index: **${looks(1)}** | build and search: **${building} + ${looks(1)} = ${looks(2)}**`);
  stage.choice({ label: 'How to find the book of a loan', options: WAYS, get: () => way, set: (i) => { way = i; } });
  const put = (w, v) => () => { [way, n] = [w, v]; stage.update(); };
  return {
    checks: { pairs: () => !stage.held && way === 0 && n === MOST, index: () => !stage.held && way === 1 && n === MOST, build: () => !stage.held && way === 2 && n === even },
    solve: { pairs: put(0, MOST), index: put(1, MOST), build: put(2, even) },
  };
});
