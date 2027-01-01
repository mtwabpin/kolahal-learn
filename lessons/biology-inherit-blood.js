// Three versions of one gene, and two places for them. The A version makes an enzyme that hangs one sugar on the red cells, the B version one that hangs on
// another, and the O version none that works. A finger gives each parent its two, and the four kinds of children follow.
visual('biology-inherit-blood', (stage) => {
  const NAMES = ['A', 'B', 'O'], STOPS = [26, 62, 98], X = [30, 89, 271, 330], CELL = [146, 214], KID = [50, 137, 223, 310];
  const gene = [2, 2, 0, 2]; // mother's two, then father's two: places in NAMES
  const at = gene.map((g) => STOPS[g]); // where the handles are drawn, also between two stops
  const group = (a, b) => { const s = new Set([NAMES[a], NAMES[b]]); return s.has('A') && s.has('B') ? 'AB' : s.has('A') ? 'A' : s.has('B') ? 'B' : 'O'; };
  const kids = () => [0, 1, 2, 3].map((k) => [gene[k >> 1], gene[2 + (k & 1)]]);

  const W = 360, H = 312;
  const svg = stage.svg(W, H, 'A mother and a father, each with two versions of a gene and a red blood cell, and the four kinds of children they can have');
  const all = svg.group();
  const color = (g) => ['b', 'a', 'f'][g];
  /** A red cell with the sugars of a blood group on it: a square for A, a round one for B, and only the bare stems for O. */
  function cell(x, y, r, a, b) {
    const made = group(a, b);
    for (let n = 0; n < 10; n++) {
      const t = n / 10 * TAU - TAU / 4, [c, s] = [Math.cos(t), Math.sin(t)], e = r + 8, kind = made === 'AB' ? n % 2 : made === 'A' ? 0 : made === 'B' ? 1 : 2;
      all.add('path', { d: `M${round(x + c * r, 1)} ${round(y + s * r, 1)}L${round(x + c * e, 1)} ${round(y + s * e, 1)}`, style: 'stroke:var(--text)' });
      if (kind === 0) all.add('rect', { x: x + c * (e + 2) - 4, y: y + s * (e + 2) - 4, width: 8, height: 8, class: 'b solid plain' });
      if (kind === 1) all.add('circle', { cx: x + c * (e + 2), cy: y + s * (e + 2), r: 4.6, class: 'a solid plain' });
    }
    all.add('circle', { cx: x, cy: y, r, class: 'c area bold' });
    all.add('circle', { cx: x, cy: y, r: r * 0.5, class: 'plain', style: 'fill:var(--card);fill-opacity:.35' });
    all.add('text', { x, y: y + 6, class: 'middle strong', style: 'font-size:17px;stroke-opacity:.5' }, made);
  }
  const chip = (x, y, g, r = 11) => {
    all.add('rect', { x: x - r, y: y - r, width: 2 * r, height: 2 * r, rx: 5, class: color(g), style: `fill:${g === 2 ? 'var(--card)' : 'color-mix(in srgb, var(--c) 40%, var(--card))'};stroke-width:2` });
    all.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;font-weight:600;fill:var(--text)' }, NAMES[g]);
  };
  function draw() {
    if (!stage.held) gene.forEach((g, i) => { at[i] = STOPS[g]; });
    all.clear();
    X.forEach((x, i) => {
      all.add('path', { d: `M${x} ${STOPS[0]}V${STOPS[2]}`, class: 'f', style: 'stroke-width:12;stroke-opacity:.25' });
      STOPS.forEach((y, g) => all.add('text', { x: x + (i < 2 ? -24 : 24), y: y + 5, class: `middle ${g === gene[i] ? 'strong' : ''}` }, NAMES[g]));
    });
    [0, 1].forEach((p) => { cell(CELL[p], 52, 17, gene[2 * p], gene[2 * p + 1]); all.add('text', { x: CELL[p], y: 104, class: 'middle' }, p ? 'father' : 'mother'); });
    // From each parent one of the two, to each of the four kinds of children.
    kids().forEach(([m, f], k) => {
      const x = KID[k], from = [k >> 1, 2 + (k & 1)];
      [[from[0], m, x - 13], [from[1], f, x + 13]].forEach(([i, g, to]) => all.add('path', { d: `M${X[i]} 114C${X[i]} 146 ${to} 138 ${to} 168`, class: color(g), style: 'stroke-width:1.8;stroke-opacity:.6' }));
      chip(x - 13, 180, m);
      chip(x + 13, 180, f);
      cell(x, 238, 21, m, f);
      all.add('text', { x, y: 290, class: 'middle' }, '1 in 4');
    });
    X.forEach((x, i) => { all.add('circle', { cx: x, cy: at[i], r: 17, class: 'halo' }); chip(x, at[i], gene[i], 12); });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = {};
    for (const [a, b] of kids()) n[group(a, b)] = (n[group(a, b)] ?? 0) + 1;
    return `Children: ${['A', 'B', 'AB', 'O'].filter((g) => n[g]).map((g) => `**${g}** ${n[g] * 25}%`).join(' | ')}`;
  });
  X.forEach((x, i) => stage.handle({
    at: () => [x, at[i]], way: 'upright', to: (_, y) => { at[i] = limit(y, STOPS[0], STOPS[2]); gene[i] = Math.round((at[i] - STOPS[0]) / 36); },
    axes: [{ label: `${i < 2 ? 'Mother' : 'Father'}, ${i % 2 ? 'second' : 'first'} gene`, min: 0, max: 2, step: 1, get: () => gene[i], set: (v) => { gene[i] = Math.round(v); at[i] = STOPS[gene[i]]; }, say: (v) => NAMES[Math.round(v)] }],
  }));
  const has = (from, a, b) => { const s = gene.slice(from, from + 2).sort().join(); return s === [a, b].sort().join(); };
  const go = (...to) => () => { to.forEach((g, i) => { gene[i] = g; at[i] = STOPS[g]; }); stage.update(); };
  const free = (f) => () => !stage.held && f();
  return {
    checks: { hidden: free(() => has(0, 0, 2)), four: free(() => new Set(kids().map(([a, b]) => group(a, b))).size === 4), both: free(() => kids().every(([a, b]) => group(a, b) === 'AB')) },
    solve: { hidden: go(0, 2, 0, 2), four: go(0, 2, 1, 2), both: go(0, 0, 1, 1) },
  };
});
