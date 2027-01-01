// A particle in a box: an electron between two walls can have only the waves of whole half waves, each with its energy. Push a wall, and all energies move.
visual('engineering-physics-box-ladder', (stage) => {
  const W = 360, H = 322, LEFT = 52, NM = 184, FLOOR = 284, EV = 37, MOST = 7; // units for 1 nm and for 1 eV, and the highest energy shown
  let wide = 1, n = 1;

  // ---- The numbers ----
  /** The energy of level k in eV: k² times h² / (8 m L²). */
  const energy = (k, l = wide) => 0.37603 * k * k / (l * l);
  const highest = () => { let k = 1; while (energy(k + 1) <= MOST) k++; return k; };
  const jump = () => energy(2) - energy(1);
  const COLORS = [[380, 'ultraviolet'], [450, 'violet'], [495, 'blue'], [570, 'green'], [590, 'yellow'], [620, 'orange'], [750, 'red'], [Infinity, 'infrared']];
  const light = () => 1239.84 / jump(), color = () => COLORS.find(([to]) => light() < to)[1];

  const Y = (e) => FLOOR - e * EV, right = () => LEFT + wide * NM;
  const svg = stage.svg(W, H, 'An electron between two walls. Its possible energies are lines one above the other, and its wave lies on the line it has');
  for (let e = 0; e <= 6; e += 2) { svg.add('path', { d: `M${LEFT - 9} ${Y(e)}h5`, class: 'axis' }); svg.add('text', { x: LEFT - 13, y: Y(e) + 4, class: 'end' }, String(e)); }
  svg.add('text', { x: 6, y: Y(MOST) + 1 }, 'eV');
  const inside = svg.add('rect', { x: LEFT, y: Y(MOST) - 8, height: FLOOR - Y(MOST) + 8, class: 'f area plain', style: 'fill-opacity:.1' });
  const walls = svg.add('path', { class: 'f', style: 'stroke-width:6' });
  const levels = Array.from({ length: 7 }, () => ({ line: svg.add('path', {}), name: svg.add('text', {}) }));
  const arrow = svg.arrow('b bold');
  const fill = svg.add('path', { class: 'a area plain' }), wave = svg.add('path', { class: 'a bold' });
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })], push = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const middle = () => LEFT + wide * NM * (n % 2 ? 0.5 : 0.5 + 0.5 / n);
  function draw() {
    const r = right(), most = highest();
    svg.set(inside, { width: r - LEFT });
    svg.set(walls, { d: `M${LEFT - 1} ${Y(MOST) - 8}V${FLOOR + 1}H${r + 1}V${Y(MOST) - 8}` });
    levels.forEach(({ line, name }, i) => {
      const k = i + 1, on = k <= most, y = Y(energy(k));
      svg.show(line, on);
      // Close to the floor the lines are dense: the lowest has its number a little lower.
      svg.show(name, on);
      svg.set(line, { d: `M${LEFT + 3} ${y}H${r - 3}`, class: k === n ? 'a bold' : 'f' });
      svg.set(name, { x: r + 10, y: y + 5, class: k === n ? 'a strong' : '' }, k === n ? `n = ${k}` : String(k));
    });
    const y = Y(energy(n)), tall = 13, at = (px) => y - tall * Math.sin(n * Math.PI * (px - LEFT) / (r - LEFT));
    let d = '';
    for (let i = 0; i <= 60; i++) { const px = LEFT + (r - LEFT) * i / 60; d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${at(px).toFixed(1)}`; }
    svg.set(wave, { d });
    svg.set(fill, { d: `${d}L${r} ${y}L${LEFT} ${y}Z` });
    arrow.to(LEFT + 14, Y(energy(1)), LEFT + 14, Y(energy(2)), 9);
    for (const c of grip) svg.set(c, { cx: middle(), cy: y });
    for (const c of push) svg.set(c, { cx: r + 1, cy: FLOOR + 20 });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Energy] ${is(energy(n))} eV | [e:Width] = ${say(wide)} nm | [b:From 1 to 2]: ${is(jump())} eV, ${color()}, ${say(light(), 0)} nm`);
  stage.handle({
    at: () => [middle(), Y(energy(n))], way: 'upright',
    // The electron goes to the nearest of the lines: there is nothing between them.
    to: (px, py) => { const e = (FLOOR - py) / EV; for (let k = 1, best = Infinity; k <= highest(); k++) { const off = Math.abs(energy(k) - e); if (off < best) { best = off; n = k; } } },
    axes: [{ label: 'The level of the electron', min: 1, max: 7, step: 1, get: () => n, set: (v) => { n = limit(v, 1, highest()); }, say: () => `level ${n}, ${say(energy(n))} electron volts` }],
  });
  stage.handle({
    at: () => [right() + 1, FLOOR + 20], way: 'sideways', to: (px) => push_((px - 1 - LEFT) / NM),
    axes: [{ label: 'The width of the box', min: 0.5, max: 1.4, step: 0.01, get: () => wide, set: (v) => push_(v), say: (v) => `${say(v)} nanometers` }],
  });
  /** Moves the wall. A level that gets too high for the drawing is left for the highest one that is shown. */
  function push_(l) { wide = limit(snap(l, 0.01), 0.5, 1.4); n = Math.min(n, highest()); }
  const set = (l, k) => () => { push_(l); n = k; stage.update(); };
  return {
    checks: {
      third: () => !stage.held && n === 3,
      half: () => !stage.held && n === 1 && wide === 0.5,
      green: () => !stage.held && color() === 'green',
    },
    solve: { third: set(1, 3), half: set(0.5, 1), green: set(0.7, 1) },
  };
});
