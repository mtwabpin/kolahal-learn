// Two squares stand side by side on a line. Under it hangs one square with the area of both, and its side is always shorter than the two sides together.
// With a product, equal squares fill a large one in rows: there the sides do multiply.
visual('math-powers-root-of-sum', (stage) => {
  const X = 48, UNIT = 24, BASE = 142, MOST = 5;
  const SMALL = 15, FLOOR = 282, LIMIT = 4; // for the product
  let a = 2, b = 2; // the sides of the two squares
  let product = false, tile = 3, rows = 2; // the side of each equal square, and how many of them lie along a side of the large one
  const side = () => Math.hypot(a, b), gap = () => a + b - side();

  const svg = stage.svg(360, 330, 'Two squares and one square as large as both together, or equal squares that fill a large one');
  const squares = ['a', 'b', 'd'].map((c) => [svg.add('rect', { class: `${c} area bold` }), svg.add('path', { class: c, style: 'stroke-width:1;stroke-opacity:.5' }), svg.add('text', { class: `${c} strong middle` })]);
  const long = svg.add('line', { x1: X, y1: BASE, y2: BASE, class: 'heavy', style: 'stroke:var(--text)' });
  const short = svg.add('line', { y1: BASE, y2: BASE, class: 'c', style: 'stroke-width:7;stroke-linecap:butt' }), words = svg.add('text', { class: 'c strong' });
  const grips = ['a', 'b'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const tiles = svg.group();
  const places = () => (product ? [[X - 22, FLOOR - tile * SMALL], [X + rows * tile * SMALL + 22, FLOOR - rows * tile * SMALL]] : [[X - 22, BASE - a * UNIT], [X + (a + b) * UNIT + 22, BASE - b * UNIT]]);
  const show = ([box, lines, text], x, y, s, name, cells) => {
    const w = s * UNIT;
    svg.set(box, { x, y, width: w, height: w });
    svg.set(lines, { d: cells ? Array.from({ length: Math.max(s - 1, 0) }, (_, k) => `M${x + (k + 1) * UNIT} ${y}v${w}M${x} ${y + (k + 1) * UNIT}h${w}`).join('') : '' });
    svg.set(text, { x: x + w / 2, y: y + w / 2 + 5 }, name);
    for (const e of [box, text]) svg.show(e, s > 0);
  };
  const fill = () => {
    const w = tile * SMALL, all = rows * w;
    for (let r = 0; r < rows; r++) for (let c = 0; c < rows; c++) {
      const x = X + c * w, y = FLOOR - (r + 1) * w, first = !r && !c;
      tiles.add('rect', { x, y, width: w, height: w, class: `${first ? 'a' : 'd'} area`, style: first ? null : 'stroke-width:1' });
      tiles.add('text', { x: x + w / 2, y: y + w / 2 + 5, class: `${first ? 'a strong' : 'd'} middle` }, tile * tile);
    }
    tiles.add('rect', { x: X, y: FLOOR - all, width: all, height: all, class: 'd bold' });
    tiles.add('rect', { x: X, y: FLOOR - w, width: w, height: w, class: 'a bold' });
    // How wide one is, and how many lie along a side.
    tiles.add('line', { x1: X - 22, x2: X - 22, y1: FLOOR, y2: FLOOR - w, class: 'a heavy' });
    tiles.add('text', { x: X - 22, y: FLOOR + 18, class: 'a strong middle' }, tile);
    for (let k = 0; k < rows; k++) tiles.add('line', { x1: X + all + 22, x2: X + all + 22, y1: FLOOR - k * w - (k ? 1.5 : 0), y2: FLOOR - (k + 1) * w + 1.5, class: 'b heavy' });
    tiles.add('text', { x: X + all + 22, y: FLOOR + 18, class: 'b strong middle' }, `${rows} ×`);
    tiles.add('text', { x: X, y: FLOOR + 40, class: 'd strong' }, `side ${rows} · ${tile} = ${rows * tile}`);
  };
  stage.drawn(() => {
    tiles.clear();
    for (const e of [...squares.flat(), long, short, words]) svg.show(e, !product);
    places().forEach(([x, y], k) => svg.set(grips[k].root, { transform: `translate(${x} ${y})` }));
    if (product) { fill(); return; }
    const c = side(), end = X + (a + b) * UNIT, from = X + c * UNIT;
    show(squares[0], X, BASE - a * UNIT, a, a * a, true);
    show(squares[1], X + a * UNIT, BASE - b * UNIT, b, b * b, true);
    // The squares of 1 fill the large one only when its side is a whole number.
    show(squares[2], X, BASE, c, a * a + b * b, exact(c, 9));
    svg.set(long, { x2: end });
    const open = gap() > 1e-9;
    svg.set(short, { x1: from, x2: end });
    svg.set(words, { x: Math.min(from + 10, 272), y: BASE + 26 }, `${exact(gap()) ? '' : '≈ '}${say(gap())} short`);
    for (const e of [short, words]) svg.show(e, open);
  });
  stage.numbers(() => product ? `$\\d{\\sqrt{${rows * rows} \\cdot ${tile * tile}}} = \\sqrt{${(rows * tile) ** 2}} = ${rows * tile}$ | $\\b{\\sqrt{${rows * rows}}} \\cdot \\a{\\sqrt{${tile * tile}}} = ${rows * tile}$` : `$\\a{\\sqrt{${a * a}}} + \\b{\\sqrt{${b * b}}} = ${a + b}$ | $\\d{\\sqrt{${a * a} + ${b * b}}} ${is(side()).replace('≈', '\\approx')}$`);
  const setA = (v) => { if (product) tile = limit(Math.round(v), 1, LIMIT); else a = limit(Math.round(v), 1, MOST); };
  const setB = (v) => { if (product) rows = limit(Math.round(v), 1, LIMIT); else b = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => places()[0], to: (x, y) => setA(product ? (FLOOR - y) / SMALL : (BASE - y) / UNIT), way: 'upright', axes: [{ label: 'Side of the blue square', min: 1, max: MOST, step: 1, get: () => (product ? tile : a), set: setA }] });
  stage.handle({ at: () => places()[1], to: (x, y) => setB(product ? (FLOOR - y) / SMALL / tile : (BASE - y) / UNIT), axes: [{ label: 'The yellow number: side of the second square, or squares along a side', min: 0, max: MOST, step: 1, get: () => (product ? rows : b), set: setB }] });
  stage.choice({ label: 'Under the root', options: ['A sum', 'A product'], get: () => Number(product), set: (v) => { product = v === 1; } });
  const go = (x, y) => () => { product = false; a = x; b = y; stage.update(); }, still = () => !stage.held;
  return {
    checks: { five: () => still() && !product && Math.min(a, b) === 3 && Math.max(a, b) === 4, none: () => still() && !product && b === 0, most: () => still() && !product && a === MOST && b === MOST, product: () => still() && product && tile === 2 && rows === 3 },
    solve: { five: go(3, 4), none: go(3, 0), most: go(5, 5), product: () => { product = true; tile = 2; rows = 3; stage.update(); } },
    film: { product: async (f) => { await f.set(2, 1); await f.set(0, 2); await f.set(1, 3); } },
  };
});
