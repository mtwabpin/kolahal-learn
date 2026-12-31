// Hydrocarbons on squared paper: a finger draws carbon atoms from place to place, and hydrogen fills the bonds that are left.
// The paper has four ways to go from each place, as carbon has four bonds.
visual('chemistry-carbon-builder', (stage) => {
  const COLUMNS = 6, ROWS = 4, STEP = 56, MOST = 6, X = (c) => 40 + c * STEP, Y = (r) => 32 + r * STEP, WAYS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const STRAIGHT = ['', 'methane', 'ethane', 'propane', 'butane', 'pentane', 'hexane'];
  // atoms: [column, row]. bonds: pairs of places in atoms. pen: the atom the finger is on.
  let atoms = [], bonds = [], pen = 0, before = [];
  const start = () => { [atoms, bonds, pen, before] = [[[0, 1], [1, 1]], [[0, 1]], 1, []]; };
  start();
  const find = (c, r) => atoms.findIndex(([a, b]) => a === c && b === r), bonded = (i, j) => bonds.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
  const neighbors = (i) => bonds.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));
  const hydrogens = () => 4 * atoms.length - 2 * bonds.length, rings = () => bonds.length - atoms.length + 1;
  /** The most carbons one after another, in a molecule without a ring, and the way there. */
  function longest() {
    const from = (i, last) => neighbors(i).filter((k) => k !== last).map((k) => [i, ...from(k, i)]).reduce((a, b) => (b.length > a.length ? b : a), [i]);
    return atoms.map((_, i) => from(i, -1)).reduce((a, b) => (b.length > a.length ? b : a));
  }
  /** How many carbons are in the ring: what is left when the ends are taken off, again and again. */
  function ring() {
    let left = atoms.map((_, i) => i);
    for (let k = 0; k < MOST; k++) left = left.filter((i) => neighbors(i).filter((n) => left.includes(n)).length > 1);
    return left.length;
  }
  function name() {
    const n = atoms.length;
    if (rings() > 1) return 'two rings side by side';
    if (rings()) return ring() === 6 ? 'cyclohexane' : n === 4 ? 'cyclobutane' : n === 5 ? 'methylcyclobutane' : 'a ring of 4 with 2 more';
    const chain = longest(), short = n - chain.length;
    if (!short) return STRAIGHT[n];
    const places = chain.flatMap((i, k) => Array(Math.max(0, neighbors(i).length - 2)).fill(k + 1)).filter((k) => k > 1 && k < chain.length);
    // Counted from the end that gives the smaller numbers.
    const other = places.map((k) => chain.length + 1 - k).reverse(), numbers = other.join() < places.join() ? other : places;
    return `${numbers.join(',')}-${short > 1 ? 'di' : ''}methyl${STRAIGHT[chain.length]}`;
  }
  /** One step to the place beside the pen: a new carbon, a bond to one that is there, or only the way back. */
  function step([dc, dr]) {
    const [c, r] = [atoms[pen][0] + dc, atoms[pen][1] + dr];
    if (c < 0 || r < 0 || c >= COLUMNS || r >= ROWS) return false;
    let there = find(c, r);
    if (there < 0 && atoms.length === MOST) return false;
    if (there < 0 || !bonded(pen, there)) {
      before.push([atoms, bonds, pen]);
      if (there < 0) { there = atoms.length; atoms = [...atoms, [c, r]]; }
      bonds = [...bonds, [pen, there]];
    }
    pen = there;
    return true;
  }
  /** Goes with the finger, one place at a time, first along the longer way. */
  function follow(x, y) {
    for (let k = 0; k < 8; k++) {
      const dx = (x - X(atoms[pen][0])) / STEP, dy = (y - Y(atoms[pen][1])) / STEP;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.6) return;
      if (!step(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)])) return;
    }
  }
  const back = () => { if (before.length) [atoms, bonds, pen] = before.pop(); };

  const svg = stage.svg(360, 232, 'Squared paper with carbon atoms on it, the bonds between them, and small hydrogen atoms at the other bonds');
  for (let c = 0; c < COLUMNS; c++) for (let r = 0; r < ROWS; r++) svg.add('circle', { cx: X(c), cy: Y(r), r: 2, class: 'f solid plain', opacity: 0.6 });
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    shapes.add('circle', { cx: X(atoms[pen][0]), cy: Y(atoms[pen][1]), r: 30, class: 'e area plain', style: 'fill-opacity:.25' });
    atoms.forEach(([c, r], i) => WAYS.forEach(([dc, dr]) => {
      const k = find(c + dc, r + dr);
      if (k >= 0 && bonded(i, k)) { if (k > i) shapes.add('line', { x1: X(c), y1: Y(r), x2: X(c + dc), y2: Y(r + dr), class: 'axis', style: 'stroke-width:5;stroke:var(--text)' }); return; }
      shapes.add('line', { x1: X(c), y1: Y(r), x2: X(c) + dc * 20, y2: Y(r) + dr * 20, class: 'a bold' });
      shapes.add('circle', { cx: X(c) + dc * 21, cy: Y(r) + dr * 21, r: 5, class: 'a solid plain' });
    }));
    atoms.forEach(([c, r], i) => {
      shapes.add('circle', { cx: X(c), cy: Y(r), r: 13, class: i === pen ? 'e solid plain' : 'solid plain', style: i === pen ? null : 'fill:var(--text)' });
      shapes.add('text', { x: X(c), y: Y(r) + 5, class: 'middle on' }, 'C');
    });
  }
  stage.drawn(draw);
  const place = (k) => ({ get: () => atoms[pen][k], set: (v) => { const by = Math.sign(v - atoms[pen][k]); if (by) step(k ? [0, by] : [by, 0]); } });
  stage.handle({
    at: () => [X(atoms[pen][0]), Y(atoms[pen][1])], to: follow,
    axes: [{ label: 'Draw to the side', min: 0, max: COLUMNS - 1, step: 1, ...place(0) }, { label: 'Draw down', min: 0, max: ROWS - 1, step: 1, ...place(1) }],
  });
  stage.tap((x, y) => { const i = atoms.findIndex(([c, r]) => Math.hypot(X(c) - x, Y(r) - y) < 26); if (i >= 0) { pen = i; stage.update(); } });
  const low = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  stage.numbers(() => `**${name()}** | C${low(atoms.length)}[a:H${low(hydrogens())}]`);
  stage.buttons([['One step back', back], ['Start again', start]]);
  /** Draws a molecule from the start: ways to go, and numbers of atoms to go back to. */
  const go = (...ways) => () => { start(); for (const w of ways) if (Array.isArray(w)) step(w); else pen = w; stage.update(); };
  const [R, D, L, U] = WAYS;
  /** The same in the film: a drag for each way, and a tap to go on from another atom. */
  const film = (...ways) => async (film) => {
    await film.press('Start again');
    for (const w of ways) {
      if (!Array.isArray(w)) { await film.tap(X(atoms[w][0]), Y(atoms[w][1])); continue; }
      const [c, r] = atoms[pen];
      await film.move([X(c), Y(r)], [X(c + w[0]), Y(r + w[1])], 0.5, follow);
      stage.update();
    }
  };
  const chain = [R, R], round = [R, D, L, L, U];
  return {
    checks: {
      four: () => atoms.length === 4 && !rings() && longest().length === 4,
      branch: () => atoms.length === 5 && !rings() && longest().length === 4,
      ring: () => rings() === 1 && ring() === 6,
    },
    solve: { four: go(...chain), branch: go(...chain, 1, D), ring: go(...round) },
    film: { four: film(...chain), branch: film(...chain, 1, D), ring: film(...round) },
  };
});
