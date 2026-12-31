// The size of atoms: a slice of one atom, whose edge a finger pulls in and out. It goes along the row of the table, and
// the pull on the outer electrons grows as the edge comes in. Under it all atoms of three rows, to one scale.
visual('chemistry-atom-edge', (stage) => {
  // Covalent radii in pm (Cordero and others, 2008), of the first two and the last five columns before the noble gases.
  const ROWS = {
    2: [['Li', 'Lithium', 3, 128], ['Be', 'Beryllium', 4, 96], ['B', 'Boron', 5, 84], ['C', 'Carbon', 6, 76], ['N', 'Nitrogen', 7, 71], ['O', 'Oxygen', 8, 66], ['F', 'Fluorine', 9, 57]],
    3: [['Na', 'Sodium', 11, 166], ['Mg', 'Magnesium', 12, 141], ['Al', 'Aluminium', 13, 121], ['Si', 'Silicon', 14, 111], ['P', 'Phosphorus', 15, 107], ['S', 'Sulfur', 16, 105], ['Cl', 'Chlorine', 17, 102]],
    4: [['K', 'Potassium', 19, 203], ['Ca', 'Calcium', 20, 176], ['Ga', 'Gallium', 31, 122], ['Ge', 'Germanium', 32, 120], ['As', 'Arsenic', 33, 119], ['Se', 'Selenium', 34, 120], ['Br', 'Bromine', 35, 120]],
  };
  const X = 26, Y = 84, WIDE = 0.35, SMALL = 0.115, COLUMNS = [42, 94, 142, 186, 230, 274, 318], LINES = { 2: 190, 3: 229, 4: 276 };
  let shells = 3, i = 0, grab = 0;
  const atom = () => ROWS[shells][i], radius = () => atom()[3];
  /** The outer electrons, and so the charge that is left for them when the inner ones hide the rest. */
  const pull = () => i + 1, inner = () => atom()[2] - pull();
  // Where the finger is for each atom of a row: its radius, but 6 px apart at least, else some could not be reached.
  const reach = (row) => ROWS[row].reduce((out, [, , , r]) => [...out, Math.min(r, (out.at(-1) ?? Infinity) - 6)], []);
  const nearest = (r) => reach(shells).reduce((best, v, k, all) => (Math.abs(v - r) < Math.abs(all[best] - r) ? k : best), 0);

  const svg = stage.svg(360, 304, 'A slice of an atom from its nucleus to its edge, and under it the atoms of three rows of the table by their size');
  const slice = (r) => { const [x, y] = [r * Math.cos(WIDE), r * Math.sin(WIDE)]; return `M${X} ${Y}L${X + x} ${Y - y}A${r} ${r} 0 0 1 ${X + x} ${Y + y}Z`; };
  const arc = (r) => { const [x, y] = [r * Math.cos(WIDE), r * Math.sin(WIDE)]; return `M${X + x} ${Y - y}A${r} ${r} 0 0 1 ${X + x} ${Y + y}`; };
  const whole = svg.add('path', { class: 'a area plain' }), core = svg.add('path', { class: 'f area plain' }), lines = svg.group(), edge = svg.add('path', { class: 'a heavy' });
  svg.add('circle', { cx: X, cy: Y, r: 20, class: 'c solid plain' });
  const charge = svg.add('text', { x: X, y: Y + 5, class: 'middle on' });
  const arrow = svg.arrow('c heavy'), strength = svg.add('text', { y: Y - 14, class: 'c' });
  const halo = svg.add('circle', { cy: Y, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: Y, r: 8, class: 'a grip' });
  const title = svg.add('text', { x: 356, y: 16, class: 'strong end' }), size = svg.add('text', { x: 356, y: 34, class: 'a end' });
  const small = [];
  for (const row of [2, 3, 4]) {
    svg.add('text', { x: 2, y: LINES[row] + 5 }, row);
    ROWS[row].forEach(([symbol, , , r], k) => {
      const at = { cx: COLUMNS[k], cy: LINES[row], r: r * SMALL };
      small.push([row, k, svg.add('circle', at), svg.add('text', { x: at.cx, y: at.cy + 4.5, class: 'middle' }, symbol)]);
    });
  }
  function draw() {
    if (!stage.held) grab = reach(shells)[i] - radius();
    const r = radius(), end = X + r;
    svg.set(whole, { d: slice(r) });
    svg.set(core, { d: slice(r * 0.5) });
    lines.clear();
    for (let s = 1; s < shells; s++) lines.add('path', { d: arc(r * 0.5 * s / (shells - 1)), class: 'f' });
    svg.set(edge, { d: arc(r) });
    svg.set(charge, {}, `+${atom()[2]}`);
    svg.set(halo, { cx: end });
    svg.set(grip, { cx: end });
    arrow.to(end + 20 + 13 * pull() + 6, Y, end + 20, Y);
    svg.set(strength, { x: end + 20 }, `pull +${pull()}`);
    svg.set(title, {}, atom()[1]);
    svg.set(size, {}, `radius ${r} pm`);
    for (const [row, k, circle, text] of small) {
      const on = row === shells && k === i;
      svg.set(circle, { class: on ? 'e solid' : row === shells || k === i ? 'a area' : 'f area' });
      svg.set(text, { class: on ? 'middle on' : 'middle', style: on ? null : 'stroke:none;fill:var(--text)' });
    }
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X + radius(), Y], way: 'sideways', to: (x) => { i = nearest(x - X + grab); },
    axes: [{ label: 'Place in the row', min: 0, max: 6, step: 1, get: () => i, set: (v) => { i = v; }, say: (v) => ROWS[shells][v][1] }],
  });
  stage.tap((x, y) => {
    if (y < 168) return;
    const [row, k] = small.map(([a, b]) => [a, b, Math.hypot(COLUMNS[b] - x, LINES[a] - y)]).sort((p, q) => p[2] - q[2])[0];
    [shells, i] = [row, k];
    stage.update();
  });
  stage.numbers(() => `[c:${atom()[2]} protons] − ${inner()} inner electrons = [c:pull of +${pull()}]`);
  stage.stepper({ label: 'Shells', color: 'a', min: 2, max: 4, get: () => shells, set: (v) => { shells = v; } });
  const go = (row, k) => () => { [shells, i] = [row, k]; stage.update(); };
  return {
    checks: { row: () => shells === 3 && i === 6, down: () => shells === 4 && i === 0, least: () => shells === 2 && i === 6 },
    solve: { row: go(3, 6), down: go(4, 0), least: go(2, 6) },
  };
});
