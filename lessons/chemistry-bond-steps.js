// The energy of a reaction, bond by bond: a tap breaks a bond on the left or makes one on the right, and below it the energy
// goes a step up or down. Where it ends, against where it began, is what the reaction takes in or gives off.
visual('chemistry-bond-steps', (stage) => {
  // Bond energies in kJ/mol. Atoms: [element, x, y]. Bonds: [one atom, the other, how many lines, energy].
  const KINDS = [
    { name: 'H₂ + Cl₂', from: [['H', 34, 60], ['H', 78, 60], ['Cl', 34, 118], ['Cl', 88, 118]], breaks: [[0, 1, 1, 436], [2, 3, 1, 243]],
      into: [['H', 262, 60], ['Cl', 312, 60], ['H', 262, 118], ['Cl', 312, 118]], makes: [[0, 1, 1, 432], [2, 3, 1, 432]] },
    { name: 'CH₄ + 2 O₂', from: [['C', 50, 84], ['H', 50, 40], ['H', 94, 84], ['H', 50, 128], ['H', 14, 84], ['O', 104, 34], ['O', 150, 34], ['O', 104, 134], ['O', 150, 134]],
      breaks: [[0, 1, 1, 415], [0, 2, 1, 415], [0, 3, 1, 415], [0, 4, 1, 415], [5, 6, 2, 498], [7, 8, 2, 498]],
      into: [['O', 232, 34], ['C', 280, 34], ['O', 328, 34], ['O', 240, 92], ['H', 214, 128], ['H', 266, 128], ['O', 318, 92], ['H', 292, 128], ['H', 344, 128]],
      makes: [[0, 1, 2, 799], [1, 2, 2, 799], [3, 4, 1, 464], [3, 5, 1, 464], [6, 7, 1, 464], [6, 8, 1, 464]] },
    { name: 'N₂ + O₂', from: [['N', 34, 60], ['N', 82, 60], ['O', 34, 118], ['O', 82, 118]], breaks: [[0, 1, 3, 946], [2, 3, 2, 498]],
      into: [['N', 262, 60], ['O', 310, 60], ['N', 262, 118], ['O', 310, 118]], makes: [[0, 1, 2, 631], [2, 3, 2, 631]] },
  ];
  const SIZE = { H: 11, C: 14, N: 14, O: 14, Cl: 16 }, COLOR = { H: 'f', C: 'e', N: 'a', O: 'c', Cl: 'd' };
  let kind = 0, broken, made, steps;
  const k = () => KINDS[kind];
  function begin(i = kind) { kind = i; broken = k().breaks.map(() => false); made = k().makes.map(() => false); steps = []; }
  begin();
  const placed = (i) => k().makes.some((m, j) => made[j] && (m[0] === i || m[1] === i));
  /** The atoms on the left that hold no bond any more and aren't used on the right yet, of an element. */
  const free = (el) => k().from.filter(([e], i) => e === el && !k().breaks.some((b, j) => !broken[j] && (b[0] === i || b[1] === i))).length
    - k().into.filter(([e], i) => e === el && placed(i)).length;
  function can(j) {
    const need = k().makes[j].slice(0, 2).filter((i) => !placed(i)).map((i) => k().into[i][0]);
    return !made[j] && need.every((el) => free(el) >= need.filter((e) => e === el).length);
  }
  const breakIt = (j) => { if (!broken[j]) { broken[j] = true; steps.push(k().breaks[j][3]); } };
  const makeIt = (j) => { if (can(j)) { made[j] = true; steps.push(-k().makes[j][3]); } };
  const sum = (list) => list.reduce((s, v) => s + v, 0), paid = () => sum(steps.filter((v) => v > 0)), back = () => -sum(steps.filter((v) => v < 0));
  const whole = () => made.every(Boolean);

  const W = 360, H = 326, TOP = 178, LOW = 316, svg = stage.svg(W, H, 'Molecules before and after a reaction, and steps up and down for the energy of their bonds');
  const mols = svg.group(), chart = svg.group();
  function molecule(atoms, bonds, has, seen) {
    bonds.forEach(([p, q, lines], j) => {
      const [, x1, y1] = atoms[p], [, x2, y2] = atoms[q], l = Math.hypot(x2 - x1, y2 - y1), [nx, ny] = [(y1 - y2) / l * 5, (x2 - x1) / l * 5];
      for (let n = 0; n < lines; n++) {
        const o = n - (lines - 1) / 2;
        mols.add('line', { x1: x1 + nx * o, y1: y1 + ny * o, x2: x2 + nx * o, y2: y2 + ny * o, class: has(j) ? 'bold' : 'dashed', style: has(j) ? 'stroke:var(--text)' : 'stroke-opacity:.6' });
      }
    });
    atoms.forEach(([el, x, y], i) => {
      const on = seen(i);
      mols.add('circle', { cx: x, cy: y, r: SIZE[el], style: 'fill:var(--card);stroke:none' });
      mols.add('circle', { cx: x, cy: y, r: SIZE[el], class: on ? `${COLOR[el]} area` : 'f dashed', style: on ? null : 'stroke-opacity:.6' });
      mols.add('text', { x, y: y + 5, class: 'middle', style: on ? 'fill:var(--text);stroke:none;font-weight:600' : 'stroke:none' }, el);
    });
  }
  function draw() {
    const { from, breaks, into, makes } = k();
    mols.clear();
    chart.clear();
    // An atom that is used on the right is only an outline on the left: the first free one of its kind.
    const gone = new Set();
    for (const el of Object.keys(SIZE)) {
      let n = into.filter(([e], i) => e === el && placed(i)).length;
      from.forEach(([e], i) => { if (n && e === el && !breaks.some((b, j) => !broken[j] && (b[0] === i || b[1] === i))) { gone.add(i); n--; } });
    }
    molecule(from, breaks, (j) => !broken[j], (i) => !gone.has(i));
    molecule(into, makes, (j) => made[j], placed);
    const arrow = mols.arrow('f bold');
    arrow.to(174, 84, 202, 84);
    // The steps, on a scale that all of them fit.
    const high = sum(breaks.map((b) => b[3])), end = high - sum(makes.map((m) => m[3])), all = breaks.length + makes.length;
    const Y = (v) => LOW - (v - Math.min(end, 0)) / (high - Math.min(end, 0)) * (LOW - TOP - 8), wide = 262 / all, X = (i) => 20 + i * wide;
    chart.add('line', { x1: 12, x2: 348, y1: Y(0), y2: Y(0), class: 'dashed' });
    chart.add('text', { x: 14, y: TOP - 4 }, 'energy');
    let level = 0;
    steps.forEach((v, i) => {
      const next = level + v, color = v > 0 ? 'a' : 'c';
      chart.add('rect', { x: X(i) + 1, width: wide - 2, y: Y(Math.max(level, next)), height: Math.abs(Y(level) - Y(next)), rx: 3, class: `${color} area` });
      if (wide > 40) chart.add('text', { x: X(i) + wide / 2, y: (Y(level) + Y(next)) / 2 + 5, class: `${color} middle strong` }, `${v > 0 ? '+' : '−'}${Math.abs(v)}`);
      level = next;
    });
    chart.add('line', { x1: steps.length ? X(steps.length - 1) : 12, x2: X(steps.length) + 12, y1: Y(level), y2: Y(level), class: 'heavy', style: 'stroke:var(--text)' });
    if (!steps.length) chart.add('text', { x: 180, y: 250, class: 'middle' }, 'each bond makes a step here');
    if (whole()) {
      const color = level < 0 ? 'c' : 'a', a = chart.arrow(`${color} bold`);
      a.to(306, Y(0), 306, Y(level));
      chart.add('text', { x: 350, y: level < 0 ? Y(0) - 9 : Y(level) - 9, class: `${color} strong end` }, `${level < 0 ? '−' : '+'}${Math.abs(level)} kJ`);
    }
  }
  stage.drawn(draw);
  stage.tap((x, y) => {
    const mid = (atoms, [p, q]) => Math.hypot((atoms[p][1] + atoms[q][1]) / 2 - x, (atoms[p][2] + atoms[q][2]) / 2 - y);
    const near = [...k().breaks.map((b, j) => [mid(k().from, b), breakIt, j, !broken[j]]), ...k().makes.map((m, j) => [mid(k().into, m), makeIt, j, can(j)])].filter((n) => n[3]).sort((p, q) => p[0] - q[0])[0];
    if (!near || near[0] > 40) return;
    near[1](near[2]);
    stage.update();
  });
  stage.numbers(() => `[a:taken in] **${paid()}** | [c:given back] **${back()}** | together **${paid() > back() ? '+' : ''}${say(paid() - back())} kJ**`);
  const breakAll = () => broken.forEach((_, j) => breakIt(j)), makeAll = () => made.forEach((_, j) => makeIt(j));
  stage.buttons([['Break all', breakAll], ['Make all', makeAll], ['Again', () => begin()]]);
  stage.choice({ label: 'Which reaction', options: KINDS.map((v) => v.name), get: () => kind, set: begin });
  const go = (i) => () => { begin(i); breakAll(); makeAll(); stage.update(); };
  const middle = (atoms, [p, q]) => [(atoms[p][1] + atoms[q][1]) / 2, (atoms[p][2] + atoms[q][2]) / 2];
  const both = (i) => async (film) => { await film.set(1, i); await film.press('Break all', 0.8); await film.press('Make all', 0.8); };
  return {
    checks: { warm: () => kind === 0 && whole(), burn: () => kind === 1 && whole(), cold: () => kind === 2 && whole() },
    solve: { warm: go(0), burn: go(1), cold: go(2) },
    film: {
      warm: async (film) => { for (const b of KINDS[0].breaks) await film.tap(...middle(KINDS[0].from, b)); for (const m of KINDS[0].makes) await film.tap(...middle(KINDS[0].into, m)); },
      burn: both(1), cold: both(2),
    },
  };
});
