// Oxidation numbers: a finger gives the electron pairs of each bond to one of its two atoms. Beside each atom stands
// the charge it would have then.
visual('chemistry-oxidation-count', (stage) => {
  const PULL = { H: 2.2, C: 2.6, O: 3.4 };
  // atoms: [symbol, x, y]. bonds: [one, other, how many pairs].
  const MOLECULES = [
    { name: 'H₂O', atoms: [['O', 180, 100], ['H', 85, 196], ['H', 275, 196]], bonds: [[1, 0, 1], [0, 2, 1]] },
    { name: 'CH₄', atoms: [['C', 180, 148], ['H', 68, 148], ['H', 292, 148], ['H', 180, 44], ['H', 180, 252]], bonds: [[1, 0, 1], [0, 2, 1], [3, 0, 1], [0, 4, 1]] },
    { name: 'CO₂', atoms: [['C', 180, 148], ['O', 48, 148], ['O', 312, 148]], bonds: [[1, 0, 2], [0, 2, 2]] },
    { name: 'H₂O₂', atoms: [['O', 124, 104], ['O', 236, 104], ['H', 44, 188], ['H', 316, 188]], bonds: [[2, 0, 1], [0, 1, 1], [1, 3, 1]] },
  ];
  const R = 25, REACH = 12, MOST = 4;
  let which = 0;
  // Where the pairs of each bond are: −1 at its first atom, 0 in the middle, 1 at the other. A finger can have them in between.
  const at = MOLECULES.map((m) => m.bonds.map(() => 0));
  const now = () => MOLECULES[which];
  const given = (v) => Math.sign(Math.round(v));
  /** The charge of atom i, if each pair belonged to the atom it was given to. */
  const number = (i) => now().bonds.reduce((sum, [p, q, pairs], k) => sum + (i === p ? 1 : i === q ? -1 : 0) * given(at[which][k]) * pairs, 0);
  const ends = ([p, q]) => {
    const [, x1, y1] = now().atoms[p], [, x2, y2] = now().atoms[q], d = Math.hypot(x2 - x1, y2 - y1);
    return { x: (x1 + x2) / 2, y: (y1 + y2) / 2, u: (x2 - x1) / d, v: (y2 - y1) / d, far: d / 2 - R - REACH };
  };
  const spot = (k) => { const e = ends(now().bonds[k]), t = at[which][k] * e.far; return [e.x + e.u * t, e.y + e.v * t]; };
  const right = (m) => MOLECULES[m].bonds.every(([p, q], k) => at[m][k] === Math.sign(PULL[MOLECULES[m].atoms[q][0]] - PULL[MOLECULES[m].atoms[p][0]]));

  const svg = stage.svg(360, 290, 'A molecule: its atoms, and between them pairs of electrons that can be moved');
  const scene = svg.group();
  const signed = (n) => (n > 0 ? `+${n}` : say(n));
  stage.drawn(() => {
    if (!stage.held) at[which] = at[which].map(given);
    scene.clear();
    const { atoms, bonds } = now();
    bonds.forEach(([p, q, pairs]) => {
      const e = ends([p, q]), [, x1, y1] = atoms[p], [, x2, y2] = atoms[q];
      for (const s of pairs === 2 ? [-5, 5] : [0]) scene.add('line', { x1: x1 - e.v * s, y1: y1 + e.u * s, x2: x2 - e.v * s, y2: y2 + e.u * s, class: 'grid', style: 'stroke-width:3' });
    });
    atoms.forEach(([symbol, x, y], i) => {
      scene.add('circle', { cx: x, cy: y, r: R, class: `${{ H: 'f', C: 'b', O: 'd' }[symbol]} solid plain` });
      scene.add('text', { x, y: y + 1, class: 'middle on', style: 'font-size:15px' }, symbol);
      scene.add('text', { x, y: y + 15, class: 'middle on', style: 'font-size:12px;font-weight:400' }, PULL[symbol].toFixed(1));
      const n = number(i);
      // On the side without a bond.
      scene.add('text', { x: x + (x < 170 ? -29 : 30), y: y - 24, class: `middle ${n > 0 ? 'c' : n < 0 ? 'a' : ''} strong`, style: 'font-size:18px' }, signed(n));
    });
    bonds.forEach(([p, q, pairs], k) => {
      const [x, y] = spot(k), e = ends([p, q]);
      scene.add('circle', { cx: x, cy: y, r: 15, class: 'a halo', style: 'fill:var(--card);fill-opacity:.8' });
      for (const s of [-1, 1]) for (const t of pairs === 2 ? [-1, 1] : [0]) scene.add('circle', { cx: x - e.v * s * 5.5 + e.u * t * 5.5, cy: y + e.u * s * 5.5 + e.v * t * 5.5, r: 4.5, class: 'a solid plain' });
    });
  });
  const handles = Array.from({ length: MOST }, (_, k) => {
    const there = () => k < now().bonds.length, set = (v) => { if (there()) at[which][k] = limit(v, -1, 1); };
    return stage.handle({
      at: () => (there() ? spot(k) : [0, 0]),
      to: (x, y) => { if (!there()) return; const e = ends(now().bonds[k]); set(((x - e.x) * e.u + (y - e.y) * e.v) / e.far); },
      axes: [{ label: `Bond ${k + 1}: which atom has the electrons`, min: -1, max: 1, step: 1, get: () => (there() ? at[which][k] : 0), set, say: (v) => { const b = now().bonds[k]; return !b || !given(v) ? 'both' : now().atoms[b[v < 0 ? 0 : 1]][0]; } }],
    });
  });
  const shown = () => handles.forEach((h, k) => h.show(k < now().bonds.length));
  stage.again.push(shown);
  shown();
  stage.numbers(() => {
    const { name, atoms } = now(), all = atoms.map((_, i) => number(i));
    return `**${name}** | together: ${all.map(signed).join(' ').replaceAll('+', '+ ').replaceAll('−', '− ').replace(/^\+ /, '').replace(/^− /, '−').replace(/ 0/g, ' + 0')} = ${say(all.reduce((a, b) => a + b, 0))}`;
  });
  stage.choice({ label: 'Which molecule', options: MOLECULES.map((m) => m.name), get: () => which, set: (v) => { which = v; } });
  const settle = (m) => () => { which = m; at[m] = MOLECULES[m].bonds.map(([p, q]) => Math.sign(PULL[MOLECULES[m].atoms[q][0]] - PULL[MOLECULES[m].atoms[p][0]])); stage.update(); };
  const done = (m) => () => which === m && !stage.held && right(m);
  return {
    // In H₂O₂ the pair in the middle is right from the start: the other two have to be moved.
    checks: { water: done(0), methane: done(1), dioxide: done(2), peroxide: done(3) },
    solve: { water: settle(0), methane: settle(1), dioxide: settle(2), peroxide: settle(3) },
  };
});
