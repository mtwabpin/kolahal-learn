// A Punnett square that a finger fills: each letter of a parent is pulled across the square and leaves a copy in both boxes
// it passes. Then seeds are sown, and chance has its say.
visual('biology-punnett-square', (stage) => {
  const CROSSES = [['Rr', 'Rr'], ['Rr', 'rr'], ['RR', 'rr']], SIDE = 72, LEFT = 46, TOP = 46, FROM = 22, END = LEFT + 2 * SIDE + 24;
  const COLOR = { R: 'b', r: 'a' };
  let cross = 0, sown = [];
  const pulled = [[FROM, FROM], [FROM, FROM]]; // how far the letters of the first parent (from the top) and of the second (from the left) are
  const mid = (k) => LEFT + SIDE * (k + 0.5), passed = (parent, k, box) => pulled[parent][k] > mid(box) - 4;
  const full = () => pulled.flat().every((v) => v > mid(1) - 4);
  const wrinkled = (genes) => !genes.includes('R');
  const sow = (n) => { sown = Array.from({ length: n }, () => wrinkled(CROSSES[cross].map((p) => p[Math.floor(Math.random() * 2)]).join(''))); };

  const svg = stage.svg(360, 236, 'A square with four boxes. The letters of one parent stand above it, and of the other to its left');
  for (const x of [0, 1]) for (const y of [0, 1]) svg.add('rect', { x: LEFT + SIDE * x + 2, y: TOP + SIDE * y + 2, width: SIDE - 4, height: SIDE - 4, rx: 12, style: 'fill:var(--tile);stroke:none' });
  const all = svg.group();
  /** A pea: round, or with an edge that goes in and out. */
  function pea(x, y, r, folded) {
    if (!folded) { all.add('circle', { cx: x, cy: y, r, class: 'b', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card))' }); return; }
    const d = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, k = r * (0.93 + 0.12 * Math.sin(7 * a) + 0.05 * Math.sin(3 * a)); return `${i ? 'L' : 'M'}${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join('');
    all.add('path', { d: `${d}Z`, class: 'a', style: 'fill:color-mix(in srgb, var(--c) 45%, var(--card))' });
    if (r > 8) all.add('path', { d: `M${x - r * 0.5} ${y - r * 0.2}q${r * 0.3} ${-r * 0.4} ${r * 0.6} 0M${x - r * 0.2} ${y + r * 0.35}q${r * 0.3} ${r * 0.3} ${r * 0.6} ${-r * 0.1}`, class: 'a' });
  }
  const letter = (c, x, y) => all.add('text', { x, y: y + 7, class: `${COLOR[c]} strong middle`, style: 'font-size:21px' }, c);
  function draw() {
    if (!stage.held) for (const p of pulled) p.forEach((v, k) => { p[k] = v > mid(1) - 4 ? END : v > mid(0) - 4 ? mid(1) - SIDE / 2 : FROM; });
    const [one, two] = CROSSES[cross];
    all.clear();
    // The way each letter has come.
    pulled.forEach((p, parent) => p.forEach((v, k) => all.add('path', { d: parent ? `M${FROM} ${mid(k)}H${v}` : `M${mid(k)} ${FROM}V${v}`, class: `${COLOR[CROSSES[cross][parent][k]]} dashed`, style: 'stroke-opacity:.4' })));
    for (const col of [0, 1]) {
      for (const row of [0, 1]) {
        const a = passed(0, col, row), b = passed(1, row, col), x = mid(col), y = mid(row);
        if (a) letter(one[col], x - (one[col] === 'r' && two[row] === 'R' && b ? -9 : 9), y - 17);
        if (b) letter(two[row], x + (one[col] === 'r' && two[row] === 'R' && a ? -9 : 9), y - 17);
        if (a && b) pea(x, y + 13, 15, wrinkled(one[col] + two[row]));
      }
    }
    pulled.forEach((p, parent) => p.forEach((v, k) => {
      const [x, y] = parent ? [v, mid(k)] : [mid(k), v], c = CROSSES[cross][parent][k];
      all.add('circle', { cx: x, cy: y, r: 18, class: COLOR[c], style: 'fill:var(--card);stroke-width:2' });
      letter(c, x, y);
    }));
    // The parents, and what was sown.
    const X = 302;
    all.add('text', { x: X, y: 14, class: 'middle' }, 'The parents');
    [one, two].forEach((genes, k) => { const x = X - 27 + 54 * k; pea(x, 38, 14, wrinkled(genes)); all.add('text', { x, y: 69, class: 'middle', style: 'fill:var(--text)' }, genes); });
    all.add('text', { x: X, y: 98, class: 'middle' }, sown.length ? `${sown.length} seeds sown` : 'Nothing sown yet');
    if (sown.length > 4) sown.forEach((w, i) => pea(X - 49.5 + 11 * (i % 10), 113 + 11 * Math.floor(i / 10), 4, w));
    else for (let i = 0; i < 4; i++) { const [x, y] = [X - 24 + 48 * (i % 2), 130 + 46 * Math.floor(i / 2)]; if (sown.length) pea(x, y, 17, sown[i]); else all.add('circle', { cx: x, cy: y, r: 17, class: 'f dashed' }); }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const w = sown.filter(Boolean).length;
    return sown.length ? `[b:${sown.length - w} round] | [a:${w} wrinkled]` : full() ? 'one [b:R]: round | [a:rr]: wrinkled' : 'Pull all four letters across';
  });
  pulled.forEach((p, parent) => p.forEach((_, k) => stage.handle({
    at: () => (parent ? [p[k], mid(k)] : [mid(k), p[k]]), to: (x, y) => { p[k] = limit(parent ? x : y, FROM, END); }, way: parent ? 'sideways' : 'upright',
    axes: [{ label: `Letter ${k + 1} of parent ${parent + 1}`, min: 0, max: 2, step: 1, get: () => (p[k] > mid(1) ? 2 : p[k] > mid(0) - 4 ? 1 : 0), set: (v) => { p[k] = [FROM, mid(0), END][v]; }, say: (v) => `${CROSSES[cross][parent][k]} in ${v} boxes` }],
  })));
  const choose = (i) => { cross = i; sown = []; for (const p of pulled) p.fill(FROM); };
  stage.choice({ label: 'The parents', options: CROSSES.map((c) => c.join(' × ')), get: () => cross, set: choose });
  stage.buttons([['Sow 4', () => sow(4)], ['Sow 100', () => sow(100)]]);
  const fill = (i) => () => { choose(i); for (const p of pulled) p.fill(END); stage.update(); };
  return {
    checks: {
      fill: () => cross === 0 && full(), half: () => cross === 1 && full(),
      none: () => cross === 0 && sown.length === 4 && !sown.some(Boolean), hundred: () => cross === 0 && sown.length === 100,
    },
    solve: { fill: fill(0), half: fill(1), none: () => { fill(0)(); do sow(4); while (sown.some(Boolean)); stage.update(); }, hundred: () => { cross = 0; sow(100); stage.update(); } },
  };
});
