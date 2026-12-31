// The periodic table with four places empty, as Mendeleev had it. A card has only a mass and what it bonds with:
// the bonds say the column, the mass the row.
visual('chemistry-table-missing-cards', (stage) => {
  // [symbol, name, protons, mass], by rows of 2 to 5 shells and columns of 4 to 7 outer electrons.
  const TABLE = [
    [['C', 'Carbon', 6, 12], ['N', 'Nitrogen', 7, 14], ['O', 'Oxygen', 8, 16], ['F', 'Fluorine', 9, 19]],
    [['Si', 'Silicon', 14, 28.1], ['P', 'Phosphorus', 15, 31], ['S', 'Sulfur', 16, 32.1], ['Cl', 'Chlorine', 17, 35.5]],
    [['Ge', 'Germanium', 32, 72.6], ['As', 'Arsenic', 33, 74.9], ['Se', 'Selenium', 34, 79], ['Br', 'Bromine', 35, 79.9]],
    [['Sn', 'Tin', 50, 118.7], ['Sb', 'Antimony', 51, 121.8], ['Te', 'Tellurium', 52, 127.6], ['I', 'Iodine', 53, 126.9]],
  ];
  // The loose cards, in the order they lie under the table, by their true row and column. These places are the empty ones.
  const LOOSE = [[3, 3], [2, 0], [1, 1], [3, 2]];
  const WIDE = 76, TALL = 52, LEFT = 48, TOP = 24, TRAY = 290;
  const middle = ([r, c]) => [LEFT + (c + 0.5) * WIDE, TOP + (r + 0.5) * TALL], home = (i) => [LEFT + (i + 0.5) * WIDE, TRAY];
  const bonds = (c) => 4 - c;
  const formula = (symbol, c) => (c === 2 ? `H₂${symbol}` : c === 3 ? `H${symbol}` : `${symbol}H${c ? '₃' : '₄'}`);
  // Where each loose card is: the place of one of the empty places in LOOSE, or -1 under the table. `drag` is the one a finger holds.
  let put = [-1, -1, -1, -1], drag = null, last = 1;
  const right = (i) => put[i] === i;
  const place = (i, gap) => { put = put.map((g, k) => (k === i ? gap : g === gap ? -1 : g)); last = i; };
  const at = (i) => (drag?.i === i ? drag.p : put[i] < 0 ? home(i) : middle(LOOSE[put[i]]));
  /** Lets go of the card: into the empty place it is over, or back under the table. */
  function settle() {
    if (!drag || stage.held) return;
    const { i, p } = drag, gap = LOOSE.findIndex((spot) => { const [x, y] = middle(spot); return Math.abs(x - p[0]) < WIDE / 2 && Math.abs(y - p[1]) < TALL / 2; });
    drag = null;
    place(i, gap);
  }
  /** What doesn't fit where the card is now. */
  function wrong(i) {
    const [row, column] = LOOSE[i], [r, c] = LOOSE[put[i]];
    if (c !== column) return `This column bonds with ${bonds(c)} H, the card with ${bonds(column)}`;
    return `The column fits, but the card is too ${row < r ? 'light' : 'heavy'} for this row`;
  }

  const svg = stage.svg(360, 320, 'Part of the periodic table with four empty places, and under it four cards that belong there');
  for (let c = 0; c < 4; c++) svg.add('text', { x: LEFT + (c + 0.5) * WIDE, y: 15, class: 'middle' }, `${c + 4} outer`);
  for (let r = 0; r < 4; r++) {
    svg.add('text', { x: 2, y: TOP + (r + 0.5) * TALL - 3 }, r + 2);
    svg.add('text', { x: 2, y: TOP + (r + 0.5) * TALL + 12 }, 'shells');
  }
  const card = (g, x, y, look, symbol, mass, bond) => {
    g.add('rect', { x: x - 35, y: y - 23, width: 70, height: 46, rx: 8, style: 'fill:var(--card)' });
    g.add('rect', { x: x - 35, y: y - 23, width: 70, height: 46, rx: 8, class: look });
    g.add('text', { x: x - 28, y: y - 4, class: 'strong', style: 'stroke:none' }, symbol);
    g.add('text', { x: x + 29, y: y - 4, class: 'end', style: 'stroke:none;fill:var(--text)' }, mass.toFixed(1));
    g.add('text', { x: x - 28, y: y + 14, style: 'stroke:none;fill:var(--text)' }, bond);
  };
  TABLE.forEach((row, r) => row.forEach(([symbol, , , mass], c) => {
    const [x, y] = middle([r, c]);
    if (LOOSE.some(([a, b]) => a === r && b === c)) svg.add('rect', { x: x - 34, y: y - 22, width: 68, height: 44, rx: 8, class: 'axis dashed' });
    else card(svg, x, y, 'grid', symbol, mass, formula(symbol, c));
  }));
  const cards = svg.group();
  function draw() {
    settle();
    cards.clear();
    const order = [0, 1, 2, 3].sort((a, b) => (drag?.i === a) - (drag?.i === b));
    for (const i of order) {
      const [r, c] = LOOSE[i], [symbol, , , mass] = TABLE[r][c], [x, y] = at(i), done = right(i) && drag?.i !== i;
      const look = done ? 'd bold area' : put[i] >= 0 && drag?.i !== i ? 'c bold area' : 'b bold area';
      card(cards, x, y, look, done ? symbol : '?', mass, formula(done ? symbol : '?', c));
    }
  }
  stage.drawn(draw);
  LOOSE.forEach(([r, c], i) => stage.handle({
    at: () => at(i), to: (x, y) => { last = i; drag = { i, p: [limit(x, 36, 324), limit(y, 24, 296)] }; },
    axes: [{
      label: `The card with mass ${TABLE[r][c][3]}`, min: 0, max: 4, step: 1, get: () => put[i] + 1, set: (v) => { drag = null; place(i, v - 1); },
      say: (v) => (v ? `Empty place ${v}, ${LOOSE[v - 1][0] + 2} shells, ${LOOSE[v - 1][1] + 4} outer electrons` : 'Under the table'),
    }],
  }));
  stage.numbers(() => {
    const [r, c] = LOOSE[last], [, name, protons, mass] = TABLE[r][c];
    if (put[last] < 0 || drag) return `The card with mass ${mass.toFixed(1)} bonds with ${bonds(c)} H`;
    return right(last) ? `**${name}** fits | ${protons} protons` : wrong(last);
  });
  const go = (...list) => () => { drag = null; for (const i of list) place(i, i); stage.update(); };
  return {
    checks: { first: () => right(2), gap: () => right(1), swapped: () => right(0) && right(3) },
    solve: { first: go(2), gap: go(1), swapped: go(3, 0) },
    film: { swapped: async (film) => { for (const i of [3, 0]) await film.move(at(i), middle(LOOSE[i])); } },
  };
});
