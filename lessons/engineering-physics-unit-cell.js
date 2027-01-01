// The smallest box that repeats: two corners of a box are dragged from atom to atom, and copies of the box are laid over the
// whole crystal. Where a copy puts the wrong atom, or puts one where there is none, it is marked in red.
visual('engineering-physics-unit-cell', (stage) => {
  const W = 360, H = 290, X = 180, Y = 146, S = 34, D = 34, MORE = 1e-6, WIDE = 164, TALL = 130;
  const A1 = [Math.sqrt(3) * D, 0], A2 = [Math.sqrt(3) / 2 * D, 1.5 * D];
  /** The atoms of each pattern far beyond the edge: [x, y, kind], with one at [0, 0]. In graphene both are carbon, so both are kind 0. */
  const range = (n, f) => Array.from({ length: 2 * n + 1 }, (_, i) => Array.from({ length: 2 * n + 1 }, (_, k) => f(i - n, k - n))).flat(2);
  const PATTERNS = [
    { atoms: range(12, (i, k) => [[i * S, k * S, Math.abs(i + k) % 2]]), least: 2 * S * S, count: 2, first: [[S, 0], [0, -S]] },
    { atoms: range(10, (i, k) => [0, D].map((y) => [i * A1[0] + k * A2[0], k * A2[1] + y, 0])), least: A1[0] * A2[1], count: 2, first: [[-A2[0], -D / 2], [A2[0], -D / 2]] },
  ];
  let kind = 0, ends = PATTERNS[0].first.map((v) => [...v]);
  const near = (list, x, y) => list.find((p) => Math.abs(p[0] - x) < 0.5 && Math.abs(p[1] - y) < 0.5);
  const inView = (p, by = 0) => Math.abs(p[0]) <= WIDE + by && Math.abs(p[1]) <= TALL + by;
  /** The atom closest to where a corner was dragged to, but never the one at the start. */
  const corner = ([x, y]) => PATTERNS[kind].atoms.filter((p) => inView(p, -12) && Math.hypot(p[0], p[1]) > 1)
    .reduce((m, p) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(m[0] - x, m[1] - y) - 0.01 ? p : m)).slice(0, 2);
  const sides = () => ends.map(corner);
  const area = ([a, b]) => Math.abs(a[0] * b[1] - a[1] * b[0]);
  /** Whether a step along each side leads from every atom to one of the same kind. */
  const fits = (two) => area(two) > 1 && two.every((v) => PATTERNS[kind].atoms.filter((p) => Math.hypot(p[0], p[1]) < D * 1.5)
    .every((p) => near(PATTERNS[kind].atoms, p[0] + v[0], p[1] + v[1])?.[2] === p[2]));
  /** The atoms in one box. Those on its first two sides count, those on the others belong to the next box. */
  function inside([a, b]) {
    const det = a[0] * b[1] - a[1] * b[0];
    return PATTERNS[kind].atoms.filter(([x, y]) => [(x * b[1] - y * b[0]) / det, (a[0] * y - a[1] * x) / det].every((t) => t > -MORE && t < 1 - MORE));
  }

  const svg = stage.svg(W, H, 'A flat crystal of atoms, with a box whose copies are laid over all of it');
  const cut = svg.add('clipPath', { id: 'cell-edge' });
  cut.append(svg.add('rect', { x: X - WIDE - 10, y: Y - TALL - 10, width: 2 * WIDE + 20, height: 2 * TALL + 20, rx: 16 }));
  const all = svg.group({ 'clip-path': 'url(#cell-edge)' });
  const lines = all.add('path', { class: 'grid' }), box = all.add('path', { class: 'e area bold' }), atoms = all.group();
  const arrows = [svg.arrow('e bold'), svg.arrow('e bold')];
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  let drawn = '';
  function draw() {
    const two = sides(), [a, b] = two, key = `${kind} ${two}`;
    if (key === drawn) return; // while a finger is between two atoms nothing changes
    drawn = key;
    const at = (x, y) => `${round(X + x, 1)} ${round(Y + y, 1)}`, flat = area(two) < 1;
    svg.set(box, { d: flat ? '' : `M${at(0, 0)}L${at(...a)}L${at(a[0] + b[0], a[1] + b[1])}L${at(...b)}Z` });
    let d = '';
    if (!flat) for (const [u, v] of [[a, b], [b, a]]) for (let k = -14; k <= 14; k++) d += `M${at(k * u[0] - 14 * v[0], k * u[1] - 14 * v[1])}L${at(k * u[0] + 14 * v[0], k * u[1] + 14 * v[1])}`;
    svg.set(lines, { d });
    // What the copies put where: a place with its kind.
    const copies = new Map();
    if (!flat) for (const [x, y, sort] of inside(two)) for (let i = -14; i <= 14; i++) for (let k = -14; k <= 14; k++) {
      const p = [x + i * a[0] + k * b[0], y + i * a[1] + k * b[1]];
      if (inView(p, 14)) copies.set(`${Math.round(p[0])} ${Math.round(p[1])}`, [...p, sort]);
    }
    atoms.clear();
    const left = [...copies.values()], graphene = kind === 1;
    for (const p of PATTERNS[kind].atoms) {
      if (!inView(p, 14)) continue;
      const right = left.some((c) => Math.hypot(c[0] - p[0], c[1] - p[1]) < 1 && c[2] === p[2]);
      atoms.add('circle', { cx: X + p[0], cy: Y + p[1], r: graphene ? 9 : p[2] ? 13 : 8, class: `${graphene ? 'f' : p[2] ? 'd' : 'a'} dot`, style: right ? '' : 'opacity:.3' });
    }
    for (const c of left) {
      if (near(PATTERNS[kind].atoms, c[0], c[1])?.[2] === c[2]) continue;
      atoms.add('path', { d: `M${at(c[0] - 5, c[1] - 5)}l10 10m0 -10l-10 10`, class: 'c bold' });
    }
    two.forEach((v, i) => {
      const l = Math.hypot(...v);
      arrows[i].to(X, Y, X + v[0] * (1 - 8 / l), Y + v[1] * (1 - 8 / l), 9);
      for (const c of grips[i]) svg.set(c, { cx: X + v[0], cy: Y + v[1] });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const two = sides();
    if (area(two) < 1) return 'Both sides lie on one line: **no box**';
    return fits(two) ? `The copies **fit** | Atoms in the box: ${inside(two).length}` : 'The copies **don\'t fit**: [c:✕] is a wrong atom';
  });
  [0, 1].forEach((i) => stage.handle({
    at: () => { const v = corner(ends[i]); return [X + v[0], Y + v[1]]; },
    to: (x, y) => { ends[i] = [limit(x - X, -WIDE, WIDE), limit(y - Y, -TALL, TALL)]; },
    axes: [
      { label: `Corner ${i + 1} of the box, across`, min: -WIDE, max: WIDE, step: 4, get: () => ends[i][0], set: (v) => { ends[i] = [v, ends[i][1]]; } },
      { label: `Corner ${i + 1} of the box, down`, min: -TALL, max: TALL, step: 4, get: () => ends[i][1], set: (v) => { ends[i] = [ends[i][0], v]; } },
    ],
  }));
  const pattern = (k) => { kind = k; ends = PATTERNS[k].first.map((v) => [...v]); };
  stage.choice({ label: 'The crystal', options: ['Salt', 'Graphene'], get: () => kind, set: (k) => { if (k !== kind) pattern(k); } });
  const least = (k) => () => kind === k && !stage.held && fits(sides()) && Math.abs(area(sides()) - PATTERNS[k].least) < 1;
  const upright = () => sides().every((v) => Math.abs(v[0]) < 1 || Math.abs(v[1]) < 1);
  const put = (k, a, b) => () => { if (kind !== k) pattern(k); ends = [a, b]; stage.update(); };
  return {
    checks: { upright: () => kind === 0 && !stage.held && upright() && fits(sides()), least: least(0), carbon: least(1) },
    solve: { upright: put(0, [2 * S, 0], [0, -2 * S]), least: put(0, [S, S], [S, -S]), carbon: put(1, [-A2[0], -A2[1]], [A2[0], -A2[1]]) },
  };
});
