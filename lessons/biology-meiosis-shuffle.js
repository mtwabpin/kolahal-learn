// Meiosis: three pairs of chromosomes in the middle of a cell. A finger turns a pair round, and the four cells below get
// other chromosomes. The kinds made so far are kept in a row at the foot.
visual('biology-meiosis-shuffle', (stage) => {
  const PAIRS = [{ x: 78, long: 112 }, { x: 198, long: 78 }, { x: 294, long: 48 }], MID = 66, OFF = 20;
  const turned = [0, 0, 0]; // 0: the father's one of the pair is above, 1: it is below
  const found = new Set();
  let swap = 0; // how much of the longest pair is exchanged, in % of its length

  /** The colors of a chromosome of a pair, as [color, share of its length]: who: 0 father, 1 mother; inner: the half that touches the other one. */
  const parts = (pair, who, inner) => { const own = 'ac'[who], other = 'ca'[who]; return pair === 0 && inner && swap ? [[own, 1 - swap / 100], [other, swap / 100]] : [[own, 1]]; };
  const above = (i) => (turned[i] > 0.5 ? 1 : 0);
  /** What each of the four cells gets: a chromosome of every pair. */
  const cells = () => [[0, false], [0, true], [1, true], [1, false]].map(([side, inner]) => PAIRS.map((_, i) => parts(i, side ? 1 - above(i) : above(i), inner)));
  const key = (cell) => JSON.stringify(cell), kinds = () => new Set(cells().map(key)).size;
  function note() {
    if (stage.held || swap) return;
    const bits = PAIRS.reduce((n, _, i) => n + above(i) * 2 ** i, 0);
    found.add(bits).add(7 - bits);
  }

  const svg = stage.svg(360, 304, 'A cell with three pairs of chromosomes, and the four cells that come from it');
  svg.add('rect', { x: 3, y: 3, width: 354, height: 126, rx: 60, class: 'f', style: 'fill:color-mix(in srgb, var(--c) 10%, var(--card))' });
  svg.add('line', { x1: 14, x2: 346, y1: MID, y2: MID, class: 'f dashed' });
  const all = svg.group();
  function rod(list, x, y, long, wide) {
    all.add('path', { d: `M${x - long / 2} ${y}h${long}`, style: `stroke:var(--card);stroke-width:${wide + 3}` });
    all.add('path', { d: `M${x - long / 2} ${y}h${long}`, class: list[0][0], style: `stroke-width:${wide}` });
    // The end that came from the other one of the pair.
    if (list.length > 1) all.add('path', { d: `M${x + long / 2 - long * list[1][1]} ${y}H${x + long / 2}`, class: list[1][0], style: `stroke-width:${wide}` });
  }
  function draw() {
    if (!stage.held) turned.forEach((t, i) => { turned[i] = Math.round(t); });
    note();
    all.clear();
    PAIRS.forEach(({ x, long }, i) => {
      const t = turned[i], aside = 10 * Math.sin(Math.PI * t);
      for (const who of [1, 0]) {
        const way = (who ? -1 : 1) * (2 * t - 1), y = MID + OFF * way, cx = x + (who ? aside : -aside), inside = way > 0 ? -1 : 1;
        for (const inner of [false, true]) rod(parts(i, who, inner), cx, y + (inner ? inside : -inside) * 5, long, 7);
        if (!who) {
          all.add('circle', { cx, cy: y, r: 14, class: 'halo' });
          all.add('circle', { cx, cy: y, r: 7, class: 'grip' });
        }
      }
    });
    // The four cells: two from above the line, two from below.
    cells().forEach((cell, i) => {
      const x = 46 + 86 * i + (i > 1 ? 10 : 0);
      all.add('rect', { x: x - 40, y: 142, width: 80, height: 74, rx: 34, class: 'f', style: 'fill:color-mix(in srgb, var(--c) 10%, var(--card))' });
      cell.forEach((list, k) => rod(list, x, 162 + 17 * k, PAIRS[k].long * 0.5, 7));
    });
    all.add('text', { x: 89, y: 235, class: 'middle' }, 'from above the line');
    all.add('text', { x: 271, y: 235, class: 'middle' }, 'from below it');
    // The eight kinds there can be.
    for (let n = 0; n < 8; n++) {
      const x = 24 + 44.6 * n, has = found.has(n);
      all.add('rect', { x: x - 19, y: 254, width: 38, height: 44, rx: 14, class: has ? 'f' : 'f dashed', style: has ? 'fill:var(--tile);stroke:none' : 'stroke-opacity:.6' });
      if (has) PAIRS.forEach((p, k) => all.add('path', { d: `M${x - p.long * 0.1} ${266 + 10 * k}h${p.long * 0.2}`, class: n & 2 ** k ? 'c' : 'a', style: 'stroke-width:5' }));
    }
  }
  stage.drawn(draw);
  stage.numbers(() => (swap ? `Now **${kinds()}** kinds in the four cells` : `**${found.size} of 8** kinds made | now 2 of them`));
  PAIRS.forEach((p, i) => stage.handle({
    at: () => [p.x, MID + OFF * (2 * turned[i] - 1)], to: (_, y) => { turned[i] = limit((y - MID + OFF) / (2 * OFF), 0, 1); }, way: 'upright',
    axes: [{ label: `Pair ${i + 1}: which one is below`, min: 0, max: 1, step: 1, get: () => turned[i], set: (v) => { turned[i] = v; }, say: (v) => (v ? 'the one from the father' : 'the one from the mother') }],
  }));
  stage.slider({ label: 'Ends swapped in the longest pair', color: 'e', min: 0, max: 50, step: 5, get: () => swap, set: (v) => { swap = v; }, say: (v) => (v ? `${v}%` : 'none') });
  const to = (...list) => { list.forEach((v, i) => { turned[i] = v; }); stage.update(); };
  return {
    checks: { turn: () => found.size >= 4, all: () => found.size === 8, cross: () => swap >= 15 && kinds() === 4 },
    solve: { turn: () => to(0, 1, 0), all: () => { swap = 0; to(0, 0, 0); to(1, 0, 0); to(0, 1, 0); to(0, 0, 1); }, cross: () => { swap = 35; stage.update(); } },
    // The task before leaves the middle pair turned: two more turns make the kinds that are missing.
    film: { all: async (film) => { for (const i of [0, 1]) await film.move([PAIRS[i].x, MID + OFF * (2 * turned[i] - 1)], [PAIRS[i].x, MID + OFF * (1 - 2 * turned[i])], 0.9); } },
  };
});
