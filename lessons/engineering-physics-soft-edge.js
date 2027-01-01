// Who is above the edge: seats for electrons in rows, sorted by energy, with the chance that a seat is taken beside them. Heat
// makes the edge at the Fermi energy soft. A finger moves a line to one row and reads its chance.
visual('engineering-physics-soft-edge', (stage) => {
  const W = 360, H = 284, Y = 142, UP = 250, STEP = 0.05, ROWS = 10, SEATS = 14, LEFT = 50, APART = 11.5, FROM = 232, TO = 340, K = 8.617e-5;
  let warm = 0, line = 0.3; // in K, and in eV from the Fermi energy
  const chance = (e) => (Math.abs(e) < 1e-9 ? 0.5 : warm < 1 ? (e < 0 ? 1 : 0) : 1 / (Math.exp(e / (K * warm)) + 1));
  /** An order in which the seats of a row are filled, a different one for each. A seat below the edge is empty where its mirror above is taken. */
  const order = (row) => Array.from({ length: SEATS }, (_, i) => i).sort((a, b) => ((a * 37 + row * 53) % 61) - ((b * 37 + row * 53) % 61));
  const ORDERS = Array.from({ length: 2 * ROWS + 1 }, (_, i) => order(i));
  const y = (e) => Y - e * UP, x = (f) => FROM + f * (TO - FROM);

  const svg = stage.svg(W, H, 'Rows of seats for electrons, one row for each energy, and the curve of the chance that a seat is taken');
  const band = svg.add('rect', { x: LEFT - 6, width: TO - LEFT + 10, height: 12, rx: 6, class: 'e area plain' });
  const empty = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.55' }), taken = svg.add('path', { class: 'a solid plain' });
  for (const f of [0, 1]) svg.add('line', { x1: x(f), x2: x(f), y1: y(0.52), y2: y(-0.52), class: 'grid' });
  svg.add('line', { x1: LEFT - 6, x2: TO, y1: Y, y2: Y, class: 'd dashed' });
  for (const [e, t, c] of [[0.4, '+0.4', ''], [0.2, '+0.2', ''], [0, 'E', 'd strong'], [-0.2, '−0.2', ''], [-0.4, '−0.4', '']]) {
    const text = svg.add('text', { x: LEFT - 12, y: y(e) + 4, class: `${c} end` }, t);
    if (e === 0) { svg.set(text, { x: LEFT - 20 }); svg.add('text', { x: LEFT - 12, y: y(e) + 8, class: 'd end' }, 'F'); }
  }
  svg.add('text', { x: x(0), y: H - 1, class: 'middle' }, '0%');
  svg.add('text', { x: x(1), y: H - 1, class: 'middle' }, '100%');
  const curve = svg.add('path', { class: 'c heavy' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const ball = (cx, cy, r) => `M${round(cx - r, 1)} ${round(cy, 1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  stage.drawn(() => {
    let [full, open] = ['', ''];
    for (let row = -ROWS; row <= ROWS; row++) {
      const count = Math.round(SEATS * chance(row * STEP));
      ORDERS[row + ROWS].forEach((seat, i) => { const cx = LEFT + 6 + seat * APART, cy = y(row * STEP); if (i < count) full += ball(cx, cy, 4.3); else open += ball(cx, cy, 3.6); });
    }
    svg.set(taken, { d: full });
    svg.set(empty, { d: open });
    let d = '';
    for (let i = 0; i <= 52; i++) { const e = -0.52 + i * 0.02; d += `${i ? 'L' : 'M'}${round(x(chance(e)), 1)} ${round(y(e), 1)}`; }
    svg.set(curve, { d: warm < 1 ? `M${x(1)} ${y(-0.52)}V${Y}H${x(0)}V${y(0.52)}` : d });
    svg.set(band, { y: y(line) - 6 });
    for (const c of [halo, grip]) svg.set(c, { cx: x(chance(line)), cy: y(line) });
  });
  stage.numbers(() => {
    const f = chance(line) * 100, near = f < 1e-6 ? '0%' : f < 0.1 ? 'under 0.1%' : f > 99.9 && f < 100 - 1e-6 ? 'over 99.9%' : `${Math.abs(f - Math.round(f)) < 1e-6 ? '=' : '≈'} ${say(f, f < 10 || f > 90 ? 1 : 0)}%`;
    return `[e:Line] ${Math.abs(line) < 1e-9 ? 'at the edge' : `${say(Math.abs(line))} eV ${line > 0 ? 'above' : 'below'} the edge`} | [c:Chance] ${near}`;
  });
  const put = (v) => { line = limit(snap(v, STEP), -0.5, 0.5); };
  stage.handle({
    at: () => [x(chance(line)), y(line)], way: 'upright', to: (_, py) => put((Y - py) / UP),
    axes: [{ label: 'The line, in eV from the Fermi energy', min: -0.5, max: 0.5, step: STEP, get: () => line, set: put, say: (v) => `${say(v)} electronvolts, chance ${say(chance(line) * 100, 0)}%` }],
  });
  stage.slider({ label: 'Temperature', color: 'c', min: 0, max: 1500, step: 50, get: () => warm, set: (v) => { warm = v; }, say: (v) => `${v} K` });
  const go = (t, e) => () => { [warm, line] = [t ?? warm, e ?? line]; stage.update(); };
  return {
    checks: { heat: () => warm >= 1000, half: () => !stage.held && warm > 0 && Math.abs(line) < 1e-9, tenth: () => !stage.held && Math.abs(line - 0.2) < 1e-9 && chance(line) >= 0.1 },
    solve: { heat: go(1000), half: go(null, 0), tenth: go(1100, 0.2) },
  };
});
